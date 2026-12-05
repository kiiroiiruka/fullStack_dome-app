//食当の日のページ（「食当の日を設定する」を押すと開く。誰がどの日の担当かをカレンダーで見る）
// ※編集はまだ作っていない。編集ボタンを押しても、メッセージが出るだけ
import { useIonToast } from "@ionic/react";
import { useEffect, useState } from "react";
import {
	type DutyScheduleDay,
	fetchDutySchedule,
	fetchDutyScheduleEditor,
} from "@/api/duty"; //担当に関する API
import DutyCalendar from "@/components/duty/common/page/DutyCalendar"; //担当表のカレンダー
import DutySubPage from "@/components/duty/common/page/DutySubPage"; //担当ページから開く画面の枠
import EditLock from "@/components/duty/common/page/EditLock"; //今編集している人と編集ボタン
import LoadStatus from "@/components/duty/common/page/LoadStatus"; //読み込み中・読み込み失敗の表示

const MealSchedule = () => {
	// 表示している年と月（最初は今月）
	const [shownMonth, setShownMonth] = useState(() => {
		const now = new Date();
		return { year: now.getFullYear(), month: now.getMonth() + 1 };
	});
	// 表示している月の担当表
	const [days, setDays] = useState<DutyScheduleDay[]>([]);
	// 担当表を読み込んでいる途中かどうか
	const [isLoadingDays, setIsLoadingDays] = useState(true);
	// 今編集している人（undefined：まだ確認中、null：誰もいない）
	const [editorName, setEditorName] = useState<string | null | undefined>(
		undefined,
	);
	// 読み込みに失敗したときのメッセージ
	const [error, setError] = useState<string | null>(null);
	const [presentToast] = useIonToast();

	// 表示する月が変わるたびに、その月の担当表を取ってくる
	useEffect(() => {
		let ignore = false; // 読み込み中に月を切り替えたら、古い結果は使わない
		setIsLoadingDays(true);
		fetchDutySchedule("meal", shownMonth.year, shownMonth.month)
			.then((result) => {
				if (!ignore) setDays(result);
			})
			.catch(() => {
				if (!ignore) setError("担当表の読み込みに失敗しました");
			})
			.finally(() => {
				if (!ignore) setIsLoadingDays(false);
			});
		return () => {
			ignore = true;
		};
	}, [shownMonth]);

	// 画面を開いたときに、今編集している人を確認する
	useEffect(() => {
		let ignore = false;
		fetchDutyScheduleEditor("meal")
			.then((name) => {
				if (!ignore) setEditorName(name);
			})
			.catch(() => {
				if (!ignore) setError("担当表の読み込みに失敗しました");
			});
		return () => {
			ignore = true;
		};
	}, []);

	// 失敗したときに「もう一度読み込む」で読み込み直す
	const handleRetry = async () => {
		setError(null);
		setEditorName(undefined);
		try {
			const [name, result] = await Promise.all([
				fetchDutyScheduleEditor("meal"),
				fetchDutySchedule("meal", shownMonth.year, shownMonth.month),
			]);
			setEditorName(name);
			setDays(result);
		} catch {
			setError("担当表の読み込みに失敗しました");
		}
	};

	// 編集ボタン（編集はまだ作っていない）
	const handleEdit = () => {
		presentToast({
			message: "編集はまだ作っていません（仮）",
			duration: 2000,
			color: "medium",
		});
	};

	return (
		<DutySubPage title="食当の日">
			{error || editorName === undefined ? (
				// 読み込み中、または失敗したとき（失敗したら、もう一度読み込むボタンを出す）
				<LoadStatus error={error} onRetry={handleRetry} />
			) : (
				<EditLock editorName={editorName} onEdit={handleEdit}>
					<DutyCalendar
						year={shownMonth.year}
						month={shownMonth.month}
						days={days}
						isLoading={isLoadingDays}
						onChangeMonth={(year, month) => setShownMonth({ year, month })}
					/>
				</EditLock>
			)}
		</DutySubPage>
	);
};

export default MealSchedule;

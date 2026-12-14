//司会がする会のページ（今日の司会の「訓読会を始める」「〇〇を始める」などを押すと開く）
// URL の ID（kundoku・prayer・自分で作ったテンプレの ID）から司会テンプレを読み込み、原稿を「次へ」で1項目ずつ出していく
// ・原稿の出し方（次へ・前へ・文・画像・タイマー）は、作業内容の画面と同じ ManuscriptPlayer を使う
// ・いちばん上に、今の時刻を秒まで出す
// ・最後の項目で「終了」を押すと担当ページに戻る
//   司会の担当順序（訓読会の司会テンプレ）が「順番」のときだけ、先に次の司会をどうするかのシートを出す
//   （「曜日」「カレンダー」のときは、日付で自動で変わるので出さない）
import { useIonRouter, useIonToast } from "@ionic/react";
import { useCallback, useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { type DutyAssignment, fetchTodayDuty, handOverHost } from "@/api/duty"; //今日の司会と、司会を渡す API
import { fetchHostTemplate, type HostTemplate } from "@/api/hostTemplate"; //司会テンプレの API
import HandOverSheet from "@/components/duty/common/handOver/HandOverSheet"; //終了したときの、次の司会を決めるシート
import ManuscriptPlayer from "@/components/duty/common/page/ManuscriptPlayer"; //原稿を1項目ずつ出す画面
import MeetingClock from "@/components/duty/host/MeetingClock"; //今の時刻

const HostMeeting = () => {
	// URL（/tabs/duty/host/prayer など）から、どの会かを読み取る
	const { meeting: id = "" } = useParams();
	// 会の司会テンプレ（null：読み込み中、false：見つからない）
	const [template, setTemplate] = useState<HostTemplate | null | false>(null);
	// 今日の司会（終了したときに、次の司会を選ぶシートを出すかどうかと、今の司会に使う）
	const [host, setHost] = useState<DutyAssignment | null>(null);
	// 次の司会を決めるシートを出しているか
	const [isHandingOver, setIsHandingOver] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const router = useIonRouter();
	const [presentToast] = useIonToast();

	// 会の司会テンプレを読み込む
	const load = useCallback(async () => {
		setError(null);
		try {
			const [result, duty] = await Promise.all([
				fetchHostTemplate(id),
				fetchTodayDuty(),
			]);
			setTemplate(result.template);
			setHost(duty.host);
		} catch (e) {
			// 見つからない会なら担当ページに戻す。それ以外の失敗は、もう一度読み込めるようにする
			if (e instanceof Error && e.message === "テンプレが見つかりません") {
				setTemplate(false);
			} else {
				setError("会の読み込みに失敗しました");
			}
		}
	}, [id]);

	useEffect(() => {
		load();
	}, [load]);

	// 知らない会の URL なら、担当ページに戻す
	if (template === false) return <Navigate to="/tabs/duty" replace />;

	// 会を終えて、担当ページに戻る（URL を直接開いて、戻る先がないときは担当ページを開く）
	const finish = () => {
		setIsHandingOver(false);
		if (router.canGoBack()) router.goBack();
		else router.push("/tabs/duty", "back");
	};

	// 「終了」を押したとき：「順番」なら次の司会を決めるシートを出す。それ以外は、そのまま終わる
	const handleFinish = () => {
		if (host?.rotation) {
			setIsHandingOver(true);
			return;
		}
		presentToast({ message: "お疲れさまでした", duration: 2000 });
		finish();
	};

	// 次の司会を決めたとき：今の司会のままなら何も変えずに終わる。ほかの人なら渡してから終わる
	const handOver = async (memberId: string, isSame: boolean) => {
		if (isSame) {
			finish();
			return true;
		}
		try {
			const result = await handOverHost(memberId);
			presentToast({
				message: `次の司会を${result.assigneeName}にしました`,
				duration: 2000,
				color: "success",
			});
			finish();
			return true;
		} catch (e) {
			presentToast({
				message:
					e instanceof Error ? e.message : "司会担当の変更に失敗しました",
				duration: 2500,
				color: "danger",
			});
			return false;
		}
	};

	return (
		<ManuscriptPlayer
			title={template ? template.title : "司会"}
			sections={template ? template.sections : null}
			error={error}
			onRetry={load}
			emptyMessage="原稿がまだありません（設定ページの司会テンプレで追加できます）"
			top={<MeetingClock />}
			onFinish={handleFinish}
		>
			{host?.rotation && (
				<HandOverSheet
					isOpen={isHandingOver}
					dutyName="司会"
					currentName={host.assigneeName}
					order={host.rotation}
					decideLabel="決定して終わる"
					backLabel="原稿に戻る"
					onClose={() => setIsHandingOver(false)}
					onDecide={handOver}
				/>
			)}
		</ManuscriptPlayer>
	);
};

export default HostMeeting;

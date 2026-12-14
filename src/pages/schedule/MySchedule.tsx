//自分のスケホのページ（スケホの上のメニュー「自分の明日/今日のスケホ」を押すと開く）
// 今日と明日の自分の予定（「編集する」で入力・変更できる）、自分がこれまでに送った連絡、全員への連絡の送信
import { useIonToast, useIonViewWillEnter } from "@ionic/react";
import { megaphone } from "ionicons/icons";
import { useCallback, useState } from "react";
import {
	fetchMyNotices,
	fetchMySchedule,
	type MyDaySchedule,
	type Notice,
	postNotice,
} from "@/api/schedule"; //スケホに関する API
import MessageForm from "@/components/form/MessageForm"; //全員への連絡を送る入力欄
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import NoticeHistoryLink from "@/components/schedule/common/NoticeHistoryLink"; //「〇〇の予定変更連絡の履歴」のボタン
import MyDayCard from "@/components/schedule/mine/MyDayCard"; //自分の今日／明日のスケホの箱
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useNow } from "@/hooks/useNow"; //今の時刻（1分ごとに更新）
import { SENT_MESSAGE } from "@/utils/notice"; //連絡を送った直後に出す文

// 画面に出すデータ
type MyScheduleData = {
	today: MyDaySchedule; // 今日の自分のスケホ
	tomorrow: MyDaySchedule; // 明日の自分のスケホ
	notices: Notice[]; // 自分がこれまでに全体に送った連絡（件数を出すのに使う）
};

const MySchedule = () => {
	const [data, setData] = useState<MyScheduleData | null>(null);
	const [error, setError] = useState<string | null>(null);
	const now = useNow();
	const [presentToast] = useIonToast();

	const load = useCallback(async () => {
		setError(null);
		try {
			const [today, tomorrow, notices] = await Promise.all([
				fetchMySchedule("today"),
				fetchMySchedule("tomorrow"),
				fetchMyNotices(),
			]);
			setData({ today, tomorrow, notices });
		} catch {
			setError("自分のスケホの読み込みに失敗しました");
		}
	}, []);

	// 画面を開くたびに読み込む（編集画面で保存して戻ってきたときも、新しい予定を出すため）
	// 2回目からは、前の中身を出したまま裏で読み込み直す
	useIonViewWillEnter(() => {
		load();
	});

	// 全員に連絡を送る（送れたら、連絡履歴の件数に足す）
	const sendNotice = async (message: string): Promise<boolean> => {
		try {
			const notice = await postNotice(message);
			setData(
				(prev) => prev && { ...prev, notices: [...prev.notices, notice] },
			);
			// 送った直後に、消し方も知らせる（読めるよう、少し長めに出す）
			presentToast({
				message: SENT_MESSAGE,
				duration: 4500,
				color: "success",
			});
			return true;
		} catch (e) {
			presentToast({
				message: e instanceof Error ? e.message : "送信に失敗しました",
				duration: 2500,
				color: "danger",
			});
			return false;
		}
	};

	return (
		<PageLayout
			title=""
			backHref="/tabs/schedule"
			footer={
				data && (
					<MessageForm
						placeholder="例：今日は参加できません！"
						label="全員に送る予定変更連絡"
						title="予定が変わったら、全員に予定変更連絡を送る"
						titleIcon={megaphone}
						sendText="全員に送る"
						maxLength={200}
						onSend={sendNotice}
					/>
				)
			}
		>
			{data === null ? (
				<LoadStatus error={error} onRetry={load} />
			) : (
				<>
					<MyDayCard day="today" schedule={data.today} now={now} />
					<MyDayCard day="tomorrow" schedule={data.tomorrow} now={now} />
					{/* 自分がこれまでに全体に送った連絡の履歴への入口 */}
					<NoticeHistoryLink
						ownerName="自分"
						href="/tabs/schedule/mine/notices"
						count={data.notices.length}
					/>
				</>
			)}
		</PageLayout>
	);
};

export default MySchedule;

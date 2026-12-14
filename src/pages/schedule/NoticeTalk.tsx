//予定変更連絡の履歴のページ（見出しは「自分の連絡履歴」「〇〇の連絡履歴」。メンバーの画面・自分のスケホの画面の「〜の予定変更連絡の履歴」を押すと開く）
// その人が全体に送った連絡を、LINE のトーク画面のように出す
//   ・上が古く、一番下が最新。開いたときは一番下（最新）から見える
//   ・上へスクロールすると、前の連絡が見える
//   ・ヘッダーの下の検索欄は、スクロールしても動かない
//   ・自分の連絡のページでは、画面の下から全体に連絡を送れる（送ると一番下に足される）
import {
	useIonToast,
	useIonViewDidEnter,
	useIonViewWillLeave,
} from "@ionic/react";
import { megaphone } from "ionicons/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import {
	fetchMemberNotices,
	fetchMemberSchedule,
	fetchMyNotices,
	markNoticesRead,
	type Notice,
	postNotice,
} from "@/api/schedule"; //スケホに関する API
import MessageForm from "@/components/form/MessageForm"; //全員への連絡を送る入力欄
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import NoticeSearch, {
	filterNotices,
	isFiltering,
	type NoticeFilter,
} from "@/components/schedule/common/NoticeSearch"; //過去の予定変更連絡の検索
import NoticeTimeline from "@/components/schedule/common/NoticeTimeline"; //連絡をトーク画面のように並べる
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useMarkSeen } from "@/hooks/useMarkSeen"; //「新着」を見たことにする
import { useNow } from "@/hooks/useNow"; //今の時刻（1分ごとに更新）
import { oldestFirst, SENT_MESSAGE } from "@/utils/notice"; //連絡を古い順に並べる・連絡を送った直後に出す文
import styles from "./NoticeTalk.module.css";

//型
type Props = {
	mine?: boolean; // 自分の連絡のページか（URL：/tabs/schedule/mine/notices）
};

// 画面に出すデータ
type TalkData = {
	name: string; // 誰の連絡か
	notices: Notice[]; // これまでに全体に送った連絡（古い順）
};

//関数
const NoticeTalk = ({ mine = false }: Props) => {
	const { memberId = "" } = useParams(); // URL（/tabs/schedule/member/tanuki/notices）の tanuki の部分
	const [data, setData] = useState<TalkData | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [filter, setFilter] = useState<NoticeFilter>({
		query: "",
		date: null,
	});
	const now = useNow();
	const [presentToast] = useIonToast();
	const contentRef = useRef<HTMLIonContentElement>(null);

	const load = useCallback(async () => {
		setError(null);
		try {
			if (mine) {
				const notices = await fetchMyNotices();
				setData({ name: "自分", notices: oldestFirst(notices) });
			} else {
				const [member, notices] = await Promise.all([
					fetchMemberSchedule(memberId),
					fetchMemberNotices(memberId),
				]);
				setData({ name: member.name, notices: oldestFirst(notices) });
			}
		} catch {
			setError("連絡の読み込みに失敗しました");
		}
	}, [mine, memberId]);

	useEffect(() => {
		load();
	}, [load]);

	const shownNotices = data ? filterNotices(data.notices, filter) : [];

	// 一番下（最新）までスクロールする
	const scrollToLatest = useCallback(() => {
		requestAnimationFrame(() => contentRef.current?.scrollToBottom(0));
	}, []);
	// 読み込んだとき・絞り込みを変えたとき・連絡を送ったときは、一番下から見せる
	const scrollKey = `${data !== null}-${shownNotices.length}-${shownNotices.at(-1)?.id}`;
	useEffect(() => {
		if (scrollKey) scrollToLatest();
	}, [scrollKey, scrollToLatest]);
	useIonViewDidEnter(scrollToLatest);

	// 「新着」の連絡が画面に出たら、見たことをバックエンドに知らせる
	const readNoticeIds = useMarkSeen(
		(data?.notices ?? []).filter((n) => !n.isRead).map((n) => n.id),
		markNoticesRead,
	);
	// 画面を離れるときに、見たものの「新着」の印を消す
	useIonViewWillLeave(() =>
		setData(
			(prev) =>
				prev && {
					...prev,
					notices: prev.notices.map((n) =>
						readNoticeIds.has(n.id) ? { ...n, isRead: true } : n,
					),
				},
		),
	);

	// 全員に連絡を送る（送れたら、一番下に足す）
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

	const backHref = mine
		? "/tabs/schedule/mine"
		: `/tabs/schedule/member/${memberId}`;

	return (
		<PageLayout
			// 見出しは短く「自分の連絡履歴」「〇〇の連絡履歴」（ヘッダーの幅がせまいため）
			title={data ? `${mine ? "自分" : data.name}の連絡履歴` : ""}
			backHref={backHref}
			contentClassName={styles.talk}
			contentRef={contentRef}
			subHeader={
				<NoticeSearch filter={filter} onChange={setFilter} now={now} />
			}
			footer={
				mine &&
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
					{/* 絞り込んでいるときは、何件見つかったかを出す */}
					{isFiltering(filter) && (
						<p className={styles.found}>
							{shownNotices.length}件 / {data.notices.length}件
						</p>
					)}
					<NoticeTimeline
						notices={shownNotices}
						now={now}
						emptyText={
							data.notices.length === 0
								? "予定変更連絡はまだありません"
								: "見つかりませんでした"
						}
					/>
				</>
			)}
		</PageLayout>
	);
};

export default NoticeTalk;

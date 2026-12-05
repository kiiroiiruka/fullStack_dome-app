//スケホページ（寮生みんなの予定と連絡）
// 連絡の「反応する」を押すと、返答（一言や絵文字）を書くシートが出る。反応したあとは「反応を消す」で消せる
import {
	IonSearchbar,
	useIonActionSheet,
	useIonToast,
	useIonViewWillEnter,
	useIonViewWillLeave,
} from "@ionic/react";
import { chatbubbleEllipses } from "ionicons/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	deleteNotice,
	deleteNoticeReply,
	fetchScheduleMenuBadges,
	fetchTodayNotices,
	fetchTodaySchedules,
	type MemberSchedule,
	markNoticesRead,
	markSchedulesSeen,
	type Notice,
	type NoticeReply,
	replyToNotice,
	type ScheduleMenuBadges,
} from "@/api/schedule"; //スケホに関する API
import FoldSection from "@/components/card/FoldSection"; //開いたり閉じたりできる枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import QuickReplySheet from "@/components/modal/QuickReplySheet"; //一言や絵文字を書いて送るシート
import NoticeCard from "@/components/schedule/common/NoticeCard"; //連絡1つ分のカード
import MemberScheduleCard from "@/components/schedule/top/MemberScheduleCard"; //1人分の予定のカード
import ScheduleMenu from "@/components/schedule/top/ScheduleMenu"; //上のメニュー4つ（押すとそれぞれの画面を開く）
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useMarkSeen } from "@/hooks/useMarkSeen"; //「新着」を見たことにする
import { useNow } from "@/hooks/useNow"; //今の時刻（1分ごとに更新）
import { useStoredOpen } from "@/hooks/useStoredOpen"; //見出しが開いているかを端末に覚える
import { newestFirst } from "@/utils/notice"; //連絡を新しい順に並べる
import { formatShortDate, minutesOfDay, toDateKey } from "@/utils/time"; //時刻・日付の計算
import styles from "./Schedule.module.css";

// スケホの画面に出すデータ
type ScheduleData = {
	badges: ScheduleMenuBadges; // メニューの新着の件数
	members: MemberSchedule[]; // 今日のみんなの予定
	notices: Notice[]; // 今日の追加の連絡（新しい順）
};

const Schedule = () => {
	// 画面に出すデータ（null：まだ読み込み中）
	const [data, setData] = useState<ScheduleData | null>(null);
	// 読み込みに失敗したときのメッセージ
	const [error, setError] = useState<string | null>(null);
	// 人を検索の文字
	const [query, setQuery] = useState("");
	const now = useNow();
	// 見出しの先頭に出す今日の日付（例：12/5(今日)）。日付と「今日」の両方で、今日の分だとわかるようにする
	// 日付は見出しの中で少し小さく出す（見出しが長くても1行に収まるように）
	const today = (
		<span className={styles.headingDate}>
			{formatShortDate(toDateKey(now))}(今日)
		</span>
	);
	const [presentToast] = useIonToast();

	// メニューの件数・みんなの予定・連絡を、まとめて取ってくる
	const load = useCallback(async () => {
		setError(null);
		try {
			const [badges, members, notices] = await Promise.all([
				fetchScheduleMenuBadges(),
				fetchTodaySchedules(),
				fetchTodayNotices(),
			]);
			setData({ badges, members, notices: newestFirst(notices) });
		} catch {
			setError("スケホの読み込みに失敗しました");
		}
	}, []);

	// 画面を開いたときに1回だけ読み込む
	useEffect(() => {
		load();
	}, [load]);

	// 見出しが開いているか（閉じているときは、中の「新着」をまだ見ていないことにする）
	// 最後に開いていたか閉じていたかを端末に覚えておき、次に開いたときもその状態にする（初めは開いた状態）
	const [isMembersOpen, setIsMembersOpen] = useStoredOpen("schedule-members");
	const [isNoticesOpen, setIsNoticesOpen] = useStoredOpen("schedule-notices");

	// 「新着」の予定と連絡が画面に出たら（見出しが開いていたら）、見たことをバックエンドに知らせる
	const seenMemberIds = useMarkSeen(
		isMembersOpen
			? (data?.members ?? []).filter((m) => m.isNew).map((m) => m.memberId)
			: [],
		markSchedulesSeen,
	);
	const readNoticeIds = useMarkSeen(
		isNoticesOpen
			? (data?.notices ?? []).filter((n) => !n.isRead).map((n) => n.id)
			: [],
		markNoticesRead,
	);
	// 画面を離れるときに、見たものの「新着」の印を消す（次に開いたときは付いていない）
	useIonViewWillLeave(() =>
		setData(
			(prev) =>
				prev && {
					...prev,
					members: prev.members.map((m) =>
						seenMemberIds.has(m.memberId) ? { ...m, isNew: false } : m,
					),
					notices: prev.notices.map((n) =>
						readNoticeIds.has(n.id) ? { ...n, isRead: true } : n,
					),
				},
		),
	);

	// ほかの画面から戻ってきたときは、裏で読み込み直す
	// （自分のスケホを入力したり、メニューの先の画面で新着を見たりしたあとに、「未」の印や件数を新しくするため）
	// 最初に開いたときは、上の useEffect で読み込むので、ここでは読み込まない
	const hasEntered = useRef(false);
	useIonViewWillEnter(() => {
		if (hasEntered.current) load();
		hasEntered.current = true;
	});

	// 「反応する」を押した連絡（返答のシートを出しているあいだだけ入る）
	const [replyTarget, setReplyTarget] = useState<Notice | null>(null);

	// 連絡の中身を、バックエンドから返ってきたものに入れ替える（「新着」の印は、画面を離れるまで今のままにする）
	const replaceNotice = (updated: Notice) =>
		setData(
			(prev) =>
				prev && {
					...prev,
					notices: prev.notices.map((n) =>
						n.id === updated.id ? { ...updated, isRead: n.isRead } : n,
					),
				},
		);

	// 連絡に返答する（送れたら、その連絡のカードの下に返答を出す）
	const sendReply = async (notice: Notice, message: string) => {
		try {
			replaceNotice(await replyToNotice(notice.id, message));
			presentToast({
				message: `${notice.memberName}に返答しました`,
				duration: 2000,
				color: "success",
			});
			return true;
		} catch (e) {
			presentToast({
				message: e instanceof Error ? e.message : "返答を送れませんでした",
				duration: 2500,
				color: "danger",
			});
			return false;
		}
	};

	// 「反応を消す」を押したとき：画面の下で消していいか聞き、「反応を消す」が押されたら消す
	const [presentActionSheet] = useIonActionSheet();
	const confirmDeleteReply = (notice: Notice, reply: NoticeReply) => {
		presentActionSheet({
			header: `「${reply.message}」`,
			subHeader: "この反応を消しますか？",
			buttons: [
				{
					text: "反応を消す",
					role: "destructive",
					handler: () => {
						deleteNoticeReply(notice.id, reply.id)
							.then(replaceNotice)
							.catch((e) =>
								presentToast({
									message:
										e instanceof Error ? e.message : "反応を消せませんでした",
									duration: 2500,
									color: "danger",
								}),
							);
					},
				},
				{ text: "やめる", role: "cancel" },
			],
		});
	};

	// 自分の連絡の「削除する」を押したとき：画面の下で消していいか聞き、「連絡を削除する」が押されたら消す
	const confirmDeleteNotice = (notice: Notice) => {
		presentActionSheet({
			header: `「${notice.message}」`,
			subHeader: "この連絡を削除しますか？（みんなの画面からも消えます）",
			buttons: [
				{
					text: "連絡を削除する",
					role: "destructive",
					handler: () => {
						deleteNotice(notice.id)
							.then(() => {
								setData(
									(prev) =>
										prev && {
											...prev,
											notices: prev.notices.filter((n) => n.id !== notice.id),
										},
								);
								presentToast({
									message: "連絡を削除しました",
									duration: 2000,
									color: "success",
								});
							})
							.catch((e) =>
								presentToast({
									message:
										e instanceof Error
											? e.message
											: "連絡を削除できませんでした",
									duration: 2500,
									color: "danger",
								}),
							);
					},
				},
				{ text: "やめる", role: "cancel" },
			],
		});
	};

	if (data === null) {
		return (
			<PageLayout title="スケホ">
				<LoadStatus error={error} onRetry={load} />
			</PageLayout>
		);
	}

	// 名前に検索の文字が入っている人だけにする
	const keyword = query.trim();
	const shownMembers = data.members.filter((member) =>
		member.name.includes(keyword),
	);

	return (
		<PageLayout title="スケホ">
			{/* 上：メニュー4つ */}
			<ScheduleMenu badges={data.badges} />

			{/* 人を検索 */}
			<IonSearchbar
				className={styles.search}
				placeholder="人を検索"
				value={query}
				onIonInput={(event) => setQuery(event.detail.value ?? "")}
			/>

			{/* 今日のみんなの予定（見出しは「12/5(今日)のみんなの予定」） */}
			{/* 検索で絞り込んでいるときは「3人 / 8人」、いないときは「8人」 */}
			<FoldSection
				title={<>{today}のみんなの予定</>}
				newCount={data.members.filter((m) => m.isNew).length}
				isOpen={isMembersOpen}
				onOpenChange={setIsMembersOpen}
				count={
					keyword
						? `${shownMembers.length}人 / ${data.members.length}人`
						: `${data.members.length}人`
				}
			>
				{shownMembers.map((member) => (
					<MemberScheduleCard
						key={member.memberId}
						member={member}
						now={minutesOfDay(now)}
					/>
				))}
				{shownMembers.length === 0 && (
					<p className={styles.empty}>
						「{keyword}」さんは見つかりませんでした
					</p>
				)}
			</FoldSection>

			{/* 今日のみんなの予定変更連絡（見出しは「12/5(今日)のみんなの予定変更連絡」。今日の、全員への連絡。まだ読んでいないものには「新着」の印） */}
			<FoldSection
				title={<>{today}のみんなの予定変更連絡</>}
				newCount={data.notices.filter((n) => !n.isRead).length}
				isOpen={isNoticesOpen}
				onOpenChange={setIsNoticesOpen}
				count={`${data.notices.length}件`}
			>
				{data.notices.map((notice) => (
					<NoticeCard
						key={notice.id}
						notice={notice}
						onReact={setReplyTarget}
						onRemoveReact={confirmDeleteReply}
						onDelete={confirmDeleteNotice}
					/>
				))}
				{data.notices.length === 0 && (
					<p className={styles.empty}>今日の予定変更連絡はまだありません</p>
				)}
			</FoldSection>

			{/* 「反応する」を押したときの、返答を書くシート */}
			<QuickReplySheet
				isOpen={replyTarget !== null}
				title="連絡に反応する"
				icon={chatbubbleEllipses}
				quote={
					replyTarget && {
						name: replyTarget.memberName,
						message: replyTarget.message,
					}
				}
				placeholder="一言を書く（例：了解です！）"
				sendText="返答を送る"
				onClose={() => setReplyTarget(null)}
				onSend={(message) =>
					replyTarget ? sendReply(replyTarget, message) : Promise.resolve(false)
				}
			/>
		</PageLayout>
	);
};

export default Schedule;

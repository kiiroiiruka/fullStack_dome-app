//スケホページ（寮生みんなの予定と連絡）
// ※上のメニュー4つの先の画面と、連絡に「反応する」を押したあとの処理はまだ作っていない
import {
	IonSearchbar,
	useIonRouter,
	useIonToast,
	useIonViewWillEnter,
	useIonViewWillLeave,
} from "@ionic/react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	fetchScheduleMenuBadges,
	fetchTodayNotices,
	fetchTodaySchedules,
	type MemberSchedule,
	markNoticesRead,
	markSchedulesSeen,
	type Notice,
	type ScheduleMenuBadges,
} from "@/api/schedule"; //スケホに関する API
import FoldSection from "@/components/card/FoldSection"; //開いたり閉じたりできる枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import NoticeCard from "@/components/schedule/common/NoticeCard"; //連絡1つ分のカード
import MemberScheduleCard from "@/components/schedule/top/MemberScheduleCard"; //1人分の予定のカード
import ScheduleMenu, {
	type ScheduleMenuKind,
} from "@/components/schedule/top/ScheduleMenu"; //上のメニュー4つ
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useMarkSeen } from "@/hooks/useMarkSeen"; //「新着」を見たことにする
import { useNow } from "@/hooks/useNow"; //今の時刻（1分ごとに更新）
import { newestFirst } from "@/utils/notice"; //連絡を新しい順に並べる
import { minutesOfDay } from "@/utils/time"; //時刻の計算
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
	const [isMembersOpen, setIsMembersOpen] = useState(true);
	const [isNoticesOpen, setIsNoticesOpen] = useState(true);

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
	// （自分のスケホを入力したり、連絡を送ったりしたあとに、「未」の印や連絡集を新しくするため）
	// 最初に開いたときは、上の useEffect で読み込むので、ここでは読み込まない
	const hasEntered = useRef(false);
	useIonViewWillEnter(() => {
		if (hasEntered.current) load();
		hasEntered.current = true;
	});

	// 上のメニューを押したとき（自分のスケホ以外は、まだ作っていない）
	const router = useIonRouter();
	const handleMenuSelect = (kind: ScheduleMenuKind) => {
		if (kind === "mySchedule") {
			router.push("/tabs/schedule/mine");
			return;
		}
		showComingSoon();
	};

	// まだ作っていない機能を押したとき
	const showComingSoon = () => {
		presentToast({
			message: "この機能はまだ作っていません（仮）",
			duration: 2000,
			color: "medium",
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
			<ScheduleMenu badges={data.badges} onSelect={handleMenuSelect} />

			{/* 人を検索 */}
			<IonSearchbar
				className={styles.search}
				placeholder="人を検索"
				value={query}
				onIonInput={(event) => setQuery(event.detail.value ?? "")}
			/>

			{/* 今日のみんなの予定 */}
			{/* 検索で絞り込んでいるときは「3人 / 8人」、いないときは「8人」 */}
			<FoldSection
				title="今日のみんなの予定"
				newCount={data.members.filter((m) => m.isNew).length}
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

			{/* 今日の追加の連絡集（今日の、全員への連絡。まだ読んでいないものには「新着」の印） */}
			<FoldSection
				title="今日の追加の連絡集"
				newCount={data.notices.filter((n) => !n.isRead).length}
				onOpenChange={setIsNoticesOpen}
				count={`${data.notices.length}件`}
			>
				{data.notices.map((notice) => (
					<NoticeCard
						key={notice.id}
						notice={notice}
						onReact={showComingSoon}
					/>
				))}
				{data.notices.length === 0 && (
					<p className={styles.empty}>今日の連絡はまだありません</p>
				)}
			</FoldSection>
		</PageLayout>
	);
};

export default Schedule;

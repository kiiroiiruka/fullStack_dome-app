//1人分の予定と連絡のページ（スケホの「今日のみんなの予定」のカードを押すと開く）
// 1日のスケジュールと、その人のこれまでの追加の連絡を、文字と日付で探せる
import {
	IonButton,
	IonChip,
	IonDatetime,
	IonIcon,
	IonLabel,
	IonSearchbar,
	useIonViewWillLeave,
} from "@ionic/react";
import { calendar, close } from "ionicons/icons";
import { Fragment, useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
	fetchMemberNotices,
	fetchMemberSchedule,
	type MemberSchedule,
	markNoticesRead,
	markSchedulesSeen,
	type Notice,
} from "@/api/schedule"; //スケホに関する API
import MemberAvatar from "@/components/avatar/MemberAvatar"; //メンバーの丸いアイコン
import FoldSection from "@/components/card/FoldSection"; //開いたり閉じたりできる枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import DinnerBadge from "@/components/schedule/common/DinnerBadge"; //夕飯の有り／無し
import EventList from "@/components/schedule/common/EventList"; //予定の一覧
import TimeBar from "@/components/schedule/common/TimeBar"; //時間の帯
import NoticeCard from "@/components/schedule/notice/NoticeCard"; //連絡1つ分のカード
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useMarkSeen } from "@/hooks/useMarkSeen"; //「新着」を見たことにする
import { useNow } from "@/hooks/useNow"; //今の時刻（1分ごとに更新）
import { formatDayLabel, minutesOfDay, toDateKey } from "@/utils/time"; //時刻と日付の計算
import styles from "./MemberDetail.module.css";

// 1日のスケジュールの、午前と午後の帯（0時からの分）
const HALF_DAYS = [
	{ label: "午前", from: 0, to: 12 * 60 },
	{ label: "午後", from: 12 * 60, to: 24 * 60 },
];

// 画面に出すデータ
type MemberData = {
	member: MemberSchedule; // 今日の予定
	notices: Notice[]; // これまでの追加の連絡（古い順）
};

const MemberDetail = () => {
	const { memberId = "" } = useParams(); // URL（/tabs/schedule/member/tanuki）の tanuki の部分
	const [data, setData] = useState<MemberData | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [query, setQuery] = useState(""); // 過去の連絡の検索の文字
	const [date, setDate] = useState<string | null>(null); // 日付で絞り込むとき（「2026-12-05」）
	const [isDateSheetOpen, setIsDateSheetOpen] = useState(false);
	// 1日のスケジュールで選んでいる予定（帯か一覧を押すと選ぶ。同じ予定をもう一度押すとやめる）
	// count は選ぶたびに増やして、帯の予定が大きくなる動きを毎回動かすのに使う
	const [selected, setSelected] = useState<{
		start: string;
		count: number;
	} | null>(null);
	const handleSelectEvent = (start: string) =>
		setSelected((prev) =>
			prev?.start === start ? null : { start, count: (prev?.count ?? 0) + 1 },
		);
	const now = useNow();

	// その人の今日の予定と、これまでの連絡をまとめて取ってくる
	const load = useCallback(async () => {
		setError(null);
		try {
			const [member, notices] = await Promise.all([
				fetchMemberSchedule(memberId),
				fetchMemberNotices(memberId),
			]);
			setData({ member, notices });
		} catch {
			setError("予定の読み込みに失敗しました");
		}
	}, [memberId]);

	useEffect(() => {
		load();
	}, [load]);

	// 「追加の連絡履歴」の見出しが開いているか（閉じているときは、中の「新着」をまだ見ていないことにする）
	const [isNoticesOpen, setIsNoticesOpen] = useState(true);

	// この人の「新着」の予定と連絡が画面に出たら、見たことをバックエンドに知らせる
	useMarkSeen(
		data?.member.isNew ? [data.member.memberId] : [],
		markSchedulesSeen,
	);
	const readNoticeIds = useMarkSeen(
		isNoticesOpen
			? (data?.notices ?? []).filter((n) => !n.isRead).map((n) => n.id)
			: [],
		markNoticesRead,
	);
	// 画面を離れるときに、見たものの「新着」の印を消す
	useIonViewWillLeave(() =>
		setData(
			(prev) =>
				prev && {
					member: { ...prev.member, isNew: false },
					notices: prev.notices.map((n) =>
						readNoticeIds.has(n.id) ? { ...n, isRead: true } : n,
					),
				},
		),
	);

	if (data === null) {
		return (
			<PageLayout title="" backHref="/tabs/schedule">
				<LoadStatus error={error} onRetry={load} />
			</PageLayout>
		);
	}

	const { member, notices } = data;

	// 文字と日付で絞り込む
	const keyword = query.trim();
	const shownNotices = notices.filter(
		(notice) =>
			notice.message.includes(keyword) &&
			(date === null || toDateKey(new Date(notice.postedAt)) === date),
	);

	// 日付ごとにまとめる（古い順のまま）
	const groups: { dateKey: string; label: string; notices: Notice[] }[] = [];
	for (const notice of shownNotices) {
		const postedAt = new Date(notice.postedAt);
		const dateKey = toDateKey(postedAt);
		const last = groups.at(-1);
		if (last?.dateKey === dateKey) {
			last.notices.push(notice);
		} else {
			groups.push({
				dateKey,
				label: formatDayLabel(postedAt, now),
				notices: [notice],
			});
		}
	}

	// 選んだ日付の表示（「12月3日」）
	const dateLabel = date ? formatDayLabel(new Date(`${date}T00:00`), now) : "";

	return (
		<PageLayout title="" backHref="/tabs/schedule">
			{/* 上：アイコンと名前 */}
			<div className={styles.profile}>
				<MemberAvatar
					name={member.name}
					iconUrl={member.iconUrl}
					size="large"
				/>
				<h1 className={styles.name}>{member.name}</h1>
			</div>

			{/* 1日のスケジュール */}
			<section className={styles.day}>
				<div className={styles.dayHeader}>
					<h2 className={styles.dayTitle}>一日のスケジュール</h2>
					<DinnerBadge hasDinner={member.hasDinner} />
				</div>
				{/* 1日分を1本にすると短い予定の名前が入らないので、午前と午後の2本に分ける（1時間あたりの幅が2倍になる） */}
				{HALF_DAYS.map((half) => (
					<div key={half.label} className={styles.halfDay}>
						<span className={styles.halfDayLabel}>{half.label}</span>
						<TimeBar
							events={member.events}
							from={half.from}
							to={half.to}
							tickStep={3 * 60}
							now={minutesOfDay(now)}
							selectedStart={selected?.start ?? null}
							selectCount={selected?.count ?? 0}
							onSelect={handleSelectEvent}
						/>
					</div>
				))}
				{/* 帯では短い予定の名前が入りきらないので、下に一覧でも出す */}
				{/* 行を押すと、帯の同じ予定が光る（帯を押すと、一覧の同じ行が光る） */}
				<EventList
					events={member.events}
					now={minutesOfDay(now)}
					selectedStart={selected?.start ?? null}
					onSelect={handleSelectEvent}
				/>
			</section>

			{/* 過去の連絡の検索（文字と、カレンダーで日付） */}
			<div className={styles.searchRow}>
				<IonSearchbar
					className={styles.search}
					placeholder="過去の連絡の検索"
					value={query}
					onIonInput={(event) => setQuery(event.detail.value ?? "")}
				/>
				<IonButton
					fill="clear"
					className={styles.calendarButton}
					aria-label="日付で絞り込む"
					onClick={() => setIsDateSheetOpen(true)}
				>
					<IonIcon slot="icon-only" icon={calendar} />
				</IonButton>
			</div>
			{date && (
				<IonChip className={styles.dateChip} onClick={() => setDate(null)}>
					<IonLabel>{dateLabel}の連絡だけ表示中</IonLabel>
					<IonIcon icon={close} aria-label="日付の絞り込みをやめる" />
				</IonChip>
			)}

			{/* 追加の連絡履歴（日付ごと） */}
			{/* 文字や日付で絞り込んでいるときは「2件 / 5件」、いないときは「5件」 */}
			<FoldSection
				title="追加の連絡履歴"
				onOpenChange={setIsNoticesOpen}
				count={
					keyword || date
						? `${shownNotices.length}件 / ${notices.length}件`
						: `${notices.length}件`
				}
			>
				<div className={styles.history}>
					{groups.map((group) => (
						<Fragment key={group.dateKey}>
							<p className={styles.dayLabel}>{group.label}</p>
							{group.notices.map((notice) => (
								<NoticeCard key={notice.id} notice={notice} />
							))}
						</Fragment>
					))}
					{groups.length === 0 && (
						<p className={styles.empty}>
							{notices.length === 0
								? "連絡はまだありません"
								: "見つかりませんでした"}
						</p>
					)}
				</div>
			</FoldSection>

			{/* 日付を選ぶシート */}
			<BottomSheet
				isOpen={isDateSheetOpen}
				onClose={() => setIsDateSheetOpen(false)}
				title="いつの連絡か選ぶ"
				icon={calendar}
				content={
					<IonDatetime
						className={styles.datetime}
						presentation="date"
						locale="ja-JP"
						max={toDateKey(now)}
						value={date ?? toDateKey(now)}
						onIonChange={(event) => {
							const value = event.detail.value;
							if (typeof value === "string") {
								setDate(value.slice(0, 10));
								setIsDateSheetOpen(false);
							}
						}}
					/>
				}
			>
				<IonButton
					fill="outline"
					color="medium"
					onClick={() => {
						setDate(null);
						setIsDateSheetOpen(false);
					}}
				>
					すべての日付を表示する
				</IonButton>
			</BottomSheet>
		</PageLayout>
	);
};

export default MemberDetail;

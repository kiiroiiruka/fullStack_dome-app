//全体に送った連絡の履歴（メンバーの画面・自分のスケホの画面の下）
// その人がこれまでに全体に送った連絡を、日付ごとにまとめて出す。文字と、カレンダーで選んだ日付で絞り込める
// 緑の箱は高さを決めてあり、連絡が多いときは箱の中だけスクロールする（上が一番新しく、下へスクロールすると前の連絡）
import {
	IonButton,
	IonChip,
	IonDatetime,
	IonIcon,
	IonLabel,
	IonSearchbar,
} from "@ionic/react";
import { calendar, close } from "ionicons/icons";
import { Fragment, useState } from "react";
import type { Notice } from "@/api/schedule"; //連絡1つ分の型
import FoldSection from "@/components/card/FoldSection"; //開いたり閉じたりできる枠
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import NoticeCard from "@/components/schedule/common/NoticeCard"; //連絡1つ分のカード
import { formatDayLabel, toDateKey } from "@/utils/time"; //日付の計算
import styles from "./NoticeHistory.module.css";

//型
type Props = {
	notices: Notice[]; // その人のこれまでの連絡（新しい順。上が一番新しい）
	now: Date; // 今の時刻（「今日」「昨日」の表示と、選べる日付の最後に使う）
	onOpenChange?: (isOpen: boolean) => void; // 見出しを開いたり閉じたりしたとき（既読にするかどうかに使う）
};

//関数
const NoticeHistory = ({ notices, now, onOpenChange }: Props) => {
	const [query, setQuery] = useState(""); // 検索の文字
	const [date, setDate] = useState<string | null>(null); // 日付で絞り込むとき（「2026-12-05」）
	const [isDateSheetOpen, setIsDateSheetOpen] = useState(false);

	// 文字と日付で絞り込む
	const keyword = query.trim();
	const shownNotices = notices.filter(
		(notice) =>
			notice.message.includes(keyword) &&
			(date === null || toDateKey(new Date(notice.postedAt)) === date),
	);

	// 日付ごとにまとめる（新しい順のまま。今日 → 昨日 → 12月3日… の順になる）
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
		<>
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

			{/* 全体に送った連絡の履歴（日付ごと） */}
			{/* 文字や日付で絞り込んでいるときは「2件 / 5件」、いないときは「5件」 */}
			<FoldSection
				title="全体に送った連絡の履歴"
				onOpenChange={onOpenChange}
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
		</>
	);
};

export default NoticeHistory;

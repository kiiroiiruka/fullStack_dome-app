//過去の予定変更連絡の検索（予定変更連絡の履歴のページの上）
// 文字と、カレンダーで選んだ日付で絞り込む。絞り込みそのものは filterNotices で行う
import {
	IonButton,
	IonChip,
	IonDatetime,
	IonIcon,
	IonLabel,
	IonSearchbar,
} from "@ionic/react";
import { calendar, close } from "ionicons/icons";
import { useState } from "react";
import type { Notice } from "@/api/schedule"; //連絡1つ分の型
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import { formatDayLabel, toDateKey } from "@/utils/time"; //日付の計算
import styles from "./NoticeSearch.module.css";

//型
export type NoticeFilter = {
	query: string; // 検索の文字
	date: string | null; // 日付で絞り込むとき（「2026-12-05」）
};

type Props = {
	filter: NoticeFilter;
	onChange: (filter: NoticeFilter) => void;
	now: Date; // 今の時刻（「今日」「昨日」の表示と、選べる日付の最後に使う）
};

/** 文字と日付で連絡を絞り込む */
export const filterNotices = (notices: Notice[], filter: NoticeFilter) => {
	const keyword = filter.query.trim();
	return notices.filter(
		(notice) =>
			notice.message.includes(keyword) &&
			(filter.date === null ||
				toDateKey(new Date(notice.postedAt)) === filter.date),
	);
};

/** 絞り込んでいるか */
export const isFiltering = (filter: NoticeFilter) =>
	filter.query.trim() !== "" || filter.date !== null;

//関数
const NoticeSearch = ({ filter, onChange, now }: Props) => {
	const [isDateSheetOpen, setIsDateSheetOpen] = useState(false);
	const { query, date } = filter;

	// 選んだ日付の表示（「12月3日」）
	const dateLabel = date ? formatDayLabel(new Date(`${date}T00:00`), now) : "";

	return (
		<>
			<div className={styles.searchRow}>
				<IonSearchbar
					className={styles.search}
					placeholder="過去の予定変更連絡を検索"
					value={query}
					onIonInput={(event) =>
						onChange({ ...filter, query: event.detail.value ?? "" })
					}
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
				<IonChip
					className={styles.dateChip}
					onClick={() => onChange({ ...filter, date: null })}
				>
					<IonLabel>{dateLabel}の連絡だけ表示中</IonLabel>
					<IonIcon icon={close} aria-label="日付の絞り込みをやめる" />
				</IonChip>
			)}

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
								onChange({ ...filter, date: value.slice(0, 10) });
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
						onChange({ ...filter, date: null });
						setIsDateSheetOpen(false);
					}}
				>
					すべての日付を表示する
				</IonButton>
			</BottomSheet>
		</>
	);
};

export default NoticeSearch;

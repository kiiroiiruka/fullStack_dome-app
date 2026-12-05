//自分のスケホの予定を入れる一覧（編集画面で使う）
// 1行が1つの予定。「始まる時刻」のボタンを押すとホイールで時刻を選べ、予定名は入力するか、よく使う予定名をタップして入れる
// 行は、いつも始まる時刻の早い順に並べて出す
import {
	IonButton,
	IonChip,
	IonDatetime,
	IonIcon,
	IonInput,
} from "@ionic/react";
import { add, time, trashOutline } from "ionicons/icons";
import { useState } from "react";
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import { formatMinutes, toMinutes } from "@/utils/time"; //時刻の計算
import styles from "./EventEditor.module.css";

// 予定名の最大の長さ（バックエンドと同じ）
const MAX_TITLE_LENGTH = 20;
// 時刻のホイールで選べる分（15分ごと。細かすぎると選びにくいため）
const MINUTE_VALUES = "0,15,30,45";

// 編集中の1行
export type EditRow = {
	key: string; // 行を見分けるための ID（画面の中だけで使う）
	start: string; // 始まる時刻（「06:30」）
	title: string; // 予定名
	end?: string; // 終わる時刻（前に入れてあったときだけ。この画面では変えない）
};

// 新しい行の ID を作る
let nextKey = 0;
export const newRowKey = () => `row-${nextKey++}`;

//型
type Props = {
	rows: EditRow[]; // 今の行
	onChange: (rows: EditRow[]) => void; // 行が変わったとき
	suggestions: string[]; // よく使う予定名
	invalidKeys: Set<string>; // 直してほしい行（予定名が空・同じ時刻が2つ）
};

//関数
const EventEditor = ({ rows, onChange, suggestions, invalidKeys }: Props) => {
	// 選んでいる行（よく使う予定名をタップすると、この行に入る）
	const [selectedKey, setSelectedKey] = useState<string | null>(null);
	// 時刻を選んでいる行と、ホイールで選んでいる時刻
	const [timeTarget, setTimeTarget] = useState<{
		key: string;
		start: string;
	} | null>(null);

	// 始まる時刻の早い順に並べる
	const sortedRows = [...rows].sort((a, b) => a.start.localeCompare(b.start));

	const updateRow = (key: string, change: Partial<EditRow>) =>
		onChange(
			rows.map((row) => (row.key === key ? { ...row, ...change } : row)),
		);

	// 予定を1つ足す（一番遅い予定の1時間後。空いていなければ15分ずつずらす）して、すぐ時刻を選べるようにする
	// title を渡すと、その予定名を入れた行を足す（よく使う予定名をタップしたとき）
	const addRow = (title = "") => {
		const used = new Set(rows.map((row) => row.start));
		const last = sortedRows.at(-1);
		let minutes = last
			? Math.min(toMinutes(last.start) + 60, 23 * 60 + 45)
			: 9 * 60;
		while (used.has(formatMinutes(minutes)) && minutes < 23 * 60 + 45)
			minutes += 15;
		const row: EditRow = {
			key: newRowKey(),
			start: formatMinutes(minutes),
			title,
		};
		onChange([...rows, row]);
		setSelectedKey(row.key);
		setTimeTarget({ key: row.key, start: row.start });
	};

	const removeRow = (key: string) => {
		onChange(rows.filter((row) => row.key !== key));
		if (selectedKey === key) setSelectedKey(null);
	};

	// よく使う予定名をタップしたとき：選んでいる行に入れる（選んでいなければ、新しい行として足す）
	// 入れたあとは、まだ予定名がない次の行を選ぶ（続けてタップで入れられるように）
	const applySuggestion = (title: string) => {
		const target = rows.find((row) => row.key === selectedKey);
		if (!target) {
			addRow(title);
			return;
		}
		const nextRows = rows.map((row) =>
			row.key === target.key ? { ...row, title } : row,
		);
		onChange(nextRows);
		const nextEmpty = [...nextRows]
			.sort((a, b) => a.start.localeCompare(b.start))
			.find((row) => row.title.trim() === "");
		if (nextEmpty) setSelectedKey(nextEmpty.key);
	};

	return (
		<div>
			{/* 予定の一覧 */}
			<ul className={styles.rows}>
				{sortedRows.map((row) => (
					<li
						key={row.key}
						className={[
							styles.row,
							row.key === selectedKey ? styles.selected : "",
							invalidKeys.has(row.key) ? styles.invalid : "",
						].join(" ")}
					>
						<IonButton
							fill="outline"
							className={styles.time}
							aria-label={`始まる時刻 ${row.start}（押すと変えられます）`}
							onClick={() => {
								setSelectedKey(row.key);
								setTimeTarget({ key: row.key, start: row.start });
							}}
						>
							{row.start}
						</IonButton>
						<IonInput
							className={styles.title}
							placeholder="予定名"
							aria-label={`${row.start} の予定名`}
							maxlength={MAX_TITLE_LENGTH}
							value={row.title}
							onIonFocus={() => setSelectedKey(row.key)}
							onIonInput={(event) =>
								updateRow(row.key, { title: event.detail.value ?? "" })
							}
						/>
						<IonButton
							fill="clear"
							color="medium"
							className={styles.remove}
							aria-label={`${row.start} の予定を消す`}
							onClick={() => removeRow(row.key)}
						>
							<IonIcon slot="icon-only" icon={trashOutline} />
						</IonButton>
					</li>
				))}
			</ul>
			{rows.length === 0 && (
				<p className={styles.empty}>
					「予定を追加」で、1日の予定を入れてください
				</p>
			)}

			<IonButton
				expand="block"
				fill="outline"
				className={styles.add}
				onClick={() => addRow()}
			>
				<IonIcon slot="start" icon={add} />
				予定を追加
			</IonButton>

			{/* よく使う予定名 */}
			{suggestions.length > 0 && (
				<div className={styles.suggestions}>
					<p className={styles.hint}>
						よく使う予定名（タップすると、選んでいる行に入ります）
					</p>
					<div className={styles.chips}>
						{suggestions.map((title) => (
							<IonChip
								key={title}
								className={styles.chip}
								onClick={() => applySuggestion(title)}
							>
								{title}
							</IonChip>
						))}
					</div>
				</div>
			)}

			{/* 始まる時刻を選ぶシート */}
			<BottomSheet
				isOpen={timeTarget !== null}
				onClose={() => setTimeTarget(null)}
				title="始まる時刻を選ぶ"
				icon={time}
				content={
					<IonDatetime
						className={styles.datetime}
						presentation="time"
						hourCycle="h23"
						minuteValues={MINUTE_VALUES}
						// 時刻だけを選ぶが、IonDatetime は日付つきの形で受け渡す（日付は使わない）
						value={timeTarget ? `2000-01-01T${timeTarget.start}:00` : undefined}
						onIonChange={(event) => {
							const value = event.detail.value;
							if (typeof value === "string" && timeTarget) {
								setTimeTarget({ ...timeTarget, start: value.slice(11, 16) });
							}
						}}
					/>
				}
			>
				<IonButton
					onClick={() => {
						if (timeTarget)
							updateRow(timeTarget.key, { start: timeTarget.start });
						setTimeTarget(null);
					}}
				>
					この時刻にする
				</IonButton>
				<IonButton
					fill="outline"
					color="medium"
					onClick={() => setTimeTarget(null)}
				>
					やめる
				</IonButton>
			</BottomSheet>
		</div>
	);
};

export default EventEditor;

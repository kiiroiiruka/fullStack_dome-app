//自分のスケホを入力・編集するページ（自分のスケホの画面の「編集する」を押すと開く）
// URL の day（today か tomorrow）の日の予定を、1行ずつ入れて保存する
import {
	IonButton,
	IonCheckbox,
	useIonRouter,
	useIonToast,
} from "@ionic/react";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
	fetchMySchedule,
	fetchTitleSuggestions,
	type MyDaySchedule,
	type ScheduleDay,
	saveMySchedule,
} from "@/api/schedule"; //スケホに関する API
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import DaySchedule from "@/components/schedule/common/DaySchedule"; //1日のスケジュール
import EventEditor, {
	type EditRow,
	newRowKey,
} from "@/components/schedule/mine/EventEditor"; //予定を入れる一覧
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useNow } from "@/hooks/useNow"; //今の時刻（1分ごとに更新）
import styles from "./MyScheduleEdit.module.css";

// ページ名
const TITLES: Record<ScheduleDay, string> = {
	today: "今日の予定",
	tomorrow: "明日の予定",
};

const isScheduleDay = (value: unknown): value is ScheduleDay =>
	value === "today" || value === "tomorrow";

// 直してほしい行（予定名が空・同じ時刻が2つ以上）を調べる
const findInvalidKeys = (rows: EditRow[]): Set<string> => {
	const countByStart = new Map<string, number>();
	for (const row of rows) {
		countByStart.set(row.start, (countByStart.get(row.start) ?? 0) + 1);
	}
	return new Set(
		rows
			.filter(
				(row) =>
					row.title.trim() === "" || (countByStart.get(row.start) ?? 0) > 1,
			)
			.map((row) => row.key),
	);
};

const MyScheduleEdit = () => {
	const { day } = useParams();
	const [schedule, setSchedule] = useState<MyDaySchedule | null>(null);
	const [suggestions, setSuggestions] = useState<string[]>([]);
	const [rows, setRows] = useState<EditRow[]>([]);
	const [hasDinner, setHasDinner] = useState(true); // 寮で夕飯を食べるかどうか（「食べない」にチェックしたら false）
	const [error, setError] = useState<string | null>(null);
	// 保存を押したあとだけ、直してほしい行を赤くする（入力の途中で赤くならないように）
	const [showErrors, setShowErrors] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const now = useNow();
	const router = useIonRouter();
	const [presentToast] = useIonToast();

	const load = useCallback(async () => {
		if (!isScheduleDay(day)) {
			setError("ページが見つかりません");
			return;
		}
		setError(null);
		try {
			const [loaded, titles] = await Promise.all([
				fetchMySchedule(day),
				fetchTitleSuggestions(),
			]);
			setSchedule(loaded);
			setHasDinner(loaded.hasDinner);
			setSuggestions(titles);
			setRows(loaded.events.map((event) => ({ ...event, key: newRowKey() })));
		} catch {
			setError("予定の読み込みに失敗しました");
		}
	}, [day]);

	useEffect(() => {
		load();
	}, [load]);

	const invalidKeys = findInvalidKeys(rows);
	// 上の帯の見本：直してほしい行は除いて、今の入力を出す
	const previewEvents = rows
		.filter((row) => !invalidKeys.has(row.key))
		.map(({ key: _key, ...event }) => event);

	const save = async () => {
		if (!isScheduleDay(day) || isSaving) return;
		if (invalidKeys.size > 0) {
			setShowErrors(true);
			presentToast({
				message: "赤い行を直してください（予定名が空・同じ時刻の予定が2つ）",
				duration: 2500,
				color: "danger",
			});
			return;
		}
		setIsSaving(true);
		try {
			await saveMySchedule(
				day,
				rows.map(({ key: _key, ...event }) => event),
				hasDinner,
			);
			presentToast({
				message: "保存しました",
				duration: 2000,
				color: "success",
			});
			router.goBack();
		} catch (e) {
			presentToast({
				message: e instanceof Error ? e.message : "保存に失敗しました",
				duration: 2500,
				color: "danger",
			});
		} finally {
			setIsSaving(false);
		}
	};

	const title = isScheduleDay(day) ? TITLES[day] : "";

	return (
		<PageLayout
			title={title}
			backHref="/tabs/schedule/mine"
			footer={
				schedule && (
					<IonButton
						expand="block"
						className={styles.save}
						disabled={rows.length === 0 || isSaving}
						onClick={save}
					>
						{isSaving ? "保存中…" : "保存する"}
					</IonButton>
				)
			}
		>
			{schedule === null ? (
				<LoadStatus error={error} onRetry={load} />
			) : (
				<>
					{/* 入れている予定が、帯ではどう見えるか */}
					<DaySchedule
						events={previewEvents}
						hasDinner={hasDinner}
						now={day === "today" ? now : null}
						showList={false}
					/>
					{/* 夕飯がいらない日だけチェックを入れる（入れなければ「有り」。入力していない人も食べる扱いで、食当が人数を数える） */}
					<IonCheckbox
						className={styles.dinner}
						labelPlacement="end"
						justify="start"
						checked={!hasDinner}
						onIonChange={(event) => setHasDinner(!event.detail.checked)}
					>
						{day === "tomorrow" ? "明日" : "今日"}は寮で夕飯を食べない
					</IonCheckbox>
					<p className={styles.help}>
						始まる時刻だけ入れれば、次の予定が始まるまで続きます
					</p>
					<EventEditor
						rows={rows}
						onChange={setRows}
						suggestions={suggestions}
						invalidKeys={showErrors ? invalidKeys : new Set()}
					/>
				</>
			)}
		</PageLayout>
	);
};

export default MyScheduleEdit;

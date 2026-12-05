//公的な予定表のページ（スケホの上のメニュー「公的な予定表」を押すと開く）
// カレンダーアプリのように、カレンダーで日を選ぶと、その日の予定を時刻つきで下に出す
// 同時に1人しか編集できない（担当表と同じ EditLock を使う）
// 「編集する」を押すと、予定を入れたり消したりできる。「編集を終える」か、画面を離れると、ほかの人が編集できるようになる
import {
	useIonAlert,
	useIonToast,
	useIonViewWillEnter,
	useIonViewWillLeave,
} from "@ionic/react";
import { useEffect, useRef, useState } from "react";
import {
	addPublicEvent,
	deletePublicEvent,
	fetchPublicEvents,
	fetchPublicScheduleEditor,
	finishPublicScheduleEdit,
	markPublicEventsSeen,
	type PublicEvent,
	type PublicEventInput,
	type PublicScheduleEditor,
	startPublicScheduleEdit,
} from "@/api/publicSchedule"; //公的な予定表に関する API
import EditLock from "@/components/edit/EditLock"; //今編集している人と編集ボタン
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import PublicCalendar from "@/components/schedule/public/PublicCalendar"; //予定表のカレンダー
import PublicDayEvents from "@/components/schedule/public/PublicDayEvents"; //選んだ日の予定の一覧
import PublicEventForm from "@/components/schedule/public/PublicEventForm"; //予定を入れる欄
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useMarkSeen } from "@/hooks/useMarkSeen"; //「新着」を見たことにする
import { toDateKey } from "@/utils/time"; //日付を「2026-12-05」にする
import styles from "./PublicSchedule.module.css";

const PublicSchedule = () => {
	// 表示している年と月（最初は今月）
	const [shownMonth, setShownMonth] = useState(() => {
		const now = new Date();
		return { year: now.getFullYear(), month: now.getMonth() + 1 };
	});
	// カレンダーで選んでいる日（最初は今日）
	const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
	// 表示している月の予定
	const [events, setEvents] = useState<PublicEvent[]>([]);
	const [isLoadingEvents, setIsLoadingEvents] = useState(true);
	// 今編集している人（undefined：まだ確認中）
	const [editor, setEditor] = useState<PublicScheduleEditor | undefined>(
		undefined,
	);
	const [error, setError] = useState<string | null>(null);
	const [presentToast] = useIonToast();
	const [presentAlert] = useIonAlert();
	const isEditing = editor?.isMine ?? false;

	const showError = (e: unknown, fallback: string) =>
		presentToast({
			message: e instanceof Error ? e.message : fallback,
			duration: 2500,
			color: "danger",
		});

	// 表示する月が変わるたびに、その月の予定を取ってくる
	useEffect(() => {
		let ignore = false; // 読み込み中に月を切り替えたら、古い結果は使わない
		setIsLoadingEvents(true);
		fetchPublicEvents(shownMonth.year, shownMonth.month)
			.then((result) => {
				if (!ignore) setEvents(result);
			})
			.catch(() => {
				if (!ignore) setError("予定表の読み込みに失敗しました");
			})
			.finally(() => {
				if (!ignore) setIsLoadingEvents(false);
			});
		return () => {
			ignore = true;
		};
	}, [shownMonth]);

	// 月を切り替えたら、その月の日を選ぶ（今日がある月なら今日、ほかの月なら1日）
	const changeMonth = (year: number, month: number) => {
		setShownMonth({ year, month });
		const today = new Date();
		const isThisMonth =
			today.getFullYear() === year && today.getMonth() + 1 === month;
		setSelectedDate(
			isThisMonth ? toDateKey(today) : toDateKey(new Date(year, month - 1, 1)),
		);
	};

	// 画面を開くたびに、今編集している人を確認する
	const loadEditor = async () => {
		setError(null);
		try {
			setEditor(await fetchPublicScheduleEditor());
		} catch {
			setError("予定表の読み込みに失敗しました");
		}
	};
	useIonViewWillEnter(() => {
		loadEditor();
	});

	// 失敗したときに「もう一度読み込む」で読み込み直す（月を同じ値で入れ直すと、予定も読み込み直す）
	const handleRetry = () => {
		setEditor(undefined);
		loadEditor();
		setShownMonth((prev) => ({ ...prev }));
	};

	// 「新着」が画面に出たら、見たことをバックエンドに知らせる。印は画面を離れるときに消す
	const seenIds = useMarkSeen(
		events.filter((e) => e.isNew).map((e) => e.id),
		markPublicEventsSeen,
	);

	// 画面を離れるときは、編集を終える（ずっと自分が編集中のままにならないように）
	const isEditingRef = useRef(isEditing);
	isEditingRef.current = isEditing;
	useIonViewWillLeave(() => {
		setEvents((prev) =>
			prev.map((e) => (seenIds.has(e.id) ? { ...e, isNew: false } : e)),
		);
		if (isEditingRef.current) {
			finishPublicScheduleEdit().catch(() => {});
			setEditor({ editorName: null, isMine: false });
		}
	});

	// 編集を始める（ほかの人が先に始めていたら、その人の名前を出す）
	const startEdit = async () => {
		try {
			setEditor(await startPublicScheduleEdit());
		} catch (e) {
			showError(e, "編集を始められませんでした");
			loadEditor();
		}
	};

	// 編集を終える
	const finishEdit = async () => {
		try {
			await finishPublicScheduleEdit();
			setEditor({ editorName: null, isMine: false });
			presentToast({
				message: "編集を終えました",
				duration: 2000,
				color: "success",
			});
		} catch (e) {
			showError(e, "編集を終えられませんでした");
		}
	};

	// 予定を入れる（表示している月にかかる予定なら、一覧に足す）
	const add = async (input: PublicEventInput): Promise<boolean> => {
		try {
			const event = await addPublicEvent(input);
			const monthKey = `${shownMonth.year}-${String(shownMonth.month).padStart(2, "0")}`;
			if (
				event.startDate.slice(0, 7) <= monthKey &&
				monthKey <= event.endDate.slice(0, 7)
			) {
				setEvents((prev) => [...prev, event]);
			}
			presentToast({
				message: `「${event.title}」を入れました`,
				duration: 2000,
				color: "success",
			});
			return true;
		} catch (e) {
			showError(e, "予定を入れられませんでした");
			return false;
		}
	};

	// 予定を消す（押しまちがいでないか確かめる）
	const remove = (event: PublicEvent) =>
		presentAlert({
			header: "予定を消しますか？",
			message: `「${event.title}」を消します`,
			buttons: [
				{ text: "やめる", role: "cancel" },
				{
					text: "消す",
					role: "destructive",
					handler: async () => {
						try {
							await deletePublicEvent(event.id);
							setEvents((prev) => prev.filter((e) => e.id !== event.id));
						} catch (e) {
							showError(e, "予定を消せませんでした");
						}
					},
				},
			],
		});

	return (
		<PageLayout title="" backHref="/tabs/schedule">
			{error || editor === undefined ? (
				// 読み込み中、または失敗したとき（失敗したら、もう一度読み込むボタンを出す）
				<LoadStatus error={error} onRetry={handleRetry} />
			) : (
				<div className={styles.page}>
					<EditLock
						editorName={editor.editorName}
						isMine={isEditing}
						onEdit={startEdit}
						onFinish={finishEdit}
					>
						<PublicCalendar
							year={shownMonth.year}
							month={shownMonth.month}
							events={events}
							isLoading={isLoadingEvents}
							onChangeMonth={changeMonth}
							selectedDate={selectedDate}
							onSelectDay={setSelectedDate}
						/>
						{/* 選んだ日の予定（時刻つき） */}
						<PublicDayEvents
							dateKey={selectedDate}
							events={events}
							isEditing={isEditing}
							onDelete={remove}
						/>
						{isEditing && (
							<PublicEventForm
								dateKey={selectedDate}
								events={events}
								onAdd={add}
							/>
						)}
					</EditLock>
				</div>
			)}
		</PageLayout>
	);
};

export default PublicSchedule;

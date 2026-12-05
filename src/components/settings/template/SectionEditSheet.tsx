//原稿の項目を追加・編集するシート（項目の名前・司会が読む文・タイマー）
// タイマーは「分」を入れて「追加」を押すと並ぶ（3つまで）。会の画面で、項目の下にタイマーのボタンが出る
import { IonButton, IonIcon, IonInput, IonTextarea } from "@ionic/react";
import { close, documentText, timer } from "ionicons/icons";
import { useState } from "react";
import {
	MAX_SECTION_BODY_LENGTH,
	MAX_SECTION_TIMERS,
	MAX_SECTION_TITLE_LENGTH,
	MAX_TIMER_MINUTES,
	type ManuscriptSection,
} from "@/api/hostTemplate"; //原稿の型と、文字数などの上限
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import { useOnOpen } from "@/hooks/useOnOpen"; //シートが開いた瞬間に中身を入れ直す
import styles from "./Template.module.css";

// 保存するときに渡すもの
export type SectionChanges = Pick<
	ManuscriptSection,
	"title" | "body" | "timers"
>;

//型
type Props = {
	isOpen: boolean;
	section: ManuscriptSection | null; // 編集する項目（null なら新しく追加する）
	onClose: () => void;
	onSave: (changes: SectionChanges) => void; // 「保存」を押したとき
};

//関数
const SectionEditSheet = ({ isOpen, section, onClose, onSave }: Props) => {
	const [title, setTitle] = useState("");
	const [body, setBody] = useState("");
	const [timers, setTimers] = useState<number[]>([]);
	const [minutesText, setMinutesText] = useState(""); // タイマーの分の入力欄

	// シートを開いた瞬間に、編集する項目の中身を入れる（追加のときは空）
	useOnOpen(isOpen, () => {
		setTitle(section?.title ?? "");
		setBody(section?.body ?? "");
		setTimers(section?.timers ?? []);
		setMinutesText("");
	});

	const canSave = title.trim() !== "";
	const minutes = Number(minutesText);
	const canAddTimer =
		timers.length < MAX_SECTION_TIMERS &&
		Number.isInteger(minutes) &&
		minutes >= 1 &&
		minutes <= MAX_TIMER_MINUTES;

	const addTimer = () => {
		setTimers([...timers, minutes]);
		setMinutesText("");
	};

	return (
		<BottomSheet
			isOpen={isOpen}
			onClose={onClose}
			title={section ? "項目を編集" : "項目を追加"}
			icon={documentText}
			content={
				<div className={styles.sheetFields}>
					<div className={styles.field}>
						<span className={styles.fieldLabel}>項目の名前</span>
						<InputBox>
							<IonInput
								aria-label="項目の名前"
								value={title}
								placeholder="例：黙祷"
								maxlength={MAX_SECTION_TITLE_LENGTH}
								onIonInput={(event) => setTitle(event.detail.value ?? "")}
							/>
						</InputBox>
					</div>
					<div className={styles.field}>
						<span className={styles.fieldLabel}>司会が読む文</span>
						<InputBox>
							<IonTextarea
								aria-label="司会が読む文"
								value={body}
								placeholder="例：ただいまより祈祷会を始めます。"
								rows={6}
								maxlength={MAX_SECTION_BODY_LENGTH}
								onIonInput={(event) => setBody(event.detail.value ?? "")}
							/>
						</InputBox>
					</div>
					<div className={styles.field}>
						<span className={styles.fieldLabel}>
							タイマー（{MAX_SECTION_TIMERS}つまで）
						</span>
						{timers.length > 0 && (
							<div className={styles.timerChips}>
								{timers.map((m, index) => (
									<span
										// biome-ignore lint/suspicious/noArrayIndexKey: 同じ分のタイマーが2つあることもあり、中に状態を持たない表示だけなので、順番を key にする
										key={`timer-${index}-${m}`}
										className={styles.timerChip}
									>
										<IonIcon icon={timer} aria-hidden="true" />
										{m}分
										<button
											type="button"
											className={styles.timerChipRemove}
											aria-label={`${m}分のタイマーを消す`}
											onClick={() =>
												setTimers(timers.filter((_, i) => i !== index))
											}
										>
											<IonIcon icon={close} aria-hidden="true" />
										</button>
									</span>
								))}
							</div>
						)}
						<div className={styles.timerInputRow}>
							<InputBox>
								<IonInput
									aria-label="タイマーの分"
									type="number"
									inputmode="numeric"
									value={minutesText}
									placeholder="例：3"
									min={1}
									max={MAX_TIMER_MINUTES}
									disabled={timers.length >= MAX_SECTION_TIMERS}
									onIonInput={(event) =>
										setMinutesText(event.detail.value ?? "")
									}
								/>
							</InputBox>
							<span className={styles.timerUnit}>分</span>
							<IonButton
								fill="outline"
								color="success"
								disabled={!canAddTimer}
								onClick={addTimer}
							>
								追加
							</IonButton>
						</div>
					</div>
				</div>
			}
		>
			<IonButton
				disabled={!canSave}
				onClick={() => onSave({ title: title.trim(), body, timers })}
			>
				保存
			</IonButton>
			<IonButton fill="outline" color="medium" onClick={onClose}>
				やめる
			</IonButton>
		</BottomSheet>
	);
};

export default SectionEditSheet;

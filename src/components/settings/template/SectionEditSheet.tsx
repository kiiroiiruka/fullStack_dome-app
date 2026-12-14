//原稿の項目を追加・編集するシート（項目の名前・文・画像・タイマー）
// 司会の原稿と、担当テンプレ（米茶ポレなど）の作業内容で使う。文の見出しなどの言葉は、使う側が labels で変えられる
// 画像は1枚まで。「写真を選ぶ」で端末の写真を選ぶ（大きい写真は小さくしてから入れる）
// タイマーは「分」を入れて「追加」を押すと並ぶ（3つまで）。会の画面で、項目の下にタイマーのボタンが出る
import {
	IonButton,
	IonIcon,
	IonInput,
	IonTextarea,
	useIonToast,
} from "@ionic/react";
import {
	close,
	documentText,
	image as imageIcon,
	timer,
	trash,
} from "ionicons/icons";
import { useRef, useState } from "react";
import {
	MAX_SECTION_BODY_LENGTH,
	MAX_SECTION_TIMERS,
	MAX_SECTION_TITLE_LENGTH,
	MAX_TIMER_MINUTES,
	type ManuscriptSection,
} from "@/api/manuscript"; //原稿の型と、文字数などの上限
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import { useOnOpen } from "@/hooks/useOnOpen"; //シートが開いた瞬間に中身を入れ直す
import { resizeImage } from "@/utils/image"; //画像を小さくする
import styles from "./Template.module.css";

// 保存するときに渡すもの
export type SectionChanges = Pick<
	ManuscriptSection,
	"title" | "body" | "imageUrl" | "timers"
>;

// シートに出す言葉（司会の原稿と作業内容で変える）
export type SectionLabels = {
	titlePlaceholder: string; // 項目の名前の例
	body: string; // 文の見出し
	bodyPlaceholder: string; // 文の例
};

// 何も渡さないときは、司会の原稿の言葉にする
export const MANUSCRIPT_LABELS: SectionLabels = {
	titlePlaceholder: "例：黙祷",
	body: "司会が読む文",
	bodyPlaceholder: "例：ただいまより祈祷会を始めます。",
};

//型
type Props = {
	isOpen: boolean;
	section: ManuscriptSection | null; // 編集する項目（null なら新しく追加する）
	labels?: SectionLabels; // シートに出す言葉
	onClose: () => void;
	onSave: (changes: SectionChanges) => void; // 「保存」を押したとき
};

//関数
const SectionEditSheet = ({
	isOpen,
	section,
	labels = MANUSCRIPT_LABELS,
	onClose,
	onSave,
}: Props) => {
	const [title, setTitle] = useState("");
	const [body, setBody] = useState("");
	const [imageUrl, setImageUrl] = useState<string | null>(null);
	const [isLoadingImage, setIsLoadingImage] = useState(false);
	const [timers, setTimers] = useState<number[]>([]);
	const [minutesText, setMinutesText] = useState(""); // タイマーの分の入力欄
	const inputRef = useRef<HTMLInputElement>(null);
	const [presentToast] = useIonToast();

	// シートを開いた瞬間に、編集する項目の中身を入れる（追加のときは空）
	useOnOpen(isOpen, () => {
		setTitle(section?.title ?? "");
		setBody(section?.body ?? "");
		setImageUrl(section?.imageUrl ?? null);
		setTimers(section?.timers ?? []);
		setMinutesText("");
	});

	// 写真を選んだとき：小さくしてから入れる（前の画像があれば入れ替える）
	const handleFile = async (file: File | undefined) => {
		if (!file) return;
		setIsLoadingImage(true);
		try {
			setImageUrl(await resizeImage(file));
		} catch {
			presentToast({
				message: "画像を読み込めませんでした",
				duration: 2000,
				color: "danger",
			});
		} finally {
			setIsLoadingImage(false);
			if (inputRef.current) inputRef.current.value = ""; // 同じ写真をもう一度選べるようにする
		}
	};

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
								placeholder={labels.titlePlaceholder}
								maxlength={MAX_SECTION_TITLE_LENGTH}
								onIonInput={(event) => setTitle(event.detail.value ?? "")}
							/>
						</InputBox>
					</div>
					<div className={styles.field}>
						<span className={styles.fieldLabel}>{labels.body}</span>
						<InputBox>
							<IonTextarea
								aria-label={labels.body}
								value={body}
								placeholder={labels.bodyPlaceholder}
								rows={6}
								maxlength={MAX_SECTION_BODY_LENGTH}
								onIonInput={(event) => setBody(event.detail.value ?? "")}
							/>
						</InputBox>
					</div>
					<div className={styles.field}>
						<span className={styles.fieldLabel}>画像（1枚まで）</span>
						{imageUrl && (
							<div className={styles.sectionImageRow}>
								<img
									src={imageUrl}
									alt={`${title || "項目"}の画像`}
									className={styles.sectionThumb}
								/>
								<IonButton
									fill="clear"
									color="danger"
									className={styles.inlineButton}
									onClick={() => setImageUrl(null)}
								>
									<IonIcon slot="start" icon={trash} aria-hidden="true" />
									画像を消す
								</IonButton>
							</div>
						)}
						{/* 端末の写真を選ぶ欄（見えないようにして、下のボタンから開く） */}
						<input
							ref={inputRef}
							type="file"
							accept="image/*"
							hidden
							onChange={(event) => handleFile(event.target.files?.[0])}
						/>
						<IonButton
							fill="outline"
							color="success"
							disabled={isLoadingImage}
							onClick={() => inputRef.current?.click()}
						>
							<IonIcon slot="start" icon={imageIcon} aria-hidden="true" />
							{isLoadingImage
								? "読み込み中…"
								: imageUrl
									? "写真を変える"
									: "写真を選ぶ"}
						</IonButton>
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
				disabled={!canSave || isLoadingImage}
				onClick={() => onSave({ title: title.trim(), body, imageUrl, timers })}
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

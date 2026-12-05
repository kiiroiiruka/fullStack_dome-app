//作業内容の画像の設定（担当テンプレの「作業内容を見る」で出す画像）
// 「写真を追加」で端末の写真を選ぶ（何枚でも。大きい写真は小さくしてから入れる）
// 画像ごとに説明を入れられる。並べ替えは上下の矢印、削除はごみ箱
import { IonButton, IonIcon, IonInput, useIonToast } from "@ionic/react";
import { arrowDown, arrowUp, image as imageIcon, trash } from "ionicons/icons";
import { useRef, useState } from "react";
import type { WorkImage } from "@/api/duty"; //作業内容の画像の型
import { MAX_CAPTION_LENGTH, MAX_WORK_IMAGES } from "@/api/dutyTemplate"; //説明の長さと枚数の上限
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import { resizeImage } from "@/utils/image"; //画像を小さくする
import styles from "./Template.module.css";

//型
type Props = {
	images: WorkImage[];
	disabled?: boolean; // true なら変えられない（代表者ではないとき）
	onChange: (images: WorkImage[]) => void;
};

//関数
const WorkImagesEditor = ({ images, disabled, onChange }: Props) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isAdding, setIsAdding] = useState(false);
	const [presentToast] = useIonToast();

	// 写真を選んだとき：小さくしてから後ろに足す（上限を超える分は足さない）
	const handleFiles = async (files: FileList | null) => {
		if (!files || files.length === 0) return;
		const room = MAX_WORK_IMAGES - images.length;
		const picked = Array.from(files).slice(0, Math.max(room, 0));
		if (files.length > room) {
			presentToast({
				message: `画像は${MAX_WORK_IMAGES}枚までです`,
				duration: 2000,
				color: "medium",
			});
		}
		setIsAdding(true);
		try {
			const added = await Promise.all(
				picked.map(async (file, i) => ({
					id: `img-${Date.now()}-${i}`,
					url: await resizeImage(file),
					caption: "",
				})),
			);
			onChange([...images, ...added]);
		} catch {
			presentToast({
				message: "画像を読み込めませんでした",
				duration: 2000,
				color: "danger",
			});
		} finally {
			setIsAdding(false);
			if (inputRef.current) inputRef.current.value = ""; // 同じ写真をもう一度選べるようにする
		}
	};

	// 画像を上（-1）か下（+1）に動かす
	const move = (index: number, step: -1 | 1) => {
		const next = [...images];
		const [moved] = next.splice(index, 1);
		next.splice(index + step, 0, moved);
		onChange(next);
	};

	return (
		<div>
			{images.length === 0 && (
				<p className={styles.undecided}>まだ画像がありません</p>
			)}
			<div className={styles.workImages}>
				{images.map((image, index) => (
					<div key={image.id} className={styles.workImage}>
						<img
							src={image.url}
							alt={image.caption || `作業内容の画像 ${index + 1}`}
							className={styles.workThumb}
						/>
						<div className={styles.workImageBody}>
							<InputBox>
								<IonInput
									aria-label={`画像 ${index + 1} の説明`}
									value={image.caption}
									placeholder="説明（なくてもいい）"
									maxlength={MAX_CAPTION_LENGTH}
									disabled={disabled}
									onIonInput={(event) =>
										onChange(
											images.map((img) =>
												img.id === image.id
													? { ...img, caption: event.detail.value ?? "" }
													: img,
											),
										)
									}
								/>
							</InputBox>
							{!disabled && (
								<div className={styles.stepActions}>
									<IonButton
										fill="clear"
										size="small"
										color="medium"
										disabled={index === 0}
										aria-label={`画像 ${index + 1} を上へ`}
										onClick={() => move(index, -1)}
									>
										<IonIcon slot="icon-only" icon={arrowUp} />
									</IonButton>
									<IonButton
										fill="clear"
										size="small"
										color="medium"
										disabled={index === images.length - 1}
										aria-label={`画像 ${index + 1} を下へ`}
										onClick={() => move(index, 1)}
									>
										<IonIcon slot="icon-only" icon={arrowDown} />
									</IonButton>
									<IonButton
										fill="clear"
										size="small"
										color="danger"
										aria-label={`画像 ${index + 1} を削除する`}
										onClick={() =>
											onChange(images.filter((img) => img.id !== image.id))
										}
									>
										<IonIcon slot="icon-only" icon={trash} />
									</IonButton>
								</div>
							)}
						</div>
					</div>
				))}
			</div>
			{!disabled && (
				<>
					{/* 端末の写真を選ぶ欄（見えないようにして、下のボタンから開く） */}
					<input
						ref={inputRef}
						type="file"
						accept="image/*"
						multiple
						hidden
						onChange={(event) => handleFiles(event.target.files)}
					/>
					<IonButton
						fill="outline"
						className={styles.pickButton}
						disabled={isAdding || images.length >= MAX_WORK_IMAGES}
						onClick={() => inputRef.current?.click()}
					>
						<IonIcon slot="start" icon={imageIcon} aria-hidden="true" />
						{isAdding ? "読み込み中…" : "写真を追加"}
					</IonButton>
				</>
			)}
		</div>
	);
};

export default WorkImagesEditor;

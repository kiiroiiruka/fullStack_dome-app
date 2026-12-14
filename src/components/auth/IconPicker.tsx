//アイコンを選ぶ（真ん中に丸いアイコン、右下にカメラの印、下に「写真を変更」。どちらを押しても端末の写真を選べる）
// アカウント作成・ホーム作成・個人アカウントの編集で使う
// 選んだ写真は小さくしてから渡す（送る量を減らすため）
import { IonIcon, useIonToast } from "@ionic/react";
import { camera } from "ionicons/icons";
import { useRef } from "react";
import type { Gender } from "@/api/auth";
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import { resizeImage } from "@/utils/image"; //画像を小さくする
import styles from "./IconPicker.module.css";

const ICON_SIZE = 400; // アイコンの長い辺の大きさ（ピクセル）

//型
type Props = {
	name: string; // 誰のアイコンか（画像の説明に使う）
	iconUrl: string | null; // 今のアイコン（なければ null）
	gender?: Gender | null; // 性別（枠の色に使う。ホームのアイコンなど、人でないときは省略）
	onChange: (iconUrl: string) => void;
};

//関数
const IconPicker = ({ name, iconUrl, gender = null, onChange }: Props) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const [presentToast] = useIonToast();

	const handleFile = async (file: File | undefined) => {
		if (!file) return;
		try {
			onChange(await resizeImage(file, ICON_SIZE));
		} catch {
			presentToast({
				message: "画像を読み込めませんでした",
				duration: 2500,
				color: "danger",
			});
		}
	};

	return (
		<div className={styles.picker}>
			{/* アイコンそのものも押せる（右下のカメラの印で、押すと写真を選べるとわかるようにする） */}
			<button
				type="button"
				className={styles.avatarButton}
				aria-label="アイコンの写真を変更"
				onClick={() => inputRef.current?.click()}
			>
				<MemberAvatar
					name={name}
					iconUrl={iconUrl}
					gender={gender}
					size="large"
				/>
				<span className={styles.cameraBadge} aria-hidden="true">
					<IonIcon icon={camera} />
				</span>
			</button>
			<button
				type="button"
				className={styles.changeText}
				onClick={() => inputRef.current?.click()}
			>
				写真を変更
			</button>
			<input
				ref={inputRef}
				type="file"
				accept="image/*"
				hidden
				onChange={(event) => {
					handleFile(event.target.files?.[0]);
					event.target.value = ""; // 同じ写真をもう一度選んでも動くように
				}}
			/>
		</div>
	);
};

export default IconPicker;

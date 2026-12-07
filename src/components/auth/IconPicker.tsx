//アイコンを選ぶ（丸いアイコンと「変更する」ボタン。押すと端末の写真を選べる）
// 選んだ写真は小さくしてから渡す（送る量を減らすため）
import { IonButton, useIonToast } from "@ionic/react";
import { useRef } from "react";
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import { resizeImage } from "@/utils/image"; //画像を小さくする
import styles from "./IconPicker.module.css";

const ICON_SIZE = 400; // アイコンの長い辺の大きさ（ピクセル）

//型
type Props = {
	name: string; // 誰のアイコンか（画像の説明に使う）
	iconUrl: string | null; // 今のアイコン（なければ null）
	onChange: (iconUrl: string) => void;
};

//関数
const IconPicker = ({ name, iconUrl, onChange }: Props) => {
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
			<MemberAvatar name={name} iconUrl={iconUrl} size="large" />
			<IonButton
				color="success"
				size="small"
				onClick={() => inputRef.current?.click()}
			>
				変更する
			</IonButton>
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

//入力欄の枠（白い背景に灰色の線の、角の丸い箱）。中に IonInput・IonTextarea を入れて使う
// Ionic の入力欄は中の余白が効かないので、外側のこの箱に余白を付ける
// 横に並べたときは、残りの幅いっぱいに広がる
import type { ReactNode } from "react";
import styles from "./InputBox.module.css";

//型
type Props = {
	children: ReactNode; // 中に入れる入力欄
};

//関数
const InputBox = ({ children }: Props) => (
	<div className={styles.box}>{children}</div>
);

export default InputBox;

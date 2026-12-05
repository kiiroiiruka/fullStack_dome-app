//「新着」の赤い丸（カードの右上に少しはみ出して出す）
//
// 使い方：カードを NewBadge.wrapper の枠で囲み、その中にカードとこの印を並べる
//   <div className={newBadgeStyles.wrapper}>
//     <カード />
//     {isNew && <NewBadge />}
//   </div>
// カード（IonCard や開閉の枠）の中に置くと、はみ出した部分が切れるので、カードの外に置く
import styles from "./NewBadge.module.css";

/** 印の位置の基準になる枠（カードとこの印を囲む） */
export const newBadgeStyles = styles;

const NewBadge = () => <span className={styles.badge}>新着</span>;

export default NewBadge;

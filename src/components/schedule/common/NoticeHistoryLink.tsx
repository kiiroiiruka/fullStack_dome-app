//「〇〇の予定変更連絡の履歴」のボタン（メンバーの画面・自分のスケホの画面の下）
// 〇〇には、自分のスケホでは「自分」、メンバーの画面では「この人」が入る（名前は画面の上に大きく出ているので、くり返さない）
// 押すと、全体に送った連絡を LINE のトーク画面のように見るページ（pages/schedule/NoticeTalk.tsx）を開く
// 右に件数、右上にまだ読んでいない連絡の数を赤い丸で出す
import { IonItem, IonLabel } from "@ionic/react";
import styles from "./NoticeHistoryLink.module.css";

//型
type Props = {
	ownerName: string; // 誰の連絡か（自分のスケホでは「自分」、メンバーの画面では「この人」）
	href: string; // 開くページ
	count: number; // 連絡の件数
	newCount?: number; // まだ読んでいない連絡の数（0 や省略なら出さない）
};

//関数
const NoticeHistoryLink = ({ ownerName, href, count, newCount = 0 }: Props) => {
	return (
		<div className={styles.wrapper}>
			<IonItem
				button
				detail
				routerLink={href}
				lines="none"
				className={styles.link}
			>
				<IonLabel className={styles.title}>
					{ownerName}の予定変更連絡の履歴
				</IonLabel>
				<span slot="end" className={styles.count}>
					{count}件
				</span>
			</IonItem>
			{newCount > 0 && (
				<span className={styles.newBadge}>
					<span aria-hidden="true">{newCount}</span>
					{/* 読み上げ用（画面には出さない） */}
					<span className={styles.visuallyHidden}>新着{newCount}件</span>
				</span>
			)}
		</div>
	);
};

export default NoticeHistoryLink;

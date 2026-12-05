//開いたり閉じたりできる見出し付きの枠（スケホの「今日のみんなの予定」など）
// 見出しを押すと、中身が開いたり閉じたりする。最初は開いている
// 見出しの右に、件数（「8人」「3件」など）を小さく出せる。閉じていても見える
// 閉じているときは、見出しの箱の右上に新着の件数を赤い丸で出せる（スケホの上のメニューと同じ印）
// 開いているときは、中のカードそれぞれに「新着」の印が付くので、赤い丸は出さない
import {
	IonAccordion,
	IonAccordionGroup,
	IonItem,
	IonLabel,
} from "@ionic/react";
import { type ReactNode, useState } from "react";
import styles from "./FoldSection.module.css";

//型
type Props = {
	title: string; // 見出しの文字
	count?: string; // 見出しの右に出す件数（「8人」「3人 / 8人」など。なければ出さない）
	newCount?: number; // 閉じているときに、見出しの右上の赤い丸に出す新着の件数（0 や省略なら出さない）
	onOpenChange?: (isOpen: boolean) => void; // 開いたり閉じたりしたとき（中身を見ているかを知りたいときに使う）
	children: ReactNode; // 中身
};

//関数
const FoldSection = ({
	title,
	count,
	newCount = 0,
	onOpenChange,
	children,
}: Props) => {
	const [isOpen, setIsOpen] = useState(true); // 最初は開いている

	return (
		// 赤い丸は見出しの箱の外へ少しはみ出すので、開閉の枠（はみ出すと切れる）の外に置く
		<div className={styles.wrapper}>
			<IonAccordionGroup
				value="content"
				className={styles.group}
				onIonChange={(event) => {
					// 中身の入力欄などの変化も伝わってくるので、この枠そのものの開閉だけを見る
					if (event.target !== event.currentTarget) return;
					const open = event.detail.value === "content";
					setIsOpen(open);
					onOpenChange?.(open);
				}}
			>
				<IonAccordion value="content" className={styles.accordion}>
					<IonItem slot="header" lines="none" className={styles.header}>
						<IonLabel className={styles.title}>{title}</IonLabel>
						{count && (
							<span slot="end" className={styles.count}>
								{count}
							</span>
						)}
					</IonItem>
					<div slot="content" className={styles.content}>
						{children}
					</div>
				</IonAccordion>
			</IonAccordionGroup>
			{!isOpen && newCount > 0 && (
				<span className={styles.newBadge}>
					<span aria-hidden="true">{newCount}</span>
					{/* 読み上げ用（画面には出さない） */}
					<span className={styles.visuallyHidden}>新着{newCount}件</span>
				</span>
			)}
		</div>
	);
};

export default FoldSection;

//「行ってきますの人」「おかえりなさいの人」の1つ分（見出し・「＋」ボタン・一覧）
// 見出しの右の「＋」で追加する
// 1件ずつ、上に期間（「12/1〜1/4」）を出してからカードを出す
// 一覧は枠で囲み、高さを決めておく。3件目くらいからは枠の中だけスクロールする（画面1つに収まるように）
// ※終わりの日を過ぎたものは、バックエンドが返さないので出ない
import { IonButton, IonIcon } from "@ionic/react";
import { add } from "ionicons/icons";
import type { GoingOutEntry } from "@/api/goingOut"; //1件分の型
import { formatDateRange } from "@/utils/time"; //期間の表示
import GoingOutCard from "./GoingOutCard"; //1件分のカード
import styles from "./GoingOutSection.module.css";

//型
type Props = {
	title: string; // 見出し（「行ってきますの人」など）
	entries: GoingOutEntry[]; // この見出しの一覧（いつからの早い順）
	emptyText: string; // 1件もないときの文
	onAdd: () => void; // 「＋」を押したとき
	onDelete: (entry: GoingOutEntry) => void; // 消すボタンを押したとき
};

//関数
const GoingOutSection = ({
	title,
	entries,
	emptyText,
	onAdd,
	onDelete,
}: Props) => {
	return (
		<section className={styles.section}>
			{/* 見出しと「＋」 */}
			<div className={styles.header}>
				<h2 className={styles.title}>{title}</h2>
				<IonButton
					fill="clear"
					className={styles.add}
					aria-label={`${title}を追加する`}
					onClick={onAdd}
				>
					<IonIcon slot="icon-only" icon={add} />
				</IonButton>
			</div>

			{/* 一覧：期間とカード（枠の中でスクロールする） */}
			<div className={styles.list}>
				{entries.map((entry) => (
					<div key={entry.id} className={styles.entry}>
						<p className={styles.period}>
							{formatDateRange(entry.startDate, entry.endDate)}
						</p>
						<GoingOutCard entry={entry} onDelete={onDelete} />
					</div>
				))}
				{entries.length === 0 && <p className={styles.empty}>{emptyText}</p>}
			</div>
		</section>
	);
};

export default GoingOutSection;

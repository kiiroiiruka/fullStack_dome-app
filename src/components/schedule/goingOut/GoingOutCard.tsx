//行ってきます・おかえりなさいの1件分のカード
// 行ってきます：書いた人（＝出かける人）の名前と「一言」
// おかえりなさい：「by 書いた人」と、誰がホームに来るか（お客さん。メンバーが帰ってくることではない）
// まだ見ていないものには「新着」の印、自分が書いたものには消すボタンを出す
import { IonButton, IonIcon } from "@ionic/react";
import { trashOutline } from "ionicons/icons";
import type { GoingOutEntry } from "@/api/goingOut"; //1件分の型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //メンバーの丸いアイコン
import NewBadge, {
	newBadgeStyles,
} from "@/components/schedule/common/NewBadge"; //「新着」の赤い丸
import styles from "./GoingOutCard.module.css";

//型
type Props = {
	entry: GoingOutEntry; // 1件分
	onDelete: (entry: GoingOutEntry) => void; // 消すボタンを押したとき（自分が書いたものだけ）
};

//関数
const GoingOutCard = ({ entry, onDelete }: Props) => {
	const { member, kind, message } = entry;
	return (
		<div className={newBadgeStyles.wrapper}>
			<div
				className={`${styles.card} ${entry.isNew ? newBadgeStyles.newCard : ""}`}
			>
				<MemberAvatar
					name={member.name}
					iconUrl={member.iconUrl}
					gender={member.gender}
					size="small"
				/>
				<div className={styles.body}>
					<span className={styles.name}>
						{kind === "arriving" ? `by ${member.name}` : member.name}
					</span>
					<p className={styles.message}>
						{kind === "leaving" ? `一言：${message}` : message}
					</p>
				</div>
				{entry.isMine && (
					<IonButton
						fill="clear"
						color="medium"
						className={styles.delete}
						aria-label="消す"
						onClick={() => onDelete(entry)}
					>
						<IonIcon slot="icon-only" icon={trashOutline} />
					</IonButton>
				)}
			</div>
			{entry.isNew && <NewBadge />}
		</div>
	);
};

export default GoingOutCard;

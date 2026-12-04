//今日の米茶ポレカード
import { IonButton } from "@ionic/react";
import SectionCard from "@/components/card/SectionCard"; //見出し付きのカード
import Assignee from "@/components/duty/Assignee"; //担当者の表示
import styles from "./DutyCard.module.css";

//型
type Props = {
	assigneeName: string; // 今日の米茶ポレの担当者
};

//関数
const TeaDutyCard = ({ assigneeName }: Props) => {
	return (
		<SectionCard title="今日の米茶ポレ">
			<div className={styles.row}>
				<Assignee name={assigneeName} />
				<div className={styles.actions}>
					<IonButton size="small">代わりにやる</IonButton>
					<IonButton size="small">作業内容を見る</IonButton>
				</div>
			</div>
		</SectionCard>
	);
};

export default TeaDutyCard;

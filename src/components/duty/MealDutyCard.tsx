//今日の食等カード
import { IonBadge, IonButton } from "@ionic/react";
import { restaurant } from "ionicons/icons";
import SectionCard from "@/components/card/SectionCard"; //見出し付きのカード
import ActionBox from "@/components/duty/ActionBox"; //ボタンをまとめる黄色い枠
import Assignee from "@/components/duty/Assignee"; //担当者の表示
import styles from "./DutyCard.module.css";

//型
type Props = {
	assigneeName: string; // 今日の食等の担当者
	status: string; // 料理状況（例：未着手）
};

//関数
const MealDutyCard = ({ assigneeName, status }: Props) => {
	return (
		<SectionCard
			title="今日の食等"
			icon={restaurant}
			headerAction={<IonButton size="small">食等の日を設定する</IonButton>}
		>
			<div className={styles.row}>
				<Assignee name={assigneeName} />
				<div className={styles.actions}>
					<IonButton size="small">代わりに食等をやる</IonButton>
					<div className={styles.status}>
						料理状況：<IonBadge color="danger">{status}</IonBadge>
					</div>
				</div>
			</div>

			<div className={styles.box}>
				<ActionBox>
					<IonButton size="small">担当変更を求む</IonButton>
					<IonButton size="small">料理完成を報告</IonButton>
					<IonButton size="small">料理を始める</IonButton>
				</ActionBox>
			</div>
		</SectionCard>
	);
};

export default MealDutyCard;

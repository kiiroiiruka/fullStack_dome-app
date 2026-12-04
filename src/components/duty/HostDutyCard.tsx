//今日の司会カード
import { IonButton } from "@ionic/react";
import { mic } from "ionicons/icons";
import SectionCard from "@/components/card/SectionCard"; //見出し付きのカード
import ActionBox from "@/components/duty/ActionBox"; //ボタンをまとめる黄色い枠
import Assignee from "@/components/duty/Assignee"; //担当者の表示
import styles from "./DutyCard.module.css";

//型
type Props = {
	assigneeName: string; // 今日の司会の担当者
	homeName: string; // ホーム名（司会テンプレの見出しに使う）
};

//関数
const HostDutyCard = ({ assigneeName, homeName }: Props) => {
	return (
		<SectionCard title="今日の司会" icon={mic}>
			<div className={styles.row}>
				<Assignee name={assigneeName} />
				<div className={styles.actions}>
					<IonButton size="small">代わりに司会をやる</IonButton>
					<IonButton size="small">原稿を共有してもらう</IonButton>
					<p className={styles.note}>※5分間通信先の司会を探します</p>
				</div>
			</div>

			<h3 className={styles.subTitle}>{homeName}司会テンプレ</h3>
			<ActionBox>
				<IonButton size="small">訓読会を始める</IonButton>
				<IonButton size="small">祈祷会を始める</IonButton>
			</ActionBox>
		</SectionCard>
	);
};

export default HostDutyCard;

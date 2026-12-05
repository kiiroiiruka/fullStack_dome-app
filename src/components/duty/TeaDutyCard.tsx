//今日の米茶ポレカード
import { documentText, handRight, swapHorizontal } from "ionicons/icons";
import ActionButton from "@/components/button/ActionButton"; //役割ごとに色とアイコンが決まるボタン
import SectionCard from "@/components/card/SectionCard"; //見出し付きのカード
import ActionBox from "@/components/duty/ActionBox"; //ボタンをまとめる黄色い枠
import Assignee from "@/components/duty/Assignee"; //担当者の表示
import styles from "./DutyCard.module.css";

//型
type Props = {
	assigneeName: string; // 今日の米茶ポレの担当者
	isMine: boolean; // 自分が今日の米茶ポレの担当かどうか
};

//関数
const TeaDutyCard = ({ assigneeName, isMine }: Props) => {
	return (
		<SectionCard title="今日の米茶ポレ">
			<div className={styles.row}>
				<Assignee name={assigneeName} />
				<div className={styles.actions}>
					<ActionBox direction="column">
						{/* 1つ目のボタンだけ、自分が担当かどうかで切り替える */}
						{isMine ? (
							<ActionButton
								kind="request"
								icon={swapHorizontal}
								parts={["担当変更を", "求む"]}
							/>
						) : (
							<ActionButton
								kind="volunteer"
								icon={handRight}
								parts={["代わりにやる"]}
							/>
						)}
						{/* 作業内容はみんなに表示する */}
						<ActionButton
							kind="view"
							icon={documentText}
							parts={["作業内容を", "見る"]}
						/>
					</ActionBox>
				</div>
			</div>
		</SectionCard>
	);
};

export default TeaDutyCard;

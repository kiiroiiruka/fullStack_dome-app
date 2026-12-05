//今日の司会カード
import { book, documentAttach, handRight, mic } from "ionicons/icons";
// 祈る手のアイコン（Ionicons にないため Google の Material Symbols から追加。ライセンスは同じフォルダの LICENSE-material-symbols.txt）
import foldedHands from "@/assets/icons/folded-hands.svg";
import ActionButton from "@/components/button/ActionButton"; //役割ごとに色とアイコンが決まるボタン
import SectionCard from "@/components/card/SectionCard"; //見出し付きのカード
import ActionBox from "@/components/duty/ActionBox"; //ボタンをまとめる黄色い枠
import Assignee from "@/components/duty/Assignee"; //担当者の表示
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import styles from "./DutyCard.module.css";

//型
type Props = {
	assigneeName: string; // 今日の司会の担当者
	homeName: string; // ホーム名（司会テンプレの見出しに使う）
	isMine: boolean; // 自分が今日の司会かどうか
};

//関数
const HostDutyCard = ({ assigneeName, homeName, isMine }: Props) => {
	return (
		<SectionCard title="今日の司会" icon={mic}>
			<div className={styles.row}>
				<Assignee name={assigneeName} />
				{/* アイコンの右側：自分が司会かどうかで中身を切り替える */}
				<div className={styles.actions}>
					{isMine ? (
						// 司会の人だけ：テンプレを使って会を始めるボタン（右側は狭いので縦に並べる）
						<>
							<h3 className={styles.subTitle}>
								<Phrases parts={[homeName, "司会テンプレ"]} />
							</h3>
							<ActionBox direction="column">
								<ActionButton
									kind="start"
									icon={book}
									parts={["訓読会を", "始める"]}
								/>
								<ActionButton
									kind="start"
									icon={foldedHands}
									parts={["祈祷会を", "始める"]}
								/>
							</ActionBox>
						</>
					) : (
						// 司会ではない人だけ：代わりにやる・原稿をもらうボタン
						<>
							<ActionBox direction="column">
								<ActionButton
									kind="volunteer"
									icon={handRight}
									parts={["代わりに", "司会をやる"]}
								/>
								<ActionButton
									kind="view"
									icon={documentAttach}
									parts={["原稿を", "共有してもらう"]}
								/>
							</ActionBox>
							<p className={styles.note}>
								<Phrases parts={["※5分間", "通信先の", "司会を", "探します"]} />
							</p>
						</>
					)}
				</div>
			</div>
		</SectionCard>
	);
};

export default HostDutyCard;

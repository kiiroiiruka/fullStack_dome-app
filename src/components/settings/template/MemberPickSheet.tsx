//メンバーを選ぶシート（チェックを付けた人を選ぶ。何人でもいい）
// 曜日ごとの担当や、順番で回す人を選ぶときに使う
import { IonButton, IonCheckbox } from "@ionic/react";
import { people } from "ionicons/icons";
import { useState } from "react";
import type { Member } from "@/api/member"; //メンバーの型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import { useOnOpen } from "@/hooks/useOnOpen"; //シートが開いた瞬間に中身を入れ直す
import styles from "./Template.module.css";

//型
type Props = {
	isOpen: boolean;
	title: string; // シートの見出し（例：月曜日の担当）
	members: Member[]; // 選べるメンバー
	selectedIds: string[]; // 今選ばれている人
	onClose: () => void;
	onDecide: (selectedIds: string[]) => void; // 「決定」を押したとき（ホームのメンバーの並び順で渡す）
};

//関数
const MemberPickSheet = ({
	isOpen,
	title,
	members,
	selectedIds,
	onClose,
	onDecide,
}: Props) => {
	// シートの中で選んでいる人（決定するまでは元に反映しない）
	const [checked, setChecked] = useState<string[]>(selectedIds);

	// シートを開くたびに、今選ばれている人に戻す（開いた瞬間だけ。描くたびに戻すと選べなくなる）
	useOnOpen(isOpen, () => setChecked(selectedIds));

	const toggle = (memberId: string, on: boolean) =>
		setChecked((prev) =>
			on ? [...prev, memberId] : prev.filter((id) => id !== memberId),
		);

	return (
		<BottomSheet
			isOpen={isOpen}
			onClose={onClose}
			title={title}
			icon={people}
			content={
				<div className={styles.pickList}>
					{members.map((member) => (
						<IonCheckbox
							key={member.memberId}
							className={styles.pickItem}
							justify="space-between"
							checked={checked.includes(member.memberId)}
							onIonChange={(event) =>
								toggle(member.memberId, event.detail.checked)
							}
						>
							<span className={styles.pickName}>
								<MemberAvatar
									name={member.name}
									iconUrl={member.iconUrl}
									gender={member.gender}
									size="xsmall"
								/>
								{member.name}
							</span>
						</IonCheckbox>
					))}
				</div>
			}
		>
			<IonButton
				onClick={() => {
					// 既に並んでいる人の順番は保ち、新しく選んだ人は後ろに足す
					const kept = selectedIds.filter((id) => checked.includes(id));
					const added = members
						.map((m) => m.memberId)
						.filter((id) => checked.includes(id) && !kept.includes(id));
					onDecide([...kept, ...added]);
				}}
			>
				決定
			</IonButton>
			<IonButton fill="outline" color="medium" onClick={onClose}>
				やめる
			</IonButton>
		</BottomSheet>
	);
};

export default MemberPickSheet;

//メンバーを担当の順番に矢印でつないで並べ、タップで1人を選ぶ部品（次の司会・次の米茶ポレなど、次の担当を選ぶときに使う）
// ・選んでいる人のアイコンは大きくして緑の枠にし、名前を太字にする
// ・今の担当の人には、名前の上に「今の司会」などと小さく出す
// ・横に長いときは横に動かせる。選んだ人が見えるところまで自動で動かす
import { IonIcon } from "@ionic/react";
import { arrowForward } from "ionicons/icons";
import { Fragment, useEffect, useRef } from "react";
import type { Member } from "@/api/member"; //メンバーの型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import styles from "./MemberChainPicker.module.css";

//型
type Props = {
	members: Member[]; // 並べるメンバー（担当の順番に並べたもの）
	selectedId: string | null; // 選んでいる人
	currentName?: string | null; // 今の担当の人の名前（currentTag を出す）
	currentTag: string; // 今の担当の人に出す印（例：今の司会）
	myId?: string | null; // 自分のメンバー ID（「自分」と出す）
	label: string; // 読み上げ用の説明（例：次の司会）
	onSelect: (memberId: string) => void;
};

//関数
const MemberChainPicker = ({
	members,
	selectedId,
	currentName,
	currentTag,
	myId,
	label,
	onSelect,
}: Props) => {
	const selectedRef = useRef<HTMLButtonElement>(null);

	// 選んだ人が見えるところまで、横に動かす（シートや画面全体は動かさない）
	// biome-ignore lint/correctness/useExhaustiveDependencies: 選んだ人が変わったときに動かすため
	useEffect(() => {
		const button = selectedRef.current;
		const row = button?.parentElement;
		if (!button || !row) return;
		const left = button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2;
		row.scrollTo({ left, behavior: "smooth" });
	}, [selectedId]);

	return (
		<fieldset className={styles.chain} aria-label={label}>
			{members.map((member, index) => {
				const isSelected = member.memberId === selectedId;
				return (
					<Fragment key={member.memberId}>
						{index > 0 && (
							<IonIcon
								icon={arrowForward}
								className={styles.arrow}
								aria-hidden="true"
							/>
						)}
						<button
							ref={isSelected ? selectedRef : undefined}
							type="button"
							className={`${styles.item} ${isSelected ? styles.itemOn : ""}`}
							aria-pressed={isSelected}
							onClick={() => onSelect(member.memberId)}
						>
							<span className={styles.tag}>
								{member.name === currentName
									? currentTag
									: member.memberId === myId
										? "自分"
										: ""}
							</span>
							<span className={styles.avatar}>
								<MemberAvatar
									name={member.name}
									iconUrl={member.iconUrl}
									gender={member.gender}
									size="medium"
								/>
							</span>
							<span className={styles.name}>{member.name}</span>
						</button>
					</Fragment>
				);
			})}
		</fieldset>
	);
};

export default MemberChainPicker;

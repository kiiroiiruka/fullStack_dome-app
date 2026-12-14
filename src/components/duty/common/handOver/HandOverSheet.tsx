//担当が終わったときに出すシート（次の担当をどうするかを選ぶ）
// 担当順序が「順番」の担当（司会・米茶ポレなど）で使う。「曜日」「カレンダー」の担当は日付で自動で変わるので出さない
// - 自分の次の人にセット：「順番」の並びで、今の担当の次の人に渡す
// - 自分のまま：次の担当も自分にする
// - 人を選んでセット：「順番」の並びで矢印でつないだアイコンから、1人をタップして渡す（最初は自分）
// 「決定」を押すと onDecide を呼ぶ（渡す・完了にするなどは、使う側でする）
import {
	IonButton,
	IonRadio,
	IonRadioGroup,
	IonSpinner,
	useIonToast,
} from "@ionic/react";
import { people } from "ionicons/icons";
import { useEffect, useState } from "react";
import { fetchMe, type Member, toMember } from "@/api/member"; //メンバーの型と、自分の情報の API
import { fetchSettings } from "@/api/settings"; //ホームのメンバーを取ってくる
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import { useOnOpen } from "@/hooks/useOnOpen"; //シートが開いた瞬間に中身を入れ直す
import styles from "./HandOverSheet.module.css";
import MemberChainPicker from "./MemberChainPicker"; //順番に並べたアイコンから1人を選ぶ

// 選び方（next：自分の次の人 / self：自分のまま / pick：人を選ぶ）
type Choice = "next" | "self" | "pick";

//型
type Props = {
	isOpen: boolean;
	dutyName: string; // 担当の名前（例：司会・米茶ポレ。シートの文に使う）
	currentName: string | null; // 今の担当の人の名前（未定なら null）
	order: string[]; // 「順番」で決めたメンバー ID の並び（この並びで出し、「次の人」を決める）
	decideLabel: string; // 決めるボタンの文字（例：決定して終わる）
	backLabel: string; // 戻るボタンの文字（例：原稿に戻る）
	onClose: () => void; // 戻るボタン・シートの外を押したとき
	// 決めたとき（memberId：次の担当の人、isSame：今の担当の人のままか）。成功したら true を返す
	onDecide: (memberId: string, isSame: boolean) => Promise<boolean>;
};

// メンバー1人分（アイコンと名前）
const MemberName = ({ member }: { member: Member }) => (
	<span className={styles.member}>
		<MemberAvatar
			name={member.name}
			iconUrl={member.iconUrl}
			gender={member.gender}
			size="xsmall"
		/>
		{member.name}
	</span>
);

//関数
const HandOverSheet = ({
	isOpen,
	dutyName,
	currentName,
	order,
	decideLabel,
	backLabel,
	onClose,
	onDecide,
}: Props) => {
	// ホームのメンバー（null：読み込み中）
	const [members, setMembers] = useState<Member[] | null>(null);
	const [choice, setChoice] = useState<Choice>("next");
	const [pickedId, setPickedId] = useState<string | null>(null); // 「人を選んでセット」で選んだ人（最初は自分）
	const [myId, setMyId] = useState<string | null>(null); // 自分のメンバー ID（一覧で「自分」と出す）
	const [isSaving, setIsSaving] = useState(false);
	const [presentToast] = useIonToast();

	// 開くたびに、選んだものを最初に戻す
	useOnOpen(isOpen, () => {
		setChoice("next");
		setPickedId(null);
	});

	// 開いたら、ホームのメンバーと自分を確認する（通信は描く途中ではなく、ここでする）
	useEffect(() => {
		if (!isOpen) return;
		let ignore = false; // 確認中に閉じたら、古い結果は使わない
		fetchSettings()
			.then((settings) => {
				if (!ignore) setMembers(settings.members.map(toMember));
			})
			.catch(() => {
				if (ignore) return;
				setMembers([]);
				presentToast({
					message: "メンバーの読み込みに失敗しました",
					duration: 2500,
					color: "danger",
				});
			});
		// 「人を選んでセット」は、最初は自分を選んでおく（もう誰かを選んでいたら、そのまま）
		fetchMe()
			.then((me) => {
				if (ignore) return;
				setMyId(me.memberId);
				setPickedId((prev) => prev ?? me.memberId);
			})
			.catch(() => {}); // 確認できなくても、自分で選べばいいので何もしない
		return () => {
			ignore = true;
		};
	}, [isOpen, presentToast]);

	const homeMembers = members ?? [];
	// 「順番」に入っている人（その並びのまま。もうホームにいない人は飛ばす）
	const rotation = order.flatMap((id) => {
		const member = homeMembers.find((m) => m.memberId === id);
		return member ? [member] : [];
	});
	// 出す並び：「順番」の人を先に、入っていない人はそのあとにホームの並びで足す
	const orderedMembers = [
		...rotation,
		...homeMembers.filter((m) => !order.includes(m.memberId)),
	];

	// 次の人：今の担当が「順番」に入っていれば、その並びで次の人（最後の人の次は最初の人）
	// 入っていない・「順番」に誰もいないときは、ホームの並びで次の人（今の担当がいなければ最初の人）
	const nextIn = (list: Member[]) => {
		if (list.length === 0) return undefined;
		const index = list.findIndex((m) => m.name === currentName);
		return list[(index + 1) % list.length]; // 見つからない（-1）ときは 0 になる
	};
	const nextMember = rotation.some((m) => m.name === currentName)
		? nextIn(rotation)
		: nextIn(homeMembers);

	// 渡す人の ID（決まっていないときは null）
	const targetId =
		choice === "next"
			? (nextMember?.memberId ?? null)
			: choice === "self"
				? myId
				: pickedId;
	// 「決定」を押せるか（メンバーを確認中、人を選んでいない、保存中は押せない）
	const canDecide = !isSaving && members !== null && targetId !== null;

	const decide = async () => {
		if (targetId === null) return;
		const target = homeMembers.find((m) => m.memberId === targetId);
		setIsSaving(true);
		try {
			await onDecide(targetId, target?.name === currentName);
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<BottomSheet
			isOpen={isOpen}
			onClose={onClose}
			title="お疲れさまでした"
			icon={people}
			message={
				<>
					次の{dutyName}担当をどうしますか？
					<span className={styles.current}>
						今の{dutyName}：{currentName ?? "未定"}
					</span>
				</>
			}
			content={
				<div className={styles.options}>
					<IonRadioGroup
						value={choice}
						onIonChange={(event) => setChoice(event.detail.value as Choice)}
					>
						<IonRadio
							value="next"
							justify="space-between"
							className={styles.option}
						>
							<span className={styles.optionText}>
								自分の次の人にセット
								{members === null ? (
									<IonSpinner name="dots" className={styles.spinner} />
								) : (
									nextMember && <MemberName member={nextMember} />
								)}
							</span>
						</IonRadio>
						<IonRadio
							value="self"
							justify="space-between"
							className={styles.option}
						>
							<span className={styles.optionText}>自分のまま</span>
						</IonRadio>
						<IonRadio
							value="pick"
							justify="space-between"
							className={styles.option}
						>
							<span className={styles.optionText}>人を選んでセット</span>
						</IonRadio>
					</IonRadioGroup>

					{choice === "pick" && (
						// 担当の順番に矢印でつないで並べる。タップした人が次の担当（大きく・緑の枠になる）
						<div className={styles.memberList}>
							<p className={styles.memberHint}>
								次の{dutyName}にする人をタップしてください
							</p>
							<MemberChainPicker
								members={orderedMembers}
								selectedId={pickedId}
								currentName={currentName}
								currentTag={`今の${dutyName}`}
								myId={myId}
								label={`次の${dutyName}`}
								onSelect={setPickedId}
							/>
						</div>
					)}
				</div>
			}
		>
			<IonButton disabled={!canDecide} onClick={decide}>
				{isSaving ? <IonSpinner name="dots" /> : decideLabel}
			</IonButton>
			<IonButton fill="outline" color="medium" onClick={onClose}>
				{backLabel}
			</IonButton>
		</BottomSheet>
	);
};

export default HandOverSheet;

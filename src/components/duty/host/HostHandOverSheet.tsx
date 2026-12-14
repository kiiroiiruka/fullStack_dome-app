//会の「終了」を押したときに出すシート（次の司会をどうするかを選ぶ）
// - 自分の次の人にセット：テンプレの「順番」の並びで、今の司会の次の人に渡す
// - 自分のまま：次の司会も自分にする（もう自分が司会なら、何も変えない）
// - 人を選んでセット：「順番」の並びで矢印でつないだアイコンから、1人をタップして渡す（最初は自分）
// 「決定」で決めたら、担当ページに戻る（onDone）
import {
	IonButton,
	IonRadio,
	IonRadioGroup,
	IonSpinner,
	useIonToast,
} from "@ionic/react";
import { people } from "ionicons/icons";
import { useEffect, useState } from "react";
import { fetchTodayDuty, handOverHost } from "@/api/duty"; //担当に関する API
import { fetchMe, type Member } from "@/api/member"; //メンバーの型と、自分の情報の API
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import MemberChainPicker from "@/components/duty/host/MemberChainPicker"; //順番に並べたアイコンから1人を選ぶ
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import { useOnOpen } from "@/hooks/useOnOpen"; //シートが開いた瞬間に中身を入れ直す
import styles from "./HostHandOverSheet.module.css";

// 選び方（next：自分の次の人 / self：自分のまま / pick：人を選ぶ）
type Choice = "next" | "self" | "pick";

//型
type Props = {
	isOpen: boolean;
	members: Member[]; // ホームのメンバー
	order: string[]; // テンプレの「順番」で決めたメンバー ID の並び（この並びで出し、「次の人」を決める）
	onClose: () => void; // 「原稿に戻る」・シートの外を押したとき（会の画面に戻る）
	onDone: () => void; // 決めたあと（担当ページに戻る）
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
const HostHandOverSheet = ({
	isOpen,
	members,
	order,
	onClose,
	onDone,
}: Props) => {
	// 今の司会の名前（undefined：確認中、null：未定か確認できなかった）
	const [hostName, setHostName] = useState<string | null | undefined>(
		undefined,
	);
	const [choice, setChoice] = useState<Choice>("next");
	const [pickedId, setPickedId] = useState<string | null>(null); // 「人を選んでセット」で選んだ人（最初は自分）
	const [myId, setMyId] = useState<string | null>(null); // 自分のメンバー ID（一覧で「自分」と出す）
	const [isSaving, setIsSaving] = useState(false);
	const [presentToast] = useIonToast();

	// 開くたびに、選んだものを最初に戻す
	useOnOpen(isOpen, () => {
		setChoice("next");
		setPickedId(null);
		setHostName(undefined);
	});

	// 開いたら、今の司会と自分を確認する（通信は描く途中ではなく、ここでする）
	useEffect(() => {
		if (!isOpen) return;
		let ignore = false; // 確認中に閉じたら、古い結果は使わない
		fetchTodayDuty()
			.then((duty) => {
				if (!ignore) setHostName(duty.host.assigneeName);
			})
			.catch(() => {
				if (!ignore) setHostName(null);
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
	}, [isOpen]);

	// 「順番」に入っている人（その並びのまま。もうホームにいない人は飛ばす）
	const rotation = order.flatMap((id) => {
		const member = members.find((m) => m.memberId === id);
		return member ? [member] : [];
	});
	// 出す並び：「順番」の人を先に、入っていない人はそのあとにホームの並びで足す
	const orderedMembers = [
		...rotation,
		...members.filter((m) => !order.includes(m.memberId)),
	];

	// 次の人：今の司会が「順番」に入っていれば、その並びで次の人（最後の人の次は最初の人）
	// 入っていない・「順番」に誰もいないときは、ホームの並びで次の人（今の司会がわからないときは最初の人）
	const nextIn = (list: Member[]) => {
		if (list.length === 0) return undefined;
		const index = list.findIndex((m) => m.name === hostName);
		return list[(index + 1) % list.length]; // 見つからない（-1）ときは 0 になる
	};
	const nextMember = rotation.some((m) => m.name === hostName)
		? nextIn(rotation)
		: nextIn(members);

	// 渡す人の ID（決まっていないときは null）
	const targetId =
		choice === "next"
			? (nextMember?.memberId ?? null)
			: choice === "self"
				? myId
				: pickedId;
	// 「決定」を押せるか（今の司会・自分を確認中、人を選んでいない、保存中は押せない）
	const canDecide = !isSaving && hostName !== undefined && targetId !== null;

	const decide = async () => {
		if (targetId === null) return;
		// もうその人が司会なら、変えずに終わる（「自分のまま」で、自分が司会のときなど）
		const target = members.find((m) => m.memberId === targetId);
		if (target && target.name === hostName) {
			onDone();
			return;
		}
		setIsSaving(true);
		try {
			const result = await handOverHost(targetId);
			presentToast({
				message: `次の司会を${result.assigneeName}にしました`,
				duration: 2000,
				color: "success",
			});
			onDone();
		} catch (e) {
			presentToast({
				message:
					e instanceof Error ? e.message : "司会担当の変更に失敗しました",
				duration: 2500,
				color: "danger",
			});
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
					次の司会担当をどうしますか？
					<span className={styles.current}>
						今の司会：
						{hostName === undefined ? (
							<IonSpinner name="dots" className={styles.spinner} />
						) : (
							(hostName ?? "未定")
						)}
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
								{hostName !== undefined && nextMember && (
									<MemberName member={nextMember} />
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
						// 担当の順番に矢印でつないで並べる。タップした人が次の司会（大きく・緑の枠になる）
						<div className={styles.memberList}>
							<p className={styles.memberHint}>
								次の司会にする人をタップしてください
							</p>
							<MemberChainPicker
								members={orderedMembers}
								selectedId={pickedId}
								currentName={hostName}
								myId={myId}
								label="次の司会"
								onSelect={setPickedId}
							/>
						</div>
					)}
				</div>
			}
		>
			<IonButton disabled={!canDecide} onClick={decide}>
				{isSaving ? <IonSpinner name="dots" /> : "決定して終わる"}
			</IonButton>
			<IonButton fill="outline" color="medium" onClick={onClose}>
				原稿に戻る
			</IonButton>
		</BottomSheet>
	);
};

export default HostHandOverSheet;

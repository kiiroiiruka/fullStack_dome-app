//担当順序の設定（曜日ごと・人の順番・カレンダーのどれで担当を決めるか）
// - 曜日：月〜日の曜日ごとに担当を選ぶ（1日に何人でもいい）。その曜日になると、選んだ人が担当になる
// - 順番：選んだ人を並べ替えて、その順番で1日ずつ担当が回る
// - カレンダー：カレンダーで日にちごとに決める。各自が決めるか、この画面で決めるかを選べる（CalendarRuleEditor）
import {
	IonButton,
	IonIcon,
	IonItem,
	IonLabel,
	IonReorder,
	IonReorderGroup,
	IonSegment,
	IonSegmentButton,
} from "@ionic/react";
import { chevronForward, people } from "ionicons/icons";
import { useState } from "react";
import type { AssignmentMode, AssignmentRule } from "@/api/assignment"; //担当順序の型
import type { Member } from "@/api/member"; //メンバーの型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import CalendarRuleEditor from "./CalendarRuleEditor"; //カレンダーのときの設定
import MemberPickSheet from "./MemberPickSheet"; //メンバーを選ぶシート
import styles from "./Template.module.css";

// 曜日の名前（weekdays の並びと同じ。0：月 〜 6：日）
const WEEKDAY_NAMES = ["月", "火", "水", "木", "金", "土", "日"];

// 決め方の選択肢
const MODE_OPTIONS: { value: AssignmentMode; label: string }[] = [
	{ value: "weekday", label: "曜日" },
	{ value: "rotation", label: "順番" },
	{ value: "calendar", label: "カレンダー" },
];

//型
type Props = {
	rule: AssignmentRule;
	members: Member[]; // 担当にできるメンバー
	disabled?: boolean; // true なら変えられない（代表者ではないとき）
	onChange: (rule: AssignmentRule) => void;
};

//関数
const AssignmentRuleEditor = ({ rule, members, disabled, onChange }: Props) => {
	// メンバーを選ぶシートで、何を選んでいるか（曜日の番号・順番・閉じている）
	const [picking, setPicking] = useState<number | "rotation" | null>(null);

	const nameOf = (memberId: string) =>
		members.find((m) => m.memberId === memberId)?.name ?? "不明";
	const memberOf = (memberId: string) =>
		members.find((m) => m.memberId === memberId);

	return (
		<div>
			<IonSegment
				value={rule.mode}
				disabled={disabled}
				className={styles.segment}
				onIonChange={(event) =>
					onChange({ ...rule, mode: event.detail.value as AssignmentMode })
				}
			>
				{MODE_OPTIONS.map((option) => (
					<IonSegmentButton key={option.value} value={option.value}>
						<IonLabel>{option.label}</IonLabel>
					</IonSegmentButton>
				))}
			</IonSegment>

			{rule.mode === "weekday" && (
				<>
					<p className={styles.hint}>
						曜日ごとに担当を選びます（1日に何人でも選べます）。その曜日になると、選んだ人が担当になります
					</p>
					<div className={styles.weekdays}>
						{WEEKDAY_NAMES.map((name, index) => {
							const ids = rule.weekdays[index] ?? [];
							return (
								<button
									key={name}
									type="button"
									className={styles.weekdayRow}
									disabled={disabled}
									onClick={() => setPicking(index)}
								>
									<span
										className={`${styles.weekdayName} ${index === 5 ? styles.saturday : ""} ${index === 6 ? styles.sunday : ""}`}
									>
										{name}
									</span>
									<span
										className={`${styles.weekdayMembers} ${ids.length === 0 ? styles.undecided : ""}`}
									>
										{ids.length === 0 ? "未定" : ids.map(nameOf).join("・")}
									</span>
									<IonIcon icon={chevronForward} aria-hidden="true" />
								</button>
							);
						})}
					</div>
				</>
			)}

			{rule.mode === "rotation" && (
				<>
					<p className={styles.hint}>
						上から順番に、1日ずつ担当が回ります。右の「≡」をつまんで、順番を入れ替えられます
					</p>
					<IonReorderGroup
						disabled={disabled}
						onIonReorderEnd={(event) =>
							onChange({
								...rule,
								rotation: event.detail.complete(rule.rotation),
							})
						}
					>
						{rule.rotation.map((memberId, index) => {
							const member = memberOf(memberId);
							return (
								<IonItem
									key={memberId}
									lines="full"
									className={styles.orderItem}
								>
									<span slot="start" className={styles.orderNumber}>
										{index + 1}
									</span>
									<span className={styles.pickName}>
										<MemberAvatar
											name={member?.name ?? "不明"}
											iconUrl={member?.iconUrl ?? null}
											gender={member?.gender ?? null}
											size="xsmall"
										/>
										{member?.name ?? "不明"}
									</span>
									<IonReorder slot="end" />
								</IonItem>
							);
						})}
					</IonReorderGroup>
					{rule.rotation.length === 0 && (
						<p className={styles.undecided}>まだ誰も選ばれていません</p>
					)}
					<IonButton
						fill="outline"
						className={styles.pickButton}
						disabled={disabled}
						onClick={() => setPicking("rotation")}
					>
						<IonIcon slot="start" icon={people} aria-hidden="true" />
						順番に入れる人を選ぶ
					</IonButton>
				</>
			)}

			{rule.mode === "calendar" && (
				<CalendarRuleEditor
					rule={rule}
					members={members}
					disabled={disabled}
					onChange={onChange}
				/>
			)}

			<MemberPickSheet
				isOpen={picking !== null}
				title={
					picking === "rotation"
						? "順番に入れる人"
						: `${WEEKDAY_NAMES[picking ?? 0]}曜日の担当`
				}
				members={members}
				selectedIds={
					picking === "rotation"
						? rule.rotation
						: (rule.weekdays[picking ?? 0] ?? [])
				}
				onClose={() => setPicking(null)}
				onDecide={(ids) => {
					if (picking === "rotation") {
						onChange({ ...rule, rotation: ids });
					} else if (picking !== null) {
						onChange({
							...rule,
							weekdays: rule.weekdays.map((day, i) =>
								i === picking ? ids : day,
							),
						});
					}
					setPicking(null);
				}}
			/>
		</div>
	);
};

export default AssignmentRuleEditor;

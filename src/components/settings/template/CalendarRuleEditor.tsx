//担当順序の「カレンダー」のときの設定（誰が日にちを決めるかを選ぶ）
// - 各自でセット：食当と同じように、各自が担当ページのカレンダーで自分の担当日を入れる
// - この場でセット：この画面のカレンダーで日を押して、その日の担当の人を選ぶ。マスには、選んだ人のアイコンだけを出す
import { IonIcon } from "@ionic/react";
import { calendar } from "ionicons/icons";
import { useState } from "react";
import type { AssignmentRule, CalendarBy } from "@/api/assignment"; //担当順序の型
import type { Member } from "@/api/member"; //メンバーの型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import MonthCalendar from "@/components/calendar/MonthCalendar"; //1か月のカレンダー
import MemberPickSheet from "./MemberPickSheet"; //メンバーを選ぶシート
import styles from "./Template.module.css";

// 1つのマスに出すアイコンの数（これより多いときは「+2」のように出す）
const MAX_ICONS_IN_DAY = 2;

// 誰が日にちを決めるかの選択肢
const BY_OPTIONS: { value: CalendarBy; label: string }[] = [
	{ value: "self", label: "各自でセット" },
	{ value: "settings", label: "この場でセット" },
];

//型
type Props = {
	rule: AssignmentRule;
	members: Member[]; // 担当にできるメンバー
	disabled?: boolean; // true なら変えられない（代表者ではないとき）
	onChange: (rule: AssignmentRule) => void;
};

//関数
const CalendarRuleEditor = ({ rule, members, disabled, onChange }: Props) => {
	// 表示している年と月（最初は今月）
	const [shownMonth, setShownMonth] = useState(() => {
		const now = new Date();
		return { year: now.getFullYear(), month: now.getMonth() + 1 };
	});
	// 担当の人を選んでいる日（「2026-12-05」。閉じているときは null）
	const [pickingDate, setPickingDate] = useState<string | null>(null);

	const calendarBy = rule.calendarBy ?? "self";
	const calendarDays = rule.calendarDays ?? {};
	const memberOf = (memberId: string) =>
		members.find((m) => m.memberId === memberId);

	// 「2026-12-05」→「12月5日」
	const dateLabel = (dateKey: string) => {
		const [, month, day] = dateKey.split("-").map(Number);
		return `${month}月${day}日`;
	};

	// その日の担当を変える（誰もいなくなったら、その日は消す）
	const changeDay = (dateKey: string, ids: string[]) => {
		const { [dateKey]: _removed, ...rest } = calendarDays;
		onChange({
			...rule,
			calendarDays: ids.length > 0 ? { ...rest, [dateKey]: ids } : rest,
		});
	};

	return (
		<div>
			{/* 誰が日にちを決めるか（上の「曜日・順番・カレンダー」のタブと見分けやすいように、丸い枠の切り替えにする） */}
			<fieldset className={styles.byToggle} aria-label="担当日をセットする人">
				{/* 選んでいる方の後ろの緑の丸（切り替えると横に滑る） */}
				<span
					className={`${styles.byThumb} ${calendarBy === "settings" ? styles.byThumbRight : ""}`}
					aria-hidden="true"
				/>
				{BY_OPTIONS.map((option) => (
					<button
						key={option.value}
						type="button"
						aria-pressed={calendarBy === option.value}
						className={`${styles.byOption} ${calendarBy === option.value ? styles.byOptionOn : ""}`}
						disabled={disabled}
						onClick={() => onChange({ ...rule, calendarBy: option.value })}
					>
						{option.label}
					</button>
				))}
			</fieldset>

			{calendarBy === "self" ? (
				<p className={styles.calendarHint}>
					<IonIcon icon={calendar} aria-hidden="true" />
					食当と同じように、担当ページのカレンダーで、各自が自分の担当日を入れます（カレンダーの編集画面は準備中です）
				</p>
			) : (
				<>
					<p className={styles.hint}>
						日にちを押して、その日の担当の人を選びます（1日に何人でも選べます）
					</p>
					<MonthCalendar
						year={shownMonth.year}
						month={shownMonth.month}
						isLoading={false}
						onChangeMonth={(year, month) => setShownMonth({ year, month })}
						selectedDate={pickingDate ?? undefined}
						onSelectDay={disabled ? undefined : setPickingDate}
						// その日の担当の人のアイコンだけを出す（名前はマスに入りきらないため）
						renderDay={(dateKey) => {
							const ids = calendarDays[dateKey] ?? [];
							if (ids.length === 0) return {};
							const names = ids.map((id) => memberOf(id)?.name ?? "不明");
							return {
								content: (
									<span
										className={styles.dayIcons}
										role="img"
										aria-label={`担当：${names.join("・")}`}
									>
										{ids.slice(0, MAX_ICONS_IN_DAY).map((id) => {
											const member = memberOf(id);
											return (
												<MemberAvatar
													key={id}
													name={member?.name ?? "不明"}
													iconUrl={member?.iconUrl ?? null}
													gender={member?.gender ?? null}
													size="tiny"
												/>
											);
										})}
										{ids.length > MAX_ICONS_IN_DAY && (
											<span className={styles.dayIconsMore}>
												+{ids.length - MAX_ICONS_IN_DAY}
											</span>
										)}
									</span>
								),
							};
						}}
					/>
				</>
			)}

			<MemberPickSheet
				isOpen={pickingDate !== null}
				title={pickingDate ? `${dateLabel(pickingDate)}の担当` : "担当"}
				members={members}
				selectedIds={pickingDate ? (calendarDays[pickingDate] ?? []) : []}
				onClose={() => setPickingDate(null)}
				onDecide={(ids) => {
					if (pickingDate) changeDay(pickingDate, ids);
					setPickingDate(null);
				}}
			/>
		</div>
	);
};

export default CalendarRuleEditor;

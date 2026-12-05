//スケホの上のメニュー（4つのボタン。右上の赤い丸は、自分のスケホが未入力なら「未」、ほかは新着の件数）
// 押すと、それぞれの画面を開く（開く先の URL は MENU_ITEMS の href。<Route> は MainTabs.tsx にある）
import { IonButton, IonIcon } from "@ionic/react";
import { calendar, clipboard, time, walk } from "ionicons/icons";
import type { ScheduleMenuBadges } from "@/api/schedule"; //右上の印の型
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import styles from "./ScheduleMenu.module.css";

// メニューの種類
export type ScheduleMenuKind =
	| "mySchedule" // 自分の明日／今日のスケホ
	| "goingOut" // 行ってきます・ただいまの人
	| "stock" // 残りの在庫・材料
	| "publicSchedule"; // 公的な予定表

// 右上の印の文字と、読み上げ用の説明（印がないときは null）
const badgeOf = (
	kind: ScheduleMenuKind,
	badges: ScheduleMenuBadges,
): { text: string; description: string } | null => {
	if (kind === "mySchedule") {
		return badges.hasEnteredMySchedule
			? null
			: { text: "未", description: "未入力" };
	}
	const count = badges[kind];
	return count > 0
		? { text: String(count), description: `新着${count}件` }
		: null;
};

// メニューの一覧（ここに書いた順に、左上から並ぶ）
const MENU_ITEMS: {
	kind: ScheduleMenuKind;
	icon: string;
	parts: string[]; // ボタンの文字（かたまりごとに改行する）
	href: string; // 押すと開く画面
}[] = [
	{
		kind: "mySchedule",
		icon: time,
		parts: ["自分の", "明日/今日の", "スケホ"],
		href: "/tabs/schedule/mine",
	},
	{
		kind: "goingOut",
		icon: walk,
		parts: ["行ってきます・", "ただいまの人"],
		href: "/tabs/schedule/going-out",
	},
	{
		kind: "stock",
		icon: clipboard,
		parts: ["残りの", "在庫・材料"],
		href: "/tabs/schedule/stock",
	},
	{
		kind: "publicSchedule",
		icon: calendar,
		parts: ["公的な", "予定表"],
		href: "/tabs/schedule/public",
	},
];

//型
type Props = {
	badges: ScheduleMenuBadges; // 右上の印（自分のスケホを入力したか・新着の件数）
};

//関数
const ScheduleMenu = ({ badges }: Props) => {
	return (
		<div className={styles.menu}>
			{MENU_ITEMS.map(({ kind, icon, parts, href }) => {
				const badge = badgeOf(kind, badges);
				return (
					<div key={kind} className={styles.item}>
						<IonIcon icon={icon} className={styles.icon} aria-hidden="true" />
						<IonButton
							className={styles.button}
							size="small"
							routerLink={href}
							// 読み上げでは、右上の印の意味もいっしょに伝える
							aria-label={`${parts.join("")}${badge ? `（${badge.description}）` : ""}`}
						>
							<Phrases parts={parts} />
						</IonButton>
						{/* 右上の印（未入力なら「未」、新着があれば件数） */}
						{badge && (
							<span className={styles.badge} aria-hidden="true">
								{badge.text}
							</span>
						)}
					</div>
				);
			})}
		</div>
	);
};

export default ScheduleMenu;

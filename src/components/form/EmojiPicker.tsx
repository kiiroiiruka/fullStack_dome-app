//絵文字を選ぶ部品（LINE のリアクションのように、たくさんの中から選ぶ）
// 上のタブ（目印の絵文字と名前）で種類（よく使う・顔・手・気持ち・食べ物・生活）を切り替え、1つのタブに 24 個ずつ、押しやすいよう大きめに並べる
// シートの中で使うので、スクロールさせずに全部見えるようにしている（下にスワイプするとシートが閉じてしまうため）
// 押した絵文字を onSelect で渡す（入力欄に足すかどうかは、使う側で決める）
import { useState } from "react";
import styles from "./EmojiPicker.module.css";

// 種類ごとの絵文字（どれも 24 個。6 個ずつ 4 段に並ぶ）
const EMOJI_GROUPS = [
	{
		label: "よく使う",
		icon: "⭐", // タブの目印
		emojis: [
			"👍",
			"🙏",
			"😊",
			"😂",
			"😢",
			"🎉",
			"👌",
			"🙆",
			"🙇",
			"💪",
			"❤️",
			"🍚",
			"✨",
			"🔥",
			"👏",
			"😭",
			"🥺",
			"😆",
			"🤔",
			"😮",
			"💯",
			"⭐",
			"✅",
			"🆗",
		],
	},
	{
		label: "顔",
		icon: "😀", // タブの目印
		emojis: [
			"😀",
			"😃",
			"😄",
			"😁",
			"😆",
			"😅",
			"🤣",
			"😂",
			"🙂",
			"😉",
			"😊",
			"😇",
			"🥰",
			"😍",
			"🤩",
			"😋",
			"😎",
			"🤔",
			"😮",
			"😴",
			"😢",
			"😭",
			"😡",
			"🥺",
		],
	},
	{
		label: "手",
		icon: "👋", // タブの目印
		emojis: [
			"👍",
			"👎",
			"👌",
			"✌️",
			"🤞",
			"🤟",
			"🤙",
			"👋",
			"👏",
			"🙌",
			"👐",
			"🤲",
			"🙏",
			"💪",
			"✊",
			"👊",
			"🤝",
			"☝️",
			"👆",
			"👇",
			"👉",
			"👈",
			"✋",
			"🤚",
		],
	},
	{
		label: "気持ち",
		icon: "❤️", // タブの目印
		emojis: [
			"❤️",
			"🧡",
			"💛",
			"💚",
			"💙",
			"💜",
			"🤍",
			"🖤",
			"💕",
			"💖",
			"💗",
			"💓",
			"💯",
			"✨",
			"🌟",
			"⭐",
			"🔥",
			"💥",
			"💦",
			"💤",
			"💢",
			"❗",
			"❓",
			"⭕",
		],
	},
	{
		label: "食べ物",
		icon: "🍙", // タブの目印
		emojis: [
			"🍚",
			"🍙",
			"🍛",
			"🍜",
			"🍝",
			"🍣",
			"🍱",
			"🍞",
			"🍳",
			"🥗",
			"🍕",
			"🍔",
			"🍟",
			"🍗",
			"🍖",
			"🍰",
			"🍩",
			"🍪",
			"🍫",
			"🍎",
			"🍓",
			"🍵",
			"☕",
			"🍺",
		],
	},
	{
		label: "生活",
		icon: "🏠", // タブの目印
		emojis: [
			"🏠",
			"🚃",
			"🚗",
			"🚲",
			"⏰",
			"📅",
			"📝",
			"📚",
			"🎒",
			"👕",
			"🧺",
			"🧹",
			"🛁",
			"🛏️",
			"🧴",
			"💊",
			"☔",
			"☀️",
			"⛅",
			"❄️",
			"🌙",
			"🎂",
			"🎁",
			"🎵",
		],
	},
];

//型
type Props = {
	onSelect: (emoji: string) => void; // 絵文字を押したとき
};

//関数
const EmojiPicker = ({ onSelect }: Props) => {
	const [groupLabel, setGroupLabel] = useState(EMOJI_GROUPS[0].label);
	const group =
		EMOJI_GROUPS.find((g) => g.label === groupLabel) ?? EMOJI_GROUPS[0];

	return (
		<div className={styles.picker}>
			{/* 種類のタブ（押しやすいよう、目印の絵文字を大きく出し、その下に名前を出す） */}
			<div className={styles.tabs} role="tablist">
				{EMOJI_GROUPS.map((g) => (
					<button
						key={g.label}
						type="button"
						role="tab"
						aria-selected={g.label === group.label}
						className={`${styles.tab} ${g.label === group.label ? styles.tabSelected : ""}`}
						onClick={() => setGroupLabel(g.label)}
					>
						<span className={styles.tabIcon} aria-hidden="true">
							{g.icon}
						</span>
						<span className={styles.tabLabel}>{g.label}</span>
					</button>
				))}
			</div>

			{/* 絵文字（押すと onSelect に渡す） */}
			<div className={styles.grid}>
				{group.emojis.map((emoji) => (
					<button
						key={emoji}
						type="button"
						className={styles.emoji}
						aria-label={`${emoji} を入れる`}
						onClick={() => onSelect(emoji)}
					>
						{emoji}
					</button>
				))}
			</div>
		</div>
	);
};

export default EmojiPicker;

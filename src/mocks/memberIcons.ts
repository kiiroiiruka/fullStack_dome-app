//ほかのメンバーの仮のアイコン（src/assets/members/ のイラスト）
// 本物のバックエンドでは、それぞれの人がアカウント作成や設定で選んだアイコンが入る
import nekoIcon from "@/assets/members/neko.svg";
import penIcon from "@/assets/members/pen.svg";
import shirokumaIcon from "@/assets/members/shirokuma.svg";
import takatsukaIcon from "@/assets/members/takatsuka.svg";
import tanukiIcon from "@/assets/members/tanuki.svg";

// メンバー ID → アイコンの URL
export const MEMBER_ICONS: Record<string, string> = {
	neko: nekoIcon,
	shirokuma: shirokumaIcon,
	tanuki: tanukiIcon,
	pen: penIcon,
	takatsuka: takatsukaIcon,
};

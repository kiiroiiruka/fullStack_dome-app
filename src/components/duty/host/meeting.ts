//司会がする会（訓読会・祈祷会・自分で作った司会テンプレ）と、会の画面の URL・アイコン
import { book, documentText } from "ionicons/icons";
// 祈る手のアイコン（Ionicons にないため Google の Material Symbols から追加。ライセンスは同じフォルダの LICENSE-material-symbols.txt）
import foldedHands from "@/assets/icons/folded-hands.svg";

// 司会がする会1つ分（id は司会テンプレの ID。訓読会は kundoku、祈祷会は prayer）
export type HostMeeting = { id: string; title: string };

// 会の画面の URL（例：祈祷会 → /tabs/duty/host/prayer）
export const meetingPath = (id: string) =>
	`/tabs/duty/host/${encodeURIComponent(id)}`;

// 会のボタンのアイコン（訓読会は本、祈祷会は祈る手、自分で作った会は書類）
export const meetingIcon = (id: string) =>
	id === "kundoku" ? book : id === "prayer" ? foldedHands : documentText;

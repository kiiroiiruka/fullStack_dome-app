//担当順序（誰がいつ担当か）の型。司会テンプレと担当テンプレで同じものを使う
//
// 決め方は3つ。決め方を切り替えても、ほかの決め方の中身は消さずに持っておく。
// weekday：曜日ごとに担当を決める / rotation：人の順番で回す / calendar：カレンダーで日にちごとに決める

// 担当の決め方
export type AssignmentMode = "weekday" | "rotation" | "calendar";

// 担当順序
export type AssignmentRule = {
	mode: AssignmentMode;
	weekdays: string[][]; // 曜日ごとの担当のメンバー ID（0：月 〜 6：日。1日に何人でもいい）
	rotation: string[]; // 順番で回すときのメンバー ID の並び
};

// 新しく作るときの担当順序（曜日で、まだ誰もいない。順番で回すときは、渡したメンバーを並べておく）
export const emptyRule = (rotation: string[]): AssignmentRule => ({
	mode: "weekday",
	weekdays: [[], [], [], [], [], [], []],
	rotation,
});

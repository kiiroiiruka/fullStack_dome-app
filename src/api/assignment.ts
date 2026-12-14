//担当順序（誰がいつ担当か）の型。司会テンプレと担当テンプレで同じものを使う
//
// 決め方は3つ。決め方を切り替えても、ほかの決め方の中身は消さずに持っておく。
// weekday：曜日ごとに担当を決める / rotation：人の順番で回す / calendar：カレンダーで日にちごとに決める
// カレンダーのときは、さらに「誰が日にちを決めるか」を選ぶ（calendarBy）

// 担当の決め方
export type AssignmentMode = "weekday" | "rotation" | "calendar";

// カレンダーで決めるとき、誰が日にちを決めるか
// self：食当と同じように、各自が担当ページのカレンダーで自分の担当日を入れる
// settings：設定画面のカレンダーで、1日ずつ担当の人を入れておく
export type CalendarBy = "self" | "settings";

// 担当順序
export type AssignmentRule = {
	mode: AssignmentMode;
	weekdays: string[][]; // 曜日ごとの担当のメンバー ID（0：月 〜 6：日。1日に何人でもいい）
	rotation: string[]; // 順番で回すときのメンバー ID の並び
	calendarBy?: CalendarBy; // カレンダーのとき、誰が日にちを決めるか（ないときは self）
	calendarDays?: Record<string, string[]>; // カレンダーの日にちごとの担当のメンバー ID（例：{"2026-12-05": ["neko"]}）
};

// 新しく作るときの担当順序（曜日で、まだ誰もいない。順番で回すときは、渡したメンバーを並べておく）
export const emptyRule = (rotation: string[]): AssignmentRule => ({
	mode: "weekday",
	weekdays: [[], [], [], [], [], [], []],
	rotation,
	calendarBy: "self",
	calendarDays: {},
});

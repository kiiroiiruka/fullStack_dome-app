//仮のデータベース（バックエンドができるまでの代わり）
//
// ブラウザのローカルストレージに保存するので、ページを読み込み直してもデータが残る。
// ただし、その端末のそのブラウザの中だけに保存される（ほかの人のスマホには伝わらない）。
//
// 最初の状態に戻したいときは、ブラウザの開発者ツールのコンソールで次を実行して、読み込み直す
//   localStorage.removeItem("dormapp-mock-db")

import type { DutyKind, MealStatus, TeaStatus } from "@/api/duty";
import type { ScheduleEvent } from "@/api/schedule";
import { toDateKey } from "@/utils/time";

// ローカルストレージに保存するときの名前
const STORAGE_KEY = "dormapp-mock-db";

// 仮のデータベースの中身
export type MockDb = {
	homeName: string; // ホーム名
	myName: string; // ログインしている自分の名前（ログインができるまでの仮）
	assigneeNames: Record<DutyKind, string>; // それぞれの担当者の名前
	changeRequested: Record<DutyKind, boolean>; // それぞれの担当で、担当変更を求めているかどうか
	mealStatus: MealStatus; // 今日の食当の料理状況
	dishName: string | null; // 今日の料理名（入れていなければ null）
	recentDishes: string[]; // 最近つくった料理名（新しい順）
	teaStatus: TeaStatus; // 今日の米茶ポレの作業状況
	members: string[]; // ホームのメンバー（担当表を作るのに使う）
	scheduleEditors: Record<DutyKind, string | null>; // それぞれの担当表を今編集している人（いなければ null）
	readNoticeIds: string[]; // 自分がもう読んだ追加の連絡の ID
	seenScheduleMemberIds: string[]; // 自分がもう見た「今日の予定」の、メンバーの ID
	// 自分のスケホ（日付「2026-12-05」ごと。入力していない日は入っていない）
	mySchedules: Record<string, { hasDinner: boolean; events: ScheduleEvent[] }>;
	// 自分が送った追加の連絡
	myNotices: { id: string; postedAt: string; message: string }[];
};

// 最初のデータ。担当者の名前を myName と同じ「あなた」にすると、自分が担当のときの表示を試せる
const initialDb: MockDb = {
	homeName: "大宮ホーム",
	myName: "あなた",
	assigneeNames: {
		meal: "ペン君", // 食当の担当
		host: "ペン君", // 司会の担当
		tea: "ペン君", // 米茶ポレの担当
	},
	changeRequested: { meal: false, host: false, tea: false },
	mealStatus: "notStarted",
	dishName: null,
	recentDishes: ["カレー", "親子丼", "野菜炒め"], // 試しやすいように、最初から少し入れておく（仮）
	teaStatus: "notStarted",
	// スケホの仮のデータ（scheduleData.ts）のメンバーと同じ人たち（前に保存したデータがあると、そちらが使われる）
	members: ["猫さん", "白熊君", "たぬき君", "ペン君", "高塚", "あなた"],
	// 試しやすいように、食当の担当表は「猫さん」が編集中にしておく（仮）
	// 誰も編集していないときの表示を試すときは、meal を null にする
	scheduleEditors: { meal: "猫さん", host: null, tea: null },
	// 試しやすいように、今日の連絡のうち高塚の連絡（n7）だけまだ読んでいないことにしておく（「新着」が1件付く）
	readNoticeIds: ["n1", "n2", "n3", "n4", "n5", "n6"],
	seenScheduleMemberIds: [], // まだ誰の予定も見ていない（新着の印は scheduleData.ts の isNew が true の人に付く）
	// 試しやすいように、今日のスケホだけ入力したことにしておく（明日はまだ。メニューに「未」が付く）
	mySchedules: {
		[toDateKey(new Date())]: {
			hasDinner: true,
			events: [
				{ start: "00:00", title: "睡眠" },
				{ start: "06:30", title: "訓読会" },
				{ start: "08:00", title: "大学" },
				{ start: "12:00", title: "料理" },
				{ start: "19:30", title: "夕食" },
				{ start: "21:30", title: "勉強" },
			],
		},
	},
	myNotices: [],
};

// 仮のデータベースを読む（まだ保存されていなければ、最初のデータを使う）
// 前に保存したデータに、あとから増やした項目がないときは、最初のデータの値で補う
export const readDb = (): MockDb => {
	const saved = localStorage.getItem(STORAGE_KEY);
	const db = structuredClone(initialDb);
	return saved ? { ...db, ...(JSON.parse(saved) as Partial<MockDb>) } : db;
};

// 仮のデータベースに書き込む
export const writeDb = (db: MockDb): void => {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

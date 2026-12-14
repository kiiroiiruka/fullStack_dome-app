//仮のデータベース（バックエンドができるまでの代わり）
//
// ブラウザのローカルストレージに保存するので、ページを読み込み直してもデータが残る。
// ただし、その端末のそのブラウザの中だけに保存される（ほかの人のスマホには伝わらない）。
//
// 最初の状態に戻したいときは、ブラウザの開発者ツールのコンソールで次を実行して、読み込み直す
//   localStorage.removeItem("dormapp-mock-db")

import type { DutyKind, MealStatus } from "@/api/duty";
import type { DutyTemplate } from "@/api/dutyTemplate";
import type { GoingOutKind } from "@/api/goingOut";
import type { HostTemplate } from "@/api/hostTemplate";
import type { ScheduleEvent } from "@/api/schedule";
import type { Settings } from "@/api/settings";
// 米茶ポレの作業内容の仮の画像（本物のバックエンドでは、サーバーにある画像の URL を返す）
import teaWork1 from "@/assets/duty/tea/tea-work-1.svg";
import teaWork2 from "@/assets/duty/tea/tea-work-2.svg";
import { DEMO_ACCOUNT } from "@/utils/mockApi";
import { toDateKey } from "@/utils/time";
import { MEMBER_ICONS } from "./memberIcons";
import { dateKeyFromToday, MY_ID } from "./utils";

// ローカルストレージに保存するときの名前
const STORAGE_KEY = "dormapp-mock-db";

// 仮のデータベースの中身
export type MockDb = {
	homeName: string; // ホーム名
	myName: string; // ログインしている自分の名前（ログインができるまでの仮）
	// 食当は、食当担当日の設定（カレンダー）で今日の日付に入っている人。司会は、訓読会の司会テンプレの担当順序から決める
	// 「代わりに食当をやる」で今日だけ変えた食当（その日が過ぎたら使わない）
	mealOverride: { date: string; name: string } | null;
	// 担当順序が「順番」のときの、今の担当のメンバー ID（"host"：司会、ほかは担当テンプレの ID）
	// 日付では進まない。担当が終わったときに、次の人を選んで渡す（入っていなければ、並びの最初の人）
	rotationHolders: Record<string, string>;
	// 司会が「曜日」「カレンダー」のときに、「代わりに司会をやる」などで今日だけ変えた司会（その日が過ぎたら使わない）
	hostOverride: { date: string; memberId: string } | null;
	changeRequested: Record<DutyKind, boolean>; // それぞれの担当で、担当変更を求めているかどうか
	mealStatus: MealStatus; // 今日の食当の料理状況
	dishName: string | null; // 今日の料理名（入れていなければ null）
	// 料理状況・料理名・担当変更の募集が、どの日のものか（「2026-12-05」。日付が変わったら、読むときに最初に戻す）
	dutyDay: string;
	recentDishes: string[]; // 最近つくった料理名（新しい順）
	members: string[]; // ホームのメンバー（担当表を作るのに使う）
	scheduleEditors: Record<DutyKind, string | null>; // それぞれの担当表を今編集している人（いなければ null）
	readNoticeIds: string[]; // 自分がもう読んだ追加の連絡の ID
	seenScheduleMemberIds: string[]; // 自分がもう見た「今日の予定」の、メンバーの ID
	// 自分のスケホ（日付「2026-12-05」ごと。入力していない日は入っていない）
	mySchedules: Record<string, { hasDinner: boolean; events: ScheduleEvent[] }>;
	// 自分が送った追加の連絡
	myNotices: { id: string; postedAt: string; message: string }[];
	// 自分が、ほかの人の連絡にした返答
	myReplies: {
		id: string;
		noticeId: string;
		message: string;
		repliedAt: string;
	}[];
	// 行ってきます・おかえりなさい（memberId は書いた人。自分は "me"）
	goingOut: {
		id: string;
		kind: GoingOutKind;
		memberId: string;
		startDate: string;
		endDate: string;
		message: string;
	}[];
	// 足りないもの（reporterId は書いた人、assigneeId は買ってくる担当の人。どちらも自分は "me"）
	stockItems: {
		id: string;
		reporterId: string;
		message: string;
		reportedAt: string;
		assigneeId: string | null;
		assigneeMessage?: string | null; // 担当した人の一言（前に保存したものにはない）
	}[];
	// 公的な予定表の予定
	publicEvents: {
		id: string;
		title: string;
		startDate: string;
		endDate: string;
		allDay: boolean;
		startTime: string | null;
		endTime: string | null;
	}[];
	publicScheduleEditor: string | null; // 公的な予定表を今編集している人の名前（いなければ null）
	// 自分がもう見たもの（「新着」の印を付けないもの）の ID
	seenIds: { goingOut: string[]; stock: string[]; publicSchedule: string[] };
	// 設定ページの中身（canEditHome・isRepresentative は representativeId から作るので持たない）
	// （dutyTemplates は dutyTemplateDetails から作るので持たない）
	settings: Omit<
		Settings,
		"canEditHome" | "isRepresentative" | "members" | "dutyTemplates"
	> & {
		representativeId: string; // 代表者のメンバー ID（自分は "me"）
		// 性別は保存しない（返すときに、自分は設定のプロフィール、ほかの人は仮のデータから入れる）
		members: Omit<Settings["members"][number], "isRepresentative" | "gender">[];
	};
	// 司会テンプレの中身（ID ごと。kundoku・prayer は最初からあるもの）
	hostTemplateDetails: Record<string, HostTemplate>;
	// 担当テンプレ（その他の担当）の中身（ID ごと。tea は最初からある米茶ポレ）
	dutyTemplateDetails: Record<string, DutyTemplate>;
	// その他の担当を完了にした日（ID ごと。今日の日付なら、今日は完了）
	extraDutyDoneDates: Record<string, string>;
	// その他の担当を完了にした人（ID ごと。完了した日は、次の人に渡したあとも、この人を担当として出す）
	extraDutyDoneBy: Record<string, string[]>;
	// アカウントとログイン（auth.ts の返事で使う）
	auth: {
		accounts: MockAccount[]; // 作ったアカウント
		loggedInUserId: string | null; // ログインしているアカウントのユーザー ID（null：ログインしていない）
		// メールに送った確認番号（メールアドレスごと）
		emailCodes: Record<string, { code: string; sentAt: number }>;
		// 番号を確かめたメールアドレス（アカウント作成の合言葉ごと）
		signupTokens: Record<string, string>;
		homeIconUrl: string | null; // ホームのアイコン（ホームを作るときに選んだもの）
	};
};

// アカウント1つ分
// 仮のバックエンドにはホームが1つ（大宮ホームのデータ）しかないので、
// ホームを作ったり招待されたりしたら、そのホームに入ったことにする
export type MockAccount = {
	email: string;
	password: string; // 仮なので、そのまま保存する（本物のサーバーでは必ずハッシュにする）
	userId: string;
	name: string; // 名前（入れていなければユーザー ID）
	gender: "男性" | "女性" | null; // 性別（個人情報入力でまだ選んでいなければ null）
	birthday: string | null; // 生年月日（「2000-04-01」。入れていなければ null）
	iconUrl: string | null;
	hasHome: boolean; // ホームに入っているか
	isRepresentative: boolean; // ホームの代表者か
};

// ほかの人のユーザー ID（大宮ホームのメンバー。アカウント作成で同じ ID は使えない・ホーム作成で招待できる）
export const OTHER_USER_IDS = [
	"neko",
	"shirokuma",
	"tanuki",
	"pen",
	"takatsuka",
];

// ほかのホームのホーム ID（ホーム作成で同じ ID は使えない）
export const TAKEN_HOME_IDS = ["omiya-home"];

// 司会テンプレの最初の担当順序（曜日ごと。月〜日）
const defaultRule = (): HostTemplate["rule"] => ({
	mode: "weekday",
	weekdays: [
		["neko"],
		["shirokuma"],
		["tanuki"],
		["pen"],
		[MY_ID],
		["neko", "pen"],
		[],
	],
	rotation: [MY_ID, "neko", "shirokuma", "tanuki", "pen", "takatsuka"],
});

// 黙祷の原稿（訓読会・祈祷会で同じ。仮の文）
const silentPrayer = (meeting: string) => ({
	title: "黙祷",
	body: `ただいまより${meeting}を始めます。敬拝をお捧げ致しますので、ご起立ください。\n\nハヌルブモニムグァ チョンジイン チャンブモニムッケ キョンベ パロ\n하늘부모님과 천지인 참부모님께 경배 바로`,
});

// 祈祷会の原稿（ホームで使っている紙の原稿と同じ）
// 韓国語の行は、上の行に読み方（カタカナ）を書いている
// timers は項目ごとのタイマー（分）。会の画面で、項目の下にタイマーのボタンが出る
const prayerSections = [
	{
		id: "p1",
		title: "黙祷（1分前から）",
		body: "ただいまより祈祷会を始めます。敬拝をお捧げ致しますので、ご起立ください。\n\nハヌルプモニムグァ チョンジイン チャンプモニムッケ キョンベ パロ\n하늘부모님과 천지인 참부모님께 경배 바로",
	},
	{ id: "p2", title: "家庭盟誓（8節）", body: "" },
	{ id: "p3", title: "代表報告（司会）", body: "" },
	{
		id: "p4",
		timers: [2],
		title: "お知らせ",
		body: "明日の訓読会の司会は〇〇さん、米茶ポレの人は〇〇さんです。\n\n他にお知らせのある方はいますか？\n\n各自明日のスケジュール報告を LINE グループにお願いします。（2分程度）",
	},
	{ id: "p5", title: "対象者の共有（動きがある人）", body: "" },
	{
		id: "p6",
		timers: [2],
		title: "一日の歩みの共有",
		body: "ペアになって2分ずつ今日の歩みをシェアリングしていきます。（2分間計る）",
	},
	{
		id: "p7",
		timers: [7],
		title: "精誠",
		body: "7分間全体で精誠の時間を持っていきます。よろしくお願いします。\n\n（BGM 流す）",
	},
	{
		id: "p8",
		timers: [1, 3],
		title: "全体祈祷",
		body: "全体ご起立ください。\n\n最初にお母様のみ言を訓読していきます。\n\n対象者（司会者でも可）の呼名祈祷1分間お願いします。（BGM 流す）\n\n全体祈祷3分間お願いします。",
	},
	{
		id: "p9",
		title: "敬礼（立礼）",
		body: "ハヌルプモニムグァ チョンジイン チャンプモニムッケ キョンベ パロ\n하늘부모님과 천지인 참부모님께 경배 바로\n\nご挨拶いたします。\n\nハヌルプモニム チョンジイン チャンプモニム カムサハムニダ\n하늘부모님 천지인 참부모님 감사합니다.\nアンニョンヒ チュムシプシオ\n안녕히주무십쇼.\n\nヨロブン カムサハムニダ\n여러분 감사합니다.\nアンニョンヒ チュムセヨ\n안녕히주무세요.",
	},
	{
		id: "p10",
		title: "閉会",
		body: "以上で祈祷会を終わります。ありがとうございました。\n\nヤー シージャッ アージュ\n孝情準備（야） 시자（아주!）",
	},
];

// 何時間前の日時（ISO 形式）。足りないものの最初のデータに使う
const hoursAgo = (hours: number): string =>
	new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

// 最初のデータ。担当者の名前を myName と同じ「あなた」にすると、自分が担当のときの表示を試せる
const initialDb: MockDb = {
	homeName: "大宮ホーム",
	myName: "あなた",
	mealOverride: null,
	rotationHolders: {},
	hostOverride: null,
	changeRequested: { meal: false, host: false },
	mealStatus: "notStarted",
	dishName: null,
	dutyDay: dateKeyFromToday(0),
	recentDishes: ["カレー", "親子丼", "野菜炒め"], // 試しやすいように、最初から少し入れておく（仮）
	// スケホの仮のデータ（scheduleData.ts）のメンバーと同じ人たち（前に保存したデータがあると、そちらが使われる）
	members: ["猫さん", "白熊君", "たぬき君", "ペン君", "高塚", "あなた"],
	// 試しやすいように、食当の担当表は「猫さん」が編集中にしておく（仮）
	// 誰も編集していないときの表示を試すときは、meal を null にする
	scheduleEditors: { meal: "猫さん", host: null },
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
	myReplies: [],
	// 行ってきます・おかえりなさい（日付は今日からの日数で書くので、いつ開いても試せる）
	goingOut: [
		{
			id: "g1",
			kind: "leaving",
			memberId: "tanuki",
			startDate: dateKeyFromToday(-4),
			endDate: dateKeyFromToday(30),
			message: "いってきます！",
		},
		{
			id: "g2",
			kind: "leaving",
			memberId: "neko",
			startDate: dateKeyFromToday(3),
			endDate: dateKeyFromToday(5),
			message: "実家に帰ります。お土産買ってきます",
		},
		{
			id: "g3",
			kind: "arriving",
			memberId: "tanuki",
			startDate: dateKeyFromToday(-1),
			endDate: dateKeyFromToday(1),
			message: "自分の妹が泊まりに来ます！",
		},
		{
			id: "g4",
			kind: "arriving",
			memberId: "shirokuma",
			startDate: dateKeyFromToday(10),
			endDate: dateKeyFromToday(10),
			message: "大学の友達が1泊します",
		},
		{
			id: "g5",
			kind: "leaving",
			memberId: "pen",
			startDate: dateKeyFromToday(-20),
			endDate: dateKeyFromToday(-15),
			message: "出張に行ってきます", // もう終わったもの（一覧には出ない）
		},
	],
	// 足りないもの（担当がいないもの・自分が担当のもの・ほかの人が担当のもの）
	stockItems: [
		{
			id: "s1",
			reporterId: "tanuki",
			message: "トイレットペーパー残り少ない",
			reportedAt: hoursAgo(1),
			assigneeId: null,
		},
		{
			id: "s2",
			reporterId: "tanuki",
			message: "塩の残り少ない",
			reportedAt: hoursAgo(20),
			assigneeId: MY_ID,
			assigneeMessage: "今日買ってきます！",
		},
		{
			id: "s3",
			reporterId: "tanuki",
			message: "砂糖の残り少ない",
			reportedAt: hoursAgo(30),
			assigneeId: "shirokuma",
			assigneeMessage: "明日行きます🛒",
		},
	],
	// 公的な予定表（何日も続く予定もある）
	publicEvents: [
		{
			id: "p1",
			title: "大掃除",
			startDate: dateKeyFromToday(2),
			endDate: dateKeyFromToday(2),
			allDay: false,
			startTime: "09:00",
			endTime: "12:00",
		},
		{
			id: "p2",
			title: "冬の修練会",
			startDate: dateKeyFromToday(4),
			endDate: dateKeyFromToday(8),
			allDay: false,
			startTime: "13:00", // 何日も続いて、時刻もある予定（最初の日は13時から、最後の日は15時まで）
			endTime: "15:00",
		},
		{
			id: "p3",
			title: "ホーム会議",
			startDate: dateKeyFromToday(-3),
			endDate: dateKeyFromToday(-3),
			allDay: false,
			startTime: "20:00",
			endTime: "21:30",
		},
		{
			id: "p4",
			title: "ホームの誕生日会",
			startDate: dateKeyFromToday(0),
			endDate: dateKeyFromToday(0),
			allDay: true, // 終日の予定
			startTime: null,
			endTime: null,
		},
	],
	// 試しやすいように、公的な予定表は誰も編集していないことにしておく（編集を試せる）
	// 誰かが編集中のときの表示を試すときは、"猫さん" などにする
	publicScheduleEditor: null,
	// 試しやすいように、メニューの件数がそれぞれ 2・1・1 になるようにしておく
	// （行ってきます g1・g3、足りないもの s1、予定表 p2 がまだ見ていないもの）
	seenIds: {
		goingOut: ["g2", "g4", "g5"],
		stock: ["s2", "s3"],
		publicSchedule: ["p1", "p3", "p4"],
	},
	settings: {
		profile: {
			name: "あなた",
			userId: "anata",
			iconUrl: null,
			role: "大宮ホーム（代表）",
			gender: "男性",
			birthday: "2001-04-01",
			age: 25,
			bio: "よろしくお願いします！",
		},
		// 試しやすいように、自分を代表者にしておく（ホームの設定を変えられる）
		// 代表者ではないときの表示を試すときは、"pen" などにする
		representativeId: MY_ID,
		home: {
			name: "大宮ホーム",
			homeId: "omiya-home",
			contactEmail: "omiya@example.com",
			shareMeal: true,
			shareHost: true,
			authority: "representativeOnly",
		},
		members: [
			{
				memberId: MY_ID,
				name: "あなた",
				iconUrl: null,
				isTemporary: false,
				canEditPublic: true,
			},
			{
				memberId: "neko",
				name: "猫さん",
				iconUrl: MEMBER_ICONS.neko,
				isTemporary: false,
				canEditPublic: true,
			},
			{
				memberId: "shirokuma",
				name: "白熊君",
				iconUrl: MEMBER_ICONS.shirokuma,
				isTemporary: false,
				canEditPublic: false,
			},
			{
				memberId: "tanuki",
				name: "たぬき君",
				iconUrl: MEMBER_ICONS.tanuki,
				isTemporary: false,
				canEditPublic: false,
			},
			{
				memberId: "pen",
				name: "ペン君",
				iconUrl: MEMBER_ICONS.pen,
				isTemporary: false,
				canEditPublic: true,
			},
			{
				memberId: "takatsuka",
				name: "高塚",
				iconUrl: MEMBER_ICONS.takatsuka,
				isTemporary: true,
				canEditPublic: false,
			},
		],
		hostTemplates: [{ id: "ht1", title: "朝の集い" }],
		notification: {
			enabled: true,
			perDuty: true,
			time: "07:00",
		},
	},
	// 原稿の文は仮のもの
	hostTemplateDetails: {
		kundoku: {
			id: "kundoku",
			title: "訓読会",
			isBuiltIn: true,
			rule: defaultRule(),
			sections: [
				{ id: "k1", ...silentPrayer("訓読会") },
				{ id: "k2", title: "家庭盟誓", body: "家庭盟誓を唱和します。（仮）" },
				{ id: "k3", title: "訓読", body: "本日の訓読箇所を読みます。（仮）" },
				{ id: "k4", title: "祈祷", body: "代表祈祷をお願いします。（仮）" },
			],
			shareManuscript: false,
		},
		prayer: {
			id: "prayer",
			title: "祈祷会",
			isBuiltIn: true,
			rule: defaultRule(),
			sections: prayerSections,
			shareManuscript: true,
		},
		ht1: {
			id: "ht1",
			title: "朝の集い",
			isBuiltIn: false,
			rule: { ...defaultRule(), mode: "rotation" },
			sections: [
				{ id: "a1", title: "あいさつ", body: "おはようございます。（仮）" },
			],
			shareManuscript: false,
		},
	},
	// 米茶ポレは最初から入っている担当テンプレ（削除もできる）
	dutyTemplateDetails: {
		tea: {
			id: "tea",
			title: "米茶ポレ",
			rule: {
				mode: "weekday",
				// 月〜日の担当（試しやすいように、毎日だれかが担当にしておく）
				weekdays: [
					["pen"],
					["neko"],
					["shirokuma"],
					["tanuki"],
					[MY_ID],
					["pen", "neko"],
					[MY_ID],
				],
				rotation: [MY_ID, "neko", "shirokuma", "tanuki", "pen"],
			},
			// 作業内容（司会の原稿と同じ形。画像は assets の仮の画像）
			sections: [
				{
					id: "w1",
					title: "手順1",
					body: "作業内容の画像 1（仮）",
					imageUrl: teaWork1,
					timers: [],
				},
				{
					id: "w2",
					title: "手順2",
					body: "作業内容の画像 2（仮）",
					imageUrl: teaWork2,
					timers: [],
				},
			],
			shared: true,
		},
	},
	extraDutyDoneDates: {},
	extraDutyDoneBy: {},
	auth: {
		accounts: [
			{
				...DEMO_ACCOUNT,
				userId: "anata",
				name: "あなた",
				gender: "男性",
				birthday: "2001-04-01",
				iconUrl: null,
				hasHome: true,
				isRepresentative: true,
			},
		],
		loggedInUserId: null, // 最初はログインしていない（スタート画面から始まる）
		emailCodes: {},
		signupTokens: {},
		homeIconUrl: null,
	},
};

// 仮のデータベースを読む（まだ保存されていなければ、最初のデータを使う）
// 前に保存したデータに、あとから増やした項目がないときは、最初のデータの値で補う
export const readDb = (): MockDb => {
	const saved = localStorage.getItem(STORAGE_KEY);
	const db = structuredClone(initialDb);
	if (!saved) return db;
	const merged = { ...db, ...(JSON.parse(saved) as Partial<MockDb>) };
	// 前は作業内容を「画像と説明」の並び（workImages）で持っていた。今の形（項目の並び）に移す
	for (const template of Object.values(merged.dutyTemplateDetails)) {
		template.sections ??= toSectionsFromOldImages(template);
		delete (template as { workImages?: unknown }).workImages;
	}
	// 日付が変わったら、その日だけの担当の状態（料理状況・料理名・担当変更の募集）を最初に戻す
	// 司会が「順番」のときの募集は、日をまたいでも続ける（次に渡すまで同じ人が担当のため）
	const today = dateKeyFromToday(0);
	if (merged.dutyDay !== today) {
		merged.dutyDay = today;
		merged.mealStatus = "notStarted";
		merged.dishName = null;
		merged.changeRequested.meal = false;
		if (merged.hostTemplateDetails.kundoku?.rule.mode !== "rotation") {
			merged.changeRequested.host = false;
		}
	}
	// 前はほかのメンバーのアイコンがなかった。アイコンがない人には、仮のアイコンを入れる
	for (const member of merged.settings.members) {
		member.iconUrl ??= MEMBER_ICONS[member.memberId] ?? null;
	}
	return merged;
};

// 前の形の作業内容（画像と説明の並び）を、画像1枚ずつの項目にする（説明は項目の文にする）
const toSectionsFromOldImages = (template: DutyTemplate) => {
	const old = (
		template as DutyTemplate & {
			workImages?: { id: string; url: string; caption: string }[];
		}
	).workImages;
	return (old ?? []).map((image, index) => ({
		id: image.id,
		title: `手順${index + 1}`,
		body: image.caption,
		imageUrl: image.url,
		timers: [],
	}));
};

// 仮のデータベースに書き込む
export const writeDb = (db: MockDb): void => {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

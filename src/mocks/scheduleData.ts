//スケホの仮のデータ（見るだけで書き換えないので、ローカルストレージには保存しない）
import type { MemberSchedule, Notice } from "@/api/schedule";

// みんなの今日の予定
// どの時間に画面を開いても、前後1時間に何か予定があるように、1日中に予定を入れてある（仮）
export const memberSchedules: MemberSchedule[] = [
	{
		memberId: "neko",
		name: "猫さん",
		iconUrl: null,
		hasDinner: false,
		isNew: true,
		isEdited: false,
		events: [
			{ start: "00:00", end: "06:30", title: "睡眠" },
			{ start: "06:30", end: "07:00", title: "訓読会" },
			{ start: "08:00", end: "11:00", title: "大学" },
			{ start: "11:00", end: "12:00", title: "食事買い出し" },
			{ start: "12:00", end: "13:30", title: "料理" },
			{ start: "14:00", end: "19:00", title: "バイト" },
			{ start: "19:30", end: "21:00", title: "夕食" },
			{ start: "21:30", end: "23:59", title: "勉強" },
		],
	},
	{
		memberId: "shirokuma",
		name: "白熊君",
		iconUrl: null,
		hasDinner: true,
		isNew: false,
		isEdited: false,
		events: [
			{ start: "00:00", end: "07:00", title: "睡眠" },
			{ start: "07:00", end: "08:00", title: "朝の散歩" },
			{ start: "09:00", end: "12:30", title: "大学" },
			{ start: "12:30", end: "17:00", title: "研究室" },
			{ start: "17:30", end: "18:00", title: "帰宅" },
			{ start: "19:30", end: "21:00", title: "夕食" },
			{ start: "21:30", end: "23:59", title: "新歓会" },
		],
	},
	{
		memberId: "tanuki",
		name: "たぬき君",
		iconUrl: null,
		hasDinner: true,
		isNew: false,
		isEdited: true,
		events: [
			{ start: "00:00", end: "06:30", title: "睡眠" },
			{ start: "06:30", end: "07:00", title: "訓読会" },
			{ start: "07:00", end: "10:00", title: "食事買い出し" },
			{ start: "10:00", end: "16:00", title: "大学" },
			{ start: "16:00", end: "19:30", title: "料理" },
			{ start: "19:30", end: "21:30", title: "夕食" },
			{ start: "21:30", end: "23:59", title: "新歓会" },
		],
	},
	{
		memberId: "pen",
		name: "ペン君",
		iconUrl: null,
		hasDinner: true,
		isNew: false,
		isEdited: false,
		events: [
			{ start: "00:00", end: "06:00", title: "睡眠" },
			{ start: "06:30", end: "07:00", title: "訓読会" },
			{ start: "09:00", end: "18:00", title: "仕事" },
			{ start: "18:30", end: "19:00", title: "帰宅" },
			{ start: "19:30", end: "21:00", title: "夕食" },
			{ start: "21:00", end: "23:59", title: "自由時間" },
		],
	},
	{
		memberId: "takatsuka",
		name: "高塚",
		iconUrl: null,
		hasDinner: false,
		isNew: false,
		isEdited: true,
		events: [
			{ start: "00:00", end: "08:00", title: "睡眠" },
			{ start: "08:30", end: "17:30", title: "仕事" },
			{ start: "18:00", end: "22:00", title: "外食" },
			{ start: "22:00", end: "23:59", title: "帰宅" },
		],
	},
];

// 追加の連絡のもと（日時は「何日前の何時」で書き、返すときに本当の日時にする）
type NoticeSeed = Omit<Notice, "postedAt" | "memberName" | "iconUrl"> & {
	daysAgo: number; // 何日前か（0：今日）
	time: string; // 何時か（「10:30」）
};

const noticeSeeds: NoticeSeed[] = [
	{
		id: "n1",
		memberId: "tanuki",
		daysAgo: 7,
		time: "21:00",
		message: "来週の祈祷会、司会を代わってもらえる人いますか？",
		replies: [{ memberName: "ペン君" }],
	},
	{
		id: "n2",
		memberId: "tanuki",
		daysAgo: 2,
		time: "18:10",
		message: "バイトが長引くので、夕飯は残しておいてください！",
		replies: [],
	},
	{
		id: "n3",
		memberId: "neko",
		daysAgo: 1,
		time: "22:15",
		message: "明日の朝、洗濯機を使います",
		replies: [],
	},
	{
		id: "n4",
		memberId: "tanuki",
		daysAgo: 1,
		time: "20:00",
		message: "明日の訓読会、遅れて参加します",
		replies: [],
	},
	{
		id: "n5",
		memberId: "neko",
		daysAgo: 0,
		time: "07:30",
		message: "今日は夕飯いりません！",
		replies: [],
	},
	{
		id: "n6",
		memberId: "tanuki",
		daysAgo: 0,
		time: "09:45",
		message: "大学の用事があるので、夕方の新歓会に参加できません！",
		replies: [{ memberName: "白熊君" }],
	},
	{
		id: "n7",
		memberId: "takatsuka",
		daysAgo: 0,
		time: "12:05",
		message: "醤油がなくなりそうです",
		replies: [{ memberName: "猫さん" }, { memberName: "ペン君" }],
	},
];

// 連絡のもとを、返事の形（本当の日時・名前・アイコンつき）にする。古い順に並べる
export const buildNotices = (now: Date): Notice[] =>
	noticeSeeds
		.map(({ daysAgo, time, ...seed }) => {
			const member = memberSchedules.find((m) => m.memberId === seed.memberId);
			const [hours, minutes] = time.split(":").map(Number);
			const postedAt = new Date(now);
			postedAt.setDate(now.getDate() - daysAgo);
			postedAt.setHours(hours, minutes, 0, 0);
			return {
				...seed,
				memberName: member?.name ?? "不明",
				iconUrl: member?.iconUrl ?? null,
				postedAt: postedAt.toISOString(),
			};
		})
		.sort((a, b) => a.postedAt.localeCompare(b.postedAt));

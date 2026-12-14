//スケホの仮のデータ（見るだけで書き換えないので、ローカルストレージには保存しない）
import type { MemberSchedule, Notice } from "@/api/schedule";
import { MEMBER_ICONS } from "./memberIcons";

// みんなの今日の予定
// 終わる時刻（end）は任意。書いていなければ次の予定が始まるまで続く（最後の予定は 24:00 まで）
// 試しやすいように、いくつかの予定にだけ終わる時刻を書いてある（そのあとは空き時間になる）
export const memberSchedules: MemberSchedule[] = [
	{
		memberId: "neko",
		name: "猫さん",
		iconUrl: MEMBER_ICONS.neko,
		gender: "女性",
		hasDinner: false,
		isNew: true,
		events: [
			{ start: "00:00", title: "睡眠" },
			{ start: "06:30", title: "訓読会" },
			{ start: "08:00", end: "10:30", title: "大学" },
			{ start: "11:00", title: "食事買い出し" },
			{ start: "12:00", title: "料理" },
			{ start: "14:00", title: "バイト" },
			{ start: "19:30", title: "夕食" },
			{ start: "21:30", title: "勉強" },
		],
	},
	{
		memberId: "shirokuma",
		name: "白熊君",
		iconUrl: MEMBER_ICONS.shirokuma,
		gender: "男性",
		hasDinner: true,
		isNew: false,
		events: [
			{ start: "00:00", title: "睡眠" },
			{ start: "07:00", title: "朝の散歩" },
			{ start: "09:00", title: "大学" },
			{ start: "12:30", title: "研究室" },
			{ start: "17:30", title: "帰宅" },
			{ start: "19:30", title: "夕食" },
			{ start: "21:30", title: "新歓会" },
		],
	},
	{
		memberId: "tanuki",
		name: "たぬき君",
		iconUrl: MEMBER_ICONS.tanuki,
		gender: "男性",
		hasDinner: true,
		isNew: false,
		events: [
			{ start: "00:00", title: "睡眠" },
			{ start: "06:30", title: "訓読会" },
			{ start: "07:00", title: "食事買い出し" },
			{ start: "10:00", end: "15:00", title: "大学" },
			{ start: "16:00", title: "料理" },
			{ start: "19:30", title: "夕食" },
			{ start: "21:30", title: "新歓会" },
		],
	},
	{
		memberId: "pen",
		name: "ペン君",
		iconUrl: MEMBER_ICONS.pen,
		gender: "男性",
		hasDinner: true,
		isNew: false,
		events: [
			{ start: "00:00", title: "睡眠" },
			{ start: "06:30", title: "訓読会" },
			{ start: "09:00", title: "仕事" },
			{ start: "18:30", title: "帰宅" },
			{ start: "19:30", title: "夕食" },
			{ start: "21:00", title: "自由時間" },
		],
	},
	{
		memberId: "takatsuka",
		name: "高塚",
		iconUrl: MEMBER_ICONS.takatsuka,
		gender: "男性",
		hasDinner: false,
		isNew: false,
		events: [
			{ start: "00:00", title: "睡眠" },
			{ start: "08:30", title: "仕事" },
			{ start: "18:00", title: "外食" },
			{ start: "22:00", title: "帰宅" },
		],
	},
];

// 追加の連絡のもと（日時は「何日前の何時」で書き、返すときに本当の日時にする）
type NoticeSeed = Omit<
	Notice,
	"postedAt" | "memberName" | "iconUrl" | "gender" | "isRead" | "isMine"
> & {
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
		replies: [
			{ id: "r1", memberName: "ペン君", message: "やります！", isMine: false },
		],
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
		replies: [
			{ id: "r2", memberName: "白熊君", message: "了解です👍", isMine: false },
		],
	},
	{
		id: "n7",
		memberId: "takatsuka",
		daysAgo: 0,
		time: "12:05",
		message: "醤油がなくなりそうです",
		replies: [
			{
				id: "r3",
				memberName: "猫さん",
				message: "買ってきます！",
				isMine: false,
			},
			{ id: "r4", memberName: "ペン君", message: "🙏", isMine: false },
		],
	},
];

// 連絡のもとを、返事の形（本当の日時・名前・アイコン・読んだかどうかつき）にする。古い順に並べる
export const buildNotices = (now: Date, readIds: string[]): Notice[] =>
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
				gender: member?.gender ?? null,
				postedAt: postedAt.toISOString(),
				isRead: readIds.includes(seed.id),
				isMine: false,
			};
		})
		.sort((a, b) => a.postedAt.localeCompare(b.postedAt));

//司会がする会（訓読会・祈祷会）の種類と、会の画面の URL

// 司会がする会の種類
export type HostMeeting = "訓読会" | "祈祷会";

// 会ごとの URL の名前（URL に日本語を入れないため）
const MEETING_SLUGS: Record<HostMeeting, string> = {
	訓読会: "kundoku",
	祈祷会: "prayer",
};

// 会の画面の URL（例：祈祷会 → /tabs/duty/host/prayer）
export const meetingPath = (meeting: HostMeeting) =>
	`/tabs/duty/host/${MEETING_SLUGS[meeting]}`;

// URL の名前から会の種類に戻す（知らない名前なら null）
export const meetingFromSlug = (slug: string | undefined): HostMeeting | null =>
	(Object.keys(MEETING_SLUGS) as HostMeeting[]).find(
		(meeting) => MEETING_SLUGS[meeting] === slug,
	) ?? null;

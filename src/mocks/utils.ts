//仮のバックエンドの返事を作るときに、どの返事でも使うもの
import { HttpResponse } from "msw";
import type { Gender } from "@/api/auth";
import type { Member } from "@/api/member";
import { toDateKey } from "@/utils/time";
import { type MockDb, writeDb } from "./db";
import { memberSchedules } from "./scheduleData";

// 自分のメンバー ID（ログインができるまでの仮）
export const MY_ID = "me";

// 失敗の返事（{ message: "…" } と、400・404・409 などの番号）
export const errorJson = (message: string, status: number) =>
	HttpResponse.json({ message }, { status });

// 自分が代表者かどうか（ホームの設定・テンプレを変えられるのは代表者だけ）
export const isRepresentative = (db: MockDb) =>
	db.settings.representativeId === MY_ID;

// 代表者でなければ 403 を返す（代表者なら null）
export const forbidUnlessRepresentative = (db: MockDb) =>
	isRepresentative(db)
		? null
		: errorJson("ホームの設定は代表者だけが変更できます", 403);

// 仮のデータベースに書き込む。ローカルストレージに入りきらなかったとき（画像が大きすぎるとき）は、413 の返事を返す（書けたら null）
export const saveOrFail = (db: MockDb) => {
	try {
		writeDb(db);
		return null;
	} catch {
		return errorJson(
			"保存できる量を超えました。画像を減らしてください（仮のバックエンドの制限）",
			413,
		);
	}
};

// 送られてきた本文を読む（JSON でなければ null）
export const readBody = async <T>(request: Request): Promise<Partial<T>> =>
	((await request.json().catch(() => null)) as Partial<T> | null) ?? {};

// 送られてきた本文の { ids: [...] } を読む（文字の一覧でなければ null）
export const readIds = async (request: Request): Promise<string[] | null> => {
	const { ids } = await readBody<{ ids: unknown }>(request);
	return Array.isArray(ids) && ids.every((id) => typeof id === "string")
		? ids
		: null;
};

// ユーザー ID・ホーム ID として正しいか（英数字・ハイフン・下線の 3〜20 文字）
export const isUserId = (value: unknown): value is string =>
	typeof value === "string" && /^[A-Za-z0-9_-]{3,20}$/.test(value);

// 「2026-12-05」の形の日付かどうか
export const isDateKey = (value: unknown): value is string =>
	typeof value === "string" &&
	/^\d{4}-\d{2}-\d{2}$/.test(value) &&
	!Number.isNaN(new Date(value).getTime());

// 今日から days 日後の日付（「2026-12-05」。マイナスなら前の日）
export const dateKeyFromToday = (days: number): string => {
	const date = new Date();
	date.setDate(date.getDate() + days);
	return toDateKey(date);
};

// メンバー ID → 性別（自分は設定ページの性別、ほかの人はスケホの仮のデータの性別。わからなければ null）
export const genderOf = (db: MockDb, memberId: string): Gender | null => {
	if (memberId === MY_ID) {
		const { gender } = db.settings.profile;
		return gender === "男性" || gender === "女性" ? gender : null;
	}
	return memberSchedules.find((m) => m.memberId === memberId)?.gender ?? null;
};

// メンバー ID → 名前とアイコンと性別（自分は db.myName と、設定ページのアイコン・性別）
export const memberOf = (db: MockDb, memberId: string): Member => {
	if (memberId === MY_ID) {
		return {
			memberId,
			name: db.myName,
			iconUrl: db.settings.profile.iconUrl,
			gender: genderOf(db, MY_ID),
		};
	}
	const member = memberSchedules.find((m) => m.memberId === memberId);
	return {
		memberId,
		name: member?.name ?? "不明",
		iconUrl: member?.iconUrl ?? null,
		gender: member?.gender ?? null,
	};
};

// ホームのメンバー（設定に保存しているもの）→ 名前とアイコンと性別
export const homeMemberOf = (
	db: MockDb,
	{ memberId, name, iconUrl }: MockDb["settings"]["members"][number],
): Member => ({ memberId, name, iconUrl, gender: genderOf(db, memberId) });

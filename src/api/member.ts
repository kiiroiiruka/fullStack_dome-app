//メンバー（寮生）に関する型（いろいろな API の返事の中で使う）と、自分の情報の API
import type { Gender } from "./auth";
import { getJson } from "./client";

// メンバー1人分（名前とアイコンと性別）
export type Member = {
	memberId: string; // メンバーの ID
	name: string; // 名前
	iconUrl: string | null; // アイコン画像の URL（なければ null。仮のアイコンを出す）
	gender: Gender | null; // 性別（アイコンの枠の色に使う。男性：青・女性：赤。わからなければ null）
};

/**
 * 自分（ログインしている人）の名前とアイコンを取得する
 * GET /api/me
 */
export const fetchMe = async (): Promise<Member> =>
	getJson("/api/me", "自分の情報の取得に失敗しました");

// ほかの情報も持っているメンバーから、名前とアイコンと性別だけを取り出す
export const toMember = ({
	memberId,
	name,
	iconUrl,
	gender,
}: Member): Member => ({
	memberId,
	name,
	iconUrl,
	gender,
});

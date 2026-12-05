//メンバー（寮生）に関する型（いろいろな API の返事の中で使う）と、自分の情報の API
import { getJson } from "./client";

// メンバー1人分（名前とアイコン）
export type Member = {
	memberId: string; // メンバーの ID
	name: string; // 名前
	iconUrl: string | null; // アイコン画像の URL（なければ null。仮のアイコンを出す）
};

/**
 * 自分（ログインしている人）の名前とアイコンを取得する
 * GET /api/me
 */
export const fetchMe = async (): Promise<Member> =>
	getJson("/api/me", "自分の情報の取得に失敗しました");

// ほかの情報も持っているメンバーから、名前とアイコンだけを取り出す
export const toMember = ({ memberId, name, iconUrl }: Member): Member => ({
	memberId,
	name,
	iconUrl,
});

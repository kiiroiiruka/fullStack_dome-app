//アカウント作成・ログイン・ホーム作成の API（バックエンドとの通信）
//
// アカウント作成は 4 つの画面に分かれる：
//   1. メールアドレスに 5 けたの番号を送って、確かめる（sendEmailCode → verifyEmailCode）
//   2. パスワードとユーザー ID を決めて、アカウントを作る（signUp。作ったらログインした状態になる）
//   3. 名前・性別・生年月日・アイコンを入れる（updateSignupProfile）
//   4. 完了。ホームに招待されるのを待つか、自分で新しくホームを作る（createHome）
//
// ログインしているかどうかは、サーバーが覚えている（Cookie）。画面は fetchMe で確かめる。
import { getJson, sendJson } from "./client";

// ログインしている自分
export type Me = {
	userId: string; // ユーザー ID（招待してもらうときに伝える）
	name: string; // 名前
	iconUrl: string | null; // アイコン画像の URL（なければ null）
	gender: Gender | null; // 性別（個人情報入力でまだ選んでいなければ null）
	profileDone: boolean; // アカウント作成の「個人情報入力」を終えたか
	homeName: string | null; // 入っているホームの名前（まだどのホームにも入っていなければ null）
};

// 性別（個人情報入力で選ぶもの）
export type Gender = "男性" | "女性";

/**
 * ログインしている自分を取ってくる（ログインしていなければ null）
 * GET /api/auth/me（ログインしていなければ 401）
 */
export const fetchMe = async (): Promise<Me | null> => {
	const response = await fetch("/api/auth/me");
	if (response.status === 401) return null;
	if (!response.ok) throw new Error("ログイン状態の確認に失敗しました");
	return (await response.json()) as Me;
};

/**
 * メールアドレスに 5 けたの確認番号を送る
 * POST /api/auth/email-code
 * 返事の devCode は、仮のバックエンドだけが返す（本物のメールは送らないので、画面に番号を出して試せるようにする）
 */
export const sendEmailCode = (email: string) =>
	sendJson<{ resendAfterSeconds: number; devCode?: string }>(
		"POST",
		"/api/auth/email-code",
		{ email },
		"メールの送信に失敗しました",
	);

/**
 * メールに送られた番号を確かめる。合っていれば、アカウント作成の合言葉（signupToken）を返す
 * POST /api/auth/email-code/verify
 */
export const verifyEmailCode = (email: string, code: string) =>
	sendJson<{ signupToken: string }>(
		"POST",
		"/api/auth/email-code/verify",
		{ email, code },
		"番号の確認に失敗しました",
	);

/**
 * ユーザー ID がまだ使われていないか確かめる
 * GET /api/auth/user-ids/:userId
 */
export const checkUserId = (userId: string) =>
	getJson<{ available: boolean }>(
		`/api/auth/user-ids/${encodeURIComponent(userId)}`,
		"ユーザー ID の確認に失敗しました",
	);

/**
 * アカウントを作る（作ったら、ログインした状態になる）
 * POST /api/auth/signup
 */
export const signUp = (body: {
	signupToken: string;
	password: string;
	userId: string;
}) =>
	sendJson<Me>(
		"POST",
		"/api/auth/signup",
		body,
		"アカウントの作成に失敗しました",
	);

/**
 * アカウント作成のときの個人情報を保存する（名前が空なら、ユーザー ID を名前にする）
 * PUT /api/auth/profile
 */
export const updateSignupProfile = (body: {
	name: string;
	gender: Gender;
	birthday: string | null; // 「2000-04-01」（入れていなければ null）
	iconUrl: string | null;
}) =>
	sendJson<Me>(
		"PUT",
		"/api/auth/profile",
		body,
		"個人情報の保存に失敗しました",
	);

/**
 * ログインする（loginId はメールアドレスかユーザー ID）
 * POST /api/auth/login
 */
export const logIn = (loginId: string, password: string) =>
	sendJson<Me>(
		"POST",
		"/api/auth/login",
		{ loginId, password },
		"ログインに失敗しました",
	);

/**
 * ログアウトする
 * POST /api/auth/logout
 */
export const logOut = () =>
	sendJson("POST", "/api/auth/logout", undefined, "ログアウトに失敗しました");

/**
 * ホーム ID がまだ使われていないか確かめる
 * GET /api/homes/ids/:homeId
 */
export const checkHomeId = (homeId: string) =>
	getJson<{ available: boolean }>(
		`/api/homes/ids/${encodeURIComponent(homeId)}`,
		"ホーム ID の確認に失敗しました",
	);

/**
 * 新しくホームを作る（自分が代表者になる。memberUserIds の人を招待する）
 * POST /api/homes
 */
export const createHome = (body: {
	name: string;
	homeId: string;
	iconUrl: string | null;
	memberUserIds: string[];
}) => sendJson<Me>("POST", "/api/homes", body, "ホームの作成に失敗しました");

/**
 * （仮のバックエンドだけ）ほかの人にホームへ招待されたことにする
 * POST /api/dev/invite
 */
export const devInviteMe = () =>
	sendJson("POST", "/api/dev/invite", undefined, "招待に失敗しました");

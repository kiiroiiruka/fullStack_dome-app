//アカウント作成・ログイン・ホーム作成の仮のバックエンドの返事（MSW のハンドラー）
//
// ・ログインしているアカウントは db.auth.loggedInUserId に覚える（本物のサーバーでは Cookie のセッション）
// ・仮のバックエンドにはホームが1つ（大宮ホームのデータ）しかない。ホームを作ったり招待されたりしたら、
//   そのホームに入ったことにする（ホームを作ったときは、名前と ID を作ったものに変える）
// ・ログインしたアカウントの名前やアイコンは、設定ページのプロフィールやメンバーの「自分」にも写す
// ・確認番号のメールは送らず、番号はいつも 12345。返事の devCode でも番号を返す（画面に出して試せるようにする）
import { delay, HttpResponse, http } from "msw";
import type { Gender, Me } from "@/api/auth";
import { MAX_BIO_LENGTH, type Profile } from "@/api/settings";
import {
	type MockAccount,
	type MockDb,
	OTHER_USER_IDS,
	readDb,
	TAKEN_HOME_IDS,
	writeDb,
} from "../db";
import {
	errorJson,
	isDateKey,
	isUserId,
	MY_ID,
	readBody,
	saveOrFail,
} from "../utils";

const MIN_PASSWORD_LENGTH = 8; // パスワードの最低の長さ
const MAX_NAME_LENGTH = 20; // 名前・ホーム名の最大の長さ
const RESEND_AFTER_SECONDS = 30; // 確認番号を送り直せるまでの秒数
const MAX_INVITES = 30; // ホーム作成のときに一度に招待できる人数
// 確認番号（仮のバックエンドでは、試しやすいように、いつも同じ番号にする）
const MOCK_EMAIL_CODE = "12345";

// メールアドレスとして正しいか（だいたいの形だけ確かめる）
const isEmail = (value: unknown): value is string =>
	typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// アカウント作成の合言葉を作る（仮なので、かんたんなランダムな文字）
// crypto.randomUUID は、スマホから http の IP アドレスで開いたときに使えないため、使わない
const makeToken = () =>
	`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

// ログインしているアカウント（していなければ null）
const loggedInAccount = (db: MockDb) =>
	db.auth.accounts.find((a) => a.userId === db.auth.loggedInUserId) ?? null;

// ログインしていなければ 401 を返す
const unauthorized = () => errorJson("ログインしてください", 401);

// アカウントを「自分」の返事の形にする
const toMe = (db: MockDb, account: MockAccount): Me => ({
	userId: account.userId,
	name: account.name,
	iconUrl: account.iconUrl,
	gender: account.gender,
	profileDone: account.gender !== null,
	homeName: account.hasHome ? db.settings.home.name : null,
});

// 生年月日から、今の年齢を出す
const ageOf = (birthday: string | null) => {
	if (!birthday) return null;
	const born = new Date(birthday);
	const today = new Date();
	const age = today.getFullYear() - born.getFullYear();
	const hadBirthday =
		today.getMonth() > born.getMonth() ||
		(today.getMonth() === born.getMonth() && today.getDate() >= born.getDate());
	return hadBirthday ? age : age - 1;
};

// 送られてきた個人情報（名前・性別・生年月日・アイコン）を確かめる（正しくなければ 400 の返事、正しければ整えた中身）
// アカウント作成の個人情報入力と、設定ページの個人アカウントの編集で使う
const checkProfile = (body: {
	name?: unknown;
	gender?: unknown;
	birthday?: unknown;
	iconUrl?: unknown;
}) => {
	const genders: Gender[] = ["男性", "女性"];
	if (!genders.includes(body.gender as Gender)) {
		return errorJson("性別を選んでください", 400);
	}
	if (
		typeof body.name !== "string" ||
		body.name.trim().length > MAX_NAME_LENGTH
	) {
		return errorJson(`名前は${MAX_NAME_LENGTH}文字までにしてください`, 400);
	}
	if (body.birthday !== null && !isDateKey(body.birthday)) {
		return errorJson("生年月日が正しくありません", 400);
	}
	if (body.iconUrl !== null && typeof body.iconUrl !== "string") {
		return errorJson("アイコンが正しくありません", 400);
	}
	return {
		name: body.name.trim(),
		gender: body.gender as Gender,
		birthday: body.birthday as string | null,
		iconUrl: body.iconUrl as string | null,
	};
};

// 確かめた個人情報をアカウントに入れる（名前が空なら、ユーザー ID を名前にする）
const setProfile = (
	account: MockAccount,
	profile: Exclude<ReturnType<typeof checkProfile>, Response>,
) => {
	account.name = profile.name || account.userId;
	account.gender = profile.gender;
	account.birthday = profile.birthday;
	account.iconUrl = profile.iconUrl;
};

// ログインしたアカウントを、ほかの画面のデータ（設定のプロフィール・メンバーの自分・代表者）に写す
const applyAccount = (db: MockDb, account: MockAccount) => {
	db.myName = account.name;
	db.settings.profile = {
		...db.settings.profile,
		name: account.name,
		userId: account.userId,
		iconUrl: account.iconUrl,
		gender: account.gender ?? "",
		birthday: account.birthday,
		age: ageOf(account.birthday),
		role: account.hasHome
			? `${db.settings.home.name}${account.isRepresentative ? "（代表）" : ""}`
			: "",
	};
	db.settings.members = db.settings.members.map((member) =>
		member.memberId === MY_ID
			? { ...member, name: account.name, iconUrl: account.iconUrl }
			: member,
	);
	// 代表者ではないときは、ほかのメンバー（猫さん）を代表者にしておく
	db.settings.representativeId = account.isRepresentative ? MY_ID : "neko";
};

// ユーザー ID が使われているか（アカウント・大宮ホームのほかのメンバー。大文字と小文字は区別しない）
const isUserIdTaken = (db: MockDb, userId: string) => {
	const id = userId.toLowerCase();
	return (
		db.auth.accounts.some((a) => a.userId.toLowerCase() === id) ||
		OTHER_USER_IDS.includes(id)
	);
};

// ホーム ID が使われているか
const isHomeIdTaken = (db: MockDb, homeId: string) => {
	const id = homeId.toLowerCase();
	return (
		TAKEN_HOME_IDS.includes(id) || db.settings.home.homeId.toLowerCase() === id
	);
};

export const authHandlers = [
	// ログインしている自分（していなければ 401）
	http.get("/api/auth/me", async () => {
		await delay(200);
		const db = readDb();
		const account = loggedInAccount(db);
		if (!account) return unauthorized();
		return HttpResponse.json<Me>(toMe(db, account));
	}),

	// メールアドレスに確認番号を送る（仮：送らずに、返事で番号を返す）
	http.post("/api/auth/email-code", async ({ request }) => {
		await delay(500);
		const { email } = await readBody<{ email: unknown }>(request);
		if (!isEmail(email)) {
			return errorJson("メールアドレスの形が正しくありません", 400);
		}
		const db = readDb();
		const key = email.toLowerCase();
		if (db.auth.accounts.some((a) => a.email.toLowerCase() === key)) {
			return errorJson(
				"このメールアドレスのアカウントはもうあります。ログインしてください",
				409,
			);
		}
		const sent = db.auth.emailCodes[key];
		const waitSeconds = sent
			? Math.ceil(RESEND_AFTER_SECONDS - (Date.now() - sent.sentAt) / 1000)
			: 0;
		if (waitSeconds > 0) {
			return errorJson(`あと ${waitSeconds} 秒たつと送り直せます`, 429);
		}
		const code = MOCK_EMAIL_CODE;
		db.auth.emailCodes[key] = { code, sentAt: Date.now() };
		writeDb(db);
		console.info(`[仮のバックエンド] ${email} に番号 ${code} を送りました`);
		return HttpResponse.json({
			resendAfterSeconds: RESEND_AFTER_SECONDS,
			devCode: code,
		});
	}),

	// 確認番号を確かめる（合っていれば、アカウント作成の合言葉を返す）
	http.post("/api/auth/email-code/verify", async ({ request }) => {
		await delay(400);
		const { email, code } = await readBody<{ email: unknown; code: unknown }>(
			request,
		);
		if (!isEmail(email) || typeof code !== "string") {
			return errorJson("メールアドレスと番号を送ってください", 400);
		}
		const db = readDb();
		const key = email.toLowerCase();
		if (db.auth.emailCodes[key]?.code !== code) {
			return errorJson("番号が違います。メールの番号を確かめてください", 400);
		}
		delete db.auth.emailCodes[key];
		const signupToken = makeToken();
		db.auth.signupTokens[signupToken] = key;
		writeDb(db);
		return HttpResponse.json({ signupToken });
	}),

	// ユーザー ID がまだ使われていないか
	http.get("/api/auth/user-ids/:userId", async ({ params }) => {
		await delay(250);
		const userId = String(params.userId);
		if (!isUserId(userId)) {
			return errorJson("ユーザー ID は英数字・-・_ の3〜20文字です", 400);
		}
		return HttpResponse.json({ available: !isUserIdTaken(readDb(), userId) });
	}),

	// アカウントを作る（作ったらログインした状態にする）
	http.post("/api/auth/signup", async ({ request }) => {
		await delay(500);
		const body = await readBody<{
			signupToken: unknown;
			password: unknown;
			userId: unknown;
		}>(request);
		const db = readDb();
		const email =
			typeof body.signupToken === "string"
				? db.auth.signupTokens[body.signupToken]
				: undefined;
		if (!email) {
			return errorJson(
				"メールの確認が切れました。もう一度メールアドレスから始めてください",
				400,
			);
		}
		if (
			typeof body.password !== "string" ||
			body.password.length < MIN_PASSWORD_LENGTH
		) {
			return errorJson(
				`パスワードは${MIN_PASSWORD_LENGTH}文字以上にしてください`,
				400,
			);
		}
		if (!isUserId(body.userId)) {
			return errorJson("ユーザー ID は英数字・-・_ の3〜20文字です", 400);
		}
		if (isUserIdTaken(db, body.userId)) {
			return errorJson("このユーザー ID はもう使われています", 409);
		}
		const account: MockAccount = {
			email,
			password: body.password,
			userId: body.userId,
			name: body.userId,
			gender: null,
			birthday: null,
			iconUrl: null,
			hasHome: false,
			isRepresentative: false,
		};
		delete db.auth.signupTokens[body.signupToken as string];
		db.auth.accounts.push(account);
		db.auth.loggedInUserId = account.userId;
		applyAccount(db, account);
		writeDb(db);
		return HttpResponse.json<Me>(toMe(db, account), { status: 201 });
	}),

	// アカウント作成のときの個人情報を保存する
	http.put("/api/auth/profile", async ({ request }) => {
		await delay(400);
		const db = readDb();
		const account = loggedInAccount(db);
		if (!account) return unauthorized();
		const checked = checkProfile(await readBody(request));
		if (checked instanceof Response) return checked;
		setProfile(account, checked);
		applyAccount(db, account);
		writeDb(db);
		return HttpResponse.json<Me>(toMe(db, account));
	}),

	// 設定ページの個人アカウントを変える（アカウントの中身なので、ここに置く）
	// アカウント作成の個人情報に、自己紹介を足したもの
	http.put("/api/settings/profile", async ({ request }) => {
		await delay(400);
		const db = readDb();
		const account = loggedInAccount(db);
		if (!account) return unauthorized();
		const body = await readBody<{
			name: unknown;
			gender: unknown;
			birthday: unknown;
			iconUrl: unknown;
			bio: unknown;
		}>(request);
		const checked = checkProfile(body);
		if (checked instanceof Response) return checked;
		if (typeof body.bio !== "string" || body.bio.length > MAX_BIO_LENGTH) {
			return errorJson(
				`自己紹介は${MAX_BIO_LENGTH}文字までにしてください`,
				400,
			);
		}
		setProfile(account, checked);
		applyAccount(db, account);
		db.settings.profile.bio = body.bio.trim();
		const failed = saveOrFail(db); // アイコンが大きすぎて入りきらないとき
		if (failed) return failed;
		return HttpResponse.json<Profile>(db.settings.profile);
	}),

	// ログインする（メールアドレスかユーザー ID と、パスワード）
	http.post("/api/auth/login", async ({ request }) => {
		await delay(500);
		const { loginId, password } = await readBody<{
			loginId: unknown;
			password: unknown;
		}>(request);
		const db = readDb();
		const id = typeof loginId === "string" ? loginId.trim().toLowerCase() : "";
		const account = db.auth.accounts.find(
			(a) => a.email.toLowerCase() === id || a.userId.toLowerCase() === id,
		);
		if (!account || account.password !== password) {
			return errorJson(
				"メールアドレス（ユーザー ID）かパスワードが違います",
				401,
			);
		}
		db.auth.loggedInUserId = account.userId;
		applyAccount(db, account);
		writeDb(db);
		return HttpResponse.json<Me>(toMe(db, account));
	}),

	// ログアウトする
	http.post("/api/auth/logout", async () => {
		await delay(300);
		const db = readDb();
		db.auth.loggedInUserId = null;
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),

	// ホーム ID がまだ使われていないか
	http.get("/api/homes/ids/:homeId", async ({ params }) => {
		await delay(250);
		const homeId = String(params.homeId);
		if (!isUserId(homeId)) {
			return errorJson("ホーム ID は英数字・-・_ の3〜20文字です", 400);
		}
		return HttpResponse.json({ available: !isHomeIdTaken(readDb(), homeId) });
	}),

	// 新しくホームを作る（自分が代表者になる）
	http.post("/api/homes", async ({ request }) => {
		await delay(600);
		const db = readDb();
		const account = loggedInAccount(db);
		if (!account) return unauthorized();
		if (account.hasHome) {
			return errorJson("もうホームに入っています", 409);
		}
		const body = await readBody<{
			name: unknown;
			homeId: unknown;
			iconUrl: unknown;
			memberUserIds: unknown;
		}>(request);
		const name = typeof body.name === "string" ? body.name.trim() : "";
		if (!name || name.length > MAX_NAME_LENGTH) {
			return errorJson(
				`ホーム名は1〜${MAX_NAME_LENGTH}文字で入れてください`,
				400,
			);
		}
		if (!isUserId(body.homeId)) {
			return errorJson("ホーム ID は英数字・-・_ の3〜20文字です", 400);
		}
		if (isHomeIdTaken(db, body.homeId)) {
			return errorJson("このホーム ID はもう使われています", 409);
		}
		if (body.iconUrl !== null && typeof body.iconUrl !== "string") {
			return errorJson("アイコンが正しくありません", 400);
		}
		const memberUserIds = body.memberUserIds;
		if (
			!Array.isArray(memberUserIds) ||
			memberUserIds.length > MAX_INVITES ||
			!memberUserIds.every((id) => typeof id === "string")
		) {
			return errorJson("招待するメンバーの ID が正しくありません", 400);
		}
		// 招待する人が本当にいるか確かめる（自分は招待できない）
		const unknownId = memberUserIds.find(
			(id) =>
				id.toLowerCase() === account.userId.toLowerCase() ||
				!isUserIdTaken(db, id),
		);
		if (unknownId !== undefined) {
			return errorJson(
				`「${unknownId}」というユーザー ID の人は招待できません`,
				400,
			);
		}
		db.homeName = name;
		db.settings.home = { ...db.settings.home, name, homeId: body.homeId };
		db.auth.homeIconUrl = body.iconUrl;
		account.hasHome = true;
		account.isRepresentative = true;
		applyAccount(db, account);
		writeDb(db);
		console.info(
			`[仮のバックエンド] ホーム「${name}」を作り、${memberUserIds.join("・") || "だれも"} を招待しました`,
		);
		return HttpResponse.json<Me>(toMe(db, account), { status: 201 });
	}),

	// （仮のバックエンドだけ）ほかの人に大宮ホームへ招待されたことにする
	http.post("/api/dev/invite", async () => {
		await delay(300);
		const db = readDb();
		const account = loggedInAccount(db);
		if (!account) return unauthorized();
		account.hasHome = true;
		account.isRepresentative = false;
		applyAccount(db, account);
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),
];

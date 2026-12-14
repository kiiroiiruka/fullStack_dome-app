//担当の仮のバックエンドの返事（MSW のハンドラー）
//
// 「この URL にこう聞かれたら、こう返す」を並べる。
// 本物のバックエンド（Java）を作るときも、この URL と返事の形に合わせて作る。

import { delay, HttpResponse, http } from "msw";
import type { Gender } from "@/api/auth";
import type {
	DutyAssignment,
	DutyKind,
	DutyScheduleDay,
	ExtraDuty,
	MealStatus,
	TodayDuty,
} from "@/api/duty";
import { toDateKey } from "@/utils/time";
import { type MockDb, readDb, writeDb } from "../db";
import { errorJson, genderOf, MY_ID } from "../utils";
import { currentAssigneeIds, memberNames } from "./dutyTemplate";
import { countDinner } from "./schedule";

// 担当の種類として正しい値かどうか
const isDutyKind = (value: unknown): value is DutyKind =>
	value === "meal" || value === "host";

// 料理状況として正しい値かどうか
const isMealStatus = (value: unknown): value is MealStatus =>
	value === "notStarted" || value === "done";

// 料理名の最大の長さ
const MAX_DISH_NAME_LENGTH = 30;

// 名前 → アイコンと性別（自分なら設定ページのもの、ほかの人はホームのメンバーのもの。いなければ null）
const lookOfName = (
	db: MockDb,
	name: string | null,
): { iconUrl: string | null; gender: Gender | null } => {
	if (name === null) return { iconUrl: null, gender: null };
	if (name === db.myName) {
		return {
			iconUrl: db.settings.profile.iconUrl,
			gender: genderOf(db, MY_ID),
		};
	}
	const member = db.settings.members.find((m) => m.name === name);
	return {
		iconUrl: member?.iconUrl ?? null,
		gender: member ? genderOf(db, member.memberId) : null,
	};
};

// 今日の司会は、訓読会の司会テンプレの担当順序で決める（ほかの会のテンプレは、原稿だけに使う）
const HOST_RULE_TEMPLATE_ID = "kundoku";
const hostRule = (db: MockDb) =>
	db.hostTemplateDetails[HOST_RULE_TEMPLATE_ID]?.rule ?? null;

// 今日の司会の名前（未定なら null）
// 「曜日」「カレンダー」のときに、今日だけ変えた司会がいれば、その人にする
const hostAssigneeName = (db: MockDb): string | null => {
	const rule = hostRule(db);
	if (!rule) return null;
	const override = db.hostOverride;
	const ids =
		rule.mode !== "rotation" && override?.date === toDateKey(new Date())
			? [override.memberId]
			: currentAssigneeIds(db, "host", rule);
	return memberNames(db, ids)[0] ?? null; // 1日に何人もいるときは、最初の人を司会にする
};

// 司会を、指定した人に変える
// 「順番」なら今の担当を渡す（次に渡すまでその人のまま）。「曜日」「カレンダー」なら今日だけ変える
const setHostAssignee = (db: MockDb, memberId: string) => {
	if (hostRule(db)?.mode === "rotation") {
		db.rotationHolders.host = memberId;
		db.hostOverride = null;
	} else {
		db.hostOverride = { date: toDateKey(new Date()), memberId };
	}
};

// 担当表（カレンダー）で、その日の担当の名前（誰も入っていなければ null）
// 仮：メンバーを順番に1日ずつ入れ、1周に1日だけ誰も入っていない日を作る（各自が入れるので、空いている日もある）
// 1970年1月1日からの日数で順番を決める（月をまたいでも順番が続く）
const scheduledName = (
	db: MockDb,
	kind: DutyKind,
	date: Date,
): string | null => {
	const serial = Math.floor(
		Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
	);
	const kindOffset = { meal: 0, host: 2 }[kind]; // 担当ごとに順番をずらす
	return db.members[(serial + kindOffset) % (db.members.length + 1)] ?? null;
};

// 今日の食当の名前（未定なら null）
// 食当担当日の設定（カレンダー）で今日に入っている人。「代わりに食当をやる」で今日だけ変えていれば、その人
const mealAssigneeName = (db: MockDb): string | null => {
	const today = new Date();
	const override = db.mealOverride;
	if (override?.date === toDateKey(today)) return override.name;
	return scheduledName(db, "meal", today);
};

// 担当者の名前（食当はカレンダー、司会は訓読会の司会テンプレの担当順序から決める）
const assigneeNameOf = (db: MockDb, kind: DutyKind): string | null =>
	kind === "meal" ? mealAssigneeName(db) : hostAssigneeName(db);

// 仮のデータベースの中身から、1つの担当の情報を作る
const toAssignment = (db: MockDb, kind: DutyKind): DutyAssignment => {
	const name = assigneeNameOf(db, kind);
	const look = lookOfName(db, name);
	const rule = kind === "host" ? hostRule(db) : null;
	return {
		assigneeName: name,
		assigneeIconUrl: look.iconUrl,
		assigneeGender: look.gender,
		isMine: name === db.myName,
		changeRequested: db.changeRequested[kind],
		rotation: rule?.mode === "rotation" ? rule.rotation : null,
	};
};

// 担当変更の募集を始める（true）・やめる（false）
const setChangeRequested = async (kind: unknown, requested: boolean) => {
	await delay(500);
	if (!isDutyKind(kind)) {
		return HttpResponse.json(
			{ message: "担当の種類が正しくありません" },
			{ status: 404 },
		);
	}
	const db = readDb();
	// 担当ではない人は、募集を始めることもやめることもできない（403：その操作は許可されていない）
	if (assigneeNameOf(db, kind) !== db.myName) {
		return HttpResponse.json(
			{ message: "自分が担当のときだけ、担当変更を求められます" },
			{ status: 403 },
		);
	}
	db.changeRequested[kind] = requested;
	writeDb(db);
	console.info(
		requested
			? `[仮のバックエンド] ${kind} の代わりの人を、ホームの全員に募集しました`
			: `[仮のバックエンド] ${kind} の募集を取り消したことを、ホームの全員に通知しました`,
	);
	return HttpResponse.json<DutyAssignment>(toAssignment(db, kind));
};

export const dutyHandlers = [
	// 今日の担当を返す
	http.get("/api/duties/today", async () => {
		await delay(500); // 通信している感じを出すために少し待つ
		const db = readDb();
		return HttpResponse.json<TodayDuty>({
			homeName: db.homeName,
			// 設定ページの「担当の共有」（OFF の担当は、担当ページにカードを出さない）
			shareMeal: db.settings.home.shareMeal,
			shareHost: db.settings.home.shareHost,
			meal: {
				...toAssignment(db, "meal"),
				status: db.mealStatus,
				dishName: db.dishName,
				// ホームの全員から、今日「夕飯を食べない」にした人を引いた数（スケホを入力していない人は食べる扱い）
				dinnerCount: countDinner(db),
			},
			host: toAssignment(db, "host"),
			// 司会テンプレ（最初からある訓読会・祈祷会と、作ったもの）
			hostMeetings: Object.values(db.hostTemplateDetails).map(
				({ id, title }) => ({
					id,
					title,
				}),
			),
			// その他の担当（共有の有無が ON の担当テンプレ）。担当者は担当順序から決める
			extraDuties: Object.values(db.dutyTemplateDetails)
				.filter((template) => template.shared)
				.map((template): ExtraDuty => {
					// 今日完了にした担当は、次の人に渡したあとも、完了した人を出す（次の人は明日から出る）
					const isDone =
						db.extraDutyDoneDates[template.id] === toDateKey(new Date());
					const ids =
						(isDone ? db.extraDutyDoneBy[template.id] : undefined) ??
						currentAssigneeIds(db, template.id, template.rule);
					const names = memberNames(db, ids);
					// 担当者が1人のときだけアイコンを出す（2人以上のときに1人分のアイコンを出すと、まちがえるため）
					const look =
						names.length === 1
							? lookOfName(db, names[0])
							: { iconUrl: null, gender: null };
					return {
						id: template.id,
						title: template.title,
						assigneeNames: names,
						assigneeIconUrl: look.iconUrl,
						assigneeGender: look.gender,
						isMine: ids.includes(MY_ID),
						status: isDone ? "done" : "notStarted",
						rotation:
							template.rule.mode === "rotation" ? template.rule.rotation : null,
					};
				}),
		});
	}),

	// 担当を自分に変える
	http.post("/api/duties/today/:kind/take-over", async ({ params }) => {
		await delay(500);
		const { kind } = params;
		if (!isDutyKind(kind)) {
			return HttpResponse.json(
				{ message: "担当の種類が正しくありません" },
				{ status: 404 },
			);
		}
		const db = readDb();
		// 食当は今日だけ自分にする（明日からは、またカレンダーの人になる）
		if (kind === "meal") {
			db.mealOverride = { date: toDateKey(new Date()), name: db.myName };
		} else {
			setHostAssignee(db, MY_ID);
		}
		db.changeRequested[kind] = false; // 引き受けたので、募集は終わり
		writeDb(db);
		console.info(
			`[仮のバックエンド] ${kind} の担当を ${db.myName} に変え、全員に報告しました`,
		);
		return HttpResponse.json<DutyAssignment>(toAssignment(db, kind));
	}),

	// 司会担当を、指定した人に渡す（会が終わったあとに、次の司会を決める）
	http.post("/api/duties/host/hand-over", async ({ request }) => {
		await delay(400);
		const body = (await request.json()) as { memberId?: unknown };
		const db = readDb();
		const member = db.settings.members.find(
			(m) => m.memberId === body.memberId,
		);
		if (!member) return errorJson("ホームのメンバーを選んでください", 400);
		setHostAssignee(db, member.memberId);
		db.changeRequested.host = false; // 次の人が決まったので、募集は終わり
		writeDb(db);
		console.info(
			`[仮のバックエンド] 司会担当を ${member.name} に渡し、全員に通知しました`,
		);
		return HttpResponse.json<DutyAssignment>(toAssignment(db, "host"));
	}),

	// 担当変更を求める（代わりの人を募集する）
	http.post("/api/duties/today/:kind/change-request", ({ params }) =>
		setChangeRequested(params.kind, true),
	),

	// 担当変更の依頼を取り消す（募集をやめて、自分でやる）
	http.delete("/api/duties/today/:kind/change-request", ({ params }) =>
		setChangeRequested(params.kind, false),
	),

	// その他の担当（米茶ポレなど）の作業状況を更新する（誰でも完了にできる）
	// 完了にした日と人を覚えておく（次の日になると、また未完了に戻る）
	// 担当順序が「順番」のときは、完了と一緒に次の担当の人（nextMemberId）を受け取って渡す
	// 完了を取り消したときは、渡した担当も完了した人に戻す
	http.put(
		"/api/duties/today/extra/:id/status",
		async ({ params, request }) => {
			await delay(300);
			const body = (await request.json()) as {
				status?: unknown;
				nextMemberId?: unknown;
			};
			if (body.status !== "notStarted" && body.status !== "done") {
				return errorJson("作業状況が正しくありません", 400);
			}
			const db = readDb();
			const id = String(params.id);
			const template = db.dutyTemplateDetails[id];
			if (!template) return errorJson("担当が見つかりません", 404);
			const isRotation = template.rule.mode === "rotation";
			if (body.status === "done") {
				const next = db.settings.members.find(
					(m) => m.memberId === body.nextMemberId,
				);
				if (isRotation && !next) {
					return errorJson("次の担当の人を選んでください", 400);
				}
				db.extraDutyDoneBy[id] = currentAssigneeIds(db, id, template.rule);
				db.extraDutyDoneDates[id] = toDateKey(new Date());
				if (isRotation && next) db.rotationHolders[id] = next.memberId;
			} else {
				const doneBy = db.extraDutyDoneBy[id]?.[0];
				if (isRotation && doneBy) db.rotationHolders[id] = doneBy;
				delete db.extraDutyDoneDates[id];
				delete db.extraDutyDoneBy[id];
			}
			writeDb(db);
			console.info(
				body.status === "done"
					? `[仮のバックエンド] ${template.title}の完了を全員に通知しました`
					: `[仮のバックエンド] ${template.title}の完了を取り消しました`,
			);
			return new HttpResponse(null, { status: 204 });
		},
	),
	// 1か月分の担当表を返す（仮：メンバーを順番に1日ずつ割り当てる。食当の今日は、担当ページと同じ人にする）
	http.get("/api/duties/:kind/schedule", async ({ params, request }) => {
		await delay(400);
		const { kind } = params;
		const month = new URL(request.url).searchParams.get("month"); // 例：2026-12
		const matched = month?.match(/^(\d{4})-(\d{2})$/);
		if (!isDutyKind(kind) || !matched) {
			return HttpResponse.json(
				{ message: "担当の種類か月の指定が正しくありません" },
				{ status: 400 },
			);
		}
		const db = readDb();
		const year = Number(matched[1]);
		const monthIndex = Number(matched[2]) - 1; // Date では 0〜11
		const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
		const today = toDateKey(new Date());
		const days: DutyScheduleDay[] = [];
		for (let day = 1; day <= daysInMonth; day++) {
			const date = `${matched[1]}-${matched[2]}-${String(day).padStart(2, "0")}`;
			const assigneeName =
				kind === "meal" && date === today
					? mealAssigneeName(db)
					: scheduledName(db, kind, new Date(year, monthIndex, day));
			days.push({
				date,
				assigneeName,
				isMine: assigneeName === db.myName,
			});
		}
		return HttpResponse.json({ days });
	}),

	// 担当表を今編集している人を返す
	http.get("/api/duties/:kind/schedule/editor", async ({ params }) => {
		await delay(300);
		const { kind } = params;
		if (!isDutyKind(kind)) {
			return HttpResponse.json(
				{ message: "担当の種類が正しくありません" },
				{ status: 404 },
			);
		}
		return HttpResponse.json({ editorName: readDb().scheduleEditors[kind] });
	}),

	// 最近つくった料理名を返す
	// その他の担当の作業内容（担当テンプレの名前と項目）
	http.get("/api/duties/extra/:id/work-guide", async ({ params }) => {
		await delay(300);
		const template = readDb().dutyTemplateDetails[String(params.id)];
		if (!template) return errorJson("担当が見つかりません", 404);
		return HttpResponse.json({
			title: template.title,
			sections: template.sections,
		});
	}),
	http.get("/api/meals/recent-dishes", async () => {
		await delay(200);
		return HttpResponse.json({ dishes: readDb().recentDishes });
	}),

	// 料理状況を更新する
	http.put("/api/duties/today/meal/status", async ({ request }) => {
		await delay(300);
		const body = (await request.json()) as {
			status?: unknown;
			dishName?: unknown;
		};
		if (!isMealStatus(body.status)) {
			return HttpResponse.json(
				{ message: "料理状況が正しくありません" },
				{ status: 400 },
			);
		}
		if (body.dishName != null && typeof body.dishName !== "string") {
			return HttpResponse.json(
				{ message: "料理名が正しくありません" },
				{ status: 400 },
			);
		}
		const db = readDb();
		db.mealStatus = body.status;
		if (body.status === "done") {
			// 料理名は前後の空白を消して、長すぎる分は切る。空なら「料理名なし」
			const dishName = body.dishName?.trim().slice(0, MAX_DISH_NAME_LENGTH);
			db.dishName = dishName || null;
			// 最近つくった料理名の先頭に入れる（同じ名前は前のものを消して、最大5つまで）
			if (dishName) {
				db.recentDishes = [
					dishName,
					...db.recentDishes.filter((name) => name !== dishName),
				].slice(0, 5);
			}
			console.info(
				`[仮のバックエンド] 料理完成（${db.dishName ?? "料理名なし"}）を全員に報告しました`,
			);
		} else {
			// 報告の取り消し：料理名も消す
			db.dishName = null;
			console.info("[仮のバックエンド] 料理完成の報告を取り消しました");
		}
		writeDb(db);
		return new HttpResponse(null, { status: 204 }); // 204：成功。返す中身はなし
	}),
];

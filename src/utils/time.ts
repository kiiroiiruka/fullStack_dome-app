//時刻と日付の計算（スケホの時間の帯や、連絡の日時の表示に使う）

// 「06:30」→ 0時からの分（390）
export const toMinutes = (time: string): number => {
	const [hours, minutes] = time.split(":").map(Number);
	return hours * 60 + minutes;
};

// 0時からの分（390）→「06:30」
export const formatMinutes = (minutes: number): string =>
	`${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

// 日時 → その日の0時からの分
export const minutesOfDay = (date: Date): number =>
	date.getHours() * 60 + date.getMinutes();

// 日時 → 「2026-12-05」（その端末の時刻で）
export const toDateKey = (date: Date): string =>
	`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// 日付の見出し：今日・昨日・それより前は「12月3日」
export const formatDayLabel = (date: Date, now: Date): string => {
	const yesterday = new Date(now);
	yesterday.setDate(now.getDate() - 1);
	if (toDateKey(date) === toDateKey(now)) return "今日";
	if (toDateKey(date) === toDateKey(yesterday)) return "昨日";
	return `${date.getMonth() + 1}月${date.getDate()}日`;
};

// 「2026-12-05」→「12/5」
export const formatShortDate = (dateKey: string): string => {
	const [, month, day] = dateKey.split("-").map(Number);
	return `${month}/${day}`;
};

// 期間の表示：「12/1〜1/4」（1日だけなら「12/10」）
export const formatDateRange = (startDate: string, endDate: string): string =>
	startDate === endDate
		? formatShortDate(startDate)
		: `${formatShortDate(startDate)}〜${formatShortDate(endDate)}`;

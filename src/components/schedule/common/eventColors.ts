//予定の色（時間の帯と、予定の一覧の印で同じ色を使う）
// 種類ではなく、その日の予定の並び順で順番に割り当てる。隣り合う予定は必ず違う色になる
// 赤は「今やっている予定」の枠、紫は「選んだ予定」と今の時刻の点に使うので、ここでは使わない

export const EVENT_COLORS = [
	{ background: "#dbe6fc", border: "#8fb0f0" }, // 青
	{ background: "#d5f2dc", border: "#74c58a" }, // 緑
	{ background: "#fde4cc", border: "#eda463" }, // オレンジ
	{ background: "#d3f0f3", border: "#62bfcb" }, // 水色
	{ background: "#f3e3f0", border: "#cf93c3" }, // 薄い桃色
	{ background: "#e6e6e6", border: "#a8a8a8" }, // 灰色
];

// 並び順（0から）→ 色
export const eventColorOf = (index: number) =>
	EVENT_COLORS[index % EVENT_COLORS.length];

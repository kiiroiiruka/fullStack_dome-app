// シートやダイアログを開いたときに、画面の上の帯（時刻や電池が出ているところ）も暗くする
//
// 上の帯は、ページの中身ではなく、ブラウザが index.html の theme-color（黄色）で塗っている。
// そのため、シートの後ろの暗い幕（Ionic の backdrop）が帯までは届かず、帯だけ明るいまま残ってしまう。
// そこで、シート（ion-modal）や確認のダイアログ（ion-alert）が開いている間だけ、
// theme-color を「黄色に暗い幕を重ねた色」に変え、閉じたら元に戻す。
// iPhone の Safari には、theme-color ではなくページのいちばん外側（html）の背景色で帯を塗るものもあるので、
// html の背景色も同じ色にする（開いていないときは、何も指定しない元の状態に戻す）。

const BASE = [0xff, 0xf3, 0xb0]; // index.html の theme-color（#fff3b0）

// 黄色の上に、黒い幕を opacity の濃さで重ねた色（「#99926a」の形）
const dimmed = (opacity: number) =>
	`#${BASE.map((c) =>
		Math.round(c * (1 - opacity))
			.toString(16)
			.padStart(2, "0"),
	).join("")}`;

// Ionic の暗い幕の濃さ（iPhone の見た目に合わせる）
const MODAL_OPACITY = 0.4; // 下から出てくるシート
const ALERT_OPACITY = 0.3; // 確認のダイアログ

const meta = document.querySelector<HTMLMetaElement>(
	'meta[name="theme-color"]',
);
const original = meta?.content ?? "#fff3b0";

// 今開いているものの幕の濃さ（シートの上にダイアログを開くこともあるので、一覧で覚える）
const openOpacities: number[] = [];

const update = () => {
	const isOpen = openOpacities.length > 0;
	// 幕が重なったときは、重ねた濃さにする（1 - 明るさの掛け算）
	const color = isOpen
		? dimmed(1 - openOpacities.reduce((light, o) => light * (1 - o), 1))
		: original;
	if (meta) meta.content = color;
	document.documentElement.style.backgroundColor = isOpen ? color : "";
};

const watch = (overlay: "Modal" | "Alert", opacity: number) => {
	document.addEventListener(`ion${overlay}WillPresent`, () => {
		openOpacities.push(opacity);
		update();
	});
	document.addEventListener(`ion${overlay}WillDismiss`, () => {
		const index = openOpacities.indexOf(opacity);
		if (index !== -1) openOpacities.splice(index, 1);
		update();
	});
};

watch("Modal", MODAL_OPACITY);
watch("Alert", ALERT_OPACITY);

// iPhone / iPad での「スワイプで戻る」の扱い
//
// iPhone / iPad には、画面の端から指でなぞると前のページへ戻る（進む）iOS 自身の動きがある。
// Safari で開いたときだけでなく、ホーム画面から開いたときにも動く（実機で確認）。
// これはアプリ側からは止められない。
// ここで Ionic のスワイプでも戻れるようにしていると、両方が同時に動いてしまう。
// その結果、戻り先の画面が2枚重なって見えたり、戻る処理が2回動いてタブと画面がずれたりする。
//
// そこで、iPhone / iPad では：
//   ・Ionic のスワイプは止めて、iOS 自身のスワイプだけにする（main.tsx）
//   ・iOS のスワイプで戻ったときは、Ionic の画面切り替えの動きを付けない（pageTransition.ts）
//     （iOS がすでに動きを見せているので、もう一度動かすと「二回戻る」ように見える）
// Android など、それ以外では Ionic のスワイプをそのまま使う。

/** iOS 自身のスワイプで戻る動きがある（iPhone / iPad）か */
export const hasSafariSwipe =
	/iPhone|iPad|iPod/.test(navigator.userAgent) ||
	// iPadOS の Safari は Mac のふりをするので、指で触れるかどうかで見分ける
	(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// 画面の左右の端から指をなぞったかどうかを覚えておく（Safari のスワイプは端から始まる）
// 端にある「戻る」ボタンをタップしただけのときは、ふつうに動きを付けたいので、なぞったときだけ数える。
const EDGE = 30; // 端とみなす幅（px）
const MOVED = 10; // これ以上横に動いたら「なぞった」とみなす（px）
const AFTER_RELEASE_MS = 1000; // 指を離してから、この時間内の画面切り替えは Safari のスワイプによるものとみなす
let edgeStartX: number | null = null; // 端から触り始めたときの位置（端でなければ null）
let swiping = false;
let releasedAt = 0;

if (hasSafariSwipe) {
	const opts = { passive: true, capture: true };
	window.addEventListener(
		"touchstart",
		(e) => {
			const x = e.touches[0]?.clientX;
			const atEdge =
				x !== undefined && (x < EDGE || x > window.innerWidth - EDGE);
			edgeStartX = atEdge ? x : null;
			swiping = false;
		},
		opts,
	);
	window.addEventListener(
		"touchmove",
		(e) => {
			const x = e.touches[0]?.clientX;
			if (
				edgeStartX !== null &&
				x !== undefined &&
				Math.abs(x - edgeStartX) > MOVED
			)
				swiping = true;
		},
		opts,
	);
	// Safari が自分のスワイプを始めると、ページ側の指の動きは touchcancel で打ち切られる
	window.addEventListener(
		"touchcancel",
		() => {
			if (edgeStartX !== null) swiping = true;
			if (swiping) releasedAt = Date.now();
			edgeStartX = null;
		},
		opts,
	);
	window.addEventListener(
		"touchend",
		() => {
			if (swiping) releasedAt = Date.now();
			edgeStartX = null;
		},
		opts,
	);
}

/** いまの画面切り替えが、iOS 自身のスワイプで起きたものか */
export const isSafariSwipeNavigation = () =>
	hasSafariSwipe && (swiping || Date.now() - releasedAt < AFTER_RELEASE_MS);

//画面が切り替わるときの動き（Ionic の標準の動きに、1つだけ手を加えたもの）
//
// スワイプで戻ると、戻る動きが終わった瞬間に Ionic が動き用の位置指定を外す。
// ところが去っていく画面を隠すのは、そのあと React が描き直すとき。
// そのすき間で、去るはずの画面が元の位置に一瞬だけ見えてしまう（戻ったあと、前の画面がチラッと出る）。
// そこで、戻る動きが最後まで終わった瞬間に、去っていく画面を同じタイミングで隠す。
//
// また、iOS 自身のスワイプで戻った（進んだ）ときは、iOS がもう動きを見せているので、
// こちらでは動きを付けずに一瞬で切り替える（utils/safariSwipe.ts）。
import {
	type AnimationBuilder,
	iosTransitionAnimation,
	mdTransitionAnimation,
} from "@ionic/react";
import { isSafariSwipeNavigation } from "./safariSwipe";

export const pageTransition: AnimationBuilder = (baseEl, opts) => {
	// iPhone の見た目（ios）か、Android の見た目（md）かで、標準の動きを使い分ける
	const isIos = document.documentElement.getAttribute("mode") === "ios";
	const animation = isIos
		? iosTransitionAnimation(baseEl, opts)
		: mdTransitionAnimation(baseEl, opts);

	// iOS のスワイプのあとは、動きの長さを0にして一瞬で切り替える
	if (isSafariSwipeNavigation()) animation.duration(0);

	const leavingEl: HTMLElement | undefined = opts.leavingEl;
	if (opts.direction === "back" && leavingEl) {
		// currentStep が 1：最後まで戻った。0：スワイプを途中でやめて元に戻った（このときは隠さない）
		animation.onFinish((currentStep) => {
			if (currentStep === 1) leavingEl.classList.add("ion-page-hidden");
		});
	}
	return animation;
};

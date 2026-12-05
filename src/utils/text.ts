//文字の数え方

/**
 * 見た目の文字数を数える（絵文字の 👍 や ❤️ も 1 文字と数える）
 * JavaScript の length は、絵文字を 2 文字以上と数えてしまうため
 */
export const countChars = (text: string): number => {
	if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
		const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
		return [...segmenter.segment(text)].length;
	}
	return [...text].length; // 古いブラウザでは、だいたいの数にする
};

//文字をコピーする（コピーできたら true）
// navigator.clipboard は、スマホから http の IP アドレスで開いたときなど（https でないとき）は使えない。
// そのときは、見えない入力欄に文字を入れて選び、昔からある方法（execCommand）でコピーする
export const copyText = async (text: string): Promise<boolean> => {
	try {
		if (navigator.clipboard && window.isSecureContext) {
			await navigator.clipboard.writeText(text);
			return true;
		}
	} catch {
		// 下の方法で試す
	}
	const textarea = document.createElement("textarea");
	textarea.value = text;
	textarea.setAttribute("readonly", "");
	textarea.style.position = "fixed";
	textarea.style.opacity = "0";
	document.body.appendChild(textarea);
	textarea.select();
	textarea.setSelectionRange(0, text.length); // iPhone では select() だけでは選ばれないため
	try {
		return document.execCommand("copy");
	} catch {
		return false;
	} finally {
		textarea.remove();
	}
};

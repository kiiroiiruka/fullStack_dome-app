//アカウント作成の途中で、次の画面に渡すもの（メールを確かめたときの合言葉）
// アカウント作成の 1（メール）で入れて、2（パスワード・ユーザー ID）で使う
// 読み込み直しても消えないように、タブを閉じるまで残る sessionStorage に入れる
const STORAGE_KEY = "dormapp-signup";

export type SignupDraft = {
	email: string; // 確かめたメールアドレス
	signupToken: string; // サーバーがくれた合言葉（アカウントを作るときに送る）
};

export const saveSignupDraft = (draft: SignupDraft) =>
	sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));

export const loadSignupDraft = (): SignupDraft | null => {
	try {
		const saved = sessionStorage.getItem(STORAGE_KEY);
		return saved ? (JSON.parse(saved) as SignupDraft) : null;
	} catch {
		return null;
	}
};

export const clearSignupDraft = () => sessionStorage.removeItem(STORAGE_KEY);

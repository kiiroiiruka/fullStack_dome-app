//仮のバックエンド（MSW）を使っているか
// 使っているときだけ、試すためのもの（メールの番号・デモのアカウント・「招待されたことにする」ボタン）を画面に出す
// 本物のバックエンドにつなぐとき（.env に VITE_USE_MOCK_API=false）は false になり、出なくなる
export const isMockApi = import.meta.env.VITE_USE_MOCK_API !== "false";

// ログインを試すときの、最初からあるアカウント（仮のバックエンドの中では、大宮ホームの代表者）
export const DEMO_ACCOUNT = {
	email: "demo@example.com",
	password: "password",
} as const;

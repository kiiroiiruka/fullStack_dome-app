//メンバー（寮生）に関する型（いろいろな API の返事の中で使う）

// メンバー1人分（名前とアイコン）
export type Member = {
	memberId: string; // メンバーの ID
	name: string; // 名前
	iconUrl: string | null; // アイコン画像の URL（なければ null。仮のアイコンを出す）
};

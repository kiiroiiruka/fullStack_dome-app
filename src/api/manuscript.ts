//原稿（項目を上から順に並べたもの）の型。司会テンプレの原稿と、担当テンプレ（米茶ポレなど）の作業内容で同じものを使う
//
// 項目1つに「名前・文・画像（1枚まで）・タイマー」を入れられる。
// 会の画面・作業内容の画面では、項目を「次へ」で1つずつ出していく（ManuscriptPlayer）。

// 項目1つ分（黙祷・家庭盟誓・米茶ポレの手順など）
export type ManuscriptSection = {
	id: string;
	title: string; // 項目の名前
	body: string; // 文（司会が読む文・作業の説明。なくてもいい）
	imageUrl?: string | null; // 画像（1枚まで。本物のバックエンドでは、サーバーにある画像の URL）
	timers?: number[]; // この項目で使うタイマー（分。例：[1, 3]。項目の下にボタンが出る）
};

// 項目の名前・文の最大の長さ
export const MAX_SECTION_TITLE_LENGTH = 20;
export const MAX_SECTION_BODY_LENGTH = 1000;
// 1つの項目に付けられるタイマーの数と、1つのタイマーの最大の分
export const MAX_SECTION_TIMERS = 3;
export const MAX_TIMER_MINUTES = 60;
// 1枚の画像の大きさの上限（文字数。端末で小さくしてから送るので、ふつうは超えない）
export const MAX_IMAGE_URL_LENGTH = 400_000;

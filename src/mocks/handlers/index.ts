//仮のバックエンドの返事を、まとめて1つにする（browser.ts で使う）
//
// 画面ごとにファイルを分けている。新しい画面の返事を作ったら、ここに足す。
import { authHandlers } from "./auth"; //アカウント作成・ログイン・ホーム作成
import { dutyHandlers } from "./duty"; //担当
import { dutyTemplateHandlers } from "./dutyTemplate"; //担当テンプレ（その他の担当）
import { goingOutHandlers } from "./goingOut"; //行ってきます・ただいまの人
import { hostTemplateHandlers } from "./hostTemplate"; //司会テンプレ
import { publicScheduleHandlers } from "./publicSchedule"; //公的な予定表
import { scheduleHandlers } from "./schedule"; //スケホ（みんなの予定・連絡・自分のスケホ）
import { settingsHandlers } from "./settings"; //設定ページ
import { stockHandlers } from "./stock"; //残りの在庫・材料

export const handlers = [
	...authHandlers,
	...dutyHandlers,
	...scheduleHandlers,
	...goingOutHandlers,
	...stockHandlers,
	...publicScheduleHandlers,
	...settingsHandlers,
	...hostTemplateHandlers,
	...dutyTemplateHandlers,
];

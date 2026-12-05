//仮のバックエンドの返事を、まとめて1つにする（browser.ts で使う）
//
// 画面ごとにファイルを分けている。新しい画面の返事を作ったら、ここに足す。
import { dutyHandlers } from "./duty"; //担当
import { scheduleHandlers } from "./schedule"; //スケホ（みんなの予定・連絡・自分のスケホ）

export const handlers = [...dutyHandlers, ...scheduleHandlers];

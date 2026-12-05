//ブラウザで MSW を動かす準備
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers"; //担当の返事
import { scheduleHandlers } from "./scheduleHandlers"; //スケホの返事

// handlers.ts・scheduleHandlers.ts に書いた返事を使う worker を作る
// （worker.start() は main.tsx で呼ぶ）
export const worker = setupWorker(...handlers, ...scheduleHandlers);

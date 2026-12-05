//ブラウザで MSW を動かす準備
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

// handlers.ts に書いた返事を使う worker を作る
// （worker.start() は main.tsx で呼ぶ）
export const worker = setupWorker(...handlers);

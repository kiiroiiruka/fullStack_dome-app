//追加の連絡の並べ方
import type { Notice } from "@/api/schedule"; //連絡1つ分の型

/**
 * 連絡を新しい順（上が一番新しい）に並べる
 * バックエンドは古い順で返すので、画面に出す前にこれで並べ替える。
 * 新着が一番上に来て、スクロールしなくても目に入るようにするため
 */
export const newestFirst = (notices: Notice[]): Notice[] =>
	[...notices].sort((a, b) => b.postedAt.localeCompare(a.postedAt));

/**
 * 連絡を古い順（上が古く、一番下が最新）に並べる
 * 予定変更連絡の履歴のページで、LINE のトーク画面のように並べるときに使う
 */
export const oldestFirst = (notices: Notice[]): Notice[] =>
	[...notices].sort((a, b) => a.postedAt.localeCompare(b.postedAt));

/** 全員に予定変更連絡を送った直後に出す文（消し方も知らせる） */
export const SENT_MESSAGE =
	"予定変更連絡を全員に送りました。消したいときは、スケホの「みんなの予定変更連絡」で、自分の連絡の「削除する」を押してください";

//追加の連絡の並べ方
import type { Notice } from "@/api/schedule"; //連絡1つ分の型

/**
 * 連絡を新しい順（上が一番新しい）に並べる
 * バックエンドは古い順で返すので、画面に出す前にこれで並べ替える。
 * 新着が一番上に来て、スクロールしなくても目に入るようにするため
 */
export const newestFirst = (notices: Notice[]): Notice[] =>
	[...notices].sort((a, b) => b.postedAt.localeCompare(a.postedAt));

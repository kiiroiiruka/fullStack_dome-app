//設定ページの部品で共通に使う型
import type { HomeChanges, Settings } from "@/api/settings";

// API を呼んで、成功・失敗のメッセージを下に出す（成功したら true）。設定ページ（pages/settings/Settings.tsx）が作って渡す
export type RunTask = (
	task: () => Promise<void>,
	successMessage: string,
) => Promise<boolean>;

// ホームの設定の、まとまり1つ分（components/settings/home/）が受け取るもの
export type HomeSectionProps = {
	settings: Settings;
	onChange: (settings: Settings) => void; // 画面の中身を変えたいとき
	run: RunTask;
	locked: boolean; // 代表者ではないので変えられない
	// ホームの設定（ホーム名・担当の共有・代表権限など）を変える
	changeHome: (changes: HomeChanges, message: string) => Promise<boolean>;
};

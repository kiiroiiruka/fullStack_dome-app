//ホームの設定（ホーム名・メンバー・担当の共有・テンプレ・公的予定の編集権限・代表権限・代表者の交代・ホームを抜ける・ホームの削除）
// ホームの設定は代表者だけが変えられる。代表者ではない人には、見るだけにする（ホームを抜けるだけはできる）
// 中身は、線で区切ったまとまりごとに components/settings/home/ に分けている
import { type HomeChanges, type Settings, updateHome } from "@/api/settings"; //設定ページの API
import AuthoritySection from "./home/AuthoritySection"; //代表権限
import DangerSection from "./home/DangerSection"; //代表者の移行・ホームを抜ける・ホームの削除
import DutySection from "./home/DutySection"; //担当の共有・司会テンプレ・その他の担当
import MembersSection from "./home/MembersSection"; //ホームの情報・メンバー
import PublicEditSection from "./home/PublicEditSection"; //公的予定の編集権限
import styles from "./Settings.module.css";
import type { HomeSectionProps, RunTask } from "./types";

//型
type Props = {
	settings: Settings;
	onChange: (settings: Settings) => void; // 画面の中身を変えたいとき
	run: RunTask; // API を呼んで、成功・失敗のメッセージを出す
};

//関数
const HomeSettings = ({ settings, onChange, run }: Props) => {
	const locked = !settings.canEditHome; // 代表者ではないので変えられない

	// ホームの設定を変える
	const changeHome = (changes: HomeChanges, message: string) =>
		run(async () => {
			const updated = await updateHome(changes);
			onChange({ ...settings, home: { ...settings.home, ...updated } });
		}, message);

	// まとまりごとに渡すもの
	const section: HomeSectionProps = {
		settings,
		onChange,
		run,
		locked,
		changeHome,
	};

	return (
		<div>
			{locked && (
				<p className={styles.notice}>※ホームの設定は代表者だけが変更できます</p>
			)}
			<MembersSection {...section} />
			<hr className={styles.divider} />
			<DutySection {...section} />
			<hr className={styles.divider} />
			<PublicEditSection {...section} />
			<hr className={styles.divider} />
			<AuthoritySection {...section} />
			<hr className={styles.divider} />
			<DangerSection {...section} />
		</div>
	);
};

export default HomeSettings;

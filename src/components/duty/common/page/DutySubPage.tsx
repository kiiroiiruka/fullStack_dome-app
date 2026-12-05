//担当ページから開く画面の枠（「食当担当日の設定」を押したときの画面など）
// 画面下のタブは出さず、ヘッダーの左上に「戻る」、右上にアイコンを出す
// ※この画面の <Route> は MainTabs.tsx に「duty/xxx」の形で書く（サブ画面ではタブバーが自動で隠れる）
import type { ReactNode } from "react";
import PageLayout from "@/components/layout/PageLayout"; //画面の枠

//型
type Props = {
	title: string; // ヘッダーに出す画面の名前
	children: ReactNode; // 画面の中身
	footer?: ReactNode; // 画面の下に固定して出すもの（会の「次へ」ボタンなど）
};

//関数
const DutySubPage = ({ title, children, footer }: Props) => {
	// 戻るボタンは、履歴がないとき（URL を直接開いたときなど）は担当ページに戻る
	return (
		<PageLayout title={title} backHref="/tabs/duty" footer={footer}>
			{children}
		</PageLayout>
	);
};

export default DutySubPage;

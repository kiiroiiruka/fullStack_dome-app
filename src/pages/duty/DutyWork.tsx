//その他の担当（米茶ポレなど）の作業内容のページ（「作業内容を見る」を押すと開く）
// URL の ID（/tabs/duty/work/tea など）から、どの担当かを読み取る
// 作業内容の項目（名前・説明・画像・タイマー）を、司会の会と同じように「次へ」で1つずつ出していく
// 最後の項目で「終了」を押すと、担当ページに戻る
import { useIonRouter } from "@ionic/react";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchWorkGuide } from "@/api/duty"; //担当に関する API
import type { ManuscriptSection } from "@/api/manuscript"; //作業内容の項目の型
import ManuscriptPlayer from "@/components/duty/common/page/ManuscriptPlayer"; //項目を1つずつ出す画面

const DutyWork = () => {
	const { templateId = "" } = useParams();
	// 担当の名前と作業内容の項目（null：まだ読み込み中）
	const [guide, setGuide] = useState<{
		title: string;
		sections: ManuscriptSection[];
	} | null>(null);
	// 読み込みに失敗したときのメッセージ
	const [error, setError] = useState<string | null>(null);
	const router = useIonRouter();

	// 作業内容を取ってくる
	const load = useCallback(async () => {
		setError(null);
		try {
			setGuide(await fetchWorkGuide(templateId));
		} catch {
			setError("作業内容の読み込みに失敗しました");
		}
	}, [templateId]);

	// 画面を開いたときに読み込む
	useEffect(() => {
		load();
	}, [load]);

	// 「終了」：担当ページに戻る（URL を直接開いて、戻る先がないときは担当ページを開く）
	const finish = () => {
		if (router.canGoBack()) router.goBack();
		else router.push("/tabs/duty", "back");
	};

	return (
		<ManuscriptPlayer
			title={guide ? `${guide.title}の作業内容` : "作業内容"}
			sections={guide ? guide.sections : null}
			error={error}
			onRetry={load}
			emptyMessage="作業内容はまだ登録されていません"
			onFinish={finish}
		/>
	);
};

export default DutyWork;

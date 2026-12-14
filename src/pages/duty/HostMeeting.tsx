//司会がする会のページ（今日の司会の「訓読会を始める」「〇〇を始める」などを押すと開く）
// URL の ID（kundoku・prayer・自分で作ったテンプレの ID）から司会テンプレを読み込み、原稿を「次へ」で1項目ずつ出していく
// ・原稿の出し方（次へ・前へ・文・画像・タイマー）は、作業内容の画面と同じ ManuscriptPlayer を使う
// ・いちばん上に、今の時刻を秒まで出す
// ・最後の項目で「終了」を押すと、次の司会をどうするかのシートを出し、決めたら担当ページに戻る
import { useIonRouter } from "@ionic/react";
import { useCallback, useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { fetchHostTemplate, type HostTemplate } from "@/api/hostTemplate"; //司会テンプレの API
import type { Member } from "@/api/member"; //メンバーの型
import ManuscriptPlayer from "@/components/duty/common/page/ManuscriptPlayer"; //原稿を1項目ずつ出す画面
import HostHandOverSheet from "@/components/duty/host/HostHandOverSheet"; //終了したときの、次の司会を決めるシート
import MeetingClock from "@/components/duty/host/MeetingClock"; //今の時刻

const HostMeeting = () => {
	// URL（/tabs/duty/host/prayer など）から、どの会かを読み取る
	const { meeting: id = "" } = useParams();
	// 会の司会テンプレ（null：読み込み中、false：見つからない）
	const [template, setTemplate] = useState<HostTemplate | null | false>(null);
	// ホームのメンバー（終了したときに、次の司会を選ぶのに使う）
	const [members, setMembers] = useState<Member[]>([]);
	// 次の司会を決めるシートを出しているか
	const [isHandingOver, setIsHandingOver] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const router = useIonRouter();

	// 会の司会テンプレを読み込む
	const load = useCallback(async () => {
		setError(null);
		try {
			const result = await fetchHostTemplate(id);
			setTemplate(result.template);
			setMembers(result.members);
		} catch (e) {
			// 見つからない会なら担当ページに戻す。それ以外の失敗は、もう一度読み込めるようにする
			if (e instanceof Error && e.message === "テンプレが見つかりません") {
				setTemplate(false);
			} else {
				setError("会の読み込みに失敗しました");
			}
		}
	}, [id]);

	useEffect(() => {
		load();
	}, [load]);

	// 知らない会の URL なら、担当ページに戻す
	if (template === false) return <Navigate to="/tabs/duty" replace />;

	// 次の司会を決めたあと：担当ページに戻る（URL を直接開いて、戻る先がないときは担当ページを開く）
	const finish = () => {
		setIsHandingOver(false);
		if (router.canGoBack()) router.goBack();
		else router.push("/tabs/duty", "back");
	};

	return (
		<ManuscriptPlayer
			title={template ? template.title : "司会"}
			sections={template ? template.sections : null}
			error={error}
			onRetry={load}
			emptyMessage="原稿がまだありません（設定ページの司会テンプレで追加できます）"
			top={<MeetingClock />}
			onFinish={() => setIsHandingOver(true)}
		>
			{template && (
				<HostHandOverSheet
					isOpen={isHandingOver}
					members={members}
					order={template.rule.rotation}
					onClose={() => setIsHandingOver(false)}
					onDone={finish}
				/>
			)}
		</ManuscriptPlayer>
	);
};

export default HostMeeting;

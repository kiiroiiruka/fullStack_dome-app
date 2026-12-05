//司会がする会のページ（今日の司会の「訓読会を始める」「〇〇を始める」などを押すと開く）
// URL の ID（kundoku・prayer・自分で作ったテンプレの ID）から、司会テンプレを読み込んで会の名前を出す
// ※会の進め方の仕組みはまだ作っていない。今は「準備中」の仮の表示だけ
import { IonIcon } from "@ionic/react";
import { construct } from "ionicons/icons";
import { useCallback, useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { fetchHostTemplate } from "@/api/hostTemplate"; //司会テンプレの API
import DutySubPage from "@/components/duty/common/page/DutySubPage"; //担当ページから開く画面の枠
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import styles from "./HostMeeting.module.css";

const HostMeeting = () => {
	// URL（/tabs/duty/host/prayer など）から、どの会かを読み取る
	const { meeting: id = "" } = useParams();
	// 会の名前（null：読み込み中、false：見つからない）
	const [title, setTitle] = useState<string | null | false>(null);
	const [error, setError] = useState<string | null>(null);

	// 会の司会テンプレを読み込む
	const load = useCallback(async () => {
		setError(null);
		try {
			setTitle((await fetchHostTemplate(id)).template.title);
		} catch (e) {
			// 見つからない会なら担当ページに戻す。それ以外の失敗は、もう一度読み込めるようにする
			if (e instanceof Error && e.message === "テンプレが見つかりません") {
				setTitle(false);
			} else {
				setError("会の読み込みに失敗しました");
			}
		}
	}, [id]);

	useEffect(() => {
		load();
	}, [load]);

	// 知らない会の URL なら、担当ページに戻す
	if (title === false) return <Navigate to="/tabs/duty" replace />;

	return (
		<DutySubPage title={title ?? "司会"}>
			{title === null ? (
				<LoadStatus error={error} onRetry={load} />
			) : (
				// 仮の表示（会を進める仕組みは、あとでここに作る）
				<div className={styles.placeholder}>
					<IonIcon
						icon={construct}
						className={styles.icon}
						aria-hidden="true"
					/>
					<p className={styles.title}>{title}の画面は準備中です</p>
					<p className={styles.text}>ここに{title}の進め方が表示されます</p>
				</div>
			)}
		</DutySubPage>
	);
};

export default HostMeeting;

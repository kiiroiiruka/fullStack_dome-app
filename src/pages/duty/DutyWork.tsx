//その他の担当（米茶ポレなど）の作業内容のページ（「作業内容を見る」を押すと開く。作業内容の画像を並べて見せる）
// URL の ID（/tabs/duty/work/tea など）から、どの担当かを読み取る
// 画像は設定ページの担当テンプレで登録したもの（米茶ポレは最初から assets の仮の画像が入っている）
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchWorkGuide, type WorkImage } from "@/api/duty"; //担当に関する API
import DutySubPage from "@/components/duty/common/page/DutySubPage"; //担当ページから開く画面の枠
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import styles from "./DutyWork.module.css";

const DutyWork = () => {
	const { templateId = "" } = useParams();
	// 担当の名前と作業内容の画像（null：まだ読み込み中）
	const [guide, setGuide] = useState<{
		title: string;
		images: WorkImage[];
	} | null>(null);
	// 読み込みに失敗したときのメッセージ
	const [error, setError] = useState<string | null>(null);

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

	return (
		<DutySubPage title={guide ? `${guide.title}の作業内容` : "作業内容"}>
			{guide === null ? (
				<LoadStatus error={error} onRetry={load} />
			) : guide.images.length === 0 ? (
				<p className={styles.empty}>作業内容はまだ登録されていません</p>
			) : (
				// 画像を上から順に並べる（画像の下に説明）
				<div className={styles.list}>
					{guide.images.map((image, index) => (
						<figure key={image.id} className={styles.figure}>
							<img
								src={image.url}
								alt={image.caption || `作業内容の画像 ${index + 1}`}
								className={styles.image}
							/>
							{image.caption && (
								<figcaption className={styles.caption}>
									{image.caption}
								</figcaption>
							)}
						</figure>
					))}
				</div>
			)}
		</DutySubPage>
	);
};

export default DutyWork;

//米茶ポレの作業内容のページ（「作業内容を見る」を押すと開く。作業内容の画像を並べて見せる）
// ※画像は今は assets の仮の画像。本物のバックエンドができたら、サーバーの画像の URL が返ってくる
import { useCallback, useEffect, useState } from "react";
import { fetchTeaWorkGuide, type TeaWorkImage } from "@/api/duty"; //担当に関する API
import DutySubPage from "@/components/duty/common/page/DutySubPage"; //担当ページから開く画面の枠
import LoadStatus from "@/components/duty/common/page/LoadStatus"; //読み込み中・読み込み失敗の表示
import styles from "./TeaWork.module.css";

const TeaWork = () => {
	// 作業内容の画像（null：まだ読み込み中）
	const [images, setImages] = useState<TeaWorkImage[] | null>(null);
	// 読み込みに失敗したときのメッセージ
	const [error, setError] = useState<string | null>(null);

	// 作業内容を取ってくる
	const load = useCallback(async () => {
		setError(null);
		try {
			setImages(await fetchTeaWorkGuide());
		} catch {
			setError("作業内容の読み込みに失敗しました");
		}
	}, []);

	// 画面を開いたときに1回だけ読み込む
	useEffect(() => {
		load();
	}, [load]);

	return (
		<DutySubPage title="米茶ポレの作業内容">
			{images === null ? (
				<LoadStatus error={error} onRetry={load} />
			) : images.length === 0 ? (
				<p className={styles.empty}>作業内容はまだ登録されていません</p>
			) : (
				// 画像を上から順に並べる（画像の下に説明）
				<div className={styles.list}>
					{images.map((image) => (
						<figure key={image.url} className={styles.figure}>
							<img
								src={image.url}
								alt={image.caption}
								className={styles.image}
							/>
							<figcaption className={styles.caption}>
								{image.caption}
							</figcaption>
						</figure>
					))}
				</div>
			)}
		</DutySubPage>
	);
};

export default TeaWork;

//原稿を「次へ」で1項目ずつ出していく画面（司会がする会・その他の担当の作業内容で使い回す）
// ・最初は1つ目の項目だけ出す。下の「次へ」を押すたびに、次の項目を下に足していく（読み終わった項目は薄くする）
// ・項目には、名前・文（黄色い箱）・画像・タイマーを出す（入っているものだけ）
// ・最後の項目まで来たら「次へ」が「終了」になり、押すと onFinish を呼ぶ（どうするかは使う側が決める）
// ・top を渡すと、原稿の上に出す（会の画面の時計など）
import { IonButton, IonIcon } from "@ionic/react";
import { arrowBack, arrowForward, checkmark } from "ionicons/icons";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { ManuscriptSection } from "@/api/manuscript"; //原稿の型
import DutySubPage from "@/components/duty/common/page/DutySubPage"; //担当ページから開く画面の枠
import MeetingTimer from "@/components/duty/common/page/MeetingTimer"; //項目ごとのタイマー
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import styles from "./ManuscriptPlayer.module.css";

//型
type Props = {
	title: string; // ヘッダーに出す画面の名前
	sections: ManuscriptSection[] | null; // 出す項目（null：読み込み中か、読み込みに失敗した）
	error: string | null; // 読み込みに失敗したときのメッセージ
	onRetry: () => void; // 「もう一度読み込む」を押したとき
	emptyMessage: string; // 項目が1つもないときに出す文
	top?: ReactNode; // 原稿の上に出すもの（会の画面の時計など）
	onFinish: () => void; // 最後の項目で「終了」を押したとき
	children?: ReactNode; // 画面に足すもの（終了したときのシートなど）
};

//関数
const ManuscriptPlayer = ({
	title,
	sections,
	error,
	onRetry,
	emptyMessage,
	top,
	onFinish,
	children,
}: Props) => {
	// 今の項目の番号（0 から。ここまでの項目を出す）
	const [current, setCurrent] = useState(0);
	const currentRef = useRef<HTMLLIElement>(null);

	// 項目が進んだら、今の項目が見えるところまで動かす
	// biome-ignore lint/correctness/useExhaustiveDependencies: current が変わったときに動かすため
	useEffect(() => {
		currentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
	}, [current]);

	const list = sections ?? [];
	const isLast = current >= list.length - 1;

	return (
		<DutySubPage
			title={title}
			footer={
				sections && (
					<div className={styles.footer}>
						<IonButton
							fill="outline"
							className={styles.prevButton}
							disabled={current === 0}
							onClick={() => setCurrent((n) => n - 1)}
						>
							<IonIcon slot="start" icon={arrowBack} aria-hidden="true" />
							前へ
						</IonButton>
						<span className={styles.progress}>
							{list.length === 0 ? 0 : current + 1} / {list.length}
						</span>
						{isLast ? (
							<IonButton
								color="success"
								className={styles.nextButton}
								onClick={onFinish}
							>
								<IonIcon slot="start" icon={checkmark} aria-hidden="true" />
								終了
							</IonButton>
						) : (
							<IonButton
								color="success"
								className={styles.nextButton}
								onClick={() => setCurrent((n) => n + 1)}
							>
								次へ
								<IonIcon slot="end" icon={arrowForward} aria-hidden="true" />
							</IonButton>
						)}
					</div>
				)
			}
		>
			{sections === null ? (
				<LoadStatus error={error} onRetry={onRetry} />
			) : (
				<>
					{top}
					{list.length === 0 ? (
						<p className={styles.empty}>{emptyMessage}</p>
					) : (
						// 黄色い丸を縦の線でつなぎ、今の項目までを上から並べる
						<ol className={styles.timeline}>
							{list.slice(0, current + 1).map((section, index) => (
								<li
									key={section.id}
									ref={index === current ? currentRef : undefined}
									className={`${styles.step} ${index < current ? styles.done : ""}`}
									aria-current={index === current ? "step" : undefined}
								>
									<span className={styles.dot} aria-hidden="true" />
									<h2 className={styles.stepTitle}>{section.title}</h2>
									{section.body && (
										<p className={styles.stepBody}>{section.body}</p>
									)}
									{section.imageUrl && (
										<img
											src={section.imageUrl}
											alt={`${section.title}の画像`}
											className={styles.stepImage}
										/>
									)}
									{section.timers?.map((minutes, i) => (
										// biome-ignore lint/suspicious/noArrayIndexKey: 同じ分のタイマーが2つあることもあり、画面を開いている間に並びは変わらないため、順番を key にする
										<MeetingTimer key={`${i}-${minutes}`} minutes={minutes} />
									))}
								</li>
							))}
						</ol>
					)}
					{/* 最後の項目も上まで動かせるように、下に余白を空ける */}
					<div className={styles.spacer} />
					{children}
				</>
			)}
		</DutySubPage>
	);
};

export default ManuscriptPlayer;

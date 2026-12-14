//司会がする会のページ（今日の司会の「訓読会を始める」「〇〇を始める」などを押すと開く）
// URL の ID（kundoku・prayer・自分で作ったテンプレの ID）から司会テンプレを読み込み、原稿を1項目ずつ出していく
// ・最初は1つ目の項目だけ出す。下の「次へ」を押すたびに、次の項目を下に足していく（読み終わった項目は薄くする）
// ・最後の項目まで来たら「次へ」が「終了」になる。押すと、次の司会をどうするかのシートを出し、決めたら担当ページに戻る
// ・いちばん上に、今の時刻を秒まで出す
// ・タイマーが設定された項目（全体祈祷 3分など）は、文の下にタイマーのボタンを出す
import { IonButton, IonIcon, useIonRouter } from "@ionic/react";
import { arrowBack, arrowForward, checkmark } from "ionicons/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { fetchHostTemplate, type HostTemplate } from "@/api/hostTemplate"; //司会テンプレの API
import type { Member } from "@/api/member"; //メンバーの型
import DutySubPage from "@/components/duty/common/page/DutySubPage"; //担当ページから開く画面の枠
import HostHandOverSheet from "@/components/duty/host/HostHandOverSheet"; //終了したときの、次の司会を決めるシート
import MeetingClock from "@/components/duty/host/MeetingClock"; //今の時刻
import MeetingTimer from "@/components/duty/host/MeetingTimer"; //項目ごとのタイマー
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import styles from "./HostMeeting.module.css";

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
	// 今読んでいる項目の番号（0 から。ここまでの項目を出す）
	const [current, setCurrent] = useState(0);
	const currentRef = useRef<HTMLLIElement>(null);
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

	// 項目が進んだら、今の項目が見えるところまで動かす
	// biome-ignore lint/correctness/useExhaustiveDependencies: current が変わったときに動かすため
	useEffect(() => {
		currentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
	}, [current]);

	// 知らない会の URL なら、担当ページに戻す
	if (template === false) return <Navigate to="/tabs/duty" replace />;

	const sections = template?.sections ?? [];
	const isLast = current >= sections.length - 1;

	// 次の司会を決めたあと：担当ページに戻る（URL を直接開いて、戻る先がないときは担当ページを開く）
	const finish = () => {
		setIsHandingOver(false);
		if (router.canGoBack()) router.goBack();
		else router.push("/tabs/duty", "back");
	};

	return (
		<DutySubPage
			title={template ? template.title : "司会"}
			footer={
				template && (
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
							{sections.length === 0 ? 0 : current + 1} / {sections.length}
						</span>
						{isLast ? (
							<IonButton
								color="success"
								className={styles.nextButton}
								onClick={() => setIsHandingOver(true)}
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
			{template === null ? (
				<LoadStatus error={error} onRetry={load} />
			) : (
				<>
					<MeetingClock />
					{sections.length === 0 ? (
						<p className={styles.empty}>
							原稿がまだありません（設定ページの司会テンプレで追加できます）
						</p>
					) : (
						// 原稿：黄色い丸を縦の線でつなぎ、今の項目までを上から並べる
						<ol className={styles.timeline}>
							{sections.slice(0, current + 1).map((section, index) => (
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
									{section.timers?.map((minutes, i) => (
										// biome-ignore lint/suspicious/noArrayIndexKey: 同じ分のタイマーが2つあることもあり、会の最中に並びは変わらないため、順番を key にする
										<MeetingTimer key={`${i}-${minutes}`} minutes={minutes} />
									))}
								</li>
							))}
						</ol>
					)}
					{/* 最後の項目も上まで動かせるように、下に余白を空ける */}
					<div className={styles.spacer} />
					<HostHandOverSheet
						isOpen={isHandingOver}
						members={members}
						order={template.rule.rotation}
						onClose={() => setIsHandingOver(false)}
						onDone={finish}
					/>
				</>
			)}
		</DutySubPage>
	);
};

export default HostMeeting;

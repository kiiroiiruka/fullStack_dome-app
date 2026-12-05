//今日の司会カード
import { IonButton, useIonRouter } from "@ionic/react";
import { book, documentAttach, handRight, mic } from "ionicons/icons";
import { useState } from "react";
// 祈る手のアイコン（Ionicons にないため Google の Material Symbols から追加。ライセンスは同じフォルダの LICENSE-material-symbols.txt）
import foldedHands from "@/assets/icons/folded-hands.svg";
import ActionButton from "@/components/button/ActionButton"; //役割ごとに色とアイコンが決まるボタン
import SectionCard from "@/components/card/SectionCard"; //見出し付きのカード
import ActionBox from "@/components/duty/common/card/ActionBox"; //ボタンをまとめる黄色い枠
import Assignee from "@/components/duty/common/card/Assignee"; //担当者の表示
import cardStyles from "@/components/duty/common/card/DutyCard.module.css"; //3つのカードで共通のレイアウト
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import { formatCountdown, useCountdown } from "@/hooks/useCountdown"; //カウントダウン
import styles from "./HostDutyCard.module.css";
import { type HostMeeting, meetingPath } from "./meeting"; //会の種類と、会の画面の URL

// 原稿を共有してくれる司会を探す時間（秒）
const SEARCH_SECONDS = 5 * 60;

//型
type Props = {
	assigneeName: string | null; // 今日の司会の担当者（null：未定）
	homeName: string; // ホーム名（司会テンプレの見出しに使う）
	isMine: boolean; // 自分が今日の司会かどうか
	onTakeOver: (meeting: HostMeeting) => Promise<boolean>; // 代わりに司会を引き受けて、選んだ会を始める（成功したら true）
};

//関数
const HostDutyCard = ({
	assigneeName,
	homeName,
	isMine,
	onTakeOver,
}: Props) => {
	// 「代わりに司会をやる」のシートを出しているかどうか
	const [isSheetOpen, setIsSheetOpen] = useState(false);
	// 引き受けている途中かどうか（二重に押せないようにする）
	const [isPending, setIsPending] = useState(false);
	const router = useIonRouter();
	// 「原稿を共有してもらう」を押してからの5分間のカウントダウン
	const search = useCountdown(SEARCH_SECONDS);

	// シートで会を選んだとき：司会を引き受けて、その会を始める。成功したらシートを閉じて、会の画面へ移動する
	const handleStart = async (meeting: HostMeeting) => {
		setIsPending(true);
		try {
			if (await onTakeOver(meeting)) {
				setIsSheetOpen(false);
				router.push(meetingPath(meeting));
			}
		} finally {
			setIsPending(false);
		}
	};

	return (
		<SectionCard title="今日の司会" icon={mic}>
			<div className={cardStyles.row}>
				<Assignee name={assigneeName} />
				{/* アイコンの右側：自分が司会かどうかで中身を切り替える */}
				<div className={cardStyles.actions}>
					{isMine ? (
						// 司会の人だけ：テンプレを使って会を始めるボタン（右側は狭いので縦に並べる）
						<>
							<h3 className={styles.subTitle}>
								<Phrases parts={[homeName, "司会テンプレ"]} />
							</h3>
							<ActionBox direction="column">
								<ActionButton
									kind="start"
									icon={book}
									parts={["訓読会を", "始める"]}
									routerLink={meetingPath("訓読会")}
								/>
								<ActionButton
									kind="start"
									icon={foldedHands}
									parts={["祈祷会を", "始める"]}
									routerLink={meetingPath("祈祷会")}
								/>
							</ActionBox>
						</>
					) : (
						// 司会ではない人だけ：代わりにやる・原稿をもらうボタン
						<>
							<ActionBox direction="column">
								<ActionButton
									kind="volunteer"
									icon={handRight}
									parts={["代わりに", "司会をやる"]}
									onClick={() => setIsSheetOpen(true)}
								/>
								{/* 押すと5分間のカウントダウンが始まり、0 になるまでボタンの中でぐるぐる回るマークを出す */}
								{/* 探している間は、同じボタンが「探すのを止める」になり（ぐるぐるの真ん中に■）、押すと止まる */}
								<ActionButton
									kind="view"
									icon={documentAttach}
									parts={
										search.isRunning
											? ["探すのを", "止める"]
											: ["原稿を", "共有してもらう"]
									}
									loading={search.isRunning}
									stoppable
									onClick={search.isRunning ? search.stop : search.start}
								/>
								{/* 探している間は、残り時間を出す */}
								{search.isRunning && (
									<p className={styles.countdown} role="timer">
										残り {formatCountdown(search.secondsLeft)}
									</p>
								)}
								{/* 5分たっても見つからなかったときは、残り時間のところに、確かめてやり直すよう赤で出す（ボタンは最初の「原稿を共有してもらう」に戻る。もう一度押すと消える） */}
								{search.isFinished && (
									<p className={styles.notFound} role="alert">
										<Phrases
											parts={[
												"※司会がいることを",
												"確認して、",
												"再度お試しください。",
											]}
										/>
									</p>
								)}
							</ActionBox>
							<p className={styles.note}>
								<Phrases parts={["※5分間", "通信先の", "司会を", "探します"]} />
							</p>
						</>
					)}
				</div>
			</div>

			{/* 「代わりに司会をやる」を押したときの、会を選ぶシート */}
			<BottomSheet
				isOpen={isSheetOpen}
				onClose={() => setIsSheetOpen(false)}
				title="代わりに司会をやる"
				icon={handRight}
				message={
					<Phrases parts={["どちらを行いますか？", "選んでください。"]} />
				}
				notice={
					<Phrases
						parts={[
							"※押すと司会が",
							"あなたに変わり、",
							"ホームの全員に",
							"報告されます",
						]}
					/>
				}
			>
				<ActionButton
					kind="start"
					icon={book}
					parts={["訓読会を", "始める"]}
					onClick={() => handleStart("訓読会")}
					disabled={isPending}
					size="default"
				/>
				<ActionButton
					kind="start"
					icon={foldedHands}
					parts={["祈祷会を", "始める"]}
					onClick={() => handleStart("祈祷会")}
					disabled={isPending}
					size="default"
				/>
				<IonButton
					fill="outline"
					color="medium"
					onClick={() => setIsSheetOpen(false)}
				>
					やめる
				</IonButton>
			</BottomSheet>
		</SectionCard>
	);
};

export default HostDutyCard;

//担当ページ（今日の食当・司会と、米茶ポレなどその他の担当）
import {
	IonButton,
	IonSpinner,
	IonText,
	useIonToast,
	useIonViewWillEnter,
} from "@ionic/react";
import { useEffect, useRef, useState } from "react";
import {
	cancelDutyChangeRequest,
	type DutyKind,
	type ExtraDuty,
	type ExtraDutyStatus,
	fetchTodayDuty,
	requestDutyChange,
	type TodayDuty,
	takeOverDuty,
	updateExtraDutyStatus,
	updateMealStatus,
} from "@/api/duty"; //担当に関する API
import ExtraDutyCard from "@/components/duty/extra/ExtraDutyCard"; //今日のその他の担当カード（米茶ポレなど）
import HostDutyCard from "@/components/duty/host/HostDutyCard"; //今日の司会カード
import type { HostMeeting } from "@/components/duty/host/meeting"; //司会がする会の種類
import MealDutyCard from "@/components/duty/meal/MealDutyCard"; //今日の食当カード
import PageLayout from "@/components/layout/PageLayout"; //画面の枠

const ERROR_MESSAGE = "担当の確認に失敗しました";

const Duty = () => {
	// 今日の担当（担当者の名前・自分が担当かどうか・料理状況）。取得が終わるまでは null
	const [todayDuty, setTodayDuty] = useState<TodayDuty | null>(null);
	// 取得に失敗したときのメッセージ
	const [error, setError] = useState<string | null>(null);
	// 画面の下に短いメッセージを出す（Ionic の機能）
	const [presentToast] = useIonToast();

	// 画面を開いたときに1回だけ、今日の担当を取得する
	useEffect(() => {
		let ignore = false; // 取得中に画面を閉じたら、結果を使わない
		fetchTodayDuty()
			.then((result) => {
				if (!ignore) setTodayDuty(result);
			})
			.catch(() => {
				if (!ignore) setError(ERROR_MESSAGE);
			});
		return () => {
			ignore = true;
		};
	}, []);

	// ほかのタブや画面から戻ってきたときは、裏で取得し直す
	// （スケホで夕飯の有り／無しを変えたあとに、今日夕飯を食べる人数を新しくするため）
	// 最初に開いたときは、上の useEffect で取得するので、ここでは取得しない
	const hasEntered = useRef(false);
	useIonViewWillEnter(() => {
		if (hasEntered.current) {
			fetchTodayDuty()
				.then(setTodayDuty)
				.catch(() => {}); // 失敗しても、前の中身を出したままにする
		}
		hasEntered.current = true;
	});

	// 失敗したときに「もう一度読み込む」で取得し直す
	const handleRetry = async () => {
		setError(null);
		try {
			setTodayDuty(await fetchTodayDuty());
		} catch {
			setError(ERROR_MESSAGE);
		}
	};

	// 料理完成を報告したとき：料理状況を「完成」にする。成功したら true を返す（シートを閉じるのに使う）
	const handleReportMealDone = async (
		dishName: string | null,
	): Promise<boolean> => {
		try {
			await updateMealStatus("done", dishName); // 先にサーバーへ伝えて、成功したら画面に反映する
			setTodayDuty(
				(prev) =>
					prev && { ...prev, meal: { ...prev.meal, status: "done", dishName } },
			);
			presentToast({
				message: "料理完成を報告しました。全員に通知しました（仮）",
				duration: 2000,
				color: "success",
			});
			return true;
		} catch {
			presentToast({
				message: "料理状況の更新に失敗しました",
				duration: 2000,
				color: "danger",
			});
			return false;
		}
	};

	// 報告を取り消したとき：料理状況を「未完成」に戻す。成功したら true を返す
	const handleUndoMealDone = async (): Promise<boolean> => {
		try {
			await updateMealStatus("notStarted");
			setTodayDuty(
				(prev) =>
					prev && {
						...prev,
						meal: { ...prev.meal, status: "notStarted", dishName: null },
					},
			);
			presentToast({
				message: "報告を取り消しました（仮）",
				duration: 2000,
				color: "medium",
			});
			return true;
		} catch {
			presentToast({
				message: "料理状況の更新に失敗しました",
				duration: 2000,
				color: "danger",
			});
			return false;
		}
	};

	// 「代わりにやる」で引き受けたとき：担当を自分に変える。成功したら true を返す（シートを閉じるのに使う）
	const handleTakeOver = async (
		kind: DutyKind,
		successMessage: string,
	): Promise<boolean> => {
		try {
			// 先にサーバーへ伝えて、返ってきた「変わったあとの担当」を画面に反映する
			const updated = await takeOverDuty(kind);
			setTodayDuty(
				(prev) => prev && { ...prev, [kind]: { ...prev[kind], ...updated } },
			);
			presentToast({
				message: successMessage,
				duration: 2000,
				color: "success",
			});
			return true;
		} catch {
			presentToast({
				message: "担当の変更に失敗しました",
				duration: 2000,
				color: "danger",
			});
			return false;
		}
	};

	// 担当変更の募集を始める（requested が true）・やめる（false）。成功したら true を返す（シートを閉じるのに使う）
	const handleChangeRequest = async (
		kind: DutyKind,
		requested: boolean,
	): Promise<boolean> => {
		try {
			const updated = requested
				? await requestDutyChange(kind)
				: await cancelDutyChangeRequest(kind);
			setTodayDuty(
				(prev) => prev && { ...prev, [kind]: { ...prev[kind], ...updated } },
			);
			presentToast({
				message: requested
					? "担当変更を求めました。全員に通知しました（仮）"
					: "募集をやめました。あなたが担当のままです（仮）",
				duration: 2000,
				color: "success",
			});
			return true;
		} catch {
			presentToast({
				message: requested
					? "担当変更の依頼に失敗しました"
					: "募集の取り消しに失敗しました",
				duration: 2000,
				color: "danger",
			});
			return false;
		}
	};

	// その他の担当（米茶ポレなど）を完了にする（"done"）・完了を取り消す（"notStarted"）
	// 成功したら true を返す（シートを閉じるのに使う）
	const handleExtraStatus = async (
		duty: ExtraDuty,
		status: ExtraDutyStatus,
		nextMemberId?: string, // 「順番」のときの、次の担当の人
	): Promise<boolean> => {
		try {
			await updateExtraDutyStatus(duty.id, status, nextMemberId); // 先にサーバーへ伝えて、成功したら画面に反映する
			setTodayDuty(
				(prev) =>
					prev && {
						...prev,
						extraDuties: prev.extraDuties.map((d) =>
							d.id === duty.id ? { ...d, status } : d,
						),
					},
			);
			presentToast({
				message:
					status === "done"
						? `${duty.title}を完了にしました。全員に通知しました（仮）`
						: "完了を取り消しました（仮）",
				duration: 2000,
				color: status === "done" ? "success" : "medium",
			});
			return true;
		} catch {
			presentToast({
				message: "作業状況の更新に失敗しました",
				duration: 2000,
				color: "danger",
			});
			return false;
		}
	};

	return (
		<PageLayout title="担当">
			{error ? (
				// 失敗したとき：メッセージと、もう一度読み込むボタン
				<div className="ion-text-center ion-padding">
					<IonText color="danger">
						<p>{error}</p>
					</IonText>
					<IonButton onClick={handleRetry}>もう一度読み込む</IonButton>
				</div>
			) : todayDuty === null ? (
				// 取得中：くるくる回る表示
				<div className="ion-text-center ion-padding">
					<IonSpinner name="crescent" />
				</div>
			) : (
				// 取得できたら：自分が担当かどうかに合わせてカードを表示する
				// 食当・司会は、設定ページの「担当の共有」が ON のときだけ出す
				<>
					{todayDuty.shareMeal && (
						<MealDutyCard
							assigneeName={todayDuty.meal.assigneeName}
							assigneeIconUrl={todayDuty.meal.assigneeIconUrl}
							assigneeGender={todayDuty.meal.assigneeGender}
							status={todayDuty.meal.status}
							dishName={todayDuty.meal.dishName}
							dinnerCount={todayDuty.meal.dinnerCount}
							isMine={todayDuty.meal.isMine}
							changeRequested={todayDuty.meal.changeRequested}
							onRequestChange={() => handleChangeRequest("meal", true)}
							onCancelChangeRequest={() => handleChangeRequest("meal", false)}
							onReportDone={handleReportMealDone}
							onUndoDone={handleUndoMealDone}
							onTakeOver={() =>
								handleTakeOver(
									"meal",
									"食当を引き受けました。全員に報告しました（仮）",
								)
							}
						/>
					)}
					{todayDuty.shareHost && (
						<HostDutyCard
							assigneeName={todayDuty.host.assigneeName}
							assigneeIconUrl={todayDuty.host.assigneeIconUrl}
							assigneeGender={todayDuty.host.assigneeGender}
							homeName={todayDuty.homeName}
							isMine={todayDuty.host.isMine}
							meetings={todayDuty.hostMeetings}
							onTakeOver={(meeting: HostMeeting) =>
								handleTakeOver(
									"host",
									`司会を引き受けました。${meeting.title}を始めます（仮）`,
								)
							}
						/>
					)}
					{/* その他の担当（設定ページの担当テンプレで「共有の有無」が ON のもの） */}
					{todayDuty.extraDuties.map((duty) => (
						<ExtraDutyCard
							key={duty.id}
							duty={duty}
							onComplete={(nextMemberId) =>
								handleExtraStatus(duty, "done", nextMemberId)
							}
							onUndo={() => handleExtraStatus(duty, "notStarted")}
						/>
					))}
					{/* 共有している担当が1つもないとき */}
					{!todayDuty.shareMeal &&
						!todayDuty.shareHost &&
						todayDuty.extraDuties.length === 0 && (
							<div className="ion-text-center ion-padding">
								<IonText color="medium">
									<p>
										共有している担当はありません。設定ページの「担当の共有」で出せます
									</p>
								</IonText>
							</div>
						)}
				</>
			)}
		</PageLayout>
	);
};

export default Duty;

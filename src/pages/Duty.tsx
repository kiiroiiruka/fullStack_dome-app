//担当ページ（今日の食当・司会・米茶ポレ）
import { IonButton, IonSpinner, IonText, useIonToast } from "@ionic/react";
import { useEffect, useState } from "react";
import {
	fetchMealStatus,
	fetchMyAssignments,
	type MealStatus,
	type MyAssignments,
	updateMealStatus,
} from "@/api/duty"; //担当に関する API
import HostDutyCard from "@/components/duty/HostDutyCard"; //今日の司会カード
import MealDutyCard from "@/components/duty/MealDutyCard"; //今日の食当カード
import TeaDutyCard from "@/components/duty/TeaDutyCard"; //今日の米茶ポレカード
import PageLayout from "@/components/layout/PageLayout"; //画面の枠

// 仮のデータ（バックエンドができたら API から取得する）
const todayDuty = {
	homeName: "大宮ホーム",
	meal: { assigneeName: "ペン君" },
	host: { assigneeName: "ペン君" },
	tea: { assigneeName: "ペン君" },
};

const ERROR_MESSAGE = "担当の確認に失敗しました";

// 自分が担当かどうかと、料理状況を同時に取得する（両方そろってから画面に出す）
const loadDuty = () => Promise.all([fetchMyAssignments(), fetchMealStatus()]);

const Duty = () => {
	// 自分が担当かどうか（確認が終わるまでは null）
	const [assignments, setAssignments] = useState<MyAssignments | null>(null);
	// 確認に失敗したときのメッセージ
	const [error, setError] = useState<string | null>(null);
	// 今日の食当の料理状況（取得が終わるまでは null）
	const [mealStatus, setMealStatus] = useState<MealStatus | null>(null);
	// 料理状況を更新している途中かどうか
	const [isUpdatingMeal, setIsUpdatingMeal] = useState(false);
	// 画面の下に短いメッセージを出す（Ionic の機能）
	const [presentToast] = useIonToast();

	// 画面を開いたときに1回だけ、自分が担当かどうかと料理状況を確認する
	useEffect(() => {
		let ignore = false; // 確認中に画面を閉じたら、結果を使わない
		loadDuty()
			.then(([myAssignments, status]) => {
				if (ignore) return;
				setAssignments(myAssignments);
				setMealStatus(status);
			})
			.catch(() => {
				if (!ignore) setError(ERROR_MESSAGE);
			});
		return () => {
			ignore = true;
		};
	}, []);

	// 失敗したときに「もう一度読み込む」で確認し直す
	const handleRetry = async () => {
		setError(null);
		try {
			const [myAssignments, status] = await loadDuty();
			setAssignments(myAssignments);
			setMealStatus(status);
		} catch {
			setError(ERROR_MESSAGE);
		}
	};

	// 「料理完成を報告」を押したとき：料理状況を「完成」にする
	const handleReportMealDone = async () => {
		setIsUpdatingMeal(true);
		try {
			await updateMealStatus("done"); // 先にサーバーへ伝えて、成功したら画面に反映する
			setMealStatus("done");
		} catch {
			presentToast({
				message: "料理状況の更新に失敗しました",
				duration: 2000,
				color: "danger",
			});
		} finally {
			setIsUpdatingMeal(false);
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
			) : assignments === null || mealStatus === null ? (
				// 確認中：くるくる回る表示
				<div className="ion-text-center ion-padding">
					<IonSpinner name="crescent" />
				</div>
			) : (
				// 確認できたら：自分が担当かどうかに合わせてカードを表示する
				<>
					<MealDutyCard
						assigneeName={todayDuty.meal.assigneeName}
						status={mealStatus}
						isMine={assignments.meal}
						isUpdating={isUpdatingMeal}
						onReportDone={handleReportMealDone}
					/>
					<HostDutyCard
						assigneeName={todayDuty.host.assigneeName}
						homeName={todayDuty.homeName}
						isMine={assignments.host}
					/>
					<TeaDutyCard
						assigneeName={todayDuty.tea.assigneeName}
						isMine={assignments.tea}
					/>
				</>
			)}
		</PageLayout>
	);
};

export default Duty;

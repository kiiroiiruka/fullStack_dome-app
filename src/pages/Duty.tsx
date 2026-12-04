//担当ページ（今日の食等・司会・米茶ポレ）
import HostDutyCard from "@/components/duty/HostDutyCard"; //今日の司会カード
import MealDutyCard from "@/components/duty/MealDutyCard"; //今日の食等カード
import TeaDutyCard from "@/components/duty/TeaDutyCard"; //今日の米茶ポレカード
import PageLayout from "@/components/layout/PageLayout"; //画面の枠

// 仮のデータ（バックエンドができたら API から取得する）
const todayDuty = {
	homeName: "大宮ホーム",
	meal: { assigneeName: "ペン君", status: "未着手" },
	host: { assigneeName: "ペン君" },
	tea: { assigneeName: "ペン君" },
};

const Duty = () => {
	return (
		<PageLayout title="担当">
			<MealDutyCard
				assigneeName={todayDuty.meal.assigneeName}
				status={todayDuty.meal.status}
			/>
			<HostDutyCard
				assigneeName={todayDuty.host.assigneeName}
				homeName={todayDuty.homeName}
			/>
			<TeaDutyCard assigneeName={todayDuty.tea.assigneeName} />
		</PageLayout>
	);
};

export default Duty;

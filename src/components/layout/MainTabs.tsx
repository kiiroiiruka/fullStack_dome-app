//画面下のタブ（担当・スケホ・設定）
// タブから開くサブ画面（/tabs/schedule/member/neko など）もここに書く。サブ画面ではタブバーを下に隠す
import {
	IonIcon,
	IonLabel,
	IonRouterOutlet,
	IonTabBar,
	IonTabButton,
	IonTabs,
} from "@ionic/react";
import { mail, people, settings } from "ionicons/icons";
import { useRef } from "react";
import { Navigate, Route, useLocation } from "react-router-dom";
import Duty from "@/pages/duty/Duty"; //担当ページ
import DutyWork from "@/pages/duty/DutyWork"; //その他の担当（米茶ポレなど）の作業内容のページ
import HostMeeting from "@/pages/duty/HostMeeting"; //訓読会・祈祷会のページ
import MealSchedule from "@/pages/duty/MealSchedule"; //食当の日のページ
import GoingOut from "@/pages/schedule/GoingOut"; //行ってきます・ただいまの人のページ
import MemberDetail from "@/pages/schedule/MemberDetail"; //1人分の予定と連絡のページ
import MySchedule from "@/pages/schedule/MySchedule"; //自分のスケホのページ
import MyScheduleEdit from "@/pages/schedule/MyScheduleEdit"; //自分のスケホを入力・編集するページ
import NoticeTalk from "@/pages/schedule/NoticeTalk"; //予定変更連絡の履歴のページ
import PublicSchedule from "@/pages/schedule/PublicSchedule"; //公的な予定表のページ
import Schedule from "@/pages/schedule/Schedule"; //スケホページ
import Stock from "@/pages/schedule/Stock"; //残りの在庫・材料のページ
import DutyTemplateEdit from "@/pages/settings/DutyTemplateEdit"; //担当テンプレの編集ページ
import HostTemplateEdit from "@/pages/settings/HostTemplateEdit"; //司会テンプレの編集ページ
import ProfileEdit from "@/pages/settings/ProfileEdit"; //個人アカウントの編集ページ
import Settings from "@/pages/settings/Settings"; //設定ページ
import { pageTransition } from "@/utils/pageTransition"; //画面が切り替わるときの動き

// タブの一覧（ここに書いた順に左から並ぶ）
const tabs = [
	{ name: "duty", label: "担当", icon: people },
	{ name: "schedule", label: "スケホ", icon: mail },
	{ name: "settings", label: "設定", icon: settings },
];

const MainTabs = () => {
	// 今の URL から、何番目のタブが選ばれているかを調べる（黄色いカプセルの位置に使う）
	const { pathname } = useLocation();
	const indexInUrl = tabs.findIndex((tab) =>
		pathname.startsWith(`/tabs/${tab.name}`),
	);
	// タブに当てはまらない URL のときは、最後に選んでいたタブの位置のままにする（カプセルが左外へ動かないように）
	const lastIndexRef = useRef(0);
	if (indexInUrl !== -1) lastIndexRef.current = indexInUrl;
	const selectedIndex = indexInUrl !== -1 ? indexInUrl : lastIndexRef.current;
	// サブ画面（/tabs/duty/meal-schedule のように、タブ名の後ろに続きがある URL）では、タブバーを隠す
	const isSubPage = pathname.split("/").filter(Boolean).length > 2;

	return (
		// IonTabs：タブごとに画面の履歴を別々に持つ（IonPage の役割も兼ねる）
		<IonTabs>
			{/* タブの中に表示するページ。path は「/tabs/」より後ろの部分だけを書く */}
			{/* animation：スワイプで戻ったあとに、前の画面が一瞬見えるのを防いだ動き（utils/pageTransition.ts） */}
			<IonRouterOutlet animation={pageTransition}>
				<Route path="duty" element={<Duty />} />
				<Route path="schedule" element={<Schedule />} />
				<Route path="settings" element={<Settings />} />

				{/* タブのサブ画面は「duty/xxx」のように、タブ名から始めて並べて書く */}
				{/* タブの中に書くと、サブ画面を開いている間も元のタブの画面が残るので、スワイプで戻る途中も中身が見え、読み込み直しも起きない */}
				{/* 担当から開く画面 */}
				<Route path="duty/meal-schedule" element={<MealSchedule />} />
				<Route path="duty/host/:meeting" element={<HostMeeting />} />
				<Route path="duty/work/:templateId" element={<DutyWork />} />
				{/* スケホから開く画面 */}
				<Route path="schedule/member/:memberId" element={<MemberDetail />} />
				<Route
					path="schedule/member/:memberId/notices"
					element={<NoticeTalk />}
				/>
				<Route path="schedule/mine" element={<MySchedule />} />
				<Route path="schedule/mine/notices" element={<NoticeTalk mine />} />
				<Route path="schedule/mine/:day" element={<MyScheduleEdit />} />
				<Route path="schedule/going-out" element={<GoingOut />} />
				<Route path="schedule/stock" element={<Stock />} />
				<Route path="schedule/public" element={<PublicSchedule />} />
				<Route path="settings/profile" element={<ProfileEdit />} />
				<Route
					path="settings/host-template/:templateId"
					element={<HostTemplateEdit />}
				/>
				<Route
					path="settings/duty-template/:templateId"
					element={<DutyTemplateEdit />}
				/>

				{/* /tabs を開いたら担当タブを表示する */}
				<Route index element={<Navigate to="duty" replace />} />
			</IonRouterOutlet>

			{/* 画面下のタブバー。tab はタブの名前、href は移動先の URL */}
			{/* 選択中のタブの後ろにある黄色いカプセルは、index.css の ion-tab-bar::before で描いている */}
			{/* （IonTabBar はタブのボタン以外を中に置けないため）。位置は --tab-index で伝える */}
			{/* サブ画面では、tab-bar-hidden でタブバーを下へスライドして隠す（index.css） */}
			<IonTabBar
				slot="bottom"
				className={isSubPage ? "tab-bar-hidden" : undefined}
				style={{
					"--tab-index": String(selectedIndex),
					"--tab-count": String(tabs.length),
				}}
			>
				{tabs.map((tab) => (
					<IonTabButton
						key={tab.name}
						tab={tab.name}
						href={`/tabs/${tab.name}`}
					>
						<IonIcon icon={tab.icon} />
						<IonLabel>{tab.label}</IonLabel>
					</IonTabButton>
				))}
			</IonTabBar>
		</IonTabs>
	);
};

export default MainTabs;

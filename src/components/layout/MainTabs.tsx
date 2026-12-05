//画面下のタブ（担当・スケホ・設定）
import {
	IonIcon,
	IonLabel,
	IonRouterOutlet,
	IonTabBar,
	IonTabButton,
	IonTabs,
} from "@ionic/react";
import { mail, people, settings } from "ionicons/icons";
import { Navigate, Route, useLocation } from "react-router-dom";
import Duty from "@/pages/duty/Duty"; //担当ページ
import Schedule from "@/pages/schedule/Schedule"; //スケホページ
import Settings from "@/pages/settings/Settings"; //設定ページ

// タブの一覧（ここに書いた順に左から並ぶ）
const tabs = [
	{ name: "duty", label: "担当", icon: people },
	{ name: "schedule", label: "スケホ", icon: mail },
	{ name: "settings", label: "設定", icon: settings },
];

const MainTabs = () => {
	// 今の URL から、何番目のタブが選ばれているかを調べる（黄色いカプセルの位置に使う）
	const { pathname } = useLocation();
	const selectedIndex = tabs.findIndex((tab) =>
		pathname.startsWith(`/tabs/${tab.name}`),
	);

	return (
		// IonTabs：タブごとに画面の履歴を別々に持つ（IonPage の役割も兼ねる）
		<IonTabs>
			{/* タブの中に表示するページ。path は「/tabs/」より後ろの部分だけを書く */}
			<IonRouterOutlet>
				<Route path="duty" element={<Duty />} />
				<Route path="schedule" element={<Schedule />} />
				<Route path="settings" element={<Settings />} />
				{/* タブのサブ画面は「duty/xxx」のように、タブ名から始めて並べて書く */}

				{/* /tabs を開いたら担当タブを表示する */}
				<Route index element={<Navigate to="duty" replace />} />
			</IonRouterOutlet>

			{/* 画面下のタブバー。tab はタブの名前、href は移動先の URL */}
			{/* 選択中のタブの後ろにある黄色いカプセルは、index.css の ion-tab-bar::before で描いている */}
			{/* （IonTabBar はタブのボタン以外を中に置けないため）。位置は --tab-index で伝える */}
			<IonTabBar
				slot="bottom"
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

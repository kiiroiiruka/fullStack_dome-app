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
import { Navigate, Route } from "react-router-dom";
import Duty from "@/pages/Duty"; //担当ページ
import Schedule from "@/pages/Schedule"; //スケホページ
import Settings from "@/pages/Settings"; //設定ページ

const MainTabs = () => {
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
			<IonTabBar slot="bottom">
				<IonTabButton tab="duty" href="/tabs/duty">
					<IonIcon icon={people} />
					<IonLabel>担当</IonLabel>
				</IonTabButton>
				<IonTabButton tab="schedule" href="/tabs/schedule">
					<IonIcon icon={mail} />
					<IonLabel>スケホ</IonLabel>
				</IonTabButton>
				<IonTabButton tab="settings" href="/tabs/settings">
					<IonIcon icon={settings} />
					<IonLabel>設定</IonLabel>
				</IonTabButton>
			</IonTabBar>
		</IonTabs>
	);
};

export default MainTabs;

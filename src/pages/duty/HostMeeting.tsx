//訓読会・祈祷会のページ（「訓読会を始める」「祈祷会を始める」を押すと開く）
// ※会の進め方の仕組みはまだ作っていない。今は「準備中」の仮の表示だけ
import { IonIcon } from "@ionic/react";
import { construct } from "ionicons/icons";
import { Navigate, useParams } from "react-router-dom";
import DutySubPage from "@/components/duty/common/page/DutySubPage"; //担当ページから開く画面の枠
import { meetingFromSlug } from "@/components/duty/host/meeting"; //会の種類と URL
import styles from "./HostMeeting.module.css";

const HostMeeting = () => {
	// URL（/tabs/duty/host/prayer など）から、どの会かを読み取る
	const { meeting: slug } = useParams();
	const meeting = meetingFromSlug(slug);

	// 知らない会の URL なら、担当ページに戻す
	if (!meeting) return <Navigate to="/tabs/duty" replace />;

	return (
		<DutySubPage title={meeting}>
			{/* 仮の表示（会を進める仕組みは、あとでここに作る） */}
			<div className={styles.placeholder}>
				<IonIcon icon={construct} className={styles.icon} aria-hidden="true" />
				<p className={styles.title}>{meeting}の画面は準備中です</p>
				<p className={styles.text}>ここに{meeting}の進め方が表示されます</p>
			</div>
		</DutySubPage>
	);
};

export default HostMeeting;

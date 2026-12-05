//1人分の予定と連絡のページ（スケホの「今日のみんなの予定」のカードを押すと開く）
// 1日のスケジュールと、その人のこれまでの追加の連絡を、文字と日付で探せる
// ここではデータの読み込みと「新着」の既読だけを行い、中身は components/schedule/common/ の部品で出す
import { useIonViewWillLeave } from "@ionic/react";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
	fetchMemberNotices,
	fetchMemberSchedule,
	type MemberSchedule,
	markNoticesRead,
	markSchedulesSeen,
	type Notice,
} from "@/api/schedule"; //スケホに関する API
import MemberAvatar from "@/components/avatar/MemberAvatar"; //メンバーの丸いアイコン
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import DaySchedule from "@/components/schedule/common/DaySchedule"; //1日のスケジュール
import NoticeHistory from "@/components/schedule/common/NoticeHistory"; //全体に送った連絡の履歴
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useMarkSeen } from "@/hooks/useMarkSeen"; //「新着」を見たことにする
import { useNow } from "@/hooks/useNow"; //今の時刻（1分ごとに更新）
import { newestFirst } from "@/utils/notice"; //連絡を新しい順に並べる
import styles from "./MemberDetail.module.css";

// 画面に出すデータ
type MemberData = {
	member: MemberSchedule; // 今日の予定
	notices: Notice[]; // これまでの追加の連絡（新しい順）
};

const MemberDetail = () => {
	const { memberId = "" } = useParams(); // URL（/tabs/schedule/member/tanuki）の tanuki の部分
	const [data, setData] = useState<MemberData | null>(null);
	const [error, setError] = useState<string | null>(null);
	const now = useNow();

	// その人の今日の予定と、これまでの連絡をまとめて取ってくる
	const load = useCallback(async () => {
		setError(null);
		try {
			const [member, notices] = await Promise.all([
				fetchMemberSchedule(memberId),
				fetchMemberNotices(memberId),
			]);
			setData({ member, notices: newestFirst(notices) });
		} catch {
			setError("予定の読み込みに失敗しました");
		}
	}, [memberId]);

	useEffect(() => {
		load();
	}, [load]);

	// 「全体に送った連絡の履歴」の見出しが開いているか（閉じているときは、中の「新着」をまだ見ていないことにする）
	const [isNoticesOpen, setIsNoticesOpen] = useState(true);

	// この人の「新着」の予定と連絡が画面に出たら、見たことをバックエンドに知らせる
	useMarkSeen(
		data?.member.isNew ? [data.member.memberId] : [],
		markSchedulesSeen,
	);
	const readNoticeIds = useMarkSeen(
		isNoticesOpen
			? (data?.notices ?? []).filter((n) => !n.isRead).map((n) => n.id)
			: [],
		markNoticesRead,
	);
	// 画面を離れるときに、見たものの「新着」の印を消す
	useIonViewWillLeave(() =>
		setData(
			(prev) =>
				prev && {
					member: { ...prev.member, isNew: false },
					notices: prev.notices.map((n) =>
						readNoticeIds.has(n.id) ? { ...n, isRead: true } : n,
					),
				},
		),
	);

	if (data === null) {
		return (
			<PageLayout title="" backHref="/tabs/schedule">
				<LoadStatus error={error} onRetry={load} />
			</PageLayout>
		);
	}

	const { member, notices } = data;

	return (
		<PageLayout title="" backHref="/tabs/schedule">
			{/* 上：アイコンと名前 */}
			<div className={styles.profile}>
				<MemberAvatar
					name={member.name}
					iconUrl={member.iconUrl}
					size="large"
				/>
				<h1 className={styles.name}>{member.name}</h1>
			</div>

			{/* 1日のスケジュール */}
			<DaySchedule
				events={member.events}
				hasDinner={member.hasDinner}
				now={now}
			/>

			{/* 過去の連絡の検索と、全体に送った連絡の履歴 */}
			<NoticeHistory
				notices={notices}
				now={now}
				onOpenChange={setIsNoticesOpen}
			/>
		</PageLayout>
	);
};

export default MemberDetail;

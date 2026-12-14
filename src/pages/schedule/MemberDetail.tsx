//1人分の予定と連絡のページ（スケホの「今日のみんなの予定」のカードを押すと開く）
// 1日のスケジュールと、その人が全体に送った連絡の履歴への入口（履歴そのものは NoticeTalk のページで出す）
// ここではデータの読み込みと「新着」の既読だけを行い、中身は components/schedule/common/ の部品で出す
import { useIonViewWillEnter, useIonViewWillLeave } from "@ionic/react";
import { useCallback, useState } from "react";
import { useParams } from "react-router-dom";
import {
	fetchMemberNotices,
	fetchMemberSchedule,
	type MemberSchedule,
	markSchedulesSeen,
	type Notice,
} from "@/api/schedule"; //スケホに関する API
import MemberAvatar from "@/components/avatar/MemberAvatar"; //メンバーの丸いアイコン
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import DaySchedule from "@/components/schedule/common/DaySchedule"; //1日のスケジュール
import NoticeHistoryLink from "@/components/schedule/common/NoticeHistoryLink"; //「〇〇の予定変更連絡の履歴」のボタン
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useMarkSeen } from "@/hooks/useMarkSeen"; //「新着」を見たことにする
import { useNow } from "@/hooks/useNow"; //今の時刻（1分ごとに更新）
import styles from "./MemberDetail.module.css";

// 画面に出すデータ
type MemberData = {
	member: MemberSchedule; // 今日の予定
	notices: Notice[]; // これまでに全体に送った連絡（件数と、まだ読んでいない数を出すのに使う）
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
			setData({ member, notices });
		} catch {
			setError("予定の読み込みに失敗しました");
		}
	}, [memberId]);

	// 画面を開くたびに読み込む（連絡履歴のページで読んで戻ってきたとき、新着の数を減らすため）
	useIonViewWillEnter(() => {
		load();
	});

	// この人の「新着」の予定が画面に出たら、見たことをバックエンドに知らせる
	useMarkSeen(
		data?.member.isNew ? [data.member.memberId] : [],
		markSchedulesSeen,
	);
	// 画面を離れるときに、見たものの「新着」の印を消す
	useIonViewWillLeave(() =>
		setData(
			(prev) => prev && { ...prev, member: { ...prev.member, isNew: false } },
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
					gender={member.gender}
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

			{/* 全体に送った連絡の履歴への入口 */}
			<NoticeHistoryLink
				ownerName="この人"
				href={`/tabs/schedule/member/${memberId}/notices`}
				count={notices.length}
				newCount={notices.filter((n) => !n.isRead).length}
			/>
		</PageLayout>
	);
};

export default MemberDetail;

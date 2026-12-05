//行ってきます・ただいまの人のページ（スケホの上のメニュー「行ってきます・ただいまの人」を押すと開く）
// 行ってきますの人（寮をしばらく離れる人）と、おかえりなさいの人（ホームに来るお客さん。家だと思ってもらえるよう、あえて「おかえりなさい」と呼ぶ）を、期間つきで出す
import { useIonToast, useIonViewWillLeave } from "@ionic/react";
import { useState } from "react";
import {
	deleteGoingOut,
	fetchGoingOut,
	type GoingOutEntry,
	type GoingOutInput,
	type GoingOutKind,
	markGoingOutSeen,
	postGoingOut,
} from "@/api/goingOut"; //行ってきます・ただいまに関する API
import { fetchMe } from "@/api/member"; //自分の名前とアイコン
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import GoingOutForm from "@/components/schedule/goingOut/GoingOutForm"; //書くシート
import GoingOutSection from "@/components/schedule/goingOut/GoingOutSection"; //見出し1つ分と一覧
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useLoad } from "@/hooks/useLoad"; //画面を開くたびに読み込む
import { useMarkSeen } from "@/hooks/useMarkSeen"; //「新着」を見たことにする
import { toDateKey } from "@/utils/time"; //日付を「2026-12-05」にする

const GoingOut = () => {
	const {
		data: entries,
		setData: setEntries,
		error,
		load,
	} = useLoad(fetchGoingOut, "行ってきます・ただいまの読み込みに失敗しました");
	// 自分（書くシートに「by 自分の名前」を出すため）
	const {
		data: me,
		error: meError,
		load: loadMe,
	} = useLoad(fetchMe, "自分の情報の取得に失敗しました");
	// 書くシートで、どちらを書いているか（null：シートを閉じている）
	const [formKind, setFormKind] = useState<GoingOutKind | null>(null);
	const [presentToast] = useIonToast();

	// 「新着」が画面に出たら、見たことをバックエンドに知らせる。印は画面を離れるときに消す
	const seenIds = useMarkSeen(
		(entries ?? []).filter((e) => e.isNew).map((e) => e.id),
		markGoingOutSeen,
	);
	useIonViewWillLeave(() =>
		setEntries(
			(prev) =>
				prev?.map((e) => (seenIds.has(e.id) ? { ...e, isNew: false } : e)) ??
				null,
		),
	);

	const showError = (e: unknown, fallback: string) =>
		presentToast({
			message: e instanceof Error ? e.message : fallback,
			duration: 2500,
			color: "danger",
		});

	// 追加する（追加できたら、一覧に足していつからの順に並べ直す）
	const add = async (input: GoingOutInput): Promise<boolean> => {
		try {
			const entry = await postGoingOut(input);
			// 終わりの日がもう過ぎているものは、一覧に出さない（バックエンドも返さない）
			const isEnded = entry.endDate < toDateKey(new Date());
			setEntries((prev) =>
				[...(prev ?? []), ...(isEnded ? [] : [entry])].sort((a, b) =>
					a.startDate.localeCompare(b.startDate),
				),
			);
			presentToast({
				message: "追加しました",
				duration: 2000,
				color: "success",
			});
			return true;
		} catch (e) {
			showError(e, "追加に失敗しました");
			return false;
		}
	};

	// 自分が書いたものを消す
	const remove = async (entry: GoingOutEntry) => {
		try {
			await deleteGoingOut(entry.id);
			setEntries((prev) => prev?.filter((e) => e.id !== entry.id) ?? null);
			presentToast({ message: "消しました", duration: 2000, color: "medium" });
		} catch (e) {
			showError(e, "削除に失敗しました");
		}
	};

	return (
		<PageLayout title="" backHref="/tabs/schedule">
			{entries === null || me === null ? (
				<LoadStatus
					error={error ?? meError}
					onRetry={() => {
						load();
						loadMe();
					}}
				/>
			) : (
				<>
					<GoingOutSection
						title="行ってきますの人"
						entries={entries.filter((e) => e.kind === "leaving")}
						emptyText="出かける人はいません"
						onAdd={() => setFormKind("leaving")}
						onDelete={remove}
					/>
					<GoingOutSection
						title="おかえりなさいの人"
						entries={entries.filter((e) => e.kind === "arriving")}
						emptyText="ホームに来る予定の人はいません"
						onAdd={() => setFormKind("arriving")}
						onDelete={remove}
					/>
				</>
			)}
			{me && (
				<GoingOutForm
					kind={formKind}
					me={me}
					onClose={() => setFormKind(null)}
					onSubmit={add}
				/>
			)}
		</PageLayout>
	);
};

export default GoingOut;

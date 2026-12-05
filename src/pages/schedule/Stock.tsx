//残りの在庫・材料のページ（スケホの上のメニュー「残りの在庫・材料」を押すと開く）
// 足りないものの一覧（「担当する」で、買ってくる担当になる）と、自分が担当しているもの（「補充した」で一覧から消える）
// 画面の下の入力欄から、足りないものを書ける
import { useIonAlert, useIonToast, useIonViewWillLeave } from "@ionic/react";
import { useState } from "react";
import {
	completeStockItem,
	fetchStockItems,
	markStockSeen,
	postStockItem,
	releaseStockItem,
	type StockItem,
	takeStockItem,
} from "@/api/stock"; //在庫・材料に関する API
import MessageForm from "@/components/form/MessageForm"; //1行の入力欄と送信ボタン
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import StockCard from "@/components/schedule/stock/StockCard"; //足りないもの1件分のカード
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useLoad } from "@/hooks/useLoad"; //画面を開くたびに読み込む
import { useMarkSeen } from "@/hooks/useMarkSeen"; //「新着」を見たことにする
import styles from "./Stock.module.css";

const Stock = () => {
	const {
		data: items,
		setData: setItems,
		error,
		load,
	} = useLoad(fetchStockItems, "在庫・材料の読み込みに失敗しました");
	// 通信中のものの ID（そのカードのボタンを押せないようにする）
	const [busyId, setBusyId] = useState<string | null>(null);
	const [presentToast] = useIonToast();
	const [presentAlert] = useIonAlert();

	// 「新着」が画面に出たら、見たことをバックエンドに知らせる。印は画面を離れるときに消す
	const seenIds = useMarkSeen(
		(items ?? []).filter((i) => i.isNew).map((i) => i.id),
		markStockSeen,
	);
	useIonViewWillLeave(() =>
		setItems(
			(prev) =>
				prev?.map((i) => (seenIds.has(i.id) ? { ...i, isNew: false } : i)) ??
				null,
		),
	);

	// 1件を通信で変える（変わったものに入れ替える。null が返れば一覧から消す）
	const update = async (
		item: StockItem,
		request: () => Promise<StockItem | null>,
		doneMessage: string,
	) => {
		setBusyId(item.id);
		try {
			const updated = await request();
			setItems(
				(prev) =>
					prev?.flatMap((i) =>
						i.id !== item.id
							? [i]
							: updated
								? [{ ...updated, isNew: i.isNew }]
								: [],
					) ?? null,
			);
			presentToast({ message: doneMessage, duration: 2000, color: "success" });
		} catch (e) {
			presentToast({
				message: e instanceof Error ? e.message : "うまくいきませんでした",
				duration: 2500,
				color: "danger",
			});
			// ほかの人が先に担当したときなどのために、一覧を新しくする
			load();
		} finally {
			setBusyId(null);
		}
	};

	const take = (item: StockItem) =>
		update(item, () => takeStockItem(item.id), "担当しました");

	// 担当をやめるときは、押しまちがいでないか確かめる
	const release = (item: StockItem) =>
		presentAlert({
			header: "担当をやめますか？",
			message: `「${item.message}」の担当をやめます`,
			buttons: [
				{ text: "やめない", role: "cancel" },
				{
					text: "担当をやめる",
					role: "destructive",
					handler: () => {
						update(item, () => releaseStockItem(item.id), "担当をやめました");
					},
				},
			],
		});

	const complete = (item: StockItem) =>
		update(
			item,
			async () => {
				await completeStockItem(item.id);
				return null;
			},
			"補充しました。ありがとう！",
		);

	// 足りないものを書く（書けたら、一覧の一番上に足す）
	const add = async (message: string): Promise<boolean> => {
		try {
			const item = await postStockItem(message);
			setItems((prev) => [item, ...(prev ?? [])]);
			presentToast({
				message: "追加しました",
				duration: 2000,
				color: "success",
			});
			return true;
		} catch (e) {
			presentToast({
				message: e instanceof Error ? e.message : "追加に失敗しました",
				duration: 2500,
				color: "danger",
			});
			return false;
		}
	};

	const myTasks = (items ?? []).filter((i) => i.isMine);
	const cardProps = {
		onTake: take,
		onRelease: release,
		onComplete: complete,
	};

	return (
		<PageLayout
			title=""
			backHref="/tabs/schedule"
			footer={
				items && (
					<MessageForm
						placeholder="足りないものを書く（例：醤油がなくなりそう）"
						label="足りないもの"
						maxLength={50}
						sendText="追加"
						onSend={add}
					/>
				)
			}
		>
			{items === null ? (
				<LoadStatus error={error} onRetry={load} />
			) : (
				<>
					{/* 足りないもの（新しい順） */}
					<h2 className={styles.title}>足りないもの</h2>
					<div className={styles.list}>
						{items.map((item) => (
							<StockCard
								key={item.id}
								item={item}
								isBusy={busyId === item.id}
								{...cardProps}
							/>
						))}
						{items.length === 0 && (
							<p className={styles.empty}>今は足りないものはありません</p>
						)}
					</div>

					<hr className={styles.divider} />

					{/* 自分が担当しているもの */}
					<h2 className={styles.title}>担当中のタスク</h2>
					<div className={styles.list}>
						{myTasks.map((item) => (
							<StockCard
								key={item.id}
								item={item}
								isBusy={busyId === item.id}
								task
								{...cardProps}
							/>
						))}
						{myTasks.length === 0 && (
							<p className={styles.empty}>
								担当しているものはありません。上の「担当する」で担当できます
							</p>
						)}
					</div>
				</>
			)}
		</PageLayout>
	);
};

export default Stock;

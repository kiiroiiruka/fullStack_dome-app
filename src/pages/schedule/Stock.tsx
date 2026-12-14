//残りの在庫・材料のページ（スケホの上のメニュー「残りの在庫・材料」を押すと開く）
// 足りないものの一覧（「担当する」で、書いた人への一言を添えて、買ってくる担当になる）と、自分が担当しているもの（「補充した」で一覧から消える）
// 画面の下の入力欄から、足りないものを書ける
import { useIonAlert, useIonToast, useIonViewWillLeave } from "@ionic/react";
import { handRight } from "ionicons/icons";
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
import QuickReplySheet from "@/components/modal/QuickReplySheet"; //一言や絵文字を書いて送るシート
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

	// 1件を通信で変える（変わったものに入れ替える。null が返れば一覧から消す。うまくいったら true）
	const update = async (
		item: StockItem,
		request: () => Promise<StockItem | null>,
		doneMessage: string,
	): Promise<boolean> => {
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
			return true;
		} catch (e) {
			presentToast({
				message: e instanceof Error ? e.message : "うまくいきませんでした",
				duration: 2500,
				color: "danger",
			});
			// ほかの人が先に担当したときなどのために、一覧を新しくする
			load();
			return false;
		} finally {
			setBusyId(null);
		}
	};

	// 「担当する」を押したもの（一言を書くシートを出しているあいだだけ入る）
	const [takeTarget, setTakeTarget] = useState<StockItem | null>(null);
	// シートで一言を書いて送ったら、担当になる
	const take = (item: StockItem, message: string) =>
		update(item, () => takeStockItem(item.id, message), "担当しました");

	// 「担当しない」のときは、押しまちがいでないか確かめる
	// 補充し終わったときに押してしまわないように、そのときは「補充した」を押すことも知らせる
	const release = (item: StockItem) =>
		presentAlert({
			header: "担当しないにしますか？",
			message: `「${item.message}」の担当から外れて、ほかの人が担当できるようにします。もし補充が完了している場合は、このページの下にある「担当中のタスク」の「補充した」ボタンを押してください`,
			buttons: [
				{ text: "担当を続ける", role: "cancel" },
				{
					text: "担当しない",
					role: "destructive",
					handler: () => {
						update(
							item,
							() => releaseStockItem(item.id),
							"担当しないにしました",
						);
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
		onTake: setTakeTarget,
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

			{/* 「担当する」を押したときの、書いた人への一言を書くシート */}
			<QuickReplySheet
				isOpen={takeTarget !== null}
				title="担当する"
				icon={handRight}
				quote={
					takeTarget && {
						name: `by ${takeTarget.reporter.name}`,
						message: takeTarget.message,
					}
				}
				placeholder="一言を書く（例：明日買ってきます！）"
				sendText="一言送って自分が引き受ける"
				initialMessage="担当します！"
				// 在庫では一言だけでいいので、絵文字の欄は出さない
				showEmoji={false}
				inputLabel="一言"
				onClose={() => setTakeTarget(null)}
				onSend={(message) =>
					takeTarget ? take(takeTarget, message) : Promise.resolve(false)
				}
			/>
		</PageLayout>
	);
};

export default Stock;

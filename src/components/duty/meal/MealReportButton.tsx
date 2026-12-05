//完成前は「料理完成を報告」ボタンと報告シート、完成後は「報告を取り消す」（食当の担当の人だけが使う）
import { IonButton, IonChip, IonInput } from "@ionic/react";
import { megaphone } from "ionicons/icons";
import { useEffect, useState } from "react";
import { fetchRecentDishes, type MealStatus } from "@/api/duty"; //担当に関する API
import ActionButton from "@/components/button/ActionButton"; //役割ごとに色とアイコンが決まるボタン
import Confirmed from "@/components/button/Confirmed"; //処理中は押せなくなる確定ボタン
import UndoLink from "@/components/duty/common/card/UndoLink"; //取り消し用の小さい文字のボタン
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import styles from "./MealReportButton.module.css";

// 料理名が思いつかないときに選べる、よくある料理（寮の食事に合わせて変えてよい）
const COMMON_DISHES = [
	"カレー",
	"丼もの",
	"鍋",
	"麺類",
	"炒めもの",
	"おかず盛り合わせ",
];

// 料理名の最大の長さ
const MAX_DISH_NAME_LENGTH = 30;

//型
type Props = {
	status: MealStatus; // 料理状況
	onReport: (dishName: string | null) => Promise<boolean>; // 料理完成を報告する（料理名なしなら null。成功したら true）
	onUndo: () => Promise<boolean>; // 報告を取り消す（成功したら true）
};

//関数
const MealReportButton = ({ status, onReport, onUndo }: Props) => {
	// 開いているシート（報告シート・取り消しシート・なし）
	const [openSheet, setOpenSheet] = useState<"report" | "undo" | null>(null);
	// 入力中の料理名
	const [dishName, setDishName] = useState("");
	// 最近つくった料理名（候補に出す）
	const [recentDishes, setRecentDishes] = useState<string[]>([]);
	// 「料理名なしで報告する」を処理している途中かどうか
	const [isReportingWithoutName, setIsReportingWithoutName] = useState(false);

	// 報告シートを開いたときに、最近つくった料理名を取ってくる（失敗しても候補が出ないだけ）
	useEffect(() => {
		if (openSheet !== "report") return;
		let ignore = false;
		fetchRecentDishes()
			.then((dishes) => {
				if (!ignore) setRecentDishes(dishes);
			})
			.catch(() => {});
		return () => {
			ignore = true;
		};
	}, [openSheet]);

	// シートを閉じる（入力中の料理名も消す）
	const closeSheet = () => {
		setOpenSheet(null);
		setDishName("");
	};

	// 「報告する」：入力した料理名で報告する。成功したらシートを閉じる
	const handleReport = async () => {
		if (await onReport(dishName.trim())) closeSheet();
	};

	// 「料理名なしで報告する」
	const handleReportWithoutName = async () => {
		setIsReportingWithoutName(true);
		try {
			if (await onReport(null)) closeSheet();
		} finally {
			setIsReportingWithoutName(false);
		}
	};

	// 「取り消す」：報告を取り消して、未完成に戻す。成功したらシートを閉じる
	const handleUndo = async () => {
		if (await onUndo()) closeSheet();
	};

	// 候補のボタン（タップすると料理名の欄に入る）
	const renderChips = (dishes: string[]) =>
		dishes.map((dish) => (
			<IonChip
				key={dish}
				className={styles.chip}
				onClick={() => setDishName(dish)}
			>
				{dish}
			</IonChip>
		));

	return (
		<>
			{status === "notStarted" ? (
				<ActionButton
					kind="report"
					icon={megaphone}
					parts={["料理完成を", "報告"]}
					onClick={() => setOpenSheet("report")}
				/>
			) : (
				// 完成後は「報告を取り消す」だけ（完成した料理名は MealDutyCard 側で表示する）
				<UndoLink label="報告を取り消す" onClick={() => setOpenSheet("undo")} />
			)}

			{/* 「料理完成を報告」を押したときのシート：料理名を入れてから報告する */}
			<BottomSheet
				isOpen={openSheet === "report"}
				onClose={closeSheet}
				title="料理完成を報告"
				icon={megaphone}
				content={
					<div className={styles.form}>
						{/* 枠は外側の div に付ける（IonInput 自体には余白が効かないため） */}
						<div className={styles.inputBox}>
							<IonInput
								label="今日の料理名"
								labelPlacement="stacked"
								placeholder="例：チキンカレー"
								value={dishName}
								maxlength={MAX_DISH_NAME_LENGTH}
								clearInput
								onIonInput={(event) => setDishName(event.detail.value ?? "")}
							/>
						</div>
						{recentDishes.length > 0 && (
							<div className={styles.suggestions}>
								<span className={styles.suggestionLabel}>最近：</span>
								{renderChips(recentDishes)}
							</div>
						)}
						<div className={styles.suggestions}>
							<span className={styles.suggestionLabel}>定番：</span>
							{/* 「最近」に出ているものは、ここには出さない */}
							{renderChips(
								COMMON_DISHES.filter((dish) => !recentDishes.includes(dish)),
							)}
						</div>
					</div>
				}
				notice={
					<Phrases
						parts={["※ホームの全員に", "「料理ができた」と", "通知が届きます"]}
					/>
				}
			>
				{/* 料理名が空のあいだは押せない */}
				<Confirmed
					label="報告する"
					onConfirm={handleReport}
					disabled={dishName.trim() === "" || isReportingWithoutName}
				/>
				<IonButton
					fill="clear"
					size="small"
					color="medium"
					onClick={handleReportWithoutName}
					disabled={isReportingWithoutName}
				>
					料理名なしで報告する
				</IonButton>
				<IonButton fill="outline" color="medium" onClick={closeSheet}>
					やめる
				</IonButton>
			</BottomSheet>

			{/* 「報告を取り消す」を押したときの確認シート */}
			<BottomSheet
				isOpen={openSheet === "undo"}
				onClose={closeSheet}
				title="報告を取り消す"
				icon={megaphone}
				message={
					<Phrases
						parts={[
							"料理状況を",
							"「未完成」に",
							"戻します。",
							"よろしいですか？",
						]}
					/>
				}
				notice={
					<Phrases
						parts={["※ホームの全員に", "取り消したことが", "通知されます"]}
					/>
				}
			>
				<Confirmed label="取り消す" onConfirm={handleUndo} />
				<IonButton fill="outline" color="medium" onClick={closeSheet}>
					やめる
				</IonButton>
			</BottomSheet>
		</>
	);
};

export default MealReportButton;

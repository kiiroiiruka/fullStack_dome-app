//行ってきます・おかえりなさいを書くシート（画面の下から出てくる）
// いつから・いつまで（1日だけなら同じ日）を選び、一覧に出るカードと同じ形のカードに一言を書いて追加する
// カードには自分のアイコンと名前を出す（おかえりなさいは「by 自分の名前」）
// おかえりなさいの一言は、誰がホームに来るかを伝える（例：自分の妹が泊まりに来ます！）
import { IonButton, IonInput } from "@ionic/react";
import { useState } from "react";
import type { GoingOutInput, GoingOutKind } from "@/api/goingOut"; //書く中身の型
import type { Member } from "@/api/member"; //自分の名前とアイコンの型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //メンバーの丸いアイコン
import DateRangeInputs from "@/components/form/DateRangeInputs"; //いつから・いつまで
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import { toDateKey } from "@/utils/time"; //日付を「2026-12-05」にする
import styles from "./GoingOutForm.module.css";

const MAX_LENGTH = 50; // 一言の最大の長さ（バックエンドと同じ）

// 種類ごとの文
const TEXTS: Record<
	GoingOutKind,
	{ title: string; label: string; placeholder: string }
> = {
	leaving: {
		title: "行ってきます",
		label: "一言",
		placeholder: "例：いってきます！",
	},
	arriving: {
		title: "おかえりなさい",
		label: "誰が来ることを伝える一言",
		placeholder: "例：自分の妹が泊まりに来ます！",
	},
};

//型
type Props = {
	kind: GoingOutKind | null; // どちらを書くか（null のあいだはシートを閉じる）
	me: Member; // 自分（書く人）
	onClose: () => void; // シートを閉じたとき
	onSubmit: (input: GoingOutInput) => Promise<boolean>; // 追加する（できたら true。true ならシートを閉じる）
};

//関数
const GoingOutForm = ({ kind, me, onClose, onSubmit }: Props) => {
	const today = toDateKey(new Date());
	const [startDate, setStartDate] = useState(today);
	const [endDate, setEndDate] = useState(today);
	const [message, setMessage] = useState("");
	const [isSaving, setIsSaving] = useState(false);
	const canSubmit =
		!isSaving && startDate !== "" && endDate !== "" && message.trim() !== "";

	// 閉じたら、次に開いたときのために中身を空に戻す
	const close = () => {
		setStartDate(today);
		setEndDate(today);
		setMessage("");
		onClose();
	};

	const submit = async () => {
		if (!kind || !canSubmit) return;
		setIsSaving(true);
		const ok = await onSubmit({
			kind,
			startDate,
			endDate,
			message: message.trim(),
		});
		setIsSaving(false);
		if (ok) close();
	};

	const texts = TEXTS[kind ?? "leaving"];
	return (
		<BottomSheet
			isOpen={kind !== null}
			onClose={close}
			title={`${texts.title}を追加`}
			content={
				<div className={styles.fields}>
					{/* いつから・いつまで（一覧では、カードの上に「12/1〜1/4」と出る） */}
					<DateRangeInputs
						startDate={startDate}
						endDate={endDate}
						onChange={(start, end) => {
							setStartDate(start);
							setEndDate(end);
						}}
					/>
					{/* 一覧に出るカードと同じ形のカード（自分のアイコンと名前、その下に一言を書く） */}
					{/* おかえりなさいは「by 自分の名前」と、誰が来ることを伝える一言 */}
					<div className={styles.card}>
						<MemberAvatar
							name={me.name}
							iconUrl={me.iconUrl}
							gender={me.gender}
							size="small"
						/>
						<div className={styles.cardBody}>
							<span className={styles.authorName}>
								{kind === "arriving" ? `by ${me.name}` : me.name}
							</span>
							<IonInput
								className={styles.message}
								label={texts.label}
								labelPlacement="stacked"
								placeholder={texts.placeholder}
								maxlength={MAX_LENGTH}
								value={message}
								onIonInput={(event) => setMessage(event.detail.value ?? "")}
							/>
						</div>
					</div>
				</div>
			}
		>
			<IonButton onClick={submit} disabled={!canSubmit}>
				{isSaving ? "追加中…" : "追加する"}
			</IonButton>
			<IonButton fill="outline" color="medium" onClick={close}>
				やめる
			</IonButton>
		</BottomSheet>
	);
};

export default GoingOutForm;

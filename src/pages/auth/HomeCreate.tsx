//新しくホームを作るページ（アカウント作成の完了画面の「こちらを選択！」から開く）
// ・ホーム名とホーム ID は必須。ホーム ID は、入れている途中にもう使われていないか確かめる
// ・作った人が代表者になる。すでに招待したいメンバーがいれば、その人のユーザー ID を入れておく
// ・「ホームを作成する」で作れたら、App.tsx が担当の画面に切り替える
import { IonButton, IonIcon, IonInput } from "@ionic/react";
import { add, close } from "ionicons/icons";
import { useRef, useState } from "react";
import { checkHomeId, createHome } from "@/api/auth"; //アカウント・ホーム作成の API
import IconPicker from "@/components/auth/IconPicker"; //アイコンを選ぶ
import IdStatusText from "@/components/auth/IdStatusText"; //ID が使えるかの一言
import Confirmed from "@/components/button/Confirmed"; //押すと「処理中…」になるボタン
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import { useIdCheck } from "@/hooks/useIdCheck"; //ID が使えるかを確かめる
import { useSession } from "@/hooks/useSession"; //ログインしている自分
import styles from "./Auth.module.css";
import homeStyles from "./HomeCreate.module.css";

const MAX_NAME_LENGTH = 20; // ホーム名の最大の長さ
const MAX_MEMBERS = 30; // 一度に招待できる人数

const HomeCreate = () => {
	const { setMe } = useSession();
	const [name, setName] = useState("");
	const [homeId, setHomeId] = useState("");
	const [iconUrl, setIconUrl] = useState<string | null>(null);
	// 招待するメンバーのユーザー ID（1 行ずつ。key 用に番号を付ける）
	const nextKeyRef = useRef(1);
	const [members, setMembers] = useState([{ key: 0, userId: "" }]);
	const [error, setError] = useState<string | null>(null);
	const homeIdStatus = useIdCheck(homeId, checkHomeId);

	const memberUserIds = members.map((m) => m.userId.trim()).filter(Boolean);
	const hasDuplicate = new Set(memberUserIds).size !== memberUserIds.length;
	const canSubmit =
		name.trim().length > 0 && homeIdStatus === "available" && !hasDuplicate;

	const addMember = () => {
		setMembers((list) => [...list, { key: nextKeyRef.current, userId: "" }]);
		nextKeyRef.current += 1;
	};

	const handleSubmit = async () => {
		setError(null);
		try {
			setMe(
				await createHome({
					name: name.trim(),
					homeId,
					iconUrl,
					memberUserIds,
				}),
			);
		} catch (e) {
			setError(e instanceof Error ? e.message : "ホームの作成に失敗しました");
		}
	};

	return (
		<PageLayout
			title="ホームを作る"
			backHref="/signup/done"
			showHeaderIcon={false}
			footer={
				<div className={styles.footer}>
					<Confirmed
						label="ホームを作成する"
						disabled={!canSubmit}
						onConfirm={handleSubmit}
					/>
				</div>
			}
		>
			<div className={styles.body}>
				<p className={styles.lead}>
					新しく作るホーム名と、{"\n"}オリジナルのホームのIDを入力してください
				</p>
				<div className={styles.form}>
					<div className={styles.field}>
						<p className={styles.label}>
							ホーム名<span className={styles.required}>(必須)</span>
						</p>
						<InputBox>
							<IonInput
								aria-label="ホーム名"
								value={name}
								maxlength={MAX_NAME_LENGTH}
								placeholder="〇〇ホーム"
								onIonInput={(event) => setName(event.detail.value ?? "")}
							/>
						</InputBox>
					</div>

					<div className={styles.field}>
						<p className={styles.label}>
							ホームID<span className={styles.required}>(必須)</span>
						</p>
						<InputBox>
							<IonInput
								aria-label="ホームID"
								value={homeId}
								autocapitalize="off"
								placeholder="半角でオリジナルのホームのID"
								onIonInput={(event) =>
									setHomeId((event.detail.value ?? "").trim())
								}
							/>
						</InputBox>
						<IdStatusText status={homeIdStatus} />
					</div>

					<div className={styles.field}>
						<p className={styles.label}>ホームのアイコン</p>
						<IconPicker
							name={name.trim() || "ホーム"}
							iconUrl={iconUrl}
							onChange={setIconUrl}
						/>
					</div>

					<p className={homeStyles.notice}>
						あなたはこのホームの代表者になります。
						すでに招待したいメンバーがいる場合は、以下にそのメンバーのユーザーIDを入力してください
					</p>

					<div className={styles.field}>
						<p className={styles.label}>メンバーの追加</p>
						<ol className={homeStyles.members}>
							{members.map((member, index) => (
								<li key={member.key} className={homeStyles.member}>
									<span className={homeStyles.memberNumber}>
										{index + 1}人目
									</span>
									<div className={styles.inputRow}>
										<InputBox>
											<IonInput
												aria-label={`招待するメンバー${index + 1}人目のユーザーID`}
												value={member.userId}
												autocapitalize="off"
												placeholder="招待メンバーのユーザーID"
												onIonInput={(event) => {
													const userId = event.detail.value ?? "";
													setMembers((list) =>
														list.map((m) =>
															m.key === member.key ? { ...m, userId } : m,
														),
													);
												}}
											/>
										</InputBox>
										<IonButton
											fill="clear"
											color="medium"
											aria-label={`${index + 1}人目を消す`}
											onClick={() =>
												setMembers((list) =>
													list.filter((m) => m.key !== member.key),
												)
											}
										>
											<IonIcon slot="icon-only" icon={close} />
										</IonButton>
									</div>
								</li>
							))}
						</ol>
						{hasDuplicate && (
							<p className={styles.error}>※同じユーザーIDが2回入っています</p>
						)}
						<IonButton
							fill="outline"
							color="success"
							className={homeStyles.addButton}
							disabled={members.length >= MAX_MEMBERS}
							onClick={addMember}
						>
							<IonIcon slot="start" icon={add} aria-hidden="true" />
							メンバーを追加する
						</IonButton>
					</div>
					{error && <p className={styles.error}>※{error}</p>}
				</div>
			</div>
		</PageLayout>
	);
};

export default HomeCreate;

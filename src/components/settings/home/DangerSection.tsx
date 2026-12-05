//ホームの設定のうち、取り消せない操作（代表者の移行・ホームを抜ける・ホームの削除）
// どれも、押すと下から確認のシートが出る
import { IonButton } from "@ionic/react";
import { deleteHome, leaveHome, transferRepresentative } from "@/api/settings"; //設定ページの API
import SettingGroup from "@/components/settings/SettingGroup"; //小見出しと中身のまとまり
import styles from "@/components/settings/Settings.module.css";
import TextFieldRow from "@/components/settings/TextFieldRow"; //入力欄と「変更」ボタン
import type { HomeSectionProps } from "@/components/settings/types"; //まとまり1つ分が受け取るもの
import { useConfirmSheet } from "@/hooks/useConfirmSheet"; //取り消せない操作の前の確認

//関数
const DangerSection = ({ settings, run, locked }: HomeSectionProps) => {
	const confirm = useConfirmSheet();

	return (
		<>
			<SettingGroup title="代表者の移行">
				<p className={styles.notice}>
					※交代する際は、必ず先にホームメンバーとして招待させる必要があります。一時メンバーを代表にすることはできません
				</p>
				<TextFieldRow
					label="交代先のユーザーID"
					value=""
					buttonText="交代する"
					disabled={locked}
					onSave={async (userId) => {
						// 確認のシートを出すだけ（入力はそのまま残す）
						confirm(
							`代表者を ${userId} に交代しますか？`,
							"代表者を交代する",
							() =>
								run(
									() => transferRepresentative(userId),
									`代表者を ${userId} に交代する依頼を送りました（仮）`,
								),
						);
						return false;
					}}
				/>
			</SettingGroup>

			<SettingGroup title="ホームを抜ける">
				<p className={styles.notice}>
					※代表者の場合はホームを抜けることはできません
				</p>
				<IonButton
					color="danger"
					expand="block"
					className={styles.dangerButton}
					disabled={settings.isRepresentative}
					onClick={() =>
						confirm("ホームを抜けますか？", "ホームを抜ける", () =>
							run(() => leaveHome(), "ホームを抜けました（仮）"),
						)
					}
				>
					ホームを抜ける
				</IonButton>
			</SettingGroup>

			<SettingGroup title="ホームの削除">
				<p className={styles.notice}>
					※代表者の権限によりホームを完全に削除します。滞在していたメンバーは、どのホームにも所属していない最初の状態に戻ります
				</p>
				<IonButton
					color="danger"
					expand="block"
					className={styles.dangerButton}
					disabled={locked}
					onClick={() =>
						confirm(
							`「${settings.home.name}」を完全に削除しますか？元に戻せません`,
							"ホームを削除する",
							() => run(() => deleteHome(), "ホームを削除しました（仮）"),
						)
					}
				>
					ホームを削除する
				</IonButton>
			</SettingGroup>
		</>
	);
};

export default DangerSection;

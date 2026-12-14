//設定ページ（個人アカウント設定・ホームの設定・通知設定）
// 3つのまとまりは開いたり閉じたりできる（開け閉めは端末に覚えておく）
// ホームの設定は代表者だけが変えられる（代表者ではない人には、見るだけにする）
import { IonButton, IonIcon, useIonRouter, useIonToast } from "@ionic/react";
import { logOutOutline } from "ionicons/icons";
import { useCallback } from "react";
import { logOut } from "@/api/auth"; //ログアウトの API
import { fetchSettings } from "@/api/settings"; //設定ページの API
import FoldSection from "@/components/card/FoldSection"; //開いたり閉じたりできる見出し付きの枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import HomeSettings from "@/components/settings/HomeSettings"; //ホームの設定
import NotificationSettings from "@/components/settings/NotificationSettings"; //通知設定
import ProfileCard from "@/components/settings/ProfileCard"; //個人アカウント設定
import type { RunTask } from "@/components/settings/types"; //API を呼んでメッセージを出す関数の型
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useConfirmSheet } from "@/hooks/useConfirmSheet"; //取り消せない操作の前の確認
import { useLoad } from "@/hooks/useLoad"; //画面を開くたびに読み込む
import { useSession } from "@/hooks/useSession"; //ログインしている自分
import { useStoredOpen } from "@/hooks/useStoredOpen"; //見出しが開いているかを端末に覚える

const Settings = () => {
	// 設定ページの中身（null：まだ読み込み中）。画面を開くたびに読み込み直す
	// （テンプレの編集ページなどから戻ってきたときに、名前が変わっているかもしれないため。失敗しても前の中身を出したまま）
	const {
		data: settings,
		setData: setSettings,
		error,
		load,
	} = useLoad(fetchSettings, "設定の読み込みに失敗しました");
	const [presentToast] = useIonToast();
	const [isProfileOpen, setIsProfileOpen] = useStoredOpen("settings-profile");
	const [isHomeOpen, setIsHomeOpen] = useStoredOpen("settings-home");
	const [isNotificationOpen, setIsNotificationOpen] = useStoredOpen(
		"settings-notification",
	);

	// API を呼んで、成功・失敗のメッセージを下に出す（成功したら true）
	const run = useCallback<RunTask>(
		async (task, successMessage) => {
			try {
				await task();
				presentToast({
					message: successMessage,
					duration: 2000,
					color: "success",
				});
				return true;
			} catch (e) {
				presentToast({
					message: e instanceof Error ? e.message : "設定の変更に失敗しました",
					duration: 2500,
					color: "danger",
				});
				return false;
			}
		},
		[presentToast],
	);

	// ログアウトする（App.tsx がスタート画面に切り替える）
	const { setMe } = useSession();
	const confirm = useConfirmSheet();
	const handleLogout = () =>
		confirm("ログアウトしますか？", "ログアウトする", () =>
			run(async () => {
				await logOut();
				setMe(null);
			}, "ログアウトしました"),
		);

	// 「編集する」：個人アカウントの編集ページを開く
	const router = useIonRouter();
	const openProfileEdit = () => router.push("/tabs/settings/profile");

	return (
		<PageLayout title="設定">
			{settings === null ? (
				<LoadStatus error={error} onRetry={load} />
			) : (
				<>
					<FoldSection
						title="個人アカウント設定"
						isOpen={isProfileOpen}
						onOpenChange={setIsProfileOpen}
					>
						<ProfileCard profile={settings.profile} onEdit={openProfileEdit} />
					</FoldSection>
					<FoldSection
						title={`${settings.home.name}の設定`}
						isOpen={isHomeOpen}
						onOpenChange={setIsHomeOpen}
					>
						<HomeSettings
							settings={settings}
							onChange={setSettings}
							run={run}
						/>
					</FoldSection>
					<FoldSection
						title="通知設定"
						isOpen={isNotificationOpen}
						onOpenChange={setIsNotificationOpen}
					>
						<NotificationSettings
							notification={settings.notification}
							onChange={(notification) =>
								setSettings((prev) => prev && { ...prev, notification })
							}
							run={run}
						/>
					</FoldSection>
					<IonButton
						expand="block"
						fill="outline"
						color="danger"
						className="ion-margin-top"
						onClick={handleLogout}
					>
						<IonIcon slot="start" icon={logOutOutline} aria-hidden="true" />
						ログアウト
					</IonButton>
				</>
			)}
		</PageLayout>
	);
};

export default Settings;

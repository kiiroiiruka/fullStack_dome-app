//設定ページ（個人アカウント設定・ホームの設定・通知設定）
// 3つのまとまりは開いたり閉じたりできる（開け閉めは端末に覚えておく）
// ホームの設定は代表者だけが変えられる（代表者ではない人には、見るだけにする）
import { useIonToast, useIonViewWillEnter } from "@ionic/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchSettings, type Settings as SettingsData } from "@/api/settings"; //設定ページの API
import FoldSection from "@/components/card/FoldSection"; //開いたり閉じたりできる見出し付きの枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import HomeSettings from "@/components/settings/HomeSettings"; //ホームの設定
import NotificationSettings from "@/components/settings/NotificationSettings"; //通知設定
import ProfileCard from "@/components/settings/ProfileCard"; //個人アカウント設定
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useStoredOpen } from "@/hooks/useStoredOpen"; //見出しが開いているかを端末に覚える

const Settings = () => {
	// 設定ページの中身（null：まだ読み込み中）
	const [settings, setSettings] = useState<SettingsData | null>(null);
	// 読み込みに失敗したときのメッセージ
	const [error, setError] = useState<string | null>(null);
	const [presentToast] = useIonToast();
	const [isProfileOpen, setIsProfileOpen] = useStoredOpen("settings-profile");
	const [isHomeOpen, setIsHomeOpen] = useStoredOpen("settings-home");
	const [isNotificationOpen, setIsNotificationOpen] = useStoredOpen(
		"settings-notification",
	);

	// 設定を取ってくる
	const load = useCallback(async () => {
		setError(null);
		try {
			setSettings(await fetchSettings());
		} catch {
			setError("設定の読み込みに失敗しました");
		}
	}, []);

	// 画面を開いたときに読み込む
	useEffect(() => {
		load();
	}, [load]);

	// テンプレの編集ページなどから戻ってきたときは、読み込み直す（名前が変わっているかもしれないため）
	// 失敗しても、前の中身を出したままにする
	const hasEntered = useRef(false);
	useIonViewWillEnter(() => {
		if (hasEntered.current) {
			fetchSettings()
				.then(setSettings)
				.catch(() => {});
		}
		hasEntered.current = true;
	});

	// API を呼んで、成功・失敗のメッセージを下に出す（成功したら true）
	const run = useCallback(
		async (task: () => Promise<void>, successMessage: string) => {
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

	// まだない画面のボタンを押したとき
	const showNotReady = () =>
		presentToast({
			message: "この画面は準備中です",
			duration: 2000,
			color: "medium",
		});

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
						<ProfileCard profile={settings.profile} onEdit={showNotReady} />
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
							onNotReady={showNotReady}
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
				</>
			)}
		</PageLayout>
	);
};

export default Settings;

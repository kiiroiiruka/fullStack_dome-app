//役割ごとに色とアイコンが決まるボタン（担当ページの黄色い枠の中などで使う）
import { IonButton, IonIcon, IonSpinner } from "@ionic/react";
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import styles from "./ActionButton.module.css";

// ボタンの役割
export type ActionKind =
	| "start" // 始める（訓読会を始める・祈祷会を始める など）
	| "report" // みんなに報告する（料理完成を報告 など）
	| "request" // お願いする（担当変更を求む など）
	| "volunteer" // 引き受ける（代わりにやる など）
	| "view"; // 見る・受け取る（作業内容を見る など）

// 役割ごとの色（index.css で定義した色の名前）
const colorOfKind: Record<ActionKind, string> = {
	start: "primary", // 緑
	report: "report", // 青
	request: "request", // オレンジ
	volunteer: "volunteer", // 紫
	view: "light", // 白
};

//型
type Props = {
	kind: ActionKind; // ボタンの役割（色が決まる）
	icon: string; // ボタンの左に出すアイコン（ionicons/icons から import したもの）
	parts: string[]; // ボタンの文字。改行してもいい位置で区切る（例：["料理を", "始める"]）
	onClick?: () => void; // 押したときの処理
	routerLink?: string; // 指定すると、押したときにその画面へ移動する（例："/tabs/duty/work/tea"）
	disabled?: boolean; // true なら押せない（完成済みのときなど）
	size?: "small" | "default"; // ボタンの大きさ。省略すると小さめ（シートの中などでは default）
	loading?: boolean; // true なら、アイコンの代わりにぐるぐる回るマークを出す（待っている間）
	stoppable?: boolean; // true なら、ぐるぐる回るマークの真ん中に「■」を出す（押すと止められることを示す）
};

//関数
const ActionButton = ({
	kind,
	icon,
	parts,
	onClick,
	routerLink,
	disabled,
	size = "small",
	loading = false,
	stoppable = false,
}: Props) => {
	return (
		<IonButton
			size={size}
			color={colorOfKind[kind]}
			onClick={onClick}
			routerLink={routerLink}
			disabled={disabled}
			aria-busy={loading}
		>
			{loading ? (
				<span slot="start" className={styles.loading} aria-hidden="true">
					<IonSpinner name="crescent" className={styles.spinner} />
					{stoppable && <span className={styles.stopMark} />}
				</span>
			) : (
				<IonIcon slot="start" icon={icon} aria-hidden="true" />
			)}
			<Phrases parts={parts} />
		</IonButton>
	);
};

export default ActionButton;

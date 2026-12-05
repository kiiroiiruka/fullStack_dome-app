//テンプレの編集ページの、見出し付きのまとまり1つ分（担当順序・原稿・作業内容など）
// toggle を渡すと、見出しの右にスイッチを出す（原稿の共有・担当ページに出す）
// note を渡すと、見出しの下に小さな説明を出す
import { IonToggle } from "@ionic/react";
import type { ReactNode } from "react";
import styles from "./TemplateEdit.module.css";

//型
type Toggle = {
	label: string; // スイッチの名前
	showLabel?: boolean; // スイッチの横に名前を出すか（出さないときは、読み上げだけに使う）
	checked: boolean;
	disabled: boolean;
	onChange: (checked: boolean) => void;
};

type Props = {
	title: string; // 見出し
	toggle?: Toggle; // 見出しの右のスイッチ
	note?: ReactNode; // 見出しの下の説明
	children?: ReactNode;
};

//関数
const TemplateSection = ({ title, toggle, note, children }: Props) => (
	<section className={styles.section}>
		<div className={styles.headingRow}>
			<h2 className={styles.heading}>{title}</h2>
			{toggle && (
				<IonToggle
					className={styles.toggle}
					aria-label={toggle.showLabel ? undefined : toggle.label}
					checked={toggle.checked}
					disabled={toggle.disabled}
					onIonChange={(event) => toggle.onChange(event.detail.checked)}
				>
					{toggle.showLabel ? toggle.label : undefined}
				</IonToggle>
			)}
		</div>
		{note && <p className={styles.note}>{note}</p>}
		{children}
	</section>
);

export default TemplateSection;

//画面を開くたびにデータを読み込む仕組み（スケホから開く画面で使い回す）
//
// ・画面を開くたびに読み込む（ほかの画面から戻ってきたときも、新しいデータにするため）
// ・2回目からは、前の中身を出したまま裏で読み込み直す
// ・失敗したら error にメッセージが入る（LoadStatus の「もう一度読み込む」で load を呼ぶ）
//
// 使い方：const { data, setData, error, load } = useLoad(読み込む関数, "失敗したときのメッセージ");
import { useIonViewWillEnter } from "@ionic/react";
import { useCallback, useRef, useState } from "react";

export const useLoad = <T>(loader: () => Promise<T>, errorMessage: string) => {
	const [data, setData] = useState<T | null>(null); // 読み込んだデータ（null：まだ読み込み中）
	const [error, setError] = useState<string | null>(null); // 失敗したときのメッセージ
	// 読み込む関数はページから毎回新しく渡るので、最新を覚えておく
	const loaderRef = useRef(loader);
	loaderRef.current = loader;

	const load = useCallback(async () => {
		setError(null);
		try {
			setData(await loaderRef.current());
		} catch {
			setError(errorMessage);
		}
	}, [errorMessage]);

	useIonViewWillEnter(() => {
		load();
	});

	return { data, setData, error, load };
};

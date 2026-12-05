//止めたり再開したりできるタイマー（司会ページの、原稿の項目ごとのタイマーで使う）
//
// ・start(分) で数え始める。引数なしで呼ぶと、一時停止したところから再開する
// ・0 になったら止まり、isFinished が true になる。そのとき「ピッ」と3回鳴らし、端末を震わせる（震えるのは対応している端末だけ。iPhone は震えない）
// ・iPhone のマナーモードでも音が鳴るように、音楽の再生と同じ扱いにする（iOS 17 ごろ以降）
// ・終わる時刻を覚えておき、そこから残りを計算する（画面がしばらく止まっていても、ずれない）
//
// 使い方：const timer = useAlarmTimer(); timer.start(3); → timer.secondsLeft が 180 から減っていく
import { useCallback, useEffect, useRef, useState } from "react";

// 「ピッ」という音を3回鳴らす
const beep = (audio: AudioContext) => {
	for (let i = 0; i < 3; i++) {
		const start = audio.currentTime + i * 0.4;
		const oscillator = audio.createOscillator();
		const gain = audio.createGain();
		oscillator.frequency.value = 880;
		gain.gain.setValueAtTime(0.3, start);
		gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
		oscillator.connect(gain).connect(audio.destination);
		oscillator.start(start);
		oscillator.stop(start + 0.3);
	}
};

// 音楽の再生と同じ扱いにして、マナーモードでも鳴るようにする（対応しているブラウザだけ。iPhone の Safari など）
// 音の大きさは、着信音ではなく本体の音量（メディア音量）で決まる
const playEvenInSilentMode = () => {
	const session = (navigator as { audioSession?: { type: string } })
		.audioSession;
	if (session) session.type = "playback";
};

export const useAlarmTimer = () => {
	const [minutes, setMinutes] = useState<number | null>(null); // 何分のタイマーか（null：セットしていない）
	const [remaining, setRemaining] = useState(0); // 残りの時間（ミリ秒）
	const [endAt, setEndAt] = useState<number | null>(null); // 終わる時刻（数えていないとき・一時停止中は null）
	const audioRef = useRef<AudioContext | null>(null);

	// 数えている間だけ、0.25 秒ごとに残りを計算し直す
	useEffect(() => {
		if (endAt === null) return;
		const tick = () => {
			const left = Math.max(0, endAt - Date.now());
			setRemaining(left);
			if (left === 0) {
				setEndAt(null);
				if (audioRef.current) beep(audioRef.current);
				navigator.vibrate?.([300, 150, 300]);
			}
		};
		tick();
		const id = setInterval(tick, 250);
		return () => clearInterval(id);
	}, [endAt]);

	// 画面を閉じたら音の仕組みも片付ける
	useEffect(() => () => void audioRef.current?.close(), []);

	// 数え始める（分を渡すと最初から。渡さないと、一時停止したところから再開）
	const start = useCallback(
		(newMinutes?: number) => {
			// 音はボタンを押したときに準備しておく（iPhone などでは、押したときでないと鳴らせないため）
			playEvenInSilentMode();
			if (!audioRef.current && "AudioContext" in window) {
				audioRef.current = new AudioContext();
			}
			void audioRef.current?.resume();
			const left =
				newMinutes !== undefined
					? newMinutes * 60 * 1000
					: remaining > 0
						? remaining
						: (minutes ?? 0) * 60 * 1000;
			if (newMinutes !== undefined) setMinutes(newMinutes);
			setRemaining(left);
			setEndAt(Date.now() + left);
		},
		[minutes, remaining],
	);

	const pause = useCallback(() => setEndAt(null), []);
	const reset = useCallback(() => {
		setEndAt(null);
		setMinutes(null);
		setRemaining(0);
	}, []);

	return {
		minutes, // 何分のタイマーか（null：セットしていない）
		secondsLeft: Math.ceil(remaining / 1000), // 残りの秒数
		isRunning: endAt !== null, // 数えているか
		isFinished: minutes !== null && endAt === null && remaining === 0, // 0 まで数え終わったか
		start,
		pause,
		reset,
	};
};

/** 秒数を「2:59」の形にする（1時間を超えたら「1:02:59」） */
export const formatTimer = (seconds: number) => {
	const s = Math.max(0, seconds);
	const hours = Math.floor(s / 3600);
	const mm = Math.floor((s % 3600) / 60);
	const ss = String(s % 60).padStart(2, "0");
	return hours > 0
		? `${hours}:${String(mm).padStart(2, "0")}:${ss}`
		: `${mm}:${ss}`;
};

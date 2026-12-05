//止めたり再開したりできるタイマー（司会ページの、原稿の項目ごとのタイマーで使う）
//
// ・start(分) で数え始める。引数なしで呼ぶと、一時停止したところから再開する
// ・0 になったら止まり、isFinished が true になる。そのとき「ピピピッ」を5秒くらい鳴らし、端末を震わせる（震えるのは対応している端末だけ。iPhone は震えない）
// ・iPhone のマナーモードでも音が鳴るように、音楽の再生と同じ扱いにする（iOS 17 ごろ以降）
// ・終わる時刻を覚えておき、そこから残りを計算する（画面がしばらく止まっていても、ずれない）
//
// 使い方：const timer = useAlarmTimer(); timer.start(3); → timer.secondsLeft が 180 から減っていく
import { useCallback, useEffect, useRef, useState } from "react";

const BEEP_ROUNDS = 5; // 「ピピピッ」を何回くり返すか（1回 1 秒なので、5 秒くらい鳴る）

// 目覚まし時計のように「ピピピッ」を 1 秒ごとにくり返す
// 途中で止められるように、音をまとめた出口（GainNode）を返す。disconnect() すると止まる
const beep = (audio: AudioContext) => {
	const output = audio.createGain();
	output.gain.value = 1; // 音の大きさ（1 が最大。本体の音量がそのまま上限になる）
	output.connect(audio.destination);
	for (let round = 0; round < BEEP_ROUNDS; round++) {
		for (let i = 0; i < 3; i++) {
			const start = audio.currentTime + round * 1 + i * 0.15;
			const oscillator = audio.createOscillator();
			const gain = audio.createGain();
			// スマホのスピーカーで大きく聞こえるように、角ばった音（square）で、高め（2000Hz）の音にする
			// （なめらかな音や低い音は、同じ大きさでも小さく聞こえる）
			oscillator.type = "square";
			oscillator.frequency.value = 2000;
			// 鳴っている間は最大の大きさのままにして、最後だけすっと消す（プツッという音を防ぐ）
			gain.gain.setValueAtTime(1, start);
			gain.gain.setValueAtTime(1, start + 0.1);
			gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
			oscillator.connect(gain).connect(output);
			oscillator.start(start);
			oscillator.stop(start + 0.12);
		}
	}
	return output;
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
	const soundRef = useRef<GainNode | null>(null); // 鳴っている音（止めるときに使う）

	// 鳴っている音を止める（タイマーをやり直したり、止めたりしたとき）
	const stopSound = useCallback(() => {
		soundRef.current?.disconnect();
		soundRef.current = null;
	}, []);

	// 数えている間だけ、0.25 秒ごとに残りを計算し直す
	useEffect(() => {
		if (endAt === null) return;
		const tick = () => {
			const left = Math.max(0, endAt - Date.now());
			setRemaining(left);
			if (left === 0) {
				setEndAt(null);
				if (audioRef.current) soundRef.current = beep(audioRef.current);
				navigator.vibrate?.([300, 150, 300, 150, 300]);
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
			stopSound();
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
		[minutes, remaining, stopSound],
	);

	const pause = useCallback(() => setEndAt(null), []);
	const reset = useCallback(() => {
		stopSound();
		setEndAt(null);
		setMinutes(null);
		setRemaining(0);
	}, [stopSound]);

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

//画像を小さくする（送る量を減らすため）
// 長い辺が maxSize ピクセルより大きいときは縮めて、JPEG の data URL（"data:image/jpeg;base64,…"）にする
export const resizeImage = (
	file: File,
	maxSize = 800,
	quality = 0.7,
): Promise<string> =>
	new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const image = new Image();
		image.onload = () => {
			URL.revokeObjectURL(url);
			const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
			const canvas = document.createElement("canvas");
			canvas.width = Math.round(image.width * scale);
			canvas.height = Math.round(image.height * scale);
			const context = canvas.getContext("2d");
			if (!context) {
				reject(new Error("画像を読み込めませんでした"));
				return;
			}
			// 透明な部分が黒くならないように、白で塗ってから描く
			context.fillStyle = "#ffffff";
			context.fillRect(0, 0, canvas.width, canvas.height);
			context.drawImage(image, 0, 0, canvas.width, canvas.height);
			resolve(canvas.toDataURL("image/jpeg", quality));
		};
		image.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error("画像を読み込めませんでした"));
		};
		image.src = url;
	});

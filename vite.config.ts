import { fileURLToPath, URL } from "node:url";
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
	resolve: {
		alias: {
			// "@/..." を "src/..." として扱う
			"@": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
	// 同じ Wi-Fi のスマホなどから IP アドレス（例：http://192.168.x.x:5173）で開けるようにする
	server: {
		host: true,
	},
	preview: {
		host: true,
	},
});

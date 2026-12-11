import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'

const API_TARGET = `http://localhost:${process.env.VN_API_PORT || 45050}`

export default defineConfig({
	plugins: [
		vue(),
		vuetify({ autoImport: true })
	],
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url))
		}
	},
	server: {
		port: 8080,
		// The API server keeps the JSON data and uploaded assets.
		proxy: {
			'/api': API_TARGET,
			'/assets': API_TARGET
		}
	}
})

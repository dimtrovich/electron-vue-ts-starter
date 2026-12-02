import { defineConfig, loadEnv } from 'vite';
import { fileURLToPath, URL } from 'node:url'
import { BootstrapVueNextResolver } from 'bootstrap-vue-next/resolvers'
import Components from 'unplugin-vue-components/vite'
import { resolve } from "node:path"
import vue from '@vitejs/plugin-vue'
import VueDevTools from 'vite-plugin-vue-devtools'

import pkg from './package.json'

// https://vitejs.dev/config
const config = {
    build: {
        rollupOptions: {
            input: {
                index: resolve(__dirname, 'index.html'),
            },
        },
		sourcemap: true,
        target: 'es2022', // 设置为支持 top-level await 的环境
    },
    define: {
        '__APP_NAME__': JSON.stringify(pkg.productName),
        '__APP_VERSION__': JSON.stringify(pkg.version),
    },
	plugins: [
        vue(),
        Components({
            resolvers: [BootstrapVueNextResolver()],
        }),
    ],
    resolve: {
        alias: {
			'#': fileURLToPath(new URL('./src/shared', import.meta.url)),
          	'@': fileURLToPath(new URL('./src/renderer', import.meta.url)),
        },
    },
};

if (process.env.NODE_ENV == 'development') {
    config.plugins.push(VueDevTools())
}

export default defineConfig(({ forgeConfig, mode }) => {
	const isDev = mode === 'development'
	const isElectron = forgeConfig !== undefined
	const env = loadEnv(mode, process.cwd(), '')

	let base = '/'
	if (!isDev && isElectron) {
		// "./" =>  Chemin relatif pour l'app empaquetée Electron
		base = './'
	}

	return {
		...config,
		base,
		define: {
            ...config.define,
            // Exposez toutes les variables d'environnement
            ...Object.keys(env).reduce((acc, key) => {
				if (/^\w+$/.test(key)) {
					acc[`import.meta.env.${key}`] = JSON.stringify(env[key])
				}
                return acc
            }, {})
        }
	}
});

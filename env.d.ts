/// <reference types="vite/client" />

// Allow TypeScript to import .vue files
declare module '*.vue' {
	import { DefineComponent } from 'vue'
	const component: DefineComponent<{}, {}, any>
	export default component
}

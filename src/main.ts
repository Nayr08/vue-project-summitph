import './assets/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue' 
import router from './router'

// FORCE unregister all service workers (temporary fix)
if ('serviceWorker' in navigator) {
	navigator.serviceWorker.getRegistrations().then(registrations => {
		registrations.forEach(registration => {
			registration.unregister()
			console.log('Unregistered service worker:', registration)
		})
	})
}

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
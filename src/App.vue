<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
import { useAuthStore } from './stores/auth'  // Add this line

export default {
  name: 'App',
  mounted() {
    // Initialize auth store on app load
    const authStore = useAuthStore()
    authStore.initializeAuth()

    // Check if user is logged in and restore session on page load/refresh
    const userEmail = localStorage.getItem('userEmail')
    if (userEmail) {
      console.log('✅ User session restored:', userEmail)
      console.log('Role:', localStorage.getItem('userRole'))
      console.log('User ID:', localStorage.getItem('userId'))
      console.log('Platform:', localStorage.getItem('userPlatform'))
      console.log('Created At:', localStorage.getItem('userCreatedAt'))
    } else {
      console.log('❌ No active user session')
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  /* allow vertical scrolling for the page */
  overflow-y: auto;
}

#app {
  width: 100%;
  min-height: 100vh;
}
</style>
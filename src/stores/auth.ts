import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'

interface User {
  id: string
  email: string
  role: 'client' | 'admin'
  createdAt?: string
  platform?: string
}

interface AuthState {
  user: User | null
  isLoggedIn: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    isLoggedIn: false,
  }),

  getters: {
    currentUser: (state) => state.user,
    isAuthenticated: (state) => state.isLoggedIn,
  },

  actions: {
    // Initialize auth from localStorage
    initializeAuth() {
      const userEmail = localStorage.getItem('userEmail')
      const userRole = localStorage.getItem('userRole')
      const userId = localStorage.getItem('userId')
      const userPlatform = localStorage.getItem('userPlatform')
      const userCreatedAt = localStorage.getItem('userCreatedAt')

      if (userEmail && userId) {
        this.user = {
          id: userId,
          email: userEmail,
          role: (userRole as 'client' | 'admin') || 'client',
          createdAt: userCreatedAt || undefined,
          platform: userPlatform || undefined,
        }
        this.isLoggedIn = true
      } else {
        this.user = null
        this.isLoggedIn = false
      }
    },

    // Login user
    async login(email: string, password: string) {
      try {
        // Validate inputs
        if (!email || !password) {
          throw new Error('Email and password are required')
        }

        // Fetch user from accounts table
        const { data: userData, error: userError } = await supabase
          .from('accounts')
          .select('id, email, role, platform, created_at, password')
          .eq('email', email.toLowerCase().trim())
          .single()

        if (userError) {
          console.error('Query error:', userError)
          if (userError.code === 'PGRST116') {
            // No rows found
            throw new Error('Account not found. Please sign up first.')
          }
          throw new Error('Database error: ' + userError.message)
        }

        if (!userData) {
          throw new Error('Account not found. Please sign up first.')
        }

        // Simple password check (in production, use bcrypt comparison)
        if (userData.password !== password) {
          throw new Error('Invalid email or password')
        }

        const role = userData.role || 'client'
        const platform = userData.platform || 'email'
        const createdAt = userData.created_at

        // Store user data in localStorage
        localStorage.setItem('userEmail', email)
        localStorage.setItem('userId', userData.id.toString())
        localStorage.setItem('userRole', role)
        localStorage.setItem('userPlatform', platform)
        if (createdAt) {
          localStorage.setItem('userCreatedAt', createdAt)
        }
        localStorage.setItem('userPassword', password)

        this.user = {
          id: userData.id.toString(),
          email,
          role: role as 'client' | 'admin',
          createdAt,
          platform,
        }
        this.isLoggedIn = true

        return this.user
      } catch (error) {
        console.error('Login error:', error)
        throw error
      }
    },

    // Signup user
    async signup(email: string, password: string, role: 'client' | 'admin' = 'client', platform: string = 'email') {
      try {
        // First, check if user already exists
        const { data: existingUser } = await supabase
          .from('accounts')
          .select('id')
          .eq('email', email)
          .single()

        if (existingUser) {
          throw new Error('Email already registered')
        }

        // Create user profile in accounts table
        const { data: newUser, error: profileError } = await supabase
          .from('accounts')
          .insert({
            email,
            password,
            role,
            platform,
          })
          .select('id, email, role, platform, created_at')
          .single()

        if (profileError || !newUser) {
          console.error('Error creating account:', profileError)
          throw profileError || new Error('Failed to create account')
        }

        // Store user data in localStorage
        localStorage.setItem('userEmail', email)
        localStorage.setItem('userId', newUser.id.toString())
        localStorage.setItem('userRole', role)
        localStorage.setItem('userPlatform', platform)
        localStorage.setItem('userCreatedAt', newUser.created_at || new Date().toISOString())
        localStorage.setItem('userPassword', password)

        this.user = {
          id: newUser.id.toString(),
          email,
          role,
          createdAt: newUser.created_at || new Date().toISOString(),
          platform,
        }
        this.isLoggedIn = true

        return this.user
      } catch (error) {
        console.error('Signup error:', error)
        throw error
      }
    },

    // Logout user
    logout() {
      localStorage.removeItem('userEmail')
      localStorage.removeItem('userId')
      localStorage.removeItem('userRole')
      localStorage.removeItem('userPlatform')
      localStorage.removeItem('userCreatedAt')

      this.user = null
      this.isLoggedIn = false
    },

    // Social login
    async socialLogin(email: string, password: string, platform: string) {
      try {
        // Check if user exists
        const { data: existingUser, error: existingError } = await supabase
          .from('accounts')
          .select('id, role, password')
          .eq('email', email)
          .single()

        if (!existingError && existingUser) {
          // User exists, verify password
          if (existingUser.password !== password) {
            throw new Error('Invalid password')
          }

          localStorage.setItem('userEmail', email)
          localStorage.setItem('userId', existingUser.id.toString())
          localStorage.setItem('userRole', existingUser.role || 'client')
          localStorage.setItem('userPlatform', platform)
          localStorage.setItem('userPassword', password)

          this.user = {
            id: existingUser.id.toString(),
            email,
            role: (existingUser.role as 'client' | 'admin') || 'client',
            platform,
          }
          this.isLoggedIn = true

          return this.user
        } else {
          // New user, create account
          return await this.signup(email, password, 'client', platform)
        }
      } catch (error) {
        console.error('Social login error:', error)
        throw error
      }
    },
  },
})

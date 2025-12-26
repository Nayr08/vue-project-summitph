import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://yofyqlhwjwphqxrbqujq.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlvZnlxbGh3andwaHF4cmJxdWpxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5NDI5MzEsImV4cCI6MjA4MDUxODkzMX0.2Cvid1sZssb-4DLeb2L5kQN22JFXTV3SXUZYgT0Jee4'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Fetch all mountains from the database
export async function fetchMountains() {
  try {
    const { data, error } = await supabase
      .from('mountains')
      .select('*')
      .order('id', { ascending: true })

    console.log('Supabase response:', { data, error })
    if (error) throw error
    return data || []
  } catch (err) {
    console.error('Error fetching mountains:', err)
    return []
  }
}

// Fetch a single mountain by ID
export async function fetchMountainById(id: number) {
  try {
    const { data, error } = await supabase
      .from('mountains')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data || null
  } catch (err) {
    console.error('Error fetching mountain:', err)
    return null
  }
}

// Insert a booking into the bookings table
export async function createBooking(bookingData: any) {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .insert([bookingData])
      .select()

    if (error) throw error
    return data ? data[0] : null
  } catch (err) {
    console.error('Error creating booking:', err)
    return null
  }
}

// Insert hikers for a booking
export async function createHikers(hikers: any[]) {
  try {
    const { data, error } = await supabase
      .from('hikers')
      .insert(hikers)
      .select()

    if (error) throw error
    return data || []
  } catch (err) {
    console.error('Error creating hikers:', err)
    return []
  }
}

// Insert booking addons for a booking
export async function createBookingAddons(addons: any[]) {
  try {
    const { data, error } = await supabase
      .from('booking_addons')
      .insert(addons)
      .select()

    if (error) throw error
    return data || []
  } catch (err) {
    console.error('Error creating booking addons:', err)
    return []
  }
}

// Fetch available add-ons
export async function fetchAddonList() {
  try {
    const { data, error } = await supabase
      .from('addon_list')
      .select('*')
      .eq('is_available', true)

    if (error) throw error
    return data || []
  } catch (err) {
    console.error('Error fetching addon list:', err)
    return []
  }
}

// Fetch user bookings
export async function fetchUserBookings(email: string) {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*, hikers(*), booking_addons(*)')
      .eq('email', email)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (err) {
    console.error('Error fetching user bookings:', err)
    return []
  }
}

// Fetch all achievement definitions
export async function fetchAchievementDefinitions() {
  try {
    const { data, error } = await supabase
      .from('achievement_definitions')
      .select('*')
      .eq('is_active', true)

    if (error) throw error
    return data || []
  } catch (err) {
    console.error('Error fetching achievement definitions:', err)
    return []
  }
}

// Fetch user's unlocked achievements
export async function fetchUserAchievements(email: string) {
  try {
    const { data, error } = await supabase
      .from('user_achievements')
      .select('*, achievement_definitions(*)')
      .eq('email', email)
      .order('unlocked_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (err) {
    console.error('Error fetching user achievements:', err)
    return []
  }
}

// Fetch achievement progress
export async function fetchAchievementProgress(email: string) {
  try {
    const { data, error } = await supabase
      .from('achievement_progress')
      .select('*, achievement_definitions(*)')
      .eq('email', email)

    if (error) throw error
    return data || []
  } catch (err) {
    console.error('Error fetching achievement progress:', err)
    return []
  }
}

// Unlock an achievement for a user
export async function unlockAchievement(email: string, achievementId: number) {
  try {
    const { data, error } = await supabase
      .from('user_achievements')
      .insert([{
        email,
        achievement_id: achievementId
      }])
      .select()

    if (error) throw error
    return data ? data[0] : null
  } catch (err) {
    console.error('Error unlocking achievement:', err)
    return null
  }
}

// Update achievement progress
export async function updateAchievementProgress(email: string, achievementId: number, currentProgress: number, targetValue: number) {
  try {
    const isUnlocked = currentProgress >= targetValue
    
    const { data, error } = await supabase
      .from('achievement_progress')
      .upsert([{
        email,
        achievement_id: achievementId,
        current_progress: currentProgress,
        target_value: targetValue,
        is_unlocked: isUnlocked
      }])
      .select()

    if (error) throw error
    return data ? data[0] : null
  } catch (err) {
    console.error('Error updating achievement progress:', err)
    return null
  }
}

// Update booking payment status
export async function updateBookingPaymentStatus(bookingId: number, paymentStatus: string) {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({ payment_status: paymentStatus })
      .eq('id', bookingId)
      .select()

    if (error) throw error
    return data ? data[0] : null
  } catch (err) {
    console.error('Error updating booking payment status:', err)
    return null
  }
}

// ============================================
// SUPABASE STORAGE FUNCTIONS
// ============================================

// Upload image to mountain_pics bucket
export async function uploadMountainImage(file: File, mountainName: string) {
  try {
    if (!file) {
      throw new Error('No file selected')
    }

    // Create a unique filename: mountainName_timestamp.ext
    const timestamp = Date.now()
    const extension = file.name.split('.').pop()
    const filename = `${mountainName.replace(/\s+/g, '_')}_${timestamp}.${extension}`

    // Upload file to bucket
    const { data, error } = await supabase.storage
      .from('mountain_pics')
      .upload(filename, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) throw error

    // Return the file path for storing in database
    return filename
  } catch (err) {
    console.error('Error uploading mountain image:', err)
    throw err
  }
}

// Get public URL for an image stored in mountain_pics bucket
export function getMountainImageUrl(filename: string) {
  try {
    if (!filename) return null

    // If it's already a full URL (external image), return as-is
    if (filename.startsWith('http://') || filename.startsWith('https://')) {
      return filename
    }

    // Otherwise, get the public URL from the bucket
    const { data } = supabase.storage
      .from('mountain_pics')
      .getPublicUrl(filename)

    return data?.publicUrl || null
  } catch (err) {
    console.error('Error getting mountain image URL:', err)
    return null
  }
}

// Delete image from mountain_pics bucket
export async function deleteMountainImage(filename: string) {
  try {
    if (!filename || filename.startsWith('http')) {
      // Skip deletion for external URLs
      return true
    }

    const { error } = await supabase.storage
      .from('mountain_pics')
      .remove([filename])

    if (error) throw error

    return true
  } catch (err) {
    console.error('Error deleting mountain image:', err)
    // Don't throw - just log the error
    return false
  }
}

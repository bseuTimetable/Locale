import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useBookingStore } from '@/stores/bookingStore'

export const useUiStore = defineStore('ui', () => {
  const currentView = ref('user')

  const isAdmin = computed(() => currentView.value === 'admin')

  function setView(view) {
    const bookingStore = useBookingStore()
    bookingStore.showBookingForm = false
    bookingStore.showConfirm = false
    bookingStore.closeAdminModals()
    currentView.value = view
  }

  return {
    currentView,
    isAdmin,
    setView,
  }
})

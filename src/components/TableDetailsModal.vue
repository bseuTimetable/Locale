<script setup>
import { useBookingStore } from '@/stores/bookingStore'

const store = useBookingStore()

function book() {
  store.showBookingForm = true
}
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0 translate-y-2"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 translate-y-2"
  >
    <div
      v-if="store.selectedTable"
      class="w-72 locale-card overflow-hidden shadow-locale-lg ring-2 ring-locale-accent/20"
    >
      <div class="px-6 pt-5 pb-4 border-b border-locale-border bg-locale-accent-muted/40">
        <h2 class="text-lg font-bold text-locale-text">
          Стол {{ store.selectedTable.number }}
        </h2>
        <p class="mt-1 text-sm text-locale-text-muted">
          {{ store.selectedTable.capacity }} {{ store.selectedTable.capacity === 1 ? 'место' : 'места' }}
        </p>
      </div>

      <div v-if="store.selectedTable.status === 'free'">
        <button type="button" class="locale-btn-primary rounded-none rounded-b-2xl" @click="book">
          Забронировать
        </button>
      </div>

      <div v-else class="px-6 py-5 text-sm text-locale-text-muted text-center bg-locale-surface-2">
        Этот стол сейчас недоступен
      </div>
    </div>
  </Transition>
</template>

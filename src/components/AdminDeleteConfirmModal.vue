<script setup>
import { useBookingStore } from '@/stores/bookingStore'

const store = useBookingStore()

function close() {
  store.showAdminDeleteConfirm = false
  store.bookingToDelete = null
}

function confirmDelete() {
  if (store.bookingToDelete?.id) {
    store.deleteBooking(store.bookingToDelete.id)
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="store.showAdminDeleteConfirm && store.bookingToDelete"
        class="locale-overlay z-50 flex items-center justify-center p-4"
        @click.self="close"
      >
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
        >
          <div
            v-if="store.showAdminDeleteConfirm"
            class="locale-card w-full max-w-sm overflow-hidden shadow-locale-lg p-6"
          >
            <h2 class="text-lg font-bold text-locale-text mb-3">Удалить бронирование?</h2>
            <p class="text-sm text-locale-text-secondary mb-6">
              Удалить бронирование стола {{ store.bookingToDelete.tableNumber }}
              на {{ store.bookingToDelete.date }}, {{ store.bookingToDelete.time }}?
            </p>
            <div class="flex gap-3">
              <button
                type="button"
                class="flex-1 py-3 text-sm font-semibold border border-locale-border rounded-xl text-locale-text-secondary hover:border-locale-border-strong transition-colors cursor-pointer"
                @click="close"
              >
                Отмена
              </button>
              <button
                type="button"
                class="flex-1 py-3 text-sm font-semibold border border-locale-booked rounded-xl text-locale-booked hover:bg-locale-booked-soft transition-colors cursor-pointer"
                @click="confirmDelete"
              >
                Удалить
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

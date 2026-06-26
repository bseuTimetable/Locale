<script setup>
import { useBookingStore } from '@/stores/bookingStore'

const store = useBookingStore()

function close() {
  store.confirmedBooking = null
  store.selectedTable = null
  // Keep showConfirm true until after the click finishes so a stray
  // pointer event cannot re-select the table under the closing overlay.
  requestAnimationFrame(() => {
    store.showConfirm = false
  })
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
        v-if="store.showConfirm && store.confirmedBooking"
        class="locale-overlay z-50 flex items-center justify-center p-4"
        @click.self="close"
      >
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
        >
          <div
            v-if="store.showConfirm"
            class="locale-card w-full max-w-sm overflow-hidden shadow-locale-lg"
          >
            <div class="flex flex-col items-center pt-8 pb-5 px-6">
              <div
                class="w-14 h-14 rounded-full bg-locale-accent flex items-center justify-center mb-4
                       shadow-locale-md ring-4 ring-locale-accent-muted"
              >
                <svg class="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 class="text-xl font-bold text-locale-text text-center">Бронирование подтверждено</h2>
            </div>

            <div class="px-6 pb-6 space-y-5">
              <div class="bg-locale-surface-2 rounded-xl px-4 py-4 space-y-3 text-sm border border-locale-border">
                <div class="flex justify-between gap-4">
                  <span class="text-locale-text-muted shrink-0">Место</span>
                  <div class="text-right">
                    <p class="font-semibold text-locale-text">Ресторан «Nizza»</p>
                    <p class="text-locale-text-muted text-xs mt-0.5">ул. Примерная, 1</p>
                  </div>
                </div>

                <div class="h-px bg-locale-border" />

                <div class="flex justify-between gap-4">
                  <span class="text-locale-text-muted">Стол</span>
                  <span class="font-semibold text-locale-text">{{ store.confirmedBooking.table }}</span>
                </div>

                <div class="flex justify-between gap-4">
                  <span class="text-locale-text-muted">Дата</span>
                  <span class="font-semibold text-locale-text">{{ store.confirmedBooking.date }}</span>
                </div>

                <div class="flex justify-between gap-4">
                  <span class="text-locale-text-muted">Время</span>
                  <span class="font-semibold text-locale-text">{{ store.confirmedBooking.time }}</span>
                </div>

                <div class="flex justify-between gap-4">
                  <span class="text-locale-text-muted">Продолжительность</span>
                  <span class="font-semibold text-locale-text">{{ store.confirmedBooking.duration }}</span>
                </div>

                <div class="h-px bg-locale-border" />

                <div class="flex justify-between gap-4">
                  <span class="text-locale-text-muted">Имя</span>
                  <span class="font-semibold text-locale-text">{{ store.confirmedBooking.name || '—' }}</span>
                </div>

                <div class="flex justify-between gap-4">
                  <span class="text-locale-text-muted">Гостей</span>
                  <span class="font-semibold text-locale-text">{{ store.confirmedBooking.guests }} чел.</span>
                </div>

                <div class="flex justify-between gap-4">
                  <span class="text-locale-text-muted">Телефон</span>
                  <span class="font-semibold text-locale-text">{{ store.confirmedBooking.phone || '—' }}</span>
                </div>
              </div>

              <button type="button" class="locale-btn-primary" @click.stop="close">
                Готово
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useBookingStore } from '@/stores/bookingStore'
import { DURATIONS, formatBookingDate } from '@/utils/booking'

const store = useBookingStore()

const selectedDuration = ref('1 ч')
const unlimited = ref(false)
const guests = ref(2)
const name = ref('')
const phone = ref('')
const wishes = ref('')

const displayDate = computed(() => formatBookingDate(store.bookingDate))

function close() {
  store.showBookingForm = false
}

function submit() {
  const table = store.selectedTable
  if (!table) return

  const booking = {
    dateObj: new Date(store.bookingDate),
    time: store.bookingTime,
    duration: unlimited.value ? 'Неограниченно' : selectedDuration.value,
    guests: guests.value,
    name: name.value,
    phone: phone.value,
    date: displayDate.value,
  }
  store.addBooking(table.id, booking)
  store.confirmedBooking = { table: table.number, ...booking }
  store.selectedTable = null
  store.showBookingForm = false
  store.showConfirm = true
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
        v-if="store.showBookingForm"
        class="locale-overlay z-50 flex items-center justify-center p-4"
        @click.self="close"
      >
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-95"
        >
          <div
            v-if="store.showBookingForm"
            class="locale-card w-full max-w-md overflow-hidden shadow-locale-lg"
          >
            <div class="flex items-center justify-between px-6 pt-6 pb-2">
              <h2 class="text-xl font-bold text-locale-text">Бронирование стола</h2>
              <button
                type="button"
                class="locale-btn-secondary w-8 h-8 text-locale-text-muted"
                @click="close"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div class="px-6 pb-6 overflow-y-auto max-h-[80vh] space-y-6">
              <div class="bg-locale-accent-muted/60 rounded-xl px-4 py-3.5 flex gap-6 text-sm">
                <div>
                  <span class="text-locale-text-muted text-xs block mb-0.5">Стол</span>
                  <span class="font-semibold text-locale-text">{{ store.selectedTable?.number }}</span>
                </div>
                <div>
                  <span class="text-locale-text-muted text-xs block mb-0.5">Дата</span>
                  <span class="font-semibold text-locale-text">{{ displayDate }}</span>
                </div>
                <div>
                  <span class="text-locale-text-muted text-xs block mb-0.5">Время</span>
                  <span class="font-semibold text-locale-text">{{ store.bookingTime }}</span>
                </div>
              </div>

              <div>
                <p class="locale-label">Продолжительность</p>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="d in DURATIONS"
                    :key="d"
                    type="button"
                    class="px-4 py-2 rounded-full text-sm font-medium border transition-colors duration-150 cursor-pointer"
                    :class="selectedDuration === d && !unlimited
                      ? 'bg-locale-accent text-white border-locale-accent'
                      : 'bg-locale-surface text-locale-text-secondary border-locale-border hover:border-locale-accent'"
                    :disabled="unlimited"
                    @click="selectedDuration = d"
                  >
                    {{ d }}
                  </button>
                </div>
                <label class="flex items-center gap-2.5 mt-3 cursor-pointer select-none">
                  <input
                    v-model="unlimited"
                    type="checkbox"
                    class="w-4 h-4 rounded border-locale-border text-locale-accent focus:ring-locale-accent/30"
                  />
                  <span class="text-sm text-locale-text-secondary">Неограниченное время (по факту)</span>
                </label>
              </div>

              <div>
                <p class="locale-label">Количество гостей</p>
                <div class="flex items-center gap-4">
                  <button
                    type="button"
                    class="locale-btn-secondary"
                    @click="guests = Math.max(1, guests - 1)"
                  >−</button>
                  <span class="text-base font-semibold text-locale-text w-6 text-center tabular-nums">{{ guests }}</span>
                  <button
                    type="button"
                    class="locale-btn-secondary"
                    @click="guests = Math.min(store.selectedTable?.capacity ?? 10, guests + 1)"
                  >+</button>
                  <span class="text-sm text-locale-text-muted">/ {{ store.selectedTable?.capacity }} мест</span>
                </div>
              </div>

              <div class="space-y-3">
                <input v-model="name" type="text" placeholder="Имя" class="locale-input" />
                <input v-model="phone" type="tel" placeholder="Телефон" class="locale-input" />
                <textarea
                  v-model="wishes"
                  placeholder="Пожелания"
                  rows="3"
                  class="locale-input resize-none"
                />
              </div>

              <button type="button" class="locale-btn-primary" @click="submit">
                Забронировать
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

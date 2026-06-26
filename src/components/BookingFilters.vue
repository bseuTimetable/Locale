<script setup>
import { ref, computed } from 'vue'
import { DatePicker } from 'v-calendar'
import 'v-calendar/style.css'
import { useBookingStore } from '@/stores/bookingStore'

const store = useBookingStore()
const showCalendar = ref(false)
const guests = ref(1)

const selectedDate = computed({
  get: () => store.bookingDate,
  set: (v) => { store.bookingDate = v },
})

const selectedTime = computed({
  get: () => store.bookingTime,
  set: (v) => { store.bookingTime = v },
})

const timeSlots = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2)
  const m = i % 2 === 0 ? '00' : '30'
  return `${String(h).padStart(2, '0')}:${m}`
})

const displayDate = computed(() =>
  new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric',
  }).format(selectedDate.value)
)

function onDayClick(day) {
  selectedDate.value = day.date
  showCalendar.value = false
}

function applyFilters() {
  store.applyFilter(selectedDate.value, selectedTime.value, guests.value)
}
</script>

<template>
  <aside class="locale-card w-full sm:w-80 shrink-0 p-6 lg:p-7">
    <h2 class="text-xl font-bold text-locale-text mb-6">
      Параметры бронирования
    </h2>

    <div class="space-y-5">
      <!-- Дата -->
      <div>
        <label class="locale-label">Дата</label>
        <div class="relative">
          <button
            type="button"
            class="locale-input flex items-center justify-between text-left cursor-pointer"
            @click="showCalendar = !showCalendar"
          >
            <span>{{ displayDate }}</span>
            <svg class="w-4 h-4 text-locale-text-muted shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <div
            v-if="showCalendar"
            class="absolute top-full left-0 mt-2 z-50"
          >
            <DatePicker
              v-model="selectedDate"
              locale="ru"
              :min-date="new Date()"
              @dayclick="onDayClick"
            />
          </div>
        </div>
      </div>

      <!-- Время -->
      <div>
        <label class="locale-label">Время</label>
        <div class="relative">
          <select v-model="selectedTime" class="locale-input appearance-none cursor-pointer pr-10">
            <option v-for="slot in timeSlots" :key="slot" :value="slot">{{ slot }}</option>
          </select>
          <svg
            class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-locale-text-muted"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      <!-- Количество человек -->
      <div>
        <label class="locale-label">Количество человек</label>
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
            @click="guests = Math.min(12, guests + 1)"
          >+</button>
        </div>
      </div>
    </div>

    <button type="button" class="locale-btn-primary mt-8" @click="applyFilters">
      Применить фильтры
    </button>
  </aside>
</template>

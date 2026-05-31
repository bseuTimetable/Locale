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
  <div class="bg-white rounded-2xl shadow-md p-6 w-72 flex-shrink-0">
    <h2 class="text-2xl font-bold text-gray-900 mb-6">
      Параметры бронирования
    </h2>

    <!-- Дата -->
    <div class="mb-5">
      <label class="block text-sm text-gray-400 mb-1.5">Дата</label>
      <div class="relative">
        <button
          class="w-full flex items-center justify-between px-4 py-3 border border-gray-200
                 rounded-xl text-gray-800 text-base bg-white hover:border-[#5C4033]
                 transition-colors cursor-pointer"
          @click="showCalendar = !showCalendar"
        >
          <span>{{ displayDate }}</span>
          <svg class="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <div
          v-if="showCalendar"
          class="absolute top-full left-0 mt-1 z-50 shadow-xl rounded-xl overflow-hidden"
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
    <div class="mb-7">
      <label class="block text-sm text-gray-400 mb-1.5">Время</label>
      <div class="relative">
        <select
          v-model="selectedTime"
          class="w-full appearance-none px-4 py-3 border border-gray-200 rounded-xl
                 text-gray-800 text-base bg-white hover:border-[#5C4033]
                 transition-colors cursor-pointer focus:outline-none"
        >
          <option v-for="slot in timeSlots" :key="slot" :value="slot">{{ slot }}</option>
        </select>
        <svg
          class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>

    <!-- Количество человек -->
    <div class="mb-7">
      <label class="block text-sm text-gray-400 mb-1.5">Количество человек</label>
      <div class="flex items-center gap-4">
        <button
          class="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center
                 text-gray-600 hover:border-[#5C4033] transition-colors cursor-pointer text-lg font-medium"
          @click="guests = Math.max(1, guests - 1)"
        >−</button>
        <span class="text-base font-semibold text-gray-900 w-6 text-center">{{ guests }}</span>
        <button
          class="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center
                 text-gray-600 hover:border-[#5C4033] transition-colors cursor-pointer text-lg font-medium"
          @click="guests = Math.min(12, guests + 1)"
        >+</button>
      </div>
    </div>

    <!-- Кнопка -->
    <button
      class="w-full py-3.5 bg-[#5C4033] text-white font-semibold text-base
             rounded-xl hover:bg-[#4a3229] active:bg-[#3b281f]
             transition-colors cursor-pointer"
      @click="applyFilters"
    >
      Применить фильтры
    </button>
  </div>
</template>

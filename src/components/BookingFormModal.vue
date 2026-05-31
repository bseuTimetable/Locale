<script setup>
import { ref, computed } from 'vue'
import { useBookingStore } from '@/stores/bookingStore'

const store = useBookingStore()

const DURATIONS = ['30 мин', '1 ч', '1.5 ч', '2 ч', '2.5 ч', '3 ч']

const selectedDuration = ref('1 ч')
const unlimited = ref(false)
const guests = ref(2)
const name = ref('')
const phone = ref('')
const wishes = ref('')

const displayDate = computed(() =>
  new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric',
  }).format(store.bookingDate)
)

function close() {
  store.showBookingForm = false
}

function submit() {
  const booking = {
    dateObj: new Date(store.bookingDate),
    time: store.bookingTime,
    duration: unlimited.value ? 'Неограниченно' : selectedDuration.value,
    guests: guests.value,
    name: name.value,
    phone: phone.value,
    // только для отображения в попапе подтверждения
    date: displayDate.value,
  }
  store.addBooking(store.selectedTable.id, booking)
  store.confirmedBooking = { table: store.selectedTable.number, ...booking }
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
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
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
            class="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
          >
            <!-- Шапка -->
            <div class="flex items-center justify-between px-6 pt-6 pb-4">
              <h2 class="text-xl font-bold text-gray-900">Бронирование стола</h2>
              <button
                class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer text-gray-400 hover:text-gray-700"
                @click="close"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div class="px-6 pb-6 overflow-y-auto max-h-[80vh] space-y-5">
              <!-- Статическая информация -->
              <div class="bg-gray-50 rounded-xl px-4 py-3 flex gap-6 text-sm text-gray-600">
                <div>
                  <span class="text-gray-400 block text-xs mb-0.5">Стол</span>
                  <span class="font-semibold text-gray-900">{{ store.selectedTable?.number }}</span>
                </div>
                <div>
                  <span class="text-gray-400 block text-xs mb-0.5">Дата</span>
                  <span class="font-semibold text-gray-900">{{ displayDate }}</span>
                </div>
                <div>
                  <span class="text-gray-400 block text-xs mb-0.5">Время</span>
                  <span class="font-semibold text-gray-900">{{ store.bookingTime }}</span>
                </div>
              </div>

              <!-- Продолжительность -->
              <div>
                <p class="text-sm text-gray-400 mb-2">Продолжительность</p>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="d in DURATIONS"
                    :key="d"
                    class="px-4 py-2 rounded-full text-sm font-medium border transition-colors cursor-pointer"
                    :class="selectedDuration === d && !unlimited
                      ? 'bg-[#5C4033] text-white border-[#5C4033]'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-[#5C4033]'"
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
                    class="w-5 h-5 rounded accent-[#2B793A] cursor-pointer"
                  />
                  <span class="text-sm text-gray-700">Неограниченное время (по факту)</span>
                </label>
              </div>

              <!-- Количество гостей -->
              <div>
                <p class="text-sm text-gray-400 mb-2">Количество гостей</p>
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
                    @click="guests = Math.min(store.selectedTable?.capacity ?? 10, guests + 1)"
                  >+</button>
                  <span class="text-sm text-gray-400">/ {{ store.selectedTable?.capacity }} мест</span>
                </div>
              </div>

              <!-- Форма контактов -->
              <div class="space-y-3">
                <input
                  v-model="name"
                  type="text"
                  placeholder="Имя"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800
                         placeholder-gray-400 focus:outline-none focus:border-[#5C4033] transition-colors"
                />
                <input
                  v-model="phone"
                  type="tel"
                  placeholder="Телефон"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800
                         placeholder-gray-400 focus:outline-none focus:border-[#5C4033] transition-colors"
                />
                <textarea
                  v-model="wishes"
                  placeholder="Пожелания"
                  rows="3"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800
                         placeholder-gray-400 focus:outline-none focus:border-[#5C4033] transition-colors resize-none"
                />
              </div>

              <!-- Кнопка -->
              <button
                class="w-full py-3.5 bg-[#5C4033] text-white font-semibold text-base
                       rounded-xl hover:bg-[#4a3229] active:bg-[#3b281f]
                       transition-colors cursor-pointer"
                @click="submit"
              >
                Забронировать
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

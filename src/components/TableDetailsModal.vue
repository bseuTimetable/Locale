<script setup>
import { useBookingStore } from '@/stores/bookingStore'

const store = useBookingStore()

function book() {
  alert(`Стол ${store.selectedTable.number} успешно выбран!`)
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
      class="w-72 border-2 border-[#5C4033] rounded-2xl bg-white overflow-hidden shadow-lg"
    >
      <!-- Шапка -->
      <div class="px-6 pt-5 pb-4">
        <h2 class="text-xl font-bold text-gray-900">
          Стол {{ store.selectedTable.number }}
        </h2>

        <p class="mt-2 text-sm text-gray-500">{{ store.selectedTable.capacity }} человека</p>
      </div>

      <!-- Кнопка или статус -->
      <div
        v-if="store.selectedTable.status === 'free'"
        class="px-0 pb-0"
      >
        <button
          class="w-full py-3.5 bg-[#5C4033] text-white font-semibold text-sm tracking-wide
                 rounded-b-2xl hover:bg-[#4a3229] active:bg-[#3b281f] transition-colors cursor-pointer"
          @click="book"
        >
          Забронировать
        </button>
      </div>

      <div
        v-else
        class="px-6 pb-5 pt-1 text-sm text-gray-400 text-center"
      >
        Этот стол сейчас занят
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { useBookingStore } from '@/stores/bookingStore'

const store = useBookingStore()

function close() {
  store.showConfirm = false
  store.confirmedBooking = null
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
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        @click.self="close"
      >
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
        >
          <div
            v-if="store.showConfirm"
            class="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden"
          >
            <!-- Иконка + заголовок -->
            <div class="flex flex-col items-center pt-8 pb-5 px-6">
              <div class="w-16 h-16 rounded-full bg-[#2B793A] flex items-center justify-center mb-4">
                <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 class="text-xl font-bold text-gray-900">Бронирование подтверждено!</h2>
            </div>

            <!-- Данные -->
            <div class="px-6 pb-6 space-y-3">
              <div class="bg-gray-50 rounded-xl px-4 py-4 space-y-3 text-sm">

                <div class="flex justify-between">
                  <span class="text-gray-400">Место</span>
                  <div class="text-right">
                    <p class="font-semibold text-gray-900">Ресторан «Nizza»</p>
                    <p class="text-gray-500 text-xs">ул. Примерная, 1</p>
                  </div>
                </div>

                <div class="h-px bg-gray-200" />

                <div class="flex justify-between">
                  <span class="text-gray-400">Стол</span>
                  <span class="font-semibold text-gray-900">{{ store.confirmedBooking.table }}</span>
                </div>

                <div class="h-px bg-gray-200" />

                <div class="flex justify-between">
                  <span class="text-gray-400">Дата</span>
                  <span class="font-semibold text-gray-900">{{ store.confirmedBooking.date }}</span>
                </div>

                <div class="flex justify-between">
                  <span class="text-gray-400">Время</span>
                  <span class="font-semibold text-gray-900">{{ store.confirmedBooking.time }}</span>
                </div>

                <div class="flex justify-between">
                  <span class="text-gray-400">Продолжительность</span>
                  <span class="font-semibold text-gray-900">{{ store.confirmedBooking.duration }}</span>
                </div>

                <div class="h-px bg-gray-200" />

                <div class="flex justify-between">
                  <span class="text-gray-400">Имя</span>
                  <span class="font-semibold text-gray-900">{{ store.confirmedBooking.name || '—' }}</span>
                </div>

                <div class="flex justify-between">
                  <span class="text-gray-400">Гостей</span>
                  <span class="font-semibold text-gray-900">{{ store.confirmedBooking.guests }} чел.</span>
                </div>

                <div class="flex justify-between">
                  <span class="text-gray-400">Телефон</span>
                  <span class="font-semibold text-gray-900">{{ store.confirmedBooking.phone || '—' }}</span>
                </div>

              </div>

              <!-- Кнопка Готово -->
              <button
                class="w-full py-3.5 bg-[#5C4033] text-white font-semibold text-base
                       rounded-xl hover:bg-[#4a3229] active:bg-[#3b281f]
                       transition-colors cursor-pointer"
                @click="close"
              >
                Готово
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

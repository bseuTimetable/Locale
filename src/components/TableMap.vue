<script setup>
import { ref } from 'vue'
import { useBookingStore } from '@/stores/bookingStore'
import TableDetailsModal from './TableDetailsModal.vue'

const store = useBookingStore()

const popoverStyle = ref({})

const STATUS_COLORS = {
  free:         '#2B793A',
  booked:       '#EAAFB4',
  occupied_now: '#F07100',
}

const STATUS_LABELS = {
  free:         'Свободен',
  booked:       'Забронирован',
  occupied_now: 'Занят сейчас',
}

function textColor(status) {
  return status === 'booked' ? '#5a2d34' : '#ffffff'
}

function isSelected(table) {
  return store.selectedTable?.id === table.id
}

function isDisabled(table) {
  return table.capacity < store.filterGuests
}

function handleTableClick(event, table) {
  if (isDisabled(table)) return
  const btn = event.currentTarget
  const rect = btn.getBoundingClientRect()

  // Карточка шириной 288px (w-72), центрируем над кнопкой
  const CARD_WIDTH = 288
  let left = rect.left + rect.width / 2 - CARD_WIDTH / 2 + window.scrollX
  // Не уходим за левый/правый край экрана
  left = Math.max(8, Math.min(left, window.innerWidth - CARD_WIDTH - 8))

  popoverStyle.value = {
    top:  `${rect.top + window.scrollY - 8}px`,
    left: `${left}px`,
    transform: 'translateY(-100%)',
  }

  store.selectTable(table)
}
</script>

<template>
  <div class="flex flex-col items-center py-10 px-4 select-none font-sans">
    <!-- Заголовок -->
    <h1 class="text-3xl font-bold text-gray-800 mb-8 tracking-wide">
      Ресторан «Nizza»
    </h1>

    <div class="flex gap-0">
      <!-- Левые окна -->
      <div class="flex flex-col justify-center gap-6 mr-3">
        <div
          v-for="i in 2"
          :key="'win-left-' + i"
          style="writing-mode: vertical-rl; transform: rotate(180deg);"
        >
          <span class="text-xs font-semibold tracking-widest px-2 py-3 border border-[#8B6343] text-[#8B6343] rounded-sm">
            Окно
          </span>
        </div>
      </div>

      <!-- Центральная колонка -->
      <div class="flex flex-col items-center">
        <!-- Верхние окна -->
        <div class="flex gap-6 mb-3">
          <div
            v-for="i in 4"
            :key="'win-top-' + i"
            class="flex items-center justify-center w-[96px]"
          >
            <span class="text-xs font-semibold tracking-widest px-3 py-1 border border-[#8B6343] text-[#8B6343] rounded-sm">
              Окно
            </span>
          </div>
        </div>

        <!-- Карта зала -->
        <div class="border-2 border-gray-400 rounded-sm bg-white p-8">
          <div class="grid grid-cols-4 gap-6">
            <button
              v-for="table in store.tables"
              :key="table.id"
              class="w-24 h-24 rounded-lg flex flex-col items-center justify-center gap-1 transition-all cursor-pointer"
              :style="{
                backgroundColor: STATUS_COLORS[table.status],
                outline: isSelected(table) ? '3px solid #5C4033' : 'none',
                outlineOffset: '2px',
                opacity: isDisabled(table) ? 0.4 : 1,
                cursor: isDisabled(table) ? 'not-allowed' : 'pointer',
              }"
              @click="handleTableClick($event, table)"
            >
              <span
                class="text-base font-bold leading-none"
                :style="{ color: textColor(table.status) }"
              >
                {{ table.number }}
              </span>
              <div class="flex flex-wrap justify-center gap-1 mt-1 w-12">
                <span
                  v-for="seat in table.capacity"
                  :key="seat"
                  class="w-2 h-2 rounded-full"
                  :style="{ backgroundColor: textColor(table.status) }"
                />
              </div>
            </button>
          </div>
        </div>

        <!-- Вход -->
        <div class="flex justify-center mt-3">
          <span class="text-xs font-semibold tracking-widest px-5 py-1 border border-[#8B6343] text-[#8B6343] rounded-sm">
            Вход
          </span>
        </div>
      </div>
    </div>

    <!-- Легенда -->
    <div class="flex gap-8 mt-10">
      <div
        v-for="(label, key) in STATUS_LABELS"
        :key="key"
        class="flex items-center gap-2"
      >
        <span
          class="w-5 h-5 rounded-sm inline-block border border-gray-300"
          :style="{ backgroundColor: STATUS_COLORS[key] }"
        />
        <span class="text-sm text-gray-700">{{ label }}</span>
      </div>
    </div>

    <!-- Popover — фиксированный, над выбранным столом -->
    <Teleport to="body">
      <div
        v-if="store.selectedTable"
        class="fixed z-50"
        :style="popoverStyle"
      >
        <div @click.stop>
          <TableDetailsModal />
        </div>
      </div>
    </Teleport>

    <!-- Оверлей для закрытия по клику вне -->
    <Teleport to="body">
      <div
        v-if="store.selectedTable"
        class="fixed inset-0 z-40"
        @click="store.selectTable(store.selectedTable)"
      />
    </Teleport>
  </div>
</template>

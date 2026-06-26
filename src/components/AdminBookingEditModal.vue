<script setup>
import { ref, computed, watch } from 'vue'
import { DatePicker } from 'v-calendar'
import 'v-calendar/style.css'
import { useBookingStore } from '@/stores/bookingStore'
import { DURATIONS, formatBookingDate, generateTimeSlots } from '@/utils/booking'

const store = useBookingStore()
const timeSlots = generateTimeSlots()

const selectedTableId = ref('')
const selectedDate = ref(new Date())
const selectedTime = ref('12:00')
const selectedDuration = ref('1 ч')
const unlimited = ref(false)
const guests = ref(2)
const name = ref('')
const phone = ref('')
const showCalendar = ref(false)

const selectedTable = computed(() =>
  store.tables.find(t => t.id === selectedTableId.value)
)

const displayDate = computed(() => formatBookingDate(selectedDate.value))

function loadForm() {
  const found = store.findBookingById(store.editingBookingId)
  if (!found) return

  const b = found.booking
  selectedTableId.value = found.table.id
  selectedDate.value = new Date(b.dateObj)
  selectedTime.value = b.time
  unlimited.value = b.duration === 'Неограниченно'
  selectedDuration.value = unlimited.value ? '1 ч' : b.duration
  guests.value = b.guests
  name.value = b.name ?? ''
  phone.value = b.phone ?? ''
}

watch(
  () => store.showAdminEditModal,
  (open) => {
    if (open) loadForm()
  }
)

function onDayClick(day) {
  selectedDate.value = day.date
  showCalendar.value = false
}

function close() {
  store.closeAdminModals()
}

function submit() {
  store.updateBooking(store.editingBookingId, {
    tableId: selectedTableId.value,
    dateObj: selectedDate.value,
    time: selectedTime.value,
    duration: unlimited.value ? 'Неограниченно' : selectedDuration.value,
    guests: guests.value,
    name: name.value,
    phone: phone.value,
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
        v-if="store.showAdminEditModal"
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
            v-if="store.showAdminEditModal"
            class="locale-card w-full max-w-md overflow-hidden shadow-locale-lg"
          >
            <div class="flex items-center justify-between px-6 pt-6 pb-2">
              <h2 class="text-xl font-bold text-locale-text">Редактирование бронирования</h2>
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

            <div class="px-6 pb-6 overflow-y-auto max-h-[80vh] space-y-5">
              <div>
                <label class="locale-label">Стол</label>
                <select v-model="selectedTableId" class="locale-input appearance-none cursor-pointer">
                  <option v-for="t in store.tables" :key="t.id" :value="t.id">
                    {{ t.number }} ({{ t.capacity }} мест)
                  </option>
                </select>
              </div>

              <div>
                <label class="locale-label">Дата</label>
                <div class="relative">
                  <button
                    type="button"
                    class="locale-input flex items-center justify-between text-left cursor-pointer w-full"
                    @click="showCalendar = !showCalendar"
                  >
                    <span>{{ displayDate }}</span>
                    <svg class="w-4 h-4 text-locale-text-muted shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  <div v-if="showCalendar" class="absolute top-full left-0 mt-2 z-50">
                    <DatePicker
                      v-model="selectedDate"
                      locale="ru"
                      @dayclick="onDayClick"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label class="locale-label">Время</label>
                <select v-model="selectedTime" class="locale-input appearance-none cursor-pointer">
                  <option v-for="slot in timeSlots" :key="slot" :value="slot">{{ slot }}</option>
                </select>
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
                    @click="guests = Math.min(selectedTable?.capacity ?? 10, guests + 1)"
                  >+</button>
                  <span class="text-sm text-locale-text-muted">/ {{ selectedTable?.capacity }} мест</span>
                </div>
              </div>

              <div class="space-y-3">
                <input v-model="name" type="text" placeholder="Имя" class="locale-input" />
                <input v-model="phone" type="tel" placeholder="Телефон" class="locale-input" />
              </div>

              <button type="button" class="locale-btn-primary" @click="submit">
                Сохранить
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

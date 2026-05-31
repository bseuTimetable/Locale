import { defineStore } from 'pinia'
import { ref } from 'vue'

function roundToHalfHour(date) {
  const h = date.getHours()
  const m = date.getMinutes() >= 30 ? 30 : 0
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function parseDurationMinutes(duration) {
  if (duration === 'Неограниченно') return Infinity
  if (duration.includes('мин')) return 30
  const hours = parseFloat(duration)
  return Math.round(hours * 60)
}

// Принимает строку "dd MMMM yyyy" (ru) и "HH:mm", возвращает Date
function parseBookingStart(dateStr, timeStr) {
  const MONTHS = {
    'января': 0, 'февраля': 1, 'марта': 2, 'апреля': 3,
    'мая': 4, 'июня': 5, 'июля': 6, 'августа': 7,
    'сентября': 8, 'октября': 9, 'ноября': 10, 'декабря': 11,
  }
  const parts = dateStr.trim().split(' ')
  const day   = parseInt(parts[0])
  const month = MONTHS[parts[1]] ?? 0
  const year  = parseInt(parts[2])
  const [h, m] = timeStr.split(':').map(Number)
  return new Date(year, month, day, h, m, 0)
}

function computeStatus(bookings) {
  const now = Date.now()
  let hasFuture = false

  for (const b of bookings) {
    const start = parseBookingStart(b.date, b.time).getTime()
    const durationMs = parseDurationMinutes(b.duration) * 60_000
    const end = durationMs === Infinity ? Infinity : start + durationMs

    if (now >= start && now < end) return 'occupied_now'
    if (start > now) hasFuture = true
  }

  return hasFuture ? 'booked' : 'free'
}

export const useBookingStore = defineStore('booking', () => {
  const tables = ref([
    { id: 'table-1',  number: 'N1',  capacity: 2, status: 'free', bookings: [] },
    { id: 'table-2',  number: 'N2',  capacity: 2, status: 'booked', bookings: [] },
    { id: 'table-3',  number: 'N3',  capacity: 4, status: 'free', bookings: [] },
    { id: 'table-4',  number: 'N4',  capacity: 4, status: 'free', bookings: [] },
    { id: 'table-5',  number: 'N5',  capacity: 2, status: 'free', bookings: [] },
    { id: 'table-6',  number: 'N6',  capacity: 2, status: 'occupied_now', bookings: [] },
    { id: 'table-7',  number: 'N7',  capacity: 4, status: 'booked', bookings: [] },
    { id: 'table-8',  number: 'N8',  capacity: 4, status: 'free', bookings: [] },
    { id: 'table-9',  number: 'N9',  capacity: 2, status: 'free', bookings: [] },
    { id: 'table-10', number: 'N10', capacity: 2, status: 'free', bookings: [] },
    { id: 'table-11', number: 'N11', capacity: 4, status: 'occupied_now', bookings: [] },
    { id: 'table-12', number: 'N12', capacity: 4, status: 'free', bookings: [] },
    { id: 'table-13', number: 'N13', capacity: 2, status: 'free', bookings: [] },
    { id: 'table-14', number: 'N14', capacity: 2, status: 'free', bookings: [] },
    { id: 'table-15', number: 'N15', capacity: 4, status: 'free', bookings: [] },
    { id: 'table-16', number: 'N16', capacity: 4, status: 'free', bookings: [] },
  ])

  const selectedTable = ref(null)
  const showBookingForm = ref(false)
  const showConfirm = ref(false)
  const confirmedBooking = ref(null)

  const bookingDate = ref(new Date())
  const bookingTime = ref(roundToHalfHour(new Date()))

  function setTableStatus(id, status) {
    const table = tables.value.find(t => t.id === id)
    if (table) table.status = status
  }

  function selectTable(table) {
    selectedTable.value = selectedTable.value?.id === table.id ? null : table
  }

  // Добавляет бронь и пересчитывает статус стола
  function addBooking(tableId, booking) {
    const table = tables.value.find(t => t.id === tableId)
    if (!table) return
    table.bookings.push(booking)
    table.status = computeStatus(table.bookings)
    // Обновляем selectedTable, так как это тот же объект
    if (selectedTable.value?.id === tableId) {
      selectedTable.value = table
    }
  }

  return {
    tables,
    selectedTable,
    showBookingForm,
    showConfirm,
    confirmedBooking,
    bookingDate,
    bookingTime,
    setTableStatus,
    selectTable,
    addBooking,
  }
})

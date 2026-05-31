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
  return Math.round(parseFloat(duration) * 60)
}

function bookingStartMs(b) {
  const [h, m] = b.time.split(':').map(Number)
  const d = new Date(b.dateObj)
  d.setHours(h, m, 0, 0)
  return d.getTime()
}

// Вычисляет статус стола на конкретный момент времени (timestamp ms)
function computeStatusAt(bookings, atMs) {
  for (const b of bookings) {
    const start = bookingStartMs(b)
    const durMs = parseDurationMinutes(b.duration) * 60_000
    const end   = durMs === Infinity ? Infinity : start + durMs

    if (atMs >= start && atMs < end) return 'booked'
  }
  return 'free'
}

function filterDateTimeToMs(date, timeStr) {
  const [h, m] = timeStr.split(':').map(Number)
  const d = new Date(date)
  d.setHours(h, m, 0, 0)
  return d.getTime()
}

export const useBookingStore = defineStore('booking', () => {
  const now = new Date()

  const tables = ref([
    { id: 'table-1',  number: 'N1',  capacity: 2, status: 'free',         bookings: [] },
    { id: 'table-2',  number: 'N2',  capacity: 2, status: 'free',         bookings: [] },
    { id: 'table-3',  number: 'N3',  capacity: 4, status: 'free',         bookings: [] },
    { id: 'table-4',  number: 'N4',  capacity: 4, status: 'free',         bookings: [] },
    { id: 'table-5',  number: 'N5',  capacity: 2, status: 'free',         bookings: [] },
    { id: 'table-6',  number: 'N6',  capacity: 2, status: 'free',         bookings: [] },
    { id: 'table-7',  number: 'N7',  capacity: 4, status: 'free',         bookings: [] },
    { id: 'table-8',  number: 'N8',  capacity: 4, status: 'free',         bookings: [] },
    { id: 'table-9',  number: 'N9',  capacity: 2, status: 'free',         bookings: [] },
    { id: 'table-10', number: 'N10', capacity: 2, status: 'free',         bookings: [] },
    { id: 'table-11', number: 'N11', capacity: 4, status: 'free',         bookings: [] },
    { id: 'table-12', number: 'N12', capacity: 4, status: 'free',         bookings: [] },
    { id: 'table-13', number: 'N13', capacity: 2, status: 'free',         bookings: [] },
    { id: 'table-14', number: 'N14', capacity: 2, status: 'free',         bookings: [] },
    { id: 'table-15', number: 'N15', capacity: 4, status: 'free',         bookings: [] },
    { id: 'table-16', number: 'N16', capacity: 4, status: 'free',         bookings: [] },
  ])

  const selectedTable = ref(null)
  const showBookingForm = ref(false)
  const showConfirm = ref(false)
  const confirmedBooking = ref(null)

  // Дата/время для формы бронирования (берётся из фильтра)
  const bookingDate = ref(now)
  const bookingTime = ref(roundToHalfHour(now))

  // Дата/время/гости фильтра — по ним карта показывает статусы
  const filterDate = ref(now)
  const filterTime = ref(roundToHalfHour(now))
  const filterGuests = ref(1)

  function setTableStatus(id, status) {
    const table = tables.value.find(t => t.id === id)
    if (table) table.status = status
  }

  function selectTable(table) {
    selectedTable.value = selectedTable.value?.id === table.id ? null : table
  }

  function addBooking(tableId, booking) {
    const table = tables.value.find(t => t.id === tableId)
    if (!table) return
    table.bookings.push(booking)
    const atMs = filterDateTimeToMs(filterDate.value, filterTime.value)
    const bookingMs = bookingStartMs(booking)
    const durMs = parseDurationMinutes(booking.duration) * 60_000
    const bookingEnd = durMs === Infinity ? Infinity : bookingMs + durMs
    console.log('[addBooking] filterAt:', new Date(atMs))
    console.log('[addBooking] bookingStart:', new Date(bookingMs), 'bookingEnd:', new Date(bookingEnd))
    table.status = computeStatusAt(table.bookings, atMs)
    console.log('[addBooking] computed status:', table.status)
    if (selectedTable.value?.id === tableId) {
      selectedTable.value = table
    }
  }

  // Применяет фильтр — обновляет статусы всех столов на выбранный момент
  function applyFilter(date, time, guests) {
    filterDate.value = date
    filterTime.value = time
    filterGuests.value = guests
    bookingDate.value = date
    bookingTime.value = time
    const atMs = filterDateTimeToMs(date, time)
    for (const table of tables.value) {
      table.status = computeStatusAt(table.bookings, atMs)
    }
    selectedTable.value = null
  }

  return {
    tables,
    selectedTable,
    showBookingForm,
    showConfirm,
    confirmedBooking,
    bookingDate,
    bookingTime,
    filterDate,
    filterTime,
    filterGuests,
    setTableStatus,
    selectTable,
    addBooking,
    applyFilter,
  }
})

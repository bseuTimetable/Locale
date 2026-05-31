import { defineStore } from 'pinia'
import { ref } from 'vue'

function roundToHalfHour(date) {
  const h = date.getHours()
  const m = date.getMinutes() >= 30 ? 30 : 0
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export const useBookingStore = defineStore('booking', () => {
  const tables = ref([
    { id: 'table-1',  number: 'N1',  capacity: 2, status: 'free' },
    { id: 'table-2',  number: 'N2',  capacity: 2, status: 'booked' },
    { id: 'table-3',  number: 'N3',  capacity: 4, status: 'free' },
    { id: 'table-4',  number: 'N4',  capacity: 4, status: 'free' },
    { id: 'table-5',  number: 'N5',  capacity: 2, status: 'free' },
    { id: 'table-6',  number: 'N6',  capacity: 2, status: 'occupied_now' },
    { id: 'table-7',  number: 'N7',  capacity: 4, status: 'booked' },
    { id: 'table-8',  number: 'N8',  capacity: 4, status: 'free' },
    { id: 'table-9',  number: 'N9',  capacity: 2, status: 'free' },
    { id: 'table-10', number: 'N10', capacity: 2, status: 'free' },
    { id: 'table-11', number: 'N11', capacity: 4, status: 'occupied_now' },
    { id: 'table-12', number: 'N12', capacity: 4, status: 'free' },
    { id: 'table-13', number: 'N13', capacity: 2, status: 'free' },
    { id: 'table-14', number: 'N14', capacity: 2, status: 'free' },
    { id: 'table-15', number: 'N15', capacity: 4, status: 'free' },
    { id: 'table-16', number: 'N16', capacity: 4, status: 'free' },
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

  return { tables, selectedTable, showBookingForm, showConfirm, confirmedBooking, bookingDate, bookingTime, setTableStatus, selectTable }
})

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { formatBookingDate } from '@/utils/booking'
import {
  DESIGN_BOUNDS,
  MAP_CANVAS_BOUNDS,
  MAX_TABLE_CAPACITY,
  MIN_TABLE_CAPACITY,
  clampMarkerPosition,
  clampPosition,
  createDefaultOrientationMarkers,
  defaultPositionForIndex,
  defaultPositionForNewMarker,
  defaultPositionForNewTable,
  gridCellToPosition,
  isValidGridCoord,
  isValidStoredMarkerXY,
  isValidStoredXY,
  isValidTableCapacity,
  normalizeTableCapacity,
} from '@/utils/tableLayout'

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

function computeStatusAt(bookings, atMs) {
  for (const b of bookings) {
    const start = bookingStartMs(b)
    const durMs = parseDurationMinutes(b.duration) * 60_000
    const end = durMs === Infinity ? Infinity : start + durMs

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

const TABLES_STORAGE_KEY = 'locale-tables'
const LAYOUT_STORAGE_KEY = 'locale-table-layout'
const ORIENTATION_MARKERS_STORAGE_KEY = 'locale-orientation-markers'

const DEFAULT_TABLES = [
  { id: 'table-1',  number: 'N1',  capacity: 2 },
  { id: 'table-2',  number: 'N2',  capacity: 2 },
  { id: 'table-3',  number: 'N3',  capacity: 4 },
  { id: 'table-4',  number: 'N4',  capacity: 4 },
  { id: 'table-5',  number: 'N5',  capacity: 2 },
  { id: 'table-6',  number: 'N6',  capacity: 2 },
  { id: 'table-7',  number: 'N7',  capacity: 4 },
  { id: 'table-8',  number: 'N8',  capacity: 4 },
  { id: 'table-9',  number: 'N9',  capacity: 2 },
  { id: 'table-10', number: 'N10', capacity: 2 },
  { id: 'table-11', number: 'N11', capacity: 4 },
  { id: 'table-12', number: 'N12', capacity: 4 },
  { id: 'table-13', number: 'N13', capacity: 2 },
  { id: 'table-14', number: 'N14', capacity: 2 },
  { id: 'table-15', number: 'N15', capacity: 4 },
  { id: 'table-16', number: 'N16', capacity: 4 },
]

function hydrateTable(def) {
  const occupiedNow = Boolean(def.occupiedNow)
  return {
    id: def.id,
    number: def.number,
    capacity: def.capacity,
    x: def.x,
    y: def.y,
    occupiedNow,
    status: occupiedNow ? 'occupied_now' : 'free',
    bookings: [],
  }
}

function createDefaultTables() {
  return DEFAULT_TABLES.map((def, index) =>
    hydrateTable({
      ...def,
      ...defaultPositionForIndex(index, DESIGN_BOUNDS),
    })
  )
}

function parseEntryPosition(entry, bounds) {
  if (!entry || typeof entry !== 'object') return null

  if (isValidStoredXY(entry.x, entry.y, bounds)) {
    return { x: entry.x, y: entry.y }
  }

  if (isValidGridCoord(entry.gridRow) && isValidGridCoord(entry.gridCol)) {
    return gridCellToPosition(entry.gridRow, entry.gridCol, bounds)
  }

  return null
}

function parseStoredTableEntry(entry, bounds) {
  if (!entry || typeof entry !== 'object') return null
  if (typeof entry.id !== 'string' || !entry.id) return null
  if (typeof entry.number !== 'string' || !entry.number.trim()) return null
  if (!isValidTableCapacity(entry.capacity)) return null
  if (!isValidStoredXY(entry.x, entry.y, bounds)) return null

  return {
    id: entry.id,
    number: entry.number.trim(),
    capacity: entry.capacity,
    x: entry.x,
    y: entry.y,
    occupiedNow: entry.occupiedNow === true,
  }
}

function parseStoredTables(raw, bounds = DESIGN_BOUNDS) {
  if (!Array.isArray(raw) || raw.length === 0) return null

  const parsed = []
  const ids = new Set()
  const numbers = new Set()

  for (const entry of raw) {
    const def = parseStoredTableEntry(entry, bounds)
    if (!def) return null
    if (ids.has(def.id) || numbers.has(def.number)) return null
    ids.add(def.id)
    numbers.add(def.number)
    parsed.push(hydrateTable(def))
  }

  return parsed
}

function migrateFromLegacyLayout(bounds = DESIGN_BOUNDS) {
  const tables = createDefaultTables()

  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY)
    if (!raw) return tables

    const layout = JSON.parse(raw)
    if (!layout || typeof layout !== 'object') return tables

    for (const table of tables) {
      const pos = parseEntryPosition(layout[table.id], bounds)
      if (pos) {
        table.x = pos.x
        table.y = pos.y
      }
    }
  } catch {
    // ignore corrupt legacy layout
  }

  return tables
}

function loadTablesFromStorage() {
  try {
    const raw = localStorage.getItem(TABLES_STORAGE_KEY)
    if (raw) {
      const stored = parseStoredTables(JSON.parse(raw))
      if (stored) return stored
    }
  } catch {
    // fall through to migration / defaults
  }

  return migrateFromLegacyLayout()
}

function parseStoredOrientationMarker(entry, bounds = MAP_CANVAS_BOUNDS) {
  if (!entry || typeof entry !== 'object') return null
  if (typeof entry.id !== 'string' || !entry.id) return null
  if (typeof entry.label !== 'string' || !entry.label.trim()) return null
  const vertical = entry.vertical === true
  if (!isValidStoredMarkerXY(entry.x, entry.y, bounds, vertical)) return null

  return {
    id: entry.id,
    label: entry.label.trim(),
    x: entry.x,
    y: entry.y,
    vertical,
  }
}

function parseStoredOrientationMarkers(raw, bounds = MAP_CANVAS_BOUNDS) {
  if (!Array.isArray(raw)) return null

  const parsed = []
  const ids = new Set()

  for (const entry of raw) {
    const marker = parseStoredOrientationMarker(entry, bounds)
    if (!marker) return null
    if (ids.has(marker.id)) return null
    ids.add(marker.id)
    parsed.push(marker)
  }

  return parsed
}

function loadOrientationMarkersFromStorage() {
  try {
    const raw = localStorage.getItem(ORIENTATION_MARKERS_STORAGE_KEY)
    if (raw) {
      const stored = parseStoredOrientationMarkers(JSON.parse(raw))
      if (stored) return stored
    }
  } catch {
    // fall through to defaults
  }
  return createDefaultOrientationMarkers()
}

export const useBookingStore = defineStore('booking', () => {
  const now = new Date()

  const tables = ref(loadTablesFromStorage())
  const orientationMarkers = ref(loadOrientationMarkersFromStorage())

  const selectedTable = ref(null)
  const showBookingForm = ref(false)
  const showConfirm = ref(false)
  const confirmedBooking = ref(null)

  const editingBookingId = ref(null)
  const showAdminEditModal = ref(false)
  const showAdminDeleteConfirm = ref(false)
  const bookingToDelete = ref(null)

  const showAdminAddTableModal = ref(false)
  const showAdminEditTableModal = ref(false)
  const showAdminDeleteTableConfirm = ref(false)
  const tableToDelete = ref(null)
  const tableToEdit = ref(null)
  const adminTableNotice = ref(null)

  const showAdminAddOrientationModal = ref(false)
  const showAdminEditOrientationModal = ref(false)
  const showAdminDeleteOrientationConfirm = ref(false)
  const orientationToEdit = ref(null)
  const orientationToDelete = ref(null)

  const bookingDate = ref(now)
  const bookingTime = ref(roundToHalfHour(now))

  const filterDate = ref(now)
  const filterTime = ref(roundToHalfHour(now))
  const filterGuests = ref(1)

  const allBookings = computed(() =>
    tables.value
      .flatMap(t =>
        t.bookings.map(b => ({ ...b, tableNumber: t.number, tableId: t.id }))
      )
      .sort((a, b) => bookingStartMs(b) - bookingStartMs(a))
  )

  function recalculateAllTableStatuses() {
    const atMs = filterDateTimeToMs(filterDate.value, filterTime.value)
    for (const table of tables.value) {
      if (table.occupiedNow) {
        table.status = 'occupied_now'
        continue
      }
      table.status = computeStatusAt(table.bookings, atMs)
    }
  }

  function findBookingById(bookingId) {
    for (const table of tables.value) {
      const index = table.bookings.findIndex(b => b.id === bookingId)
      if (index !== -1) {
        return { table, index, booking: table.bookings[index] }
      }
    }
    return null
  }

  function closeAdminOrientationModals() {
    showAdminAddOrientationModal.value = false
    showAdminEditOrientationModal.value = false
    showAdminDeleteOrientationConfirm.value = false
    orientationToEdit.value = null
    orientationToDelete.value = null
  }

  function closeAdminTableModals() {
    showAdminAddTableModal.value = false
    showAdminEditTableModal.value = false
    showAdminDeleteTableConfirm.value = false
    tableToDelete.value = null
    tableToEdit.value = null
    closeAdminOrientationModals()
  }

  function closeAdminModals() {
    editingBookingId.value = null
    showAdminEditModal.value = false
    showAdminDeleteConfirm.value = false
    bookingToDelete.value = null
    closeAdminTableModals()
  }

  function openAdminEdit(bookingId) {
    editingBookingId.value = bookingId
    showAdminEditModal.value = true
    showAdminDeleteConfirm.value = false
    bookingToDelete.value = null
    closeAdminTableModals()
  }

  function openAdminDelete(booking) {
    bookingToDelete.value = booking
    showAdminDeleteConfirm.value = true
    showAdminEditModal.value = false
    editingBookingId.value = null
    closeAdminTableModals()
  }

  function setTableOccupiedNow(tableId) {
    const table = tables.value.find(t => t.id === tableId)
    if (!table) return
    table.occupiedNow = true
    table.status = 'occupied_now'
    saveTables()
  }

  function clearTableOccupiedNow(tableId) {
    const table = tables.value.find(t => t.id === tableId)
    if (!table) return
    table.occupiedNow = false
    recalculateAllTableStatuses()
    saveTables()
  }

  function selectTable(table) {
    if (showBookingForm.value || showConfirm.value) return
    selectedTable.value = selectedTable.value?.id === table.id ? null : table
  }

  function addBooking(tableId, booking) {
    const table = tables.value.find(t => t.id === tableId)
    if (!table) return
    table.bookings.push({ ...booking, id: crypto.randomUUID() })
    recalculateAllTableStatuses()
    if (selectedTable.value?.id === tableId) {
      selectedTable.value = null
    }
  }

  function deleteBooking(bookingId) {
    const found = findBookingById(bookingId)
    if (!found) return
    found.table.bookings.splice(found.index, 1)
    recalculateAllTableStatuses()
    if (editingBookingId.value === bookingId) {
      closeAdminModals()
    } else {
      showAdminDeleteConfirm.value = false
      bookingToDelete.value = null
    }
  }

  function updateBooking(bookingId, payload) {
    const found = findBookingById(bookingId)
    if (!found) return

    const updated = {
      ...found.booking,
      tableId: payload.tableId,
      dateObj: new Date(payload.dateObj),
      time: payload.time,
      duration: payload.duration,
      guests: payload.guests,
      name: payload.name,
      phone: payload.phone,
      date: formatBookingDate(payload.dateObj),
    }

    if (payload.tableId !== found.table.id) {
      found.table.bookings.splice(found.index, 1)
      const newTable = tables.value.find(t => t.id === payload.tableId)
      if (!newTable) return
      newTable.bookings.push(updated)
    } else {
      found.table.bookings[found.index] = updated
    }

    recalculateAllTableStatuses()
    closeAdminModals()
  }

  function applyFilter(date, time, guests) {
    filterDate.value = date
    filterTime.value = time
    filterGuests.value = guests
    bookingDate.value = date
    bookingTime.value = time
    recalculateAllTableStatuses()
    selectedTable.value = null
  }

  function saveTables() {
    const data = tables.value.map(t => ({
      id: t.id,
      number: t.number,
      capacity: t.capacity,
      x: t.x,
      y: t.y,
      occupiedNow: Boolean(t.occupiedNow),
    }))
    try {
      localStorage.setItem(TABLES_STORAGE_KEY, JSON.stringify(data))
    } catch {
      // ignore quota / private mode errors
    }
  }

  function setTablePosition(tableId, x, y, bounds = DESIGN_BOUNDS) {
    const table = tables.value.find(t => t.id === tableId)
    if (!table) return
    const pos = clampPosition(x, y, bounds)
    table.x = pos.x
    table.y = pos.y
    saveTables()
  }

  function isTableNumberTaken(number, excludeId = null) {
    const trimmed = number.trim()
    return tables.value.some(t => t.number === trimmed && t.id !== excludeId)
  }

  function suggestNextTableNumber() {
    let max = 0
    for (const table of tables.value) {
      const match = table.number.match(/^N(\d+)$/i)
      if (match) max = Math.max(max, parseInt(match[1], 10))
    }
    return `N${max + 1}`
  }

  function validateTableFields(number, capacity, excludeId = null) {
    const trimmed = number.trim()
    if (!trimmed) {
      return { ok: false, error: 'Укажите номер стола' }
    }
    if (isTableNumberTaken(trimmed, excludeId)) {
      return { ok: false, error: 'Стол с таким номером уже существует' }
    }
    const cap = normalizeTableCapacity(capacity)
    if (cap === null) {
      return {
        ok: false,
        error: `Вместимость от ${MIN_TABLE_CAPACITY} до ${MAX_TABLE_CAPACITY} гостей`,
      }
    }
    return { ok: true, number: trimmed, capacity: cap }
  }

  function addTable({ number, capacity }) {
    const validation = validateTableFields(number, capacity)
    if (!validation.ok) return validation

    const pos = defaultPositionForNewTable(DESIGN_BOUNDS)
    tables.value.push(
      hydrateTable({
        id: crypto.randomUUID(),
        number: validation.number,
        capacity: validation.capacity,
        x: pos.x,
        y: pos.y,
      })
    )
    saveTables()
    recalculateAllTableStatuses()
    return { ok: true }
  }

  function removeTable(tableId) {
    if (tables.value.length <= 1) {
      return { ok: false, error: 'Нельзя удалить последний стол' }
    }

    tables.value = tables.value.filter(t => t.id !== tableId)
    if (selectedTable.value?.id === tableId) {
      selectedTable.value = null
    }
    saveTables()
    recalculateAllTableStatuses()
    return { ok: true }
  }

  function openAdminDeleteTable(table) {
    adminTableNotice.value = null
    if (tables.value.length <= 1) {
      adminTableNotice.value = 'Нельзя удалить последний стол'
      return
    }
    tableToDelete.value = table
    showAdminDeleteTableConfirm.value = true
  }

  function openAdminAddTable() {
    adminTableNotice.value = null
    showAdminAddTableModal.value = true
  }

  function updateTable(tableId, { number, capacity }) {
    const table = tables.value.find(t => t.id === tableId)
    if (!table) {
      return { ok: false, error: 'Стол не найден' }
    }

    const validation = validateTableFields(number, capacity, tableId)
    if (!validation.ok) return validation

    table.number = validation.number
    table.capacity = validation.capacity
    saveTables()
    recalculateAllTableStatuses()
    return { ok: true }
  }

  function openAdminEditTable(table) {
    adminTableNotice.value = null
    tableToEdit.value = table
    showAdminEditTableModal.value = true
  }

  function saveOrientationMarkers() {
    const data = orientationMarkers.value.map(m => ({
      id: m.id,
      label: m.label,
      x: m.x,
      y: m.y,
      vertical: Boolean(m.vertical),
    }))
    try {
      localStorage.setItem(ORIENTATION_MARKERS_STORAGE_KEY, JSON.stringify(data))
    } catch {
      // ignore quota / private mode errors
    }
  }

  function validateOrientationLabel(label) {
    const trimmed = label.trim()
    if (!trimmed) {
      return { ok: false, error: 'Укажите название метки' }
    }
    return { ok: true, label: trimmed }
  }

  function setOrientationMarkerPosition(markerId, x, y, bounds = MAP_CANVAS_BOUNDS) {
    const marker = orientationMarkers.value.find(m => m.id === markerId)
    if (!marker) return
    const pos = clampMarkerPosition(x, y, bounds, marker.vertical)
    marker.x = pos.x
    marker.y = pos.y
    saveOrientationMarkers()
  }

  function addOrientationMarker({ label, vertical }) {
    const validation = validateOrientationLabel(label)
    if (!validation.ok) return validation

    const pos = defaultPositionForNewMarker(MAP_CANVAS_BOUNDS, vertical)
    orientationMarkers.value.push({
      id: crypto.randomUUID(),
      label: validation.label,
      x: pos.x,
      y: pos.y,
      vertical: Boolean(vertical),
    })
    saveOrientationMarkers()
    return { ok: true }
  }

  function updateOrientationMarker(markerId, { label, vertical }) {
    const marker = orientationMarkers.value.find(m => m.id === markerId)
    if (!marker) {
      return { ok: false, error: 'Метка не найдена' }
    }

    const validation = validateOrientationLabel(label)
    if (!validation.ok) return validation

    marker.label = validation.label
    marker.vertical = Boolean(vertical)
    const pos = clampMarkerPosition(marker.x, marker.y, MAP_CANVAS_BOUNDS, marker.vertical)
    marker.x = pos.x
    marker.y = pos.y
    saveOrientationMarkers()
    return { ok: true }
  }

  function removeOrientationMarker(markerId) {
    orientationMarkers.value = orientationMarkers.value.filter(m => m.id !== markerId)
    saveOrientationMarkers()
    return { ok: true }
  }

  function openAdminAddOrientation() {
    adminTableNotice.value = null
    showAdminAddOrientationModal.value = true
  }

  function openAdminEditOrientation(marker) {
    adminTableNotice.value = null
    orientationToEdit.value = marker
    showAdminEditOrientationModal.value = true
  }

  function openAdminDeleteOrientation(marker) {
    adminTableNotice.value = null
    orientationToDelete.value = marker
    showAdminDeleteOrientationConfirm.value = true
  }

  recalculateAllTableStatuses()

  return {
    tables,
    orientationMarkers,
    allBookings,
    selectedTable,
    showBookingForm,
    showConfirm,
    confirmedBooking,
    editingBookingId,
    showAdminEditModal,
    showAdminDeleteConfirm,
    bookingToDelete,
    showAdminAddTableModal,
    showAdminEditTableModal,
    showAdminDeleteTableConfirm,
    tableToDelete,
    tableToEdit,
    adminTableNotice,
    showAdminAddOrientationModal,
    showAdminEditOrientationModal,
    showAdminDeleteOrientationConfirm,
    orientationToEdit,
    orientationToDelete,
    bookingDate,
    bookingTime,
    filterDate,
    filterTime,
    filterGuests,
    setTableOccupiedNow,
    clearTableOccupiedNow,
    selectTable,
    addBooking,
    deleteBooking,
    updateBooking,
    findBookingById,
    applyFilter,
    openAdminEdit,
    openAdminDelete,
    closeAdminModals,
    closeAdminTableModals,
    setTablePosition,
    saveTables,
    addTable,
    updateTable,
    removeTable,
    openAdminDeleteTable,
    openAdminEditTable,
    openAdminAddTable,
    suggestNextTableNumber,
    isTableNumberTaken,
    saveOrientationMarkers,
    setOrientationMarkerPosition,
    addOrientationMarker,
    updateOrientationMarker,
    removeOrientationMarker,
    openAdminAddOrientation,
    openAdminEditOrientation,
    openAdminDeleteOrientation,
    closeAdminOrientationModals,
  }
})

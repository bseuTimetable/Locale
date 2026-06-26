export const SNAP_STEP = 10
export const TABLE_WIDTH = 80
export const TABLE_HEIGHT = 44
export const MIN_TABLE_CAPACITY = 1
export const MAX_TABLE_CAPACITY = 8

export function isValidTableCapacity(capacity) {
  const cap = Number(capacity)
  return Number.isInteger(cap) && cap >= MIN_TABLE_CAPACITY && cap <= MAX_TABLE_CAPACITY
}

export function normalizeTableCapacity(capacity) {
  const cap = Math.round(Number(capacity))
  if (!isValidTableCapacity(cap)) return null
  return cap
}

/** Hall inner area at design size (800×512 minus p-8 padding). */
export const DESIGN_BOUNDS = { width: 736, height: 448 }

/** Hall outer box size (gray area on the map). */
export const HALL_SHELL_WIDTH = 800
export const HALL_SHELL_HEIGHT = 512

/** White canvas padding around the hall for orientation markers. */
export const MAP_MARGIN_X = 88
export const MAP_MARGIN_TOP = 56
export const MAP_MARGIN_BOTTOM = 56

/**
 * Full map canvas — white area around the hall for labels (windows, entrance, etc.).
 */
export const MAP_CANVAS_BOUNDS = {
  width: HALL_SHELL_WIDTH + MAP_MARGIN_X * 2,
  height: MAP_MARGIN_TOP + HALL_SHELL_HEIGHT + MAP_MARGIN_BOTTOM,
}

/** Hall border box inside the map canvas. */
export const HALL_SHELL = {
  left: MAP_MARGIN_X,
  top: MAP_MARGIN_TOP,
  width: HALL_SHELL_WIDTH,
  height: HALL_SHELL_HEIGHT,
}

export const MARKER_WIDTH = 80
export const MARKER_HEIGHT = 32
export const MARKER_VERTICAL_WIDTH = 36
export const MARKER_VERTICAL_HEIGHT = 72

export function getMarkerSize(vertical = false) {
  return vertical
    ? { width: MARKER_VERTICAL_WIDTH, height: MARKER_VERTICAL_HEIGHT }
    : { width: MARKER_WIDTH, height: MARKER_HEIGHT }
}

export function clampMarkerPosition(x, y, bounds, vertical = false) {
  const { width, height } = getMarkerSize(vertical)
  const maxX = bounds.width - width
  const maxY = bounds.height - height
  return {
    x: snapCoord(Math.max(0, Math.min(x, maxX))),
    y: snapCoord(Math.max(0, Math.min(y, maxY))),
  }
}

export function defaultPositionForNewMarker(bounds = MAP_CANVAS_BOUNDS, vertical = false) {
  const { width, height } = getMarkerSize(vertical)
  return clampMarkerPosition(
    Math.round((bounds.width - width) / 2),
    Math.round((bounds.height - height) / 2),
    bounds,
    vertical,
  )
}

export function isValidStoredMarkerXY(x, y, bounds, vertical = false) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false
  if (x % SNAP_STEP !== 0 || y % SNAP_STEP !== 0) return false
  const { width, height } = getMarkerSize(vertical)
  const maxX = bounds.width - width
  const maxY = bounds.height - height
  return x >= 0 && y >= 0 && x <= maxX && y <= maxY
}

export function createDefaultOrientationMarkers() {
  const hallLeft = HALL_SHELL.left
  const hallWidth = HALL_SHELL.width
  const defaults = [
    { label: 'Окно', x: hallLeft + 40, y: 16, vertical: false },
    { label: 'Окно', x: hallLeft + Math.round(hallWidth * 0.28), y: 16, vertical: false },
    { label: 'Окно', x: hallLeft + Math.round(hallWidth * 0.52), y: 16, vertical: false },
    { label: 'Окно', x: hallLeft + Math.round(hallWidth * 0.76), y: 16, vertical: false },
    { label: 'Окно', x: 16, y: HALL_SHELL.top + 80, vertical: true },
    { label: 'Окно', x: 16, y: HALL_SHELL.top + 320, vertical: true },
    {
      label: 'Вход',
      x: hallLeft + Math.round((hallWidth - MARKER_WIDTH) / 2),
      y: HALL_SHELL.top + HALL_SHELL.height + 20,
      vertical: false,
    },
  ]
  return defaults.map(def => ({
    id: crypto.randomUUID(),
    ...def,
  }))
}

export function snapCoord(value) {
  return Math.round(value / SNAP_STEP) * SNAP_STEP
}

export function clampPosition(x, y, bounds) {
  const maxX = bounds.width - TABLE_WIDTH
  const maxY = bounds.height - TABLE_HEIGHT
  return {
    x: snapCoord(Math.max(0, Math.min(x, maxX))),
    y: snapCoord(Math.max(0, Math.min(y, maxY))),
  }
}

export function defaultPositionForIndex(index, bounds) {
  const col = index % 4
  const row = Math.floor(index / 4)
  const maxX = bounds.width - TABLE_WIDTH
  const maxY = bounds.height - TABLE_HEIGHT
  return clampPosition(
    Math.round((col / 3) * maxX),
    Math.round((row / 3) * maxY),
    bounds,
  )
}

export function gridCellToPosition(gridRow, gridCol, bounds) {
  return defaultPositionForIndex((gridRow - 1) * 4 + (gridCol - 1), bounds)
}

export function defaultPositionForNewTable(bounds) {
  return clampPosition(
    (bounds.width - TABLE_WIDTH) / 2,
    (bounds.height - TABLE_HEIGHT) / 2,
    bounds,
  )
}

export function isValidStoredXY(x, y, bounds) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false
  if (x % SNAP_STEP !== 0 || y % SNAP_STEP !== 0) return false
  const maxX = bounds.width - TABLE_WIDTH
  const maxY = bounds.height - TABLE_HEIGHT
  return x >= 0 && y >= 0 && x <= maxX && y <= maxY
}

export function isValidGridCoord(n) {
  return Number.isInteger(n) && n >= 1 && n <= 4
}

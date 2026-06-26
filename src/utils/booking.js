export const DURATIONS = ['30 мин', '1 ч', '1.5 ч', '2 ч', '2.5 ч', '3 ч']

export function formatBookingDate(dateObj) {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj)
}

export function generateTimeSlots() {
  return Array.from({ length: 48 }, (_, i) => {
    const h = Math.floor(i / 2)
    const m = i % 2 === 0 ? '00' : '30'
    return `${String(h).padStart(2, '0')}:${m}`
  })
}

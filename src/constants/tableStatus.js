/** Table status colors — harmonized with Locale accent #0FBB76 */
export const TABLE_STATUS = {
  free: {
    bg: '#0FBB76',
    label: 'Свободен',
    class: 'locale-table-free',
  },
  booked: {
    bg: '#E25D6A',
    label: 'Забронирован',
    class: 'locale-table-booked',
  },
  occupied_now: {
    bg: '#F59E0B',
    label: 'Занят сейчас',
    class: 'locale-table-busy',
  },
}

export function tableStatusClass(status) {
  return TABLE_STATUS[status]?.class ?? 'locale-table-free'
}

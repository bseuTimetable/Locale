<script setup>
import { useBookingStore } from '@/stores/bookingStore'
import TableMap from './TableMap.vue'

const store = useBookingStore()
</script>

<template>
  <div class="space-y-10">
    <section class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-bold text-locale-text">Расположение столов</h1>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="px-4 py-2 text-sm font-semibold text-locale-accent border border-locale-accent rounded-xl hover:bg-locale-accent-muted transition-colors cursor-pointer"
            @click="store.openAdminAddOrientation()"
          >
            Добавить метку
          </button>
          <button
            type="button"
            class="px-4 py-2 text-sm font-semibold text-locale-accent border border-locale-accent rounded-xl hover:bg-locale-accent-muted transition-colors cursor-pointer"
            @click="store.openAdminAddTable()"
          >
            Добавить стол
          </button>
        </div>
      </div>
      <p
        v-if="store.adminTableNotice"
        class="text-sm text-locale-booked"
      >
        {{ store.adminTableNotice }}
      </p>
      <TableMap layout-edit />
    </section>

    <section class="space-y-4">
      <h1 class="text-2xl font-bold text-locale-text">Все бронирования</h1>

    <div
      v-if="store.allBookings.length === 0"
      class="locale-card-flat px-6 py-12 text-center text-locale-text-muted"
    >
      Пока нет бронирований
    </div>

    <div v-else class="locale-card-flat overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead>
            <tr class="border-b border-locale-border bg-locale-surface-2">
              <th class="px-4 py-3 font-semibold text-locale-text-muted whitespace-nowrap">Стол</th>
              <th class="px-4 py-3 font-semibold text-locale-text-muted whitespace-nowrap">Дата</th>
              <th class="px-4 py-3 font-semibold text-locale-text-muted whitespace-nowrap">Время</th>
              <th class="px-4 py-3 font-semibold text-locale-text-muted whitespace-nowrap">Продолжительность</th>
              <th class="px-4 py-3 font-semibold text-locale-text-muted whitespace-nowrap">Гости</th>
              <th class="px-4 py-3 font-semibold text-locale-text-muted whitespace-nowrap">Имя</th>
              <th class="px-4 py-3 font-semibold text-locale-text-muted whitespace-nowrap">Телефон</th>
              <th class="px-4 py-3 font-semibold text-locale-text-muted whitespace-nowrap">Действия</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="booking in store.allBookings"
              :key="booking.id"
              class="border-b border-locale-border last:border-b-0 hover:bg-locale-surface-2/60"
            >
              <td class="px-4 py-3 font-semibold text-locale-text whitespace-nowrap">{{ booking.tableNumber }}</td>
              <td class="px-4 py-3 text-locale-text whitespace-nowrap">{{ booking.date }}</td>
              <td class="px-4 py-3 text-locale-text whitespace-nowrap">{{ booking.time }}</td>
              <td class="px-4 py-3 text-locale-text whitespace-nowrap">{{ booking.duration }}</td>
              <td class="px-4 py-3 text-locale-text whitespace-nowrap">{{ booking.guests }} чел.</td>
              <td class="px-4 py-3 text-locale-text">{{ booking.name || '—' }}</td>
              <td class="px-4 py-3 text-locale-text whitespace-nowrap">{{ booking.phone || '—' }}</td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    class="px-3 py-1.5 text-xs font-semibold text-locale-accent border border-locale-accent rounded-lg hover:bg-locale-accent-muted transition-colors cursor-pointer"
                    @click="store.openAdminEdit(booking.id)"
                  >
                    Изменить
                  </button>
                  <button
                    type="button"
                    class="px-3 py-1.5 text-xs font-semibold text-locale-booked border border-locale-booked rounded-lg hover:bg-locale-booked-soft transition-colors cursor-pointer"
                    @click="store.openAdminDelete(booking)"
                  >
                    Удалить
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    </section>
  </div>
</template>

<script setup>
import AppHeader from './components/AppHeader.vue'
import BookingFilters from './components/BookingFilters.vue'
import TableMap from './components/TableMap.vue'
import AdminPanel from './components/AdminPanel.vue'
import AdminBookingEditModal from './components/AdminBookingEditModal.vue'
import AdminDeleteConfirmModal from './components/AdminDeleteConfirmModal.vue'
import AdminAddTableModal from './components/AdminAddTableModal.vue'
import AdminEditTableModal from './components/AdminEditTableModal.vue'
import AdminDeleteTableConfirmModal from './components/AdminDeleteTableConfirmModal.vue'
import AdminAddOrientationModal from './components/AdminAddOrientationModal.vue'
import AdminEditOrientationModal from './components/AdminEditOrientationModal.vue'
import AdminDeleteOrientationConfirmModal from './components/AdminDeleteOrientationConfirmModal.vue'
import BookingFormModal from './components/BookingFormModal.vue'
import BookingConfirmModal from './components/BookingConfirmModal.vue'
import { useUiStore } from '@/stores/uiStore'

const ui = useUiStore()
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <AppHeader />

    <main
      v-if="ui.currentView === 'user'"
      class="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-8 lg:py-10"
    >
      <div class="flex flex-col xl:flex-row items-start justify-center gap-8 xl:gap-10">
        <BookingFilters />
        <TableMap />
      </div>
    </main>

    <main
      v-else
      class="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-8 lg:py-10"
    >
      <AdminPanel />
    </main>

    <template v-if="ui.currentView === 'user'">
      <BookingFormModal />
      <BookingConfirmModal />
    </template>

    <template v-if="ui.currentView === 'admin'">
      <AdminBookingEditModal />
      <AdminDeleteConfirmModal />
      <AdminAddTableModal />
      <AdminEditTableModal />
      <AdminDeleteTableConfirmModal />
      <AdminAddOrientationModal />
      <AdminEditOrientationModal />
      <AdminDeleteOrientationConfirmModal />
    </template>
  </div>
</template>

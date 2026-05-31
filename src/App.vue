<script setup>
import BookingFilters from './components/BookingFilters.vue'
import TableMap from './components/TableMap.vue'
import BookingFormModal from './components/BookingFormModal.vue'
</script>

<template>
  <div class="min-h-screen bg-gray-100 flex items-start justify-center gap-6 px-6 py-10">
    <BookingFilters />
    <TableMap />
    <BookingFormModal />
  </div>
</template>

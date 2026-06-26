<script setup>
import { ref } from 'vue'
import { useBookingStore } from '@/stores/bookingStore'
import { TABLE_STATUS, tableStatusClass } from '@/constants/tableStatus'
import {
  clampMarkerPosition,
  clampPosition,
  HALL_SHELL,
  MAP_CANVAS_BOUNDS,
} from '@/utils/tableLayout'
import { useSnapPointerDrag } from '@/composables/useSnapPointerDrag'
import TableDetailsModal from './TableDetailsModal.vue'

const props = defineProps({
  layoutEdit: {
    type: Boolean,
    default: false,
  },
})

const store = useBookingStore()

const popoverStyle = ref({})
const mapCanvasRef = ref(null)
const hallFloorRef = ref(null)

function getHallBounds() {
  const el = hallFloorRef.value
  if (!el) return { width: 736, height: 448 }
  return { width: el.clientWidth, height: el.clientHeight }
}

function getMapBounds() {
  const el = mapCanvasRef.value
  if (!el) return MAP_CANVAS_BOUNDS
  return { width: el.clientWidth, height: el.clientHeight }
}

function clientToHallPosition(clientX, clientY, offsetX, offsetY) {
  const rect = hallFloorRef.value.getBoundingClientRect()
  return clampPosition(
    clientX - rect.left - offsetX,
    clientY - rect.top - offsetY,
    { width: rect.width, height: rect.height },
  )
}

function clientToMarkerPosition(markerId, clientX, clientY, offsetX, offsetY) {
  const marker = store.orientationMarkers.find(m => m.id === markerId)
  const rect = mapCanvasRef.value.getBoundingClientRect()
  return clampMarkerPosition(
    clientX - rect.left - offsetX,
    clientY - rect.top - offsetY,
    { width: rect.width, height: rect.height },
    marker?.vertical ?? false,
  )
}

const tableDrag = useSnapPointerDrag({
  clientToPosition: (_id, clientX, clientY, offsetX, offsetY) =>
    clientToHallPosition(clientX, clientY, offsetX, offsetY),
  onMove(id, x, y) {
    const table = store.tables.find(t => t.id === id)
    if (table) {
      table.x = x
      table.y = y
    }
  },
  onEnd(id, x, y) {
    store.setTablePosition(id, x, y, getHallBounds())
  },
})

const markerDrag = useSnapPointerDrag({
  clientToPosition: clientToMarkerPosition,
  onMove(id, x, y) {
    const marker = store.orientationMarkers.find(m => m.id === id)
    if (marker) {
      marker.x = x
      marker.y = y
    }
  },
  onEnd(id, x, y) {
    store.setOrientationMarkerPosition(id, x, y, getMapBounds())
  },
})

function isSelected(table) {
  return store.selectedTable?.id === table.id
}

function isDisabled(table) {
  return !props.layoutEdit && table.capacity < store.filterGuests
}

function showTablePopover() {
  return (
    !props.layoutEdit
    && store.selectedTable
    && !store.showBookingForm
    && !store.showConfirm
  )
}

function handleTableClick(event, table) {
  if (props.layoutEdit || isDisabled(table)) return
  if (store.showBookingForm || store.showConfirm) return
  const btn = event.currentTarget
  const rect = btn.getBoundingClientRect()

  const CARD_WIDTH = 288
  let left = rect.left + rect.width / 2 - CARD_WIDTH / 2 + window.scrollX
  left = Math.max(8, Math.min(left, window.innerWidth - CARD_WIDTH - 8))

  popoverStyle.value = {
    top: `${rect.top + window.scrollY - 8}px`,
    left: `${left}px`,
    transform: 'translateY(-100%)',
  }

  store.selectTable(table)
}

function markerChipStyle(marker) {
  if (!marker.vertical) return {}
  return {
    writingMode: 'vertical-rl',
    transform: 'rotate(180deg)',
  }
}
</script>

<template>
  <section class="flex flex-col items-center flex-1 min-w-0 select-none">
    <div class="locale-card w-full max-w-[1040px] px-6 py-8 lg:px-8 lg:py-10 overflow-hidden">
      <header class="text-center mb-8 lg:mb-10">
        <p class="text-sm font-medium text-locale-accent uppercase tracking-wider mb-1">
          Карта зала
        </p>
        <h1 class="text-2xl lg:text-3xl font-bold text-locale-text tracking-tight">
          Ресторан «Nizza»
        </h1>
      </header>

      <div class="w-full flex justify-center overflow-x-auto">
        <div
          ref="mapCanvasRef"
          class="relative shrink-0 max-w-full box-border"
          :style="{
            width: `${MAP_CANVAS_BOUNDS.width}px`,
            height: `${MAP_CANVAS_BOUNDS.height}px`,
            maxWidth: '100%',
          }"
        >
        <!-- Hall -->
        <div
          class="absolute box-border rounded-xl bg-locale-surface-2 border border-locale-border p-8"
          :style="{
            left: `${HALL_SHELL.left}px`,
            top: `${HALL_SHELL.top}px`,
            width: `${HALL_SHELL.width}px`,
            height: `${HALL_SHELL.height}px`,
          }"
        >
          <div ref="hallFloorRef" class="relative w-full h-full">
            <div
              v-for="table in store.tables"
              :key="table.id"
              class="absolute w-20 h-11 shrink-0"
              :style="{ left: `${table.x}px`, top: `${table.y}px` }"
            >
              <button
                v-if="layoutEdit"
                type="button"
                class="absolute -top-1.5 -left-1.5 z-20 w-5 h-5 flex items-center justify-center
                       rounded-full bg-locale-surface border border-locale-border text-locale-text-muted
                       text-[10px] leading-none hover:bg-locale-accent-muted hover:text-locale-accent
                       hover:border-locale-accent cursor-pointer shadow-locale-sm"
                aria-label="Редактировать стол"
                @click="store.openAdminEditTable(table)"
                @pointerdown.stop
              >
                ✎
              </button>
              <button
                v-if="layoutEdit && table.status === 'occupied_now'"
                type="button"
                class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-20 px-1.5 h-5 min-w-5 flex items-center justify-center
                       rounded-full bg-locale-surface border border-locale-accent text-locale-accent
                       text-[9px] font-semibold leading-none hover:bg-locale-accent-muted
                       cursor-pointer shadow-locale-sm whitespace-nowrap"
                title="Сделать свободным"
                @click.stop="store.clearTableOccupiedNow(table.id)"
                @pointerdown.stop
              >
                Своб.
              </button>
              <button
                v-else-if="layoutEdit"
                type="button"
                class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-20 px-1.5 h-5 min-w-5 flex items-center justify-center
                       rounded-full bg-locale-surface border border-locale-busy text-locale-busy
                       text-[9px] font-semibold leading-none hover:bg-locale-busy-soft
                       cursor-pointer shadow-locale-sm whitespace-nowrap"
                title="Занят сейчас"
                @click.stop="store.setTableOccupiedNow(table.id)"
                @pointerdown.stop
              >
                Занят
              </button>
              <button
                v-if="layoutEdit"
                type="button"
                class="absolute -top-1.5 -right-1.5 z-20 w-5 h-5 flex items-center justify-center
                       rounded-full bg-locale-surface border border-locale-border text-locale-text-muted
                       text-xs leading-none hover:bg-locale-booked-soft hover:text-locale-booked
                       hover:border-locale-booked cursor-pointer shadow-locale-sm"
                aria-label="Удалить стол"
                @click="store.openAdminDeleteTable(table)"
                @pointerdown.stop
              >
                ×
              </button>
              <button
                type="button"
                class="w-full h-full rounded-lg flex flex-col items-center justify-center
                       gap-0.5 p-1 transition-shadow duration-150 shadow-locale-sm touch-none"
                :class="[
                  tableStatusClass(table.status),
                  layoutEdit
                    ? [
                        'cursor-grab active:cursor-grabbing',
                        tableDrag.draggingId === table.id
                          ? 'z-10 opacity-80 ring-2 ring-locale-accent ring-offset-2 ring-offset-locale-surface-2'
                          : '',
                      ]
                    : [
                        isSelected(table)
                          ? 'z-10 ring-2 ring-locale-text ring-offset-2 ring-offset-locale-surface-2 scale-105'
                          : 'hover:brightness-105',
                        isDisabled(table) ? 'opacity-40 saturate-50 cursor-not-allowed' : 'cursor-pointer',
                      ],
                ]"
                @click="handleTableClick($event, table)"
                @pointerdown="layoutEdit && tableDrag.handlePointerDown($event, table.id)"
              >
                <span class="text-sm font-bold leading-none">
                  {{ table.number }}
                </span>
                <div class="flex flex-wrap justify-center gap-0.5 w-10">
                  <span
                    v-for="seat in table.capacity"
                    :key="seat"
                    class="w-1.5 h-1.5 rounded-full bg-white/85"
                  />
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- Orientation markers -->
        <div
          v-for="marker in store.orientationMarkers"
          :key="marker.id"
          class="absolute z-10"
          :style="{ left: `${marker.x}px`, top: `${marker.y}px` }"
        >
          <button
            v-if="layoutEdit"
            type="button"
            class="absolute -top-1.5 -left-1.5 z-20 w-5 h-5 flex items-center justify-center
                   rounded-full bg-locale-surface border border-locale-border text-locale-text-muted
                   text-[10px] leading-none hover:bg-locale-accent-muted hover:text-locale-accent
                   hover:border-locale-accent cursor-pointer shadow-locale-sm"
            aria-label="Редактировать метку"
            @click="store.openAdminEditOrientation(marker)"
            @pointerdown.stop
          >
            ✎
          </button>
          <button
            v-if="layoutEdit"
            type="button"
            class="absolute -top-1.5 -right-1.5 z-20 w-5 h-5 flex items-center justify-center
                   rounded-full bg-locale-surface border border-locale-border text-locale-text-muted
                   text-xs leading-none hover:bg-locale-booked-soft hover:text-locale-booked
                   hover:border-locale-booked cursor-pointer shadow-locale-sm"
            aria-label="Удалить метку"
            @click="store.openAdminDeleteOrientation(marker)"
            @pointerdown.stop
          >
            ×
          </button>
          <div
            role="button"
            tabindex="0"
            class="locale-chip touch-none"
            :class="[
              marker.vertical ? 'px-2 py-3' : 'px-3 py-1',
              layoutEdit
                ? [
                    'cursor-grab active:cursor-grabbing',
                    markerDrag.draggingId === marker.id
                      ? 'ring-2 ring-locale-accent ring-offset-2 ring-offset-locale-surface-2 opacity-90'
                      : '',
                  ]
                : '',
            ]"
            :style="markerChipStyle(marker)"
            @pointerdown="layoutEdit && markerDrag.handlePointerDown($event, marker.id)"
          >
            {{ marker.label }}
          </div>
        </div>
        </div>
      </div>

      <!-- Легенда -->
      <div
        class="flex flex-wrap justify-center gap-x-8 gap-y-3 mt-10 pt-8
               border-t border-locale-border"
      >
        <div
          v-for="(meta, key) in TABLE_STATUS"
          :key="key"
          class="flex items-center gap-2.5"
        >
          <span
            class="w-4 h-4 rounded-md shrink-0 shadow-locale-sm"
            :style="{ backgroundColor: meta.bg }"
          />
          <span class="text-sm text-locale-text-secondary">{{ meta.label }}</span>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showTablePopover()"
        class="fixed z-50"
        :style="popoverStyle"
      >
        <div @click.stop>
          <TableDetailsModal />
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="showTablePopover()"
        class="locale-overlay"
        @click="store.selectTable(store.selectedTable)"
      />
    </Teleport>
  </section>
</template>

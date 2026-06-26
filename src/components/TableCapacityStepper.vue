<script setup>
import { MAX_TABLE_CAPACITY, MIN_TABLE_CAPACITY } from '@/utils/tableLayout'

const capacity = defineModel({ type: Number, required: true })

const MIN_CAPACITY = MIN_TABLE_CAPACITY
const MAX_CAPACITY = MAX_TABLE_CAPACITY

function decrement() {
  capacity.value = Math.max(MIN_CAPACITY, capacity.value - 1)
}

function increment() {
  capacity.value = Math.min(MAX_CAPACITY, capacity.value + 1)
}

function guestLabel(n) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'гость'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'гостя'
  return 'гостей'
}
</script>

<template>
  <div class="flex items-center gap-3">
    <button
      type="button"
      class="w-10 h-10 shrink-0 flex items-center justify-center rounded-xl border border-locale-border
             text-lg font-semibold text-locale-text-secondary
             hover:border-locale-border-strong hover:bg-locale-surface-2 transition-colors cursor-pointer
             disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
      :disabled="capacity <= MIN_CAPACITY"
      aria-label="Уменьшить вместимость"
      @click="decrement"
    >
      −
    </button>
    <span class="flex-1 text-center text-sm font-semibold text-locale-text tabular-nums">
      {{ capacity }} {{ guestLabel(capacity) }}
    </span>
    <button
      type="button"
      class="w-10 h-10 shrink-0 flex items-center justify-center rounded-xl border border-locale-border
             text-lg font-semibold text-locale-text-secondary
             hover:border-locale-border-strong hover:bg-locale-surface-2 transition-colors cursor-pointer
             disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
      :disabled="capacity >= MAX_CAPACITY"
      aria-label="Увеличить вместимость"
      @click="increment"
    >
      +
    </button>
  </div>
</template>

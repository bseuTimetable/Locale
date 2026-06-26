<script setup>
import localeLogo from '@/assets/localelogo.svg'
import { useUiStore } from '@/stores/uiStore'

const ui = useUiStore()
</script>

<template>
  <header class="sticky top-0 z-30 w-full h-16 bg-locale-surface border-b border-locale-border shadow-locale-sm">
    <div class="w-full h-full flex items-center justify-between py-[2px] px-6 lg:px-10">
      <div class="w-[140px] shrink-0 hidden sm:block" aria-hidden="true" />

      <img
        :src="localeLogo"
        alt="Locale"
        width="156"
        height="116"
        class="h-11 w-auto object-contain shrink-0"
        decoding="async"
      />

      <div class="flex-1 sm:flex-none sm:w-[200px] flex justify-end">
        <button
          v-if="!ui.isAdmin"
          type="button"
          class="px-3 py-2 text-xs sm:text-sm font-semibold text-locale-accent border border-locale-accent rounded-xl whitespace-nowrap transition-colors duration-150 cursor-pointer hover:bg-locale-accent-muted focus:outline-none focus:ring-2 focus:ring-locale-accent/30"
          @click="ui.setView('admin')"
        >
          Панель администратора
        </button>
        <button
          v-else
          type="button"
          class="px-3 py-2 text-xs sm:text-sm font-semibold text-locale-accent border border-locale-accent rounded-xl whitespace-nowrap transition-colors duration-150 cursor-pointer hover:bg-locale-accent-muted focus:outline-none focus:ring-2 focus:ring-locale-accent/30"
          @click="ui.setView('user')"
        >
          Интерфейс пользователя
        </button>
      </div>
    </div>
  </header>
</template>

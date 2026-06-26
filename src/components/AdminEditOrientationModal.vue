<script setup>
import { ref, watch } from 'vue'
import { useBookingStore } from '@/stores/bookingStore'

const store = useBookingStore()

const label = ref('')
const vertical = ref(false)
const error = ref('')

watch(
  () => store.showAdminEditOrientationModal,
  (open) => {
    if (open && store.orientationToEdit) {
      label.value = store.orientationToEdit.label
      vertical.value = store.orientationToEdit.vertical
      error.value = ''
    }
  }
)

function close() {
  store.closeAdminOrientationModals()
}

function submit() {
  error.value = ''
  if (!store.orientationToEdit?.id) return

  const result = store.updateOrientationMarker(store.orientationToEdit.id, {
    label: label.value,
    vertical: vertical.value,
  })
  if (!result.ok) {
    error.value = result.error
    return
  }
  close()
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="store.showAdminEditOrientationModal && store.orientationToEdit"
        class="locale-overlay z-50 flex items-center justify-center p-4"
        @click.self="close"
      >
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
        >
          <div
            v-if="store.showAdminEditOrientationModal"
            class="locale-card w-full max-w-sm overflow-hidden shadow-locale-lg p-6"
          >
            <h2 class="text-lg font-bold text-locale-text mb-4">Редактировать метку</h2>

            <form class="space-y-4" @submit.prevent="submit">
              <div>
                <label class="block text-sm font-medium text-locale-text-secondary mb-1.5">
                  Название
                </label>
                <input
                  v-model="label"
                  type="text"
                  class="w-full px-3 py-2.5 text-sm rounded-xl border border-locale-border bg-locale-surface text-locale-text focus:outline-none focus:ring-2 focus:ring-locale-accent/30"
                  placeholder="Окно"
                />
              </div>

              <label class="flex items-center gap-2.5 cursor-pointer">
                <input
                  v-model="vertical"
                  type="checkbox"
                  class="w-4 h-4 rounded border-locale-border text-locale-accent focus:ring-locale-accent/30"
                />
                <span class="text-sm text-locale-text">Вертикальная подпись</span>
              </label>

              <p v-if="error" class="text-sm text-locale-booked">
                {{ error }}
              </p>

              <div class="flex gap-3 pt-2">
                <button
                  type="button"
                  class="flex-1 py-3 text-sm font-semibold border border-locale-border rounded-xl text-locale-text-secondary hover:border-locale-border-strong transition-colors cursor-pointer"
                  @click="close"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  class="flex-1 py-3 text-sm font-semibold border border-locale-accent rounded-xl text-locale-accent hover:bg-locale-accent-muted transition-colors cursor-pointer"
                >
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

import { ref, onUnmounted } from 'vue'

/**
 * @param {object} options
 * @param {(id: string, clientX: number, clientY: number, offsetX: number, offsetY: number) => { x: number, y: number }} options.clientToPosition
 * @param {(id: string, x: number, y: number) => void} options.onMove
 * @param {(id: string, x: number, y: number) => void} options.onEnd
 */
export function useSnapPointerDrag({ clientToPosition, onMove, onEnd }) {
  const draggingId = ref(null)
  const dragOffset = ref({ x: 0, y: 0 })

  function handlePointerMove(event) {
    if (!draggingId.value) return
    const pos = clientToPosition(
      draggingId.value,
      event.clientX,
      event.clientY,
      dragOffset.value.x,
      dragOffset.value.y,
    )
    onMove(draggingId.value, pos.x, pos.y)
  }

  function endDrag(event) {
    if (!draggingId.value) return
    const id = draggingId.value
    const pos = clientToPosition(
      id,
      event.clientX,
      event.clientY,
      dragOffset.value.x,
      dragOffset.value.y,
    )
    draggingId.value = null

    document.removeEventListener('pointermove', handlePointerMove)
    document.removeEventListener('pointerup', endDrag)
    document.removeEventListener('pointercancel', endDrag)

    onEnd(id, pos.x, pos.y)
  }

  function handlePointerDown(event, id) {
    event.preventDefault()
    const rect = event.currentTarget.getBoundingClientRect()
    dragOffset.value = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    }
    draggingId.value = id
    event.currentTarget.setPointerCapture(event.pointerId)

    document.addEventListener('pointermove', handlePointerMove)
    document.addEventListener('pointerup', endDrag)
    document.addEventListener('pointercancel', endDrag)
  }

  onUnmounted(() => {
    document.removeEventListener('pointermove', handlePointerMove)
    document.removeEventListener('pointerup', endDrag)
    document.removeEventListener('pointercancel', endDrag)
  })

  return {
    draggingId,
    handlePointerDown,
  }
}

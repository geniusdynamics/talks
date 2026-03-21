import { ref, onMounted } from "vue"

const isDark = ref(true)

export function useDarkMode() {
  function toggle() {
    isDark.value = !isDark.value
    sync()
  }

  function sync() {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", isDark.value)
    }
  }

  onMounted(() => {
    if (typeof window !== "undefined" && isDark.value) {
      isDark.value = window.matchMedia("(prefers-color-scheme: dark)").matches
    }
    sync()
  })

  return { isDark, toggle }
}

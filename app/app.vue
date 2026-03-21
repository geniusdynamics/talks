<template>
  <div class="font-sans antialiased">
    <NuxtPage />
  </div>
</template>

<style>
html {
  font-family: "Inter", system-ui, -apple-system, sans-serif;
  scroll-behavior: smooth;
}

.font-mono {
  font-family: "JetBrains Mono", ui-monospace, monospace !important;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: oklch(0.556 0 0 / 30%);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: oklch(0.556 0 0 / 50%);
}

/* Selection color */
::selection {
  background: oklch(0.65 0.25 280 / 30%);
  color: inherit;
}
</style>

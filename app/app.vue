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
  background: oklch(0.556 0 0 / 20%);
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: oklch(0.556 0 0 / 40%);
}

/* Selection */
::selection {
  background: oklch(0.65 0.25 280 / 25%);
  color: inherit;
}

/* Smooth color transitions on theme change */
html,
html * {
  transition-property: background-color, border-color, color;
  transition-duration: 0ms;
  transition-timing-function: ease;
}
body {
  transition-duration: 200ms;
}
</style>

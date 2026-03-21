<template>
  <NuxtLayout>
    <div class="font-sans antialiased">
      <NuxtPage />
    </div>
  </NuxtLayout>
</template>

<style>
html {
  font-family: "Inter", system-ui, -apple-system, sans-serif;
  scroll-behavior: smooth;
}

.font-mono {
  font-family: "JetBrains Mono", ui-monospace, monospace !important;
}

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

::selection {
  background: oklch(0.65 0.25 280 / 25%);
  color: inherit;
}

body {
  transition-property: background-color, border-color, color;
  transition-duration: 200ms;
  transition-timing-function: ease;
}
</style>

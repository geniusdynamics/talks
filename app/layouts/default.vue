<script setup lang="ts">
const { isDark, toggle } = useDarkMode();
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <!-- Ambient background -->
    <div class="fixed inset-0 pointer-events-none -z-10">
      <div
        class="absolute w-[700px] h-[700px] rounded-full transition-all duration-[3000ms]"
        :class="isDark ? 'bg-violet-600/8' : 'bg-violet-400/6'"
        style="top: -15%; left: -10%; filter: blur(120px)"
      />
      <div
        class="absolute w-[500px] h-[500px] rounded-full transition-all duration-[3000ms]"
        :class="isDark ? 'bg-cyan-500/6' : 'bg-cyan-400/4'"
        style="bottom: -10%; right: -5%; filter: blur(100px)"
      />
      <div
        class="absolute inset-0"
        :class="isDark ? 'opacity-[0.03]' : 'opacity-[0.015]'"
        style="
          background-image:
            linear-gradient(to right, oklch(0.708 0 0) 1px, transparent 1px),
            linear-gradient(to bottom, oklch(0.708 0 0) 1px, transparent 1px);
          background-size: 64px 64px;
        "
      />
    </div>
    <div>
      <!-- Slot for page content (pages own their own header) -->
      <slot :is-dark="isDark" :toggle-dark="toggle" />
    </div>

    <!-- Footer -->
    <footer class="border-t border-border/20">
      <div
        class="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between"
      >
        <div class="flex items-center gap-2.5">
          <div
            class="w-5 h-5 rounded-md bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center"
          >
            <Icon name="lucide:presentation" class="w-2.5 h-2.5 text-white" />
          </div>
          <span class="text-xs text-muted-foreground/50">Talks</span>
        </div>
        <div class="flex items-center gap-4">
          <a
            href="https://github.com/geniusdynamics"
            target="_blank"
            class="text-[11px] text-muted-foreground/30 hover:text-muted-foreground transition-colors font-mono"
          >
            Source
          </a>
          <span class="text-[11px] text-muted-foreground/20 font-mono">
            {{ new Date().getFullYear() }}
          </span>
        </div>
      </div>
    </footer>
  </div>
</template>

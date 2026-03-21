<script setup lang="ts">
import { ref, onMounted } from "vue"

const isLoaded = ref(false)

onMounted(() => {
  setTimeout(() => {
    isLoaded.value = true
  }, 100)
})
</script>

<template>
  <div class="min-h-screen bg-background text-foreground flex items-center justify-center overflow-hidden">
    <!-- Ambient background -->
    <div class="fixed inset-0 -z-10">
      <div
        class="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-violet-600/8 blur-[120px]"
      />
      <div
        class="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-600/8 blur-[120px]"
      />
      <div
        class="absolute inset-0 opacity-[0.03]"
        style="
          background-image: linear-gradient(
              to right,
              oklch(0.708 0 0) 1px,
              transparent 1px
            ),
            linear-gradient(
              to bottom,
              oklch(0.708 0 0) 1px,
              transparent 1px
            );
          background-size: 60px 60px;
        "
      />
    </div>

    <div class="text-center px-6">
      <!-- Logo -->
      <div
        class="w-16 h-16 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-violet-600/20 transition-all duration-700"
        :class="isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-90'"
      >
        <Icon name="lucide:presentation" class="w-8 h-8 text-white" />
      </div>

      <!-- Title -->
      <h1
        class="text-5xl md:text-7xl font-bold tracking-tighter transition-all duration-1000"
        :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
      >
        <span
          class="bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent"
        >
          Talks
        </span>
      </h1>

      <p
        class="mt-4 text-muted-foreground max-w-md mx-auto font-light transition-all duration-700 delay-300"
        :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
      >
        Developer presentations and conference decks
      </p>

      <!-- CTA -->
      <div
        class="mt-10 transition-all duration-700 delay-500"
        :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
      >
        <NuxtLink
          to="/talks"
          class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Browse Talks
          <Icon name="lucide:arrow-right" class="w-4 h-4" />
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

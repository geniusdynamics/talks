<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";

const isLoaded = ref(false);
const mouseX = ref(0);
const mouseY = ref(0);

onMounted(() => {
  setTimeout(() => {
    isLoaded.value = true;
  }, 80);
  window.addEventListener("mousemove", handleMouse);
});

onUnmounted(() => {
  window.removeEventListener("mousemove", handleMouse);
});

function handleMouse(e: MouseEvent) {
  mouseX.value = e.clientX;
  mouseY.value = e.clientY;
}
</script>

<template>
  <NuxtLayout>
    <template #default="{ isDark, toggleDark }">
      <!-- Mouse-following orbs -->
      <div class="fixed inset-0 pointer-events-none -z-10">
        <div
          class="absolute w-[800px] h-[800px] rounded-full transition-all duration-[2000ms] ease-out"
          :class="isDark ? 'bg-violet-600/10' : 'bg-violet-600/5'"
          :style="{
            left: `${mouseX * 0.02 - 10}%`,
            top: `${mouseY * 0.02 - 20}%`,
            filter: 'blur(120px)',
          }"
        />
        <div
          class="absolute w-[600px] h-[600px] rounded-full transition-all duration-[2500ms] ease-out"
          :class="isDark ? 'bg-cyan-500/8' : 'bg-cyan-500/5'"
          :style="{
            right: `${mouseX * 0.01 - 5}%`,
            bottom: `${mouseY * 0.01 - 10}%`,
            filter: 'blur(100px)',
          }"
        />

        <!-- Floating shapes -->
        <svg
          class="absolute top-[15%] left-[10%] w-4 h-4 animate-float-slow"
          viewBox="0 0 16 16"
        >
          <rect
            width="16"
            height="16"
            rx="2"
            fill="currentColor"
            class="text-foreground/10"
          />
        </svg>
        <svg
          class="absolute top-[25%] right-[15%] w-6 h-6 animate-float-medium"
          viewBox="0 0 24 24"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            fill="none"
            stroke="currentColor"
            stroke-width="1"
            class="text-foreground/8"
          />
        </svg>
        <svg
          class="absolute bottom-[20%] left-[20%] w-5 h-5 animate-float-fast"
          viewBox="0 0 20 20"
        >
          <polygon
            points="10,0 20,20 0,20"
            fill="currentColor"
            class="text-foreground/8"
          />
        </svg>
        <svg
          class="absolute top-[60%] right-[8%] w-3 h-3 animate-float-slow"
          viewBox="0 0 12 12"
        >
          <rect
            width="12"
            height="12"
            fill="currentColor"
            class="text-violet-500/15"
          />
        </svg>
      </div>

      <!-- Dark mode toggle -->
      <Button
        variant="outline"
        size="icon"
        class="fixed top-6 right-6 z-50 rounded-full"
        @click="toggleDark"
      >
        <Icon v-if="isDark" name="lucide:sun" class="w-4 h-4" />
        <Icon v-else name="lucide:moon" class="w-4 h-4" />
      </Button>

      <!-- Hero -->
      <div
        class="min-h-screen flex items-center justify-center px-6 select-none"
      >
        <div class="text-center max-w-3xl">
          <!-- Title -->
          <h1
            class="text-7xl sm:text-8xl md:text-[9rem] font-bold tracking-tighter leading-[0.85] transition-all duration-1000"
            :class="
              isLoaded
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-10'
            "
          >
            <span
              class="block animate-gradient-x bg-gradient-to-r from-foreground via-violet-400 to-foreground bg-[length:200%_auto] bg-clip-text text-transparent"
            >
              Talks
            </span>
          </h1>

          <!-- Subtitle -->
          <p
            class="mt-8 text-lg md:text-xl text-muted-foreground max-w-lg mx-auto leading-relaxed font-light transition-all duration-700 delay-300"
            :class="
              isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            "
          >
            Conference talks &amp; meetup presentations
          </p>

          <!-- CTA -->
          <div
            class="mt-12 flex items-center justify-center gap-4 transition-all duration-700 delay-500"
            :class="
              isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            "
          >
            <Button as-child size="lg">
              <NuxtLink to="/talks">
                Browse Talks
                <Icon name="lucide:arrow-right" class="w-4 h-4" />
              </NuxtLink>
            </Button>

            <Button variant="outline" size="lg" as-child>
              <a href="https://github.com/geniusdynamics" target="_blank">
                <Icon name="lucide:github" class="w-4 h-4" />
                Source
              </a>
            </Button>
          </div>
        </div>
      </div>

      <!-- Bottom marquee -->
      <div
        class="relative border-t border-border/20 py-4 overflow-hidden transition-all duration-700 delay-[1000ms]"
        :class="isLoaded ? 'opacity-100' : 'opacity-0'"
      >
        <div class="flex animate-marquee whitespace-nowrap">
          <template v-for="i in 4" :key="i">
            <span
              class="mx-8 text-xs font-mono tracking-widest uppercase text-muted-foreground/40 flex items-center gap-2"
            >
              <span class="w-1 h-1 rounded-full bg-muted-foreground/20" />
              DevOps
            </span>
            <span
              class="mx-8 text-xs font-mono tracking-widest uppercase text-muted-foreground/40 flex items-center gap-2"
            >
              <span class="w-1 h-1 rounded-full bg-muted-foreground/20" />
              ERPNext
            </span>
            <span
              class="mx-8 text-xs font-mono tracking-widest uppercase text-muted-foreground/40 flex items-center gap-2"
            >
              <span class="w-1 h-1 rounded-full bg-muted-foreground/20" />
              Docker
            </span>
            <span
              class="mx-8 text-xs font-mono tracking-widest uppercase text-muted-foreground/40 flex items-center gap-2"
            >
              <span class="w-1 h-1 rounded-full bg-muted-foreground/20" />
              Security
            </span>
            <span
              class="mx-8 text-xs font-mono tracking-widest uppercase text-muted-foreground/40 flex items-center gap-2"
            >
              <span class="w-1 h-1 rounded-full bg-muted-foreground/20" />
              Infrastructure
            </span>
          </template>
        </div>
      </div>
    </template>
  </NuxtLayout>
</template>

<style scoped>
@keyframes float-slow {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(5deg);
  }
}
@keyframes float-medium {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-15px) rotate(-3deg);
  }
}
@keyframes float-fast {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-10px) rotate(8deg);
  }
}
@keyframes marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}
@keyframes gradient-x {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}
.animate-float-slow {
  animation: float-slow 8s ease-in-out infinite;
}
.animate-float-medium {
  animation: float-medium 6s ease-in-out infinite;
}
.animate-float-fast {
  animation: float-fast 4s ease-in-out infinite;
}
.animate-marquee {
  animation: marquee 30s linear infinite;
}
.animate-gradient-x {
  animation: gradient-x 6s ease infinite;
}
</style>

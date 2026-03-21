<script setup lang="ts">
import { ref, onMounted } from "vue"

interface Talk {
  slug: string
  title: string
  info: string
  theme: string
  background: string | null
  slideCount: number
  lastUpdated: string
  buildPath: string
}

const { data: talks, pending } = await useFetch<Talk[]>("/api/talks")

const isLoaded = ref(false)
const hoveredCard = ref<string | null>(null)

onMounted(() => {
  setTimeout(() => {
    isLoaded.value = true
  }, 100)
})

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function getRelativeTime(iso: string): string {
  const now = new Date()
  const date = new Date(iso)
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return "today"
  if (days === 1) return "yesterday"
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`
  if (days < 365) return `${Math.floor(days / 30)} months ago`
  return `${Math.floor(days / 365)} years ago`
}

function getThemeGradient(theme: string): string {
  const gradients: Record<string, string> = {
    seriph: "from-violet-600 via-purple-600 to-indigo-700",
    bricks: "from-orange-500 via-red-600 to-rose-700",
  }
  return gradients[theme] ?? "from-blue-600 via-cyan-600 to-teal-700"
}

function getThemeGlow(theme: string): string {
  const glows: Record<string, string> = {
    seriph: "shadow-violet-500/30",
    bricks: "shadow-orange-500/30",
  }
  return glows[theme] ?? "shadow-blue-500/30"
}

const totalSlides = computed(() =>
  talks.value?.reduce((sum, t) => sum + t.slideCount, 0) ?? 0
)
</script>

<template>
  <div class="min-h-screen bg-background text-foreground overflow-hidden">
    <!-- Ambient background -->
    <div class="fixed inset-0 -z-10">
      <div
        class="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-violet-600/8 blur-[120px]"
      />
      <div
        class="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-600/8 blur-[120px]"
      />
      <div
        class="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full bg-orange-500/5 blur-[100px]"
      />
      <!-- Grid pattern -->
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

    <!-- Header -->
    <header class="relative z-10">
      <div class="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <NuxtLink
          to="/"
          class="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <Icon name="lucide:arrow-left" class="w-4 h-4" />
          <span class="font-mono tracking-wider uppercase text-xs"
            >Home</span
          >
        </NuxtLink>
        <div class="flex items-center gap-3">
          <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span class="text-xs font-mono text-muted-foreground tracking-wider"
            >LIVE</span
          >
        </div>
      </div>
    </header>

    <!-- Hero Section -->
    <section class="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-20">
      <!-- Eyebrow -->
      <div
        class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border/50 bg-card/50 backdrop-blur-sm mb-8 transition-all duration-700"
        :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
      >
        <span
          class="w-1.5 h-1.5 rounded-full bg-violet-500"
        />
        <span class="text-xs font-mono tracking-widest uppercase text-muted-foreground"
          >Developer Presentations</span
        >
      </div>

      <!-- Title -->
      <div class="relative">
        <h1
          class="text-7xl md:text-9xl font-bold tracking-tighter leading-none transition-all duration-1000"
          :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'"
        >
          <span
            class="bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent"
          >
            Talks
          </span>
        </h1>

        <!-- Decorative line -->
        <div
          class="mt-6 h-px bg-gradient-to-r from-border via-border/50 to-transparent transition-all duration-1000 delay-300"
          :class="isLoaded ? 'w-48 opacity-100' : 'w-0 opacity-0'"
        />
      </div>

      <!-- Description -->
      <p
        class="mt-8 max-w-xl text-lg text-muted-foreground leading-relaxed font-light transition-all duration-700 delay-500"
        :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
      >
        Conference talks and meetup presentations built with
        <span class="text-foreground font-medium">Slidev</span>.
        Open source decks covering DevOps, ERP, and modern infrastructure.
      </p>

      <!-- Stats Row -->
      <div
        class="mt-12 flex flex-wrap gap-8 transition-all duration-700 delay-700"
        :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
      >
        <div class="flex items-baseline gap-2">
          <span class="text-3xl font-bold font-mono tabular-nums">{{
            talks?.length ?? 0
          }}</span>
          <span class="text-sm text-muted-foreground">Decks</span>
        </div>
        <div class="w-px h-8 bg-border/50" />
        <div class="flex items-baseline gap-2">
          <span class="text-3xl font-bold font-mono tabular-nums">{{
            totalSlides
          }}</span>
          <span class="text-sm text-muted-foreground">Slides</span>
        </div>
        <div class="w-px h-8 bg-border/50" />
        <div class="flex items-baseline gap-2">
          <span class="text-3xl font-bold font-mono tabular-nums">MIT</span>
          <span class="text-sm text-muted-foreground">License</span>
        </div>
      </div>
    </section>

    <!-- Talks Grid -->
    <section class="relative z-10 max-w-7xl mx-auto px-6 pb-32">
      <!-- Loading state -->
      <div v-if="pending" class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div v-for="i in 2" :key="i" class="animate-pulse">
          <div
            class="aspect-[16/10] rounded-2xl bg-card/50 border border-border/50"
          />
          <div class="mt-4 h-6 w-3/4 bg-card/50 rounded" />
          <div class="mt-2 h-4 w-1/2 bg-card/50 rounded" />
        </div>
      </div>

      <!-- Talks list -->
      <div v-else-if="talks?.length" class="space-y-8">
        <div
          v-for="(talk, index) in talks"
          :key="talk.slug"
          class="group relative transition-all duration-700"
          :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'"
          :style="{ transitionDelay: `${800 + index * 150}ms` }"
          @mouseenter="hoveredCard = talk.slug"
          @mouseleave="hoveredCard = null"
        >
          <!-- Card -->
          <NuxtLink
            :to="talk.buildPath"
            class="block relative rounded-2xl border border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden transition-all duration-500 hover:border-border hover:shadow-2xl"
            :class="getThemeGlow(talk.theme)"
            external
          >
            <!-- Background gradient overlay -->
            <div
              class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
              :class="`bg-gradient-to-br ${getThemeGradient(talk.theme)} opacity-5`"
            />

            <!-- Top accent line -->
            <div
              class="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-all duration-500"
              :class="`bg-gradient-to-r ${getThemeGradient(talk.theme)}`"
            />

            <div class="relative flex flex-col md:flex-row">
              <!-- Left: Visual -->
              <div class="relative md:w-2/5 aspect-[16/10] md:aspect-auto overflow-hidden">
                <!-- Background image or gradient -->
                <div
                  v-if="talk.background"
                  class="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  :style="{ backgroundImage: `url(${talk.background})` }"
                />
                <div
                  v-else
                  class="absolute inset-0 bg-gradient-to-br"
                  :class="getThemeGradient(talk.theme)"
                />

                <!-- Dark overlay -->
                <div class="absolute inset-0 bg-black/40" />

                <!-- Theme badge -->
                <div class="absolute top-4 left-4">
                  <div
                    class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10"
                  >
                    <Icon name="lucide:layout" class="w-3 h-3 text-white/80" />
                    <span class="text-[10px] font-mono uppercase tracking-widest text-white/80">{{
                      talk.theme
                    }}</span>
                  </div>
                </div>

                <!-- Slide count -->
                <div class="absolute bottom-4 right-4">
                  <div
                    class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/10"
                  >
                    <Icon name="lucide:layers" class="w-3.5 h-3.5 text-white/70" />
                    <span class="text-xs font-mono text-white/90 tabular-nums">{{
                      talk.slideCount
                    }}</span>
                    <span class="text-[10px] text-white/50">slides</span>
                  </div>
                </div>

                <!-- Play icon overlay -->
                <div
                  class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
                >
                  <div
                    class="w-16 h-16 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center translate-y-4 group-hover:translate-y-0 transition-transform duration-500"
                  >
                    <Icon
                      name="lucide:play"
                      class="w-6 h-6 text-white ml-1"
                    />
                  </div>
                </div>
              </div>

              <!-- Right: Content -->
              <div class="relative flex-1 p-6 md:p-8 flex flex-col justify-between">
                <div>
                  <!-- Index number -->
                  <div class="flex items-center justify-between mb-4">
                    <span
                      class="text-xs font-mono text-muted-foreground/60 tabular-nums"
                      >{{ String(index + 1).padStart(2, "0") }}</span
                    >
                    <div class="flex items-center gap-1.5">
                      <Icon
                        name="lucide:external-link"
                        class="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-foreground/60 transition-colors"
                      />
                    </div>
                  </div>

                  <!-- Title -->
                  <h2
                    class="text-2xl md:text-3xl font-bold tracking-tight leading-tight group-hover:text-foreground transition-colors"
                  >
                    {{ talk.title }}
                  </h2>

                  <!-- Description -->
                  <p
                    class="mt-3 text-sm text-muted-foreground leading-relaxed line-clamp-2"
                  >
                    {{ talk.info }}
                  </p>
                </div>

                <!-- Footer -->
                <div
                  class="mt-6 pt-4 border-t border-border/30 flex items-center justify-between"
                >
                  <div class="flex items-center gap-4">
                    <!-- Date -->
                    <div class="flex items-center gap-1.5">
                      <Icon
                        name="lucide:calendar"
                        class="w-3.5 h-3.5 text-muted-foreground/50"
                      />
                      <span class="text-xs text-muted-foreground font-mono">{{
                        formatDate(talk.lastUpdated)
                      }}</span>
                    </div>
                    <!-- Relative time -->
                    <div
                      class="flex items-center gap-1.5 text-muted-foreground/40"
                    >
                      <Icon name="lucide:clock" class="w-3 h-3" />
                      <span class="text-[10px]">{{
                        getRelativeTime(talk.lastUpdated)
                      }}</span>
                    </div>
                  </div>

                  <!-- CTA -->
                  <div
                    class="flex items-center gap-1.5 text-xs text-muted-foreground/60 group-hover:text-foreground transition-colors"
                  >
                    <span class="font-mono tracking-wider uppercase"
                      >View</span
                    >
                    <Icon
                      name="lucide:arrow-right"
                      class="w-3.5 h-3.5 -translate-x-0 group-hover:translate-x-1 transition-transform"
                    />
                  </div>
                </div>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>

      <!-- Empty state -->
      <div
        v-else
        class="text-center py-32"
      >
        <div
          class="w-16 h-16 mx-auto rounded-2xl border border-border/50 bg-card/30 flex items-center justify-center mb-6"
        >
          <Icon name="lucide:mic" class="w-7 h-7 text-muted-foreground/50" />
        </div>
        <h3 class="text-lg font-medium text-muted-foreground">
          No talks yet
        </h3>
        <p class="mt-2 text-sm text-muted-foreground/60">
          Add a talk to the <code class="font-mono text-xs px-1.5 py-0.5 rounded bg-muted">talks/</code> directory
        </p>
      </div>
    </section>

    <!-- Footer -->
    <footer class="relative z-10 border-t border-border/30">
      <div
        class="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4"
      >
        <div class="flex items-center gap-3">
          <div
            class="w-6 h-6 rounded-md bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center"
          >
            <Icon name="lucide:presentation" class="w-3.5 h-3.5 text-white" />
          </div>
          <span class="text-sm text-muted-foreground"
            >Built with Slidev + Nuxt</span
          >
        </div>
        <div class="flex items-center gap-6">
          <a
            href="https://github.com"
            target="_blank"
            class="text-xs text-muted-foreground/60 hover:text-foreground transition-colors font-mono"
          >
            Source
          </a>
          <span class="text-xs text-muted-foreground/30">|</span>
          <span class="text-xs text-muted-foreground/40 font-mono"
            >{{ new Date().getFullYear() }}</span
          >
        </div>
      </div>
    </footer>
  </div>
</template>

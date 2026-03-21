<script setup lang="ts">
const route = useRoute()
const slug = computed(() => {
  const params = route.params.slug
  if (Array.isArray(params)) return params.join("/")
  return params || ""
})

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

const { data: talks } = await useFetch<Talk[]>("/api/talks")

const talk = computed(() => talks.value?.find((t) => t.slug === slug.value))

const iframeSrc = computed(() => {
  if (!slug.value) return ""
  return `/talks/${slug.value}/`
})

useHead({
  title: computed(() => (talk.value ? `${talk.value.title} — Talk` : "Talk")),
})

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}
</script>

<template>
  <div class="h-screen flex flex-col bg-background">
    <!-- Top bar -->
    <header
      class="relative z-10 flex-shrink-0 border-b border-border/30 bg-background/80 backdrop-blur-xl"
    >
      <div
        class="max-w-full px-4 sm:px-6 py-3 flex items-center justify-between"
      >
        <!-- Left: Back + Title -->
        <div class="flex items-center gap-4 min-w-0">
          <NuxtLink
            to="/talks"
            class="flex-shrink-0 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <Icon name="lucide:arrow-left" class="w-4 h-4" />
            <span class="hidden sm:inline font-mono text-xs tracking-wider uppercase"
              >All Talks</span
            >
          </NuxtLink>

          <div
            v-if="talk"
            class="min-w-0 flex items-center gap-3"
          >
            <div class="w-px h-5 bg-border/50 hidden sm:block" />
            <h1
              class="text-sm font-medium truncate"
            >
              {{ talk.title }}
            </h1>
          </div>
        </div>

        <!-- Right: Meta + Actions -->
        <div class="flex items-center gap-4 flex-shrink-0">
          <div
            v-if="talk"
            class="hidden md:flex items-center gap-4 text-xs text-muted-foreground"
          >
            <div class="flex items-center gap-1.5">
              <Icon name="lucide:layers" class="w-3 h-3" />
              <span class="font-mono">{{ talk.slideCount }} slides</span>
            </div>
            <div class="flex items-center gap-1.5">
              <Icon name="lucide:calendar" class="w-3 h-3" />
              <span class="font-mono">{{ formatDate(talk.lastUpdated) }}</span>
            </div>
            <div class="flex items-center gap-1.5">
              <div
                class="w-1.5 h-1.5 rounded-full bg-green-500"
              />
              <span class="font-mono">{{ talk.theme }}</span>
            </div>
          </div>

          <!-- Open in new tab -->
          <a
            v-if="iframeSrc"
            :href="iframeSrc"
            target="_blank"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border/50 bg-card/30 text-xs text-muted-foreground hover:text-foreground hover:border-border transition-all"
          >
            <Icon name="lucide:external-link" class="w-3.5 h-3.5" />
            <span class="hidden sm:inline font-mono">Pop out</span>
          </a>
        </div>
      </div>
    </header>

    <!-- Iframe container -->
    <div class="flex-1 relative">
      <!-- Loading indicator -->
      <div
        v-if="!talk"
        class="absolute inset-0 flex items-center justify-center bg-background"
      >
        <div class="text-center">
          <div
            class="w-12 h-12 mx-auto rounded-2xl border border-border/50 bg-card/30 flex items-center justify-center mb-4 animate-pulse"
          >
            <Icon name="lucide:presentation" class="w-6 h-6 text-muted-foreground/50" />
          </div>
          <p class="text-sm text-muted-foreground">Loading talk...</p>
        </div>
      </div>

      <!-- Presentation iframe -->
      <iframe
        v-if="iframeSrc"
        :src="iframeSrc"
        class="absolute inset-0 w-full h-full border-0"
        allowfullscreen
        title="Talk presentation"
      />
    </div>
  </div>
</template>

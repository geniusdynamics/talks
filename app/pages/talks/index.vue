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
const { isDark, toggle } = useDarkMode()

const isLoaded = ref(false)

onMounted(() => {
  setTimeout(() => {
    isLoaded.value = true
  }, 80)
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
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

const totalSlides = computed(() =>
  talks.value?.reduce((sum, t) => sum + t.slideCount, 0) ?? 0
)
</script>

<template>
  <!-- Header -->
  <header
    class="sticky top-0 z-50 border-b border-border/30 bg-background/70 backdrop-blur-2xl"
  >
    <div class="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
      <NuxtLink to="/" class="flex items-center gap-2.5 group">
        <div
          class="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-sm group-hover:shadow-violet-500/25 transition-shadow"
        >
          <Icon name="lucide:presentation" class="w-3.5 h-3.5 text-white" />
        </div>
        <span class="text-sm font-semibold tracking-tight">Talks</span>
      </NuxtLink>

      <div class="flex items-center gap-3">
        <div
          v-if="talks?.length"
          class="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-full border border-border/30 bg-card/30"
        >
          <span class="text-[11px] font-mono text-muted-foreground tabular-nums">
            {{ talks.length }} <span class="text-muted-foreground/50">decks</span>
          </span>
          <div class="w-px h-3 bg-border/40" />
          <span class="text-[11px] font-mono text-muted-foreground tabular-nums">
            {{ totalSlides }} <span class="text-muted-foreground/50">slides</span>
          </span>
        </div>

        <Button variant="outline" size="icon-sm" @click="toggle">
          <Icon v-if="isDark" name="lucide:sun" class="w-3.5 h-3.5" />
          <Icon v-else name="lucide:moon" class="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  </header>

  <main class="max-w-5xl mx-auto px-6">
    <!-- Hero -->
    <section class="pt-20 pb-12">
      <h1
        class="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tighter leading-[0.9] transition-all duration-700"
        :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
      >
        All Talks
      </h1>

      <p
        class="mt-5 max-w-md text-base text-muted-foreground leading-relaxed font-light transition-all duration-700 delay-200"
        :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'"
      >
        Conference &amp; meetup presentations. Click any card to view.
      </p>

      <div
        class="mt-6 h-px bg-gradient-to-r from-border to-transparent transition-all duration-700 delay-300"
        :class="isLoaded ? 'w-24 opacity-100' : 'w-0 opacity-0'"
      />
    </section>

    <!-- Loading -->
    <section v-if="pending" class="pb-32">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card v-for="i in 2" :key="i" class="animate-pulse">
          <CardHeader>
            <div class="h-5 w-2/3 bg-muted rounded" />
            <div class="h-4 w-full bg-muted rounded mt-2" />
          </CardHeader>
          <CardContent>
            <div class="h-3.5 w-1/3 bg-muted rounded" />
          </CardContent>
        </Card>
      </div>
    </section>

    <!-- Talks grid -->
    <section v-else-if="talks?.length" class="pb-32">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <a
          v-for="(talk, index) in talks"
          :key="talk.slug"
          :href="talk.buildPath"
          target="_blank"
          rel="noopener noreferrer"
          class="block transition-all duration-500"
          :class="isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'"
          :style="{ transitionDelay: `${400 + index * 80}ms` }"
        >
          <Card
            class="group h-full hover:shadow-md hover:border-border/60 transition-all duration-300 cursor-pointer"
          >
            <CardHeader class="pb-3">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <CardTitle class="text-lg leading-snug group-hover:text-primary transition-colors">
                    {{ talk.title }}
                  </CardTitle>
                  <CardDescription class="mt-1.5 line-clamp-2">
                    {{ talk.info }}
                  </CardDescription>
                </div>
                <div class="flex-shrink-0 mt-0.5">
                  <Icon
                    name="lucide:arrow-up-right"
                    class="w-4 h-4 text-muted-foreground/40 group-hover:text-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  />
                </div>
              </div>
            </CardHeader>

            <CardContent class="pt-0">
              <div class="flex items-center gap-4 text-xs text-muted-foreground">
                <div class="flex items-center gap-1.5">
                  <Icon name="lucide:layers" class="w-3 h-3" />
                  <span class="font-mono tabular-nums">{{ talk.slideCount }} slides</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <Icon name="lucide:calendar" class="w-3 h-3" />
                  <span class="font-mono">{{ formatDate(talk.lastUpdated) }}</span>
                </div>
              </div>
            </CardContent>

            <CardFooter class="pt-0">
              <span class="text-[11px] font-mono text-muted-foreground/50">
                Updated {{ getRelativeTime(talk.lastUpdated) }}
              </span>
            </CardFooter>
          </Card>
        </a>
      </div>
    </section>

    <!-- Empty -->
    <section v-else class="py-32 text-center">
      <div class="w-14 h-14 mx-auto rounded-xl border border-border/30 bg-muted/30 flex items-center justify-center mb-5">
        <Icon name="lucide:presentation" class="w-6 h-6 text-muted-foreground/40" />
      </div>
      <h3 class="text-base font-medium text-muted-foreground/70">No talks yet</h3>
      <p class="mt-1.5 text-sm text-muted-foreground/40">
        Add a talk to the <code class="font-mono text-xs px-1.5 py-0.5 rounded bg-muted">talks/</code> directory
      </p>
    </section>
  </main>
</template>

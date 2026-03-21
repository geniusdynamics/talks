<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";

interface Talk {
  slug: string;
  title: string;
  info: string;
  theme: string;
  background: string | null;
  slideCount: number;
  lastUpdated: string;
  buildPath: string;
}

const { data: talks, pending } = await useFetch<Talk[]>("/api/talks");

const isLoaded = ref(false);
const isDark = ref(true);
const mousePos = ref({ x: 0, y: 0 });
const cardTilts = ref<Record<string, { x: number; y: number }>>({});

onMounted(() => {
  if (typeof window !== "undefined") {
    isDark.value = window.matchMedia("(prefers-color-scheme: dark)").matches;
    updateDarkClass();
  }
  setTimeout(() => {
    isLoaded.value = true;
  }, 80);
});

function toggleDark() {
  isDark.value = !isDark.value;
  updateDarkClass();
}

function updateDarkClass() {
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", isDark.value);
  }
}

function handleCardMouseMove(e: MouseEvent, slug: string) {
  const el = e.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
  const y = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
  cardTilts.value[slug] = { x, y };
}

function handleCardMouseLeave(slug: string) {
  cardTilts.value[slug] = { x: 0, y: 0 };
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getRelativeTime(iso: string): string {
  const now = new Date();
  const date = new Date(iso);
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

function getThemeColor(theme: string): {
  from: string;
  to: string;
  glow: string;
  ring: string;
} {
  const colors: Record<
    string,
    { from: string; to: string; glow: string; ring: string }
  > = {
    seriph: {
      from: "#7c3aed",
      to: "#6366f1",
      glow: "rgba(124,58,237,0.15)",
      ring: "ring-violet-500/30",
    },
    bricks: {
      from: "#f97316",
      to: "#ef4444",
      glow: "rgba(249,115,22,0.15)",
      ring: "ring-orange-500/30",
    },
  };
  return (
    colors[theme] ?? {
      from: "#3b82f6",
      to: "#06b6d4",
      glow: "rgba(59,130,246,0.15)",
      ring: "ring-blue-500/30",
    }
  );
}

function getThemeLabel(theme: string): string {
  const labels: Record<string, string> = {
    seriph: "Seriph",
    bricks: "Bricks",
  };
  return labels[theme] ?? theme;
}

const totalSlides = computed(
  () => talks.value?.reduce((sum, t) => sum + t.slideCount, 0) ?? 0,
);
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

    <!-- Header -->
    <header
      class="sticky top-0 z-50 border-b border-border/30 bg-background/70 backdrop-blur-2xl"
    >
      <div
        class="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between"
      >
        <NuxtLink to="/" class="flex items-center gap-2.5 group">
          <div
            class="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-sm group-hover:shadow-violet-500/25 transition-shadow"
          >
            <Icon name="lucide:presentation" class="w-3.5 h-3.5 text-white" />
          </div>
          <span class="text-sm font-semibold tracking-tight">Talks</span>
        </NuxtLink>

        <div class="flex items-center gap-3">
          <!-- Stats pill -->
          <div
            v-if="talks?.length"
            class="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-full border border-border/30 bg-card/30"
          >
            <span
              class="text-[11px] font-mono text-muted-foreground tabular-nums"
            >
              {{ talks.length }}
              <span class="text-muted-foreground/50">decks</span>
            </span>
            <div class="w-px h-3 bg-border/40" />
            <span
              class="text-[11px] font-mono text-muted-foreground tabular-nums"
            >
              {{ totalSlides }}
              <span class="text-muted-foreground/50">slides</span>
            </span>
          </div>

          <!-- Dark mode toggle -->
          <button
            class="w-8 h-8 rounded-lg border border-border/30 bg-card/30 flex items-center justify-center hover:bg-card/60 hover:border-border/60 transition-all duration-200 active:scale-95"
            @click="toggleDark"
          >
            <Icon
              v-if="isDark"
              name="lucide:sun"
              class="w-3.5 h-3.5 text-muted-foreground"
            />
            <Icon
              v-else
              name="lucide:moon"
              class="w-3.5 h-3.5 text-muted-foreground"
            />
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-6">
      <!-- Hero -->
      <section class="pt-20 pb-16">
        <div
          class="transition-all duration-1000"
          :class="
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          "
        >
          <div
            class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border/30 bg-card/20 backdrop-blur-sm mb-6"
          >
            <span
              class="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse"
            />
            <span
              class="text-[10px] font-mono tracking-[0.15em] uppercase text-muted-foreground"
              >Collection</span
            >
          </div>
        </div>

        <h1
          class="text-6xl sm:text-7xl md:text-8xl font-bold tracking-tighter leading-[0.9] transition-all duration-1200"
          :class="
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          "
        >
          <span
            class="animate-gradient-x bg-gradient-to-r from-foreground via-foreground/80 to-foreground bg-[length:200%_auto] bg-clip-text text-transparent"
          >
            All Talks
          </span>
        </h1>

        <p
          class="mt-6 max-w-md text-base text-muted-foreground leading-relaxed font-light transition-all duration-700 delay-300"
          :class="
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          "
        >
          Slidev decks for conferences and meetups. Click any card to open the
          presentation.
        </p>

        <div
          class="mt-8 h-px bg-gradient-to-r from-border via-border/40 to-transparent transition-all duration-1000 delay-500"
          :class="isLoaded ? 'w-32 opacity-100' : 'w-0 opacity-0'"
        />
      </section>

      <!-- Loading skeleton -->
      <section v-if="pending" class="pb-32">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            v-for="i in 2"
            :key="i"
            class="animate-pulse rounded-2xl overflow-hidden"
          >
            <div
              class="aspect-[16/10] bg-card/40 border border-border/30 rounded-2xl"
            />
            <div class="mt-4 h-5 w-2/3 bg-card/40 rounded-lg" />
            <div class="mt-2 h-3.5 w-1/2 bg-card/40 rounded-lg" />
          </div>
        </div>
      </section>

      <!-- Talks Bento Grid -->
      <section v-else-if="talks?.length" class="pb-32">
        <!-- Featured + Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <template v-for="(talk, index) in talks" :key="talk.slug">
            <!-- Featured card (first item, full width on large) -->
            <a
              v-if="index === 0"
              :href="talk.slug"
              target="_blank"
              rel="noopener noreferrer"
              class="group relative lg:col-span-2 block rounded-2xl overflow-hidden border border-border/30 bg-card/20 backdrop-blur-sm transition-all duration-500 hover:border-border/60 hover:shadow-2xl cursor-pointer"
              :class="
                isLoaded
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-12'
              "
              :style="{
                transitionDelay: `${600 + index * 100}ms`,
                boxShadow: cardTilts[talk.slug]?.x
                  ? `0 20px 60px -15px ${getThemeColor(talk.theme).glow}`
                  : undefined,
              }"
              @mousemove="(e: MouseEvent) => handleCardMouseMove(e, talk.slug)"
              @mouseleave="() => handleCardMouseLeave(talk.slug)"
            >
              <div class="relative flex flex-col lg:flex-row">
                <!-- Visual side -->
                <div
                  class="relative lg:w-3/5 aspect-[16/10] lg:aspect-auto overflow-hidden"
                >
                  <div
                    v-if="talk.background"
                    class="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    :style="{ backgroundImage: `url(${talk.background})` }"
                  />
                  <div
                    v-else
                    class="absolute inset-0"
                    :style="{
                      background: `linear-gradient(135deg, ${getThemeColor(talk.theme).from}, ${getThemeColor(talk.theme).to})`,
                    }"
                  />
                  <div
                    class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10"
                  />

                  <!-- Overlay content on image -->
                  <div
                    class="absolute inset-0 flex flex-col justify-between p-6"
                  >
                    <!-- Top row -->
                    <div class="flex items-start justify-between">
                      <span
                        class="px-2.5 py-1 rounded-md bg-black/40 backdrop-blur-md border border-white/10 text-[10px] font-mono uppercase tracking-widest text-white/80"
                      >
                        Featured
                      </span>
                      <div
                        class="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/40 backdrop-blur-md border border-white/10"
                      >
                        <Icon
                          name="lucide:external-link"
                          class="w-3 h-3 text-white/60"
                        />
                        <span class="text-[10px] font-mono text-white/70"
                          >opens externally</span
                        >
                      </div>
                    </div>

                    <!-- Bottom row -->
                    <div>
                      <div class="flex items-center gap-2 mb-3">
                        <span
                          class="flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 backdrop-blur-sm text-[10px] font-mono uppercase tracking-wider text-white/80"
                        >
                          <Icon name="lucide:layout" class="w-2.5 h-2.5" />
                          {{ getThemeLabel(talk.theme) }}
                        </span>
                        <span
                          class="flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 backdrop-blur-sm text-[10px] font-mono text-white/80"
                        >
                          <Icon name="lucide:layers" class="w-2.5 h-2.5" />
                          {{ talk.slideCount }} slides
                        </span>
                      </div>
                      <h2
                        class="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight"
                      >
                        {{ talk.title }}
                      </h2>
                      <p
                        class="mt-2 text-sm text-white/60 line-clamp-2 max-w-lg"
                      >
                        {{ talk.info }}
                      </p>
                    </div>
                  </div>

                  <!-- Play button -->
                  <div
                    class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
                  >
                    <div
                      class="w-20 h-20 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center scale-75 group-hover:scale-100 transition-transform duration-500"
                    >
                      <Icon
                        name="lucide:play"
                        class="w-8 h-8 text-white ml-1"
                      />
                    </div>
                  </div>
                </div>

                <!-- Info side -->
                <div
                  class="relative lg:w-2/5 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div class="flex items-center gap-3 mb-5">
                      <span
                        class="text-xs font-mono text-muted-foreground/40 tabular-nums"
                      >
                        {{ String(index + 1).padStart(2, "0") }}
                      </span>
                      <div class="h-px flex-1 bg-border/20" />
                    </div>

                    <h3 class="text-xl font-bold tracking-tight lg:hidden">
                      {{ talk.title }}
                    </h3>
                    <p
                      class="mt-2 text-sm text-muted-foreground leading-relaxed lg:hidden"
                    >
                      {{ talk.info }}
                    </p>
                  </div>

                  <!-- Meta -->
                  <div class="mt-auto pt-6 space-y-4">
                    <!-- Tags -->
                    <div class="flex flex-wrap gap-2">
                      <span
                        v-for="tag in [
                          getThemeLabel(talk.theme),
                          'Slidev',
                          talk.slideCount + ' slides',
                        ]"
                        :key="tag"
                        class="px-2.5 py-1 rounded-lg border border-border/30 bg-card/40 text-[10px] font-mono tracking-wider uppercase text-muted-foreground/70"
                      >
                        {{ tag }}
                      </span>
                    </div>

                    <!-- Date row -->
                    <div
                      class="flex items-center justify-between pt-4 border-t border-border/20"
                    >
                      <div class="flex items-center gap-2">
                        <Icon
                          name="lucide:calendar"
                          class="w-3 h-3 text-muted-foreground/40"
                        />
                        <span
                          class="text-xs text-muted-foreground/60 font-mono"
                        >
                          {{ formatDate(talk.lastUpdated) }}
                        </span>
                      </div>
                      <span
                        class="text-[10px] text-muted-foreground/40 font-mono"
                      >
                        {{ getRelativeTime(talk.lastUpdated) }}
                      </span>
                    </div>

                    <!-- CTA -->
                    <div
                      class="flex items-center gap-2 text-xs font-medium text-foreground/60 group-hover:text-foreground transition-colors"
                    >
                      <span class="font-mono tracking-wider uppercase"
                        >Open Deck</span
                      >
                      <Icon
                        name="lucide:arrow-up-right"
                        class="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Top glow line -->
              <div
                class="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                :style="{
                  background: `linear-gradient(90deg, transparent, ${getThemeColor(talk.theme).from}, ${getThemeColor(talk.theme).to}, transparent)`,
                }"
              />
            </a>

            <!-- Regular cards -->
            <a
              v-else
              :href="talk.slug"
              target="_blank"
              rel="noopener noreferrer"
              class="group relative block rounded-2xl overflow-hidden border border-border/30 bg-card/20 backdrop-blur-sm transition-all duration-500 hover:border-border/60 hover:shadow-2xl cursor-pointer"
              :class="
                isLoaded
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-12'
              "
              :style="{
                transitionDelay: `${600 + index * 100}ms`,
                transform: cardTilts[talk.slug]
                  ? `perspective(1000px) rotateX(${cardTilts[talk.slug]?.y ?? 0}deg) rotateY(${cardTilts[talk.slug]?.x ?? 0}deg)`
                  : undefined,
                boxShadow: cardTilts[talk.slug]?.x
                  ? `0 20px 60px -15px ${getThemeColor(talk.theme).glow}`
                  : undefined,
              }"
              @mousemove="(e: MouseEvent) => handleCardMouseMove(e, talk.slug)"
              @mouseleave="() => handleCardMouseLeave(talk.slug)"
            >
              <!-- Visual -->
              <div class="relative aspect-[16/10] overflow-hidden">
                <div
                  v-if="talk.background"
                  class="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                  :style="{ backgroundImage: `url(${talk.background})` }"
                />
                <div
                  v-else
                  class="absolute inset-0"
                  :style="{
                    background: `linear-gradient(135deg, ${getThemeColor(talk.theme).from}, ${getThemeColor(talk.theme).to})`,
                  }"
                />
                <div
                  class="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"
                />

                <!-- Badges -->
                <div class="absolute top-4 left-4 flex items-center gap-2">
                  <span
                    class="px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-md border border-white/10 text-[10px] font-mono uppercase tracking-widest text-white/80"
                  >
                    {{ getThemeLabel(talk.theme) }}
                  </span>
                </div>

                <div
                  class="absolute top-4 right-4 flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-md border border-white/10"
                >
                  <Icon
                    name="lucide:external-link"
                    class="w-2.5 h-2.5 text-white/50"
                  />
                </div>

                <!-- Slide count -->
                <div
                  class="absolute bottom-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-md border border-white/10"
                >
                  <Icon name="lucide:layers" class="w-3 h-3 text-white/60" />
                  <span
                    class="text-[11px] font-mono text-white/90 tabular-nums"
                    >{{ talk.slideCount }}</span
                  >
                </div>

                <!-- Title overlay -->
                <div class="absolute bottom-4 left-4 right-20">
                  <h2
                    class="text-xl font-bold text-white tracking-tight leading-snug drop-shadow-lg"
                  >
                    {{ talk.title }}
                  </h2>
                </div>

                <!-- Play button -->
                <div
                  class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
                >
                  <div
                    class="w-14 h-14 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center scale-75 group-hover:scale-100 transition-transform duration-500"
                  >
                    <Icon
                      name="lucide:play"
                      class="w-6 h-6 text-white ml-0.5"
                    />
                  </div>
                </div>
              </div>

              <!-- Info below -->
              <div class="p-5">
                <div class="flex items-center gap-2 mb-3">
                  <span
                    class="text-[10px] font-mono text-muted-foreground/40 tabular-nums"
                  >
                    {{ String(index + 1).padStart(2, "0") }}
                  </span>
                  <div class="h-px flex-1 bg-border/20" />
                </div>

                <p
                  class="text-sm text-muted-foreground leading-relaxed line-clamp-2"
                >
                  {{ talk.info }}
                </p>

                <!-- Footer -->
                <div
                  class="mt-4 pt-3 border-t border-border/20 flex items-center justify-between"
                >
                  <div class="flex items-center gap-1.5">
                    <Icon
                      name="lucide:calendar"
                      class="w-3 h-3 text-muted-foreground/30"
                    />
                    <span
                      class="text-[11px] text-muted-foreground/50 font-mono"
                    >
                      {{ formatDate(talk.lastUpdated) }}
                    </span>
                  </div>
                  <div
                    class="flex items-center gap-1.5 text-[11px] text-muted-foreground/40 group-hover:text-foreground/70 transition-colors font-mono"
                  >
                    <span class="tracking-wider uppercase">Open</span>
                    <Icon
                      name="lucide:arrow-up-right"
                      class="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    />
                  </div>
                </div>
              </div>

              <!-- Top glow line -->
              <div
                class="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                :style="{
                  background: `linear-gradient(90deg, transparent, ${getThemeColor(talk.theme).from}, ${getThemeColor(talk.theme).to}, transparent)`,
                }"
              />
            </a>
          </template>
        </div>
      </section>

      <!-- Empty state -->
      <section v-else class="py-32 text-center">
        <div
          class="w-16 h-16 mx-auto rounded-2xl border border-border/30 bg-card/20 flex items-center justify-center mb-6"
        >
          <Icon name="lucide:mic" class="w-7 h-7 text-muted-foreground/30" />
        </div>
        <h3 class="text-lg font-medium text-muted-foreground/60">
          No talks yet
        </h3>
        <p class="mt-2 text-sm text-muted-foreground/40">
          Add a talk to the
          <code
            class="font-mono text-xs px-1.5 py-0.5 rounded bg-card/40 border border-border/20"
            >talks/</code
          >
          directory
        </p>
      </section>
    </main>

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
          <span class="text-xs text-muted-foreground/50">Slidev + Nuxt</span>
        </div>
        <div class="flex items-center gap-4">
          <a
            href="https://github.com"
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

<style scoped>
@keyframes gradient-x {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}
.animate-gradient-x {
  animation: gradient-x 6s ease infinite;
}
</style>

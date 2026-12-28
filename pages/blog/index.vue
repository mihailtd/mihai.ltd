<template>
  <main class="page-glow relative min-h-screen overflow-hidden pt-28 pb-16">
    <div class="mx-auto mb-10 max-w-6xl px-5">
      <h1 class="text-4xl font-semibold text-yellow-100 md:text-5xl">Blog</h1>
      <p class="mt-3 text-pretty text-gray-300 md:text-lg">
        Software architecture, AI agents and development, from my own projects.
      </p>

      <div
        class="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div
          class="flex flex-wrap gap-2"
          role="group"
          aria-label="Content type"
        >
          <button
            v-for="type in typeFilters"
            :key="type.value"
            type="button"
            class="rounded-full border px-3.5 py-2 text-sm whitespace-nowrap transition active:scale-95 sm:px-4"
            :class="
              isTypeActive(type.value)
                ? 'border-yellow-100 bg-yellow-100 font-semibold text-slate-950'
                : 'border-white/20 text-gray-300 hover:border-white/40 hover:text-white'
            "
            :aria-pressed="isTypeActive(type.value)"
            @click="setType(type.value)"
          >
            {{ type.label }} {{ typeCounts[type.value] ?? 0 }}
          </button>
        </div>

        <div class="flex gap-2.5">
          <div class="relative flex-1 lg:w-72">
            <input
              v-model="searchInput"
              type="search"
              aria-label="Search"
              placeholder="Search"
              class="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-white placeholder:text-gray-400 focus:border-yellow-100 focus:outline-hidden"
              @keydown.esc="clearSearch"
            />
          </div>
          <button
            type="button"
            class="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-white transition-colors hover:border-white/40"
            :aria-expanded="topicsOpen"
            aria-controls="blog-topics"
            @click="topicsOpen = !topicsOpen"
          >
            Topics
          </button>
        </div>
      </div>

      <Transition name="swap">
        <div
          v-show="topicsOpen || selectedTopics.length > 0"
          id="blog-topics"
          class="mt-4 flex flex-wrap items-center gap-2 text-sm"
        >
          <button
            v-for="topic in visibleTopics"
            :key="topic"
            type="button"
            class="rounded-full border px-3 py-1 transition active:scale-95"
            :class="
              isTopicSelected(topic)
                ? 'border-yellow-100 text-yellow-100'
                : 'border-white/15 text-gray-300 hover:border-white/40 hover:text-white'
            "
            :aria-pressed="isTopicSelected(topic)"
            @click="toggleTopic(topic)"
          >
            {{ topic }}<span v-if="isTopicSelected(topic)"> ×</span>
          </button>
        </div>
      </Transition>

      <p
        v-if="hasActiveFilters"
        class="mt-4 flex gap-4 text-sm text-gray-400"
        aria-live="polite"
      >
        <span
          >{{ totalItems }} {{ totalItems === 1 ? "result" : "results" }}</span
        >
        <button
          type="button"
          class="text-blue-300 underline underline-offset-4 hover:text-blue-200"
          @click="resetFilters"
        >
          Reset filters
        </button>
      </p>
    </div>

    <!-- Content Grid & Pagination -->
    <div ref="contentGridRef" class="mx-auto max-w-6xl px-5">
      <!-- Loading Skeleton -->
      <div
        v-if="pending"
        class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
      >
        <div
          v-for="i in 6"
          :key="i"
          class="h-[420px] animate-pulse rounded-3xl bg-white/5"
        ></div>
      </div>

      <!-- Articles Grid -->
      <TransitionGroup
        v-else-if="paginatedArticles.length > 0"
        name="list"
        tag="div"
        class="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3"
      >
        <ArticleCard
          v-for="article in paginatedArticles"
          :key="article.id"
          :to="`/blog/${article.path?.split('/').pop()}`"
          :title="article.title"
          :description="article.description"
          :cover="article.cover_image"
          :date="article.date"
          :meta="cardMeta(article)"
          :title-on-cover="showsTitleOnCover(article)"
        />
      </TransitionGroup>

      <!-- Empty State -->
      <div v-else class="py-24 text-center">
        <div
          class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/5 text-3xl"
        >
          🔍
        </div>
        <h3 class="mb-2 text-xl font-bold text-white">No content found</h3>
        <p class="mx-auto max-w-md text-sm text-gray-400">
          We couldn't find any articles matching your search query or active
          filters.
        </p>
        <button
          class="mt-6 rounded-full border border-blue-500/40 bg-blue-600/20 px-6 py-2.5 text-sm font-semibold text-blue-300 transition-colors hover:bg-blue-600/30 hover:text-white"
          @click="resetFilters"
        >
          Clear all filters & search
        </button>
      </div>

      <!-- Pagination Bar -->
      <div
        v-if="totalPages > 1"
        class="mt-16 flex flex-col items-center justify-between gap-6 border-t border-white/10 pt-8 sm:flex-row"
      >
        <!-- Results Counter -->
        <p class="text-sm text-gray-400">
          Showing
          <span class="font-semibold text-white">{{ startIndex + 1 }}</span>
          to
          <span class="font-semibold text-white">{{ endIndex }}</span>
          of
          <span class="font-semibold text-white">{{ totalItems }}</span>
          items
        </p>

        <!-- Pagination Controls -->
        <div class="flex items-center gap-1.5 sm:gap-2">
          <!-- Previous Button -->
          <button
            type="button"
            class="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-gray-300 transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-30 sm:px-4"
            :disabled="activePage <= 1"
            @click="goToPage(activePage - 1)"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            <span class="hidden sm:inline">Previous</span>
          </button>

          <!-- Numbered Page Pills -->
          <template v-for="(p, idx) in visiblePages" :key="idx">
            <span
              v-if="p === '...'"
              class="px-2 py-1 text-sm font-medium text-gray-500 select-none"
            >
              …
            </span>
            <button
              v-else
              type="button"
              class="min-w-[38px] rounded-xl border px-3 py-2 text-sm font-semibold transition-all duration-200 sm:min-w-[42px]"
              :class="
                activePage === p
                  ? 'border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:bg-white/10 hover:text-white'
              "
              @click="goToPage(p)"
            >
              {{ p }}
            </button>
          </template>

          <!-- Next Button -->
          <button
            type="button"
            class="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-gray-300 transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-30 sm:px-4"
            :disabled="activePage >= totalPages"
            @click="goToPage(activePage + 1)"
          >
            <span class="hidden sm:inline">Next</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import MiniSearch from "minisearch";

const route = useRoute();
const router = useRouter();

// Unified Content Item Type
type ContentItem = {
  id: string;
  title?: string;
  description?: string;
  path?: string;
  cover_image?: string;
  type: "blog_post" | "book_summary" | "tech_report";
  date?: string;
  tags?: string[];
  tagsString?: string;
  stage?: string;
  decision?: string;
  author?: string;
  rating?: number;
};

const individualTypes = [
  { label: "Articles", value: "blog_post" },
  { label: "Book Notes", value: "book_summary" },
  { label: "Tech Reports", value: "tech_report" },
];

// Data Fetching:
// Loads all content collections once into a static, pre-renderable payload.
// This allows 100% of filtering, keyword search, and pagination to run in client memory
// with zero round-trip latency, full offline resilience, and zero database dependencies
// on Cloudflare Workers edge runtime.
const { data: allArticles, pending } = await useAsyncData(
  "blog-all-content",
  async () => {
    const [blogPosts, bookSummaries, techReports] = await Promise.all([
      queryCollection("blog").all(),
      queryCollection("books").all(),
      queryCollection("radar").all(),
    ]);

    const formattedBlog: ContentItem[] = (blogPosts || []).map((item) => ({
      id: item.path || `/blog/${item.stem}`,
      title: item.title,
      description: item.description,
      path: item.path,
      cover_image: item.cover_image,
      type: "blog_post",
      date: item.date,
      tags: item.tags || [],
      tagsString: (item.tags || []).join(" "),
    }));

    const formattedBooks: ContentItem[] = (bookSummaries || []).map((item) => ({
      id: item.path || `/books/${item.stem}`,
      title: item.title,
      description: item.description,
      path: item.path,
      cover_image: item.cover_image,
      type: "book_summary",
      date: item.date,
      tags: item.tags || [],
      tagsString: (item.tags || []).join(" "),
      author: (item as unknown as Record<string, unknown>).author as
        string | undefined,
      rating: (item as unknown as Record<string, unknown>).rating as
        number | undefined,
    }));

    const formattedRadar: ContentItem[] = (techReports || []).map((item) => ({
      id: item.path || `/radar/${item.stem}`,
      title: item.title,
      description: item.description,
      path: item.path,
      cover_image: item.cover_image,
      type: "tech_report",
      date: item.date,
      tags: item.tags || [],
      tagsString: (item.tags || []).join(" "),
      stage: (item as unknown as Record<string, unknown>).stage as
        string | undefined,
      decision: (item as unknown as Record<string, unknown>).decision as
        string | undefined,
    }));

    return [...formattedBlog, ...formattedBooks, ...formattedRadar];
  },
);

// MiniSearch Search Engine Instance
const miniSearch = shallowRef<MiniSearch<ContentItem> | null>(null);

watch(
  () => allArticles.value,
  (articles) => {
    if (!articles || articles.length === 0) return;
    const ms = new MiniSearch<ContentItem>({
      fields: ["title", "description", "tagsString", "author"],
      storeFields: ["id"],
      searchOptions: {
        boost: { title: 3, tagsString: 2.5, author: 2, description: 1 },
        prefix: true,
        fuzzy: 0.2,
      },
    });
    ms.addAll(articles);
    miniSearch.value = ms;
  },
  { immediate: true },
);

// Reactive search input state initialized from URL query (?q=...)
const searchInput = ref<string>((route.query.q as string) || "");

// Debounce syncing search input to URL query
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;
watch(searchInput, (newVal) => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    const query = { ...route.query };
    const trimmed = newVal.trim();
    if (trimmed) {
      query.q = trimmed;
    } else {
      delete query.q;
    }
    // Reset page to 1 whenever search query changes
    delete query.page;
    router.replace({ query });
  }, 250);
});

// Watch URL query ?q= to handle browser Back/Forward navigation
watch(
  () => route.query.q,
  (newQ) => {
    const val = (newQ as string) || "";
    if (val !== searchInput.value) {
      searchInput.value = val;
    }
  },
);

// Without a type in the URL the page opens on articles. A search or a topic
// covers everything, so links like /blog?topic=postgres also find tech reports.
const selectedTypes = computed<string[]>(() => {
  const raw = route.query.type || route.query.types;
  if (!raw) {
    return selectedTopics.value.length > 0 || route.query.q
      ? []
      : ["blog_post"];
  }
  const list = Array.isArray(raw)
    ? raw.flatMap((r) => (r ? String(r).split(",") : []))
    : String(raw).split(",");
  return list
    .map((s) => s.trim())
    .filter(
      (s) => s && s !== "all" && individualTypes.some((t) => t.value === s),
    );
});

const typeFilters = [...individualTypes, { label: "All", value: "all" }];

const showsTitleOnCover = (item: ContentItem) =>
  item.type === "blog_post" && Boolean(item.cover_image);

const cardMeta = (item: ContentItem) =>
  item.author ||
  (item.stage ? getRadarStatusMeta(item.decision ?? item.stage).label : "");

const topicsOpen = ref(false);

const isAllTypesActive = computed(() => {
  return (
    selectedTypes.value.length === 0 ||
    selectedTypes.value.length === individualTypes.length
  );
});

const selectedTopics = computed<string[]>(() => {
  const raw =
    route.query.topic ||
    route.query.topics ||
    route.query.tag ||
    route.query.tags;
  if (!raw) return [];
  const list = Array.isArray(raw)
    ? raw.flatMap((r) => (r ? String(r).split(",") : []))
    : String(raw).split(",");
  return Array.from(
    new Set(list.map((s) => s.trim().toLowerCase()).filter(Boolean)),
  );
});

const isTopicSelected = (topicVal: string) => {
  return selectedTopics.value.includes(topicVal.toLowerCase().trim());
};

const currentPageParam = computed(() => {
  const p = parseInt(route.query.page as string, 10);
  return isNaN(p) || p < 1 ? 1 : p;
});

// Category Counts
const typeCounts = computed(() => {
  const counts: Record<string, number> = {
    all: (allArticles.value || []).length,
    blog_post: 0,
    book_summary: 0,
    tech_report: 0,
  };
  for (const item of allArticles.value || []) {
    const current = counts[item.type];
    if (typeof current === "number") {
      counts[item.type] = current + 1;
    }
  }
  return counts;
});

// Top Popular Topics (Tags)
const popularTopics = computed(() => {
  const freq: Record<string, number> = {};
  for (const item of allArticles.value || []) {
    for (const tag of item.tags || []) {
      const clean = tag.toLowerCase().trim();
      if (clean) {
        freq[clean] = (freq[clean] || 0) + 1;
      }
    }
  }
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([tag]) => tag);
});

// Selected topics stay visible even when they aren't among the popular ones
const visibleTopics = computed(() =>
  Array.from(new Set([...selectedTopics.value, ...popularTopics.value])),
);

const hasActiveFilters = computed(
  () => selectedTopics.value.length > 0 || Boolean(searchInput.value.trim()),
);

const isTypeActive = (value: string) =>
  value === "all"
    ? isAllTypesActive.value
    : !isAllTypesActive.value && selectedTypes.value.includes(value);

const setType = (value: string) => {
  const query = { ...route.query };
  query.type = value;
  delete query.types;
  delete query.page;
  router.push({ query });
};

// Toggle a topic tag on/off
const toggleTopic = (topic: string) => {
  const query = { ...route.query };
  const clean = topic.trim().toLowerCase();
  if (!clean) return;

  const current = [...selectedTopics.value];
  const idx = current.indexOf(clean);
  if (idx >= 0) {
    current.splice(idx, 1);
  } else {
    current.push(clean);
  }

  if (current.length === 0) {
    delete query.topic;
    delete query.topics;
    delete query.tag;
    delete query.tags;
  } else {
    query.topic = current.join(",");
    delete query.topics;
    delete query.tag;
    delete query.tags;
  }
  delete query.page;
  router.push({ query });
};

const clearSearch = () => {
  searchInput.value = "";
  const query = { ...route.query };
  delete query.q;
  delete query.page;
  router.replace({ query });
};

const resetFilters = () => {
  searchInput.value = "";
  router.push({ query: {} });
};

// Filtered & Ranked Articles
const filteredArticles = computed(() => {
  const items = allArticles.value || [];
  let result = [...items];

  // 1. Filter by content types (multi-select toggle)
  if (!isAllTypesActive.value) {
    result = result.filter((item) => selectedTypes.value.includes(item.type));
  }

  // 2. Filter by topics / tags (multi-select toggle: matches any of selected topics)
  if (selectedTopics.value.length > 0) {
    result = result.filter((item) =>
      item.tags?.some((t) =>
        selectedTopics.value.includes(t.toLowerCase().trim()),
      ),
    );
  }

  // 3. MiniSearch Keyword Ranking
  const q = searchInput.value.trim();
  if (q && miniSearch.value) {
    const cleanQ = q.startsWith("#") ? q.slice(1) : q;
    if (cleanQ) {
      const searchResults = miniSearch.value.search(cleanQ, {
        prefix: true,
        fuzzy: 0.2,
        boost: { title: 3, tagsString: 2.5, author: 2, description: 1 },
      });
      const scoreMap = new Map(searchResults.map((r) => [r.id, r.score]));
      result = result
        .filter((item) => scoreMap.has(item.id))
        .sort((a, b) => (scoreMap.get(b.id) || 0) - (scoreMap.get(a.id) || 0));
      return result;
    }
  }

  // 4. Default Sort: Latest date first
  result.sort((a, b) => {
    const dateA = a.date ? new Date(a.date).getTime() : 0;
    const dateB = b.date ? new Date(b.date).getTime() : 0;
    return dateB - dateA;
  });

  return result;
});

// Pagination Configuration
const itemsPerPage = 9;

const totalItems = computed(() => filteredArticles.value.length);
const totalPages = computed(() =>
  Math.max(1, Math.ceil(totalItems.value / itemsPerPage)),
);

const activePage = computed(() =>
  Math.min(Math.max(1, currentPageParam.value), totalPages.value),
);

const paginatedArticles = computed(() => {
  const start = (activePage.value - 1) * itemsPerPage;
  return filteredArticles.value.slice(start, start + itemsPerPage);
});

const startIndex = computed(() => (activePage.value - 1) * itemsPerPage);
const endIndex = computed(() =>
  Math.min(startIndex.value + itemsPerPage, totalItems.value),
);

const visiblePages = computed<(number | "...")[]>(() => {
  const total = totalPages.value;
  const current = activePage.value;
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, "...", total];
  }
  if (current >= total - 3) {
    return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, "...", current - 1, current, current + 1, "...", total];
});

const contentGridRef = ref<HTMLElement | null>(null);

const goToPage = (page: number | string) => {
  if (typeof page !== "number") return;
  if (page < 1 || page > totalPages.value || page === activePage.value) return;

  const query = { ...route.query };
  if (page === 1) {
    delete query.page;
  } else {
    query.page = String(page);
  }
  router.push({ query });

  nextTick(() => {
    if (contentGridRef.value) {
      const yOffset = -90;
      const y =
        contentGridRef.value.getBoundingClientRect().top +
        window.pageYOffset +
        yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  });
};

// Formatting Helpers
useSeoMeta({
  title: computed(() => {
    if (searchInput.value.trim()) {
      return `Search: ${searchInput.value.trim()} - Blog - Mihai Farcas`;
    }
    if (selectedTopics.value.length > 0) {
      const topicTags = selectedTopics.value.map((t) => `#${t}`).join(", ");
      return `${topicTags} Articles - Blog - Mihai Farcas`;
    }
    if (!isAllTypesActive.value) {
      const typeLabels = selectedTypes.value
        .map((t) => individualTypes.find((it) => it.value === t)?.label || t)
        .join(" & ");
      return `${typeLabels} - Blog - Mihai Farcas`;
    }
    return "Blog - Mihai Farcas";
  }),
  description:
    "Thoughts on software architecture, Agentic AI, and development. Book summaries and technical deep dives.",
});
</script>

<template>
  <main class="relative min-h-screen pb-24">
    <!-- Background Gradient -->
    <div class="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div
        class="absolute top-0 left-1/2 h-[600px] w-full max-w-7xl -translate-x-1/2 rounded-full bg-blue-900/10 blur-[120px]"
      ></div>
    </div>

    <div v-if="article">
      <!-- Hero Section -->
      <div
        class="relative border-b border-white/5 bg-linear-to-b from-transparent to-black/20 px-6 pt-32 pb-16"
      >
        <div class="mx-auto max-w-4xl text-center">
          <!-- Back Button -->
          <div class="mb-8 flex justify-center">
            <NuxtLink
              :to="backLink.to"
              class="group flex items-center gap-2 rounded-full border border-transparent px-4 py-2 text-sm font-medium text-gray-400 transition-colors hover:border-white/10 hover:bg-white/5 hover:text-white"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4 transition-transform group-hover:-translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              {{ backLink.label }}
            </NuxtLink>
          </div>

          <!-- Meta info -->
          <div
            class="mb-6 flex flex-wrap items-center justify-center gap-4 text-sm"
          >
            <span
              class="rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-medium tracking-wider text-blue-300 uppercase"
            >
              {{ formatType(article.type) }}
            </span>
            <span class="flex items-center gap-2 text-gray-400">
              <span class="h-1 w-1 rounded-full bg-gray-500"></span>
              {{ formatDate(article.date) }}
            </span>
          </div>

          <h1
            class="mb-8 text-4xl leading-tight font-extrabold tracking-tight text-balance text-white md:text-6xl md:leading-none lg:text-7xl"
          >
            {{ article.title }}
          </h1>

          <p
            class="mx-auto max-w-2xl text-xl leading-relaxed font-light text-balance text-gray-300"
          >
            {{ article.description }}
          </p>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="relative z-10 mx-auto -mt-12 max-w-4xl px-6">
        <!-- Radar Snapshot (tech_report entries only) -->
        <div
          v-if="article.stage"
          class="mb-16 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xs"
        >
          <div class="mb-4 flex items-center justify-between">
            <h3
              class="text-sm font-semibold tracking-wider text-gray-400 uppercase"
            >
              Radar Snapshot
            </h3>
            <div class="flex items-center gap-2">
              <span
                class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset"
                :class="[
                  getRadarStatusMeta(article.decision ?? article.stage).bg,
                  getRadarStatusMeta(article.decision ?? article.stage).text,
                  getRadarStatusMeta(article.decision ?? article.stage).ring,
                ]"
              >
                {{
                  getRadarStatusMeta(article.decision ?? article.stage).label
                }}
              </span>
              <span
                v-if="article.decision && article.decidedDate"
                class="text-xs text-gray-500"
              >
                {{ formatDate(article.decidedDate) }}
              </span>
            </div>
          </div>

          <div class="space-y-3 text-sm">
            <div class="flex items-center justify-between gap-4">
              <span class="text-gray-400"
                >Progress ({{ getRadarStatusMeta(article.stage).label }})</span
              >
              <div class="flex items-center gap-2">
                <div class="flex w-24 items-center gap-1">
                  <span
                    v-for="i in 4"
                    :key="i"
                    class="h-1.5 flex-1 rounded-full"
                    :class="
                      i > (article.evaluatedScore || 0) ? 'bg-white/10' : ''
                    "
                    :style="
                      i <= (article.evaluatedScore || 0)
                        ? {
                            backgroundColor: getRadarStatusMeta(
                              article.decision ?? article.stage,
                            ).color,
                          }
                        : {}
                    "
                  />
                </div>
                <span class="font-medium text-white"
                  >{{ article.evaluatedScore || 0 }}/4</span
                >
              </div>
            </div>

            <div
              v-if="article.satisfaction != null"
              class="flex items-center justify-between gap-4"
            >
              <span class="text-gray-400">Satisfaction</span>
              <div class="flex items-center gap-2">
                <span class="tracking-wider">
                  <span class="text-amber-400">{{
                    "★".repeat(article.satisfaction)
                  }}</span>
                  <span class="text-slate-600">{{
                    "☆".repeat(5 - article.satisfaction)
                  }}</span>
                </span>
                <span class="font-medium text-white"
                  >{{ article.satisfaction }}/5</span
                >
              </div>
            </div>

            <div
              v-if="favorOfTarget"
              class="flex items-center justify-between gap-4"
            >
              <span class="text-gray-400">In favor of</span>
              <NuxtLink
                :to="`/blog/${favorOfTarget.path?.split('/').pop()}`"
                class="font-medium text-blue-400 hover:text-blue-300"
              >
                {{ favorOfTarget.title }} →
              </NuxtLink>
            </div>

            <div
              v-if="article.decision === 'hold' && article.reviewTrigger"
              class="flex items-start justify-between gap-4"
            >
              <span class="shrink-0 text-gray-400">Revisit when</span>
              <span class="text-right font-medium text-white">{{
                article.reviewTrigger
              }}</span>
            </div>

            <p
              v-if="article.decisionReason"
              class="border-t border-white/10 pt-3 text-xs leading-relaxed text-gray-400 italic"
            >
              &ldquo;{{ article.decisionReason }}&rdquo;
            </p>
          </div>
        </div>

        <!-- Cover Image -->
        <div
          v-if="article.cover_image"
          class="mb-16 overflow-hidden rounded-3xl border border-white/10 bg-gray-800 shadow-2xl ring-1 ring-white/5"
        >
          <NuxtImg
            :src="article.cover_image"
            :alt="article.title"
            class="h-auto w-full object-cover"
            loading="eager"
          />
        </div>

        <!-- Content -->
        <article
          class="mx-auto prose prose-lg max-w-none prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white prose-p:leading-relaxed prose-p:text-gray-300 prose-a:text-blue-400 prose-a:underline prose-a:decoration-blue-400/50 prose-a:underline-offset-2 prose-a:hover:text-blue-300 prose-blockquote:rounded-r-lg prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:bg-blue-900/10 prose-blockquote:px-6 prose-blockquote:py-4 prose-blockquote:text-blue-200 prose-blockquote:not-italic prose-code:rounded-sm prose-code:bg-blue-900/20 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-blue-300 prose-code:before:content-none prose-code:after:content-none prose-pre:rounded-xl prose-pre:border prose-pre:border-white/10 prose-pre:bg-gray-900/50 prose-li:text-gray-300 prose-li:marker:text-blue-500 prose-img:mx-auto prose-img:rounded-xl prose-img:border prose-img:border-white/10 prose-img:shadow-lg"
        >
          <ContentRenderer :value="article">
            <template #empty>
              <p>No content found.</p>
            </template>
          </ContentRenderer>
        </article>

        <!-- Consulting & Ecosystem Callout -->
        <section
          aria-label="Work with Mihai Farcas and Innovi Pro"
          class="mt-14 rounded-3xl border border-yellow-100/20 bg-gradient-to-br from-blue-950/50 via-white/[0.04] to-yellow-900/10 p-6 sm:p-8"
        >
          <p
            class="text-xs font-semibold tracking-wider text-yellow-100 uppercase"
          >
            Software Architecture &amp; AI Engineering
          </p>
          <h2 class="mt-2 text-2xl font-bold tracking-tight text-white">
            Building something similar or need a second pair of eyes on your
            architecture?
          </h2>
          <p class="mt-3 max-w-2xl text-sm leading-relaxed text-gray-300">
            Through <strong class="text-white">Innovi Pro</strong>, I help teams
            audit existing systems, design Agent-Ready Internal Developer
            Platforms, and ship production AI automations and custom software.
          </p>
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="https://innovi.pro/#contact"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-full bg-yellow-100 px-5 py-2.5 text-sm font-semibold text-gray-950 transition-colors hover:bg-yellow-200"
            >
              Book a Discovery Call at Innovi Pro →
            </a>
            <a
              href="https://innovi.pro/services/software-architecture-audit"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-yellow-100/40 hover:bg-white/10"
            >
              Software Architecture Audit
            </a>
          </div>
          <div
            class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-xs text-gray-400"
          >
            <span class="font-semibold text-gray-300">In-house platforms:</span>
            <a
              href="https://retroagile.com"
              target="_blank"
              rel="noopener noreferrer"
              class="text-blue-300 underline decoration-blue-400/40 underline-offset-4 hover:text-blue-200"
            >
              RetroAgile: Agent Telemetry
            </a>
            <a
              href="https://innovi.care"
              target="_blank"
              rel="noopener noreferrer"
              class="text-blue-300 underline decoration-blue-400/40 underline-offset-4 hover:text-blue-200"
            >
              Innovi Care: Clinical Platform
            </a>
            <a
              href="https://graphpg.com/"
              target="_blank"
              rel="noopener noreferrer"
              class="text-blue-300 underline decoration-blue-400/40 underline-offset-4 hover:text-blue-200"
            >
              GraphPG: PostgreSQL Engine
            </a>
          </div>
        </section>

        <!-- Tags Footer -->
        <div class="mt-20 border-t border-white/10 pt-10">
          <div
            class="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center"
          >
            <h3
              class="text-sm font-semibold tracking-wider text-gray-400 uppercase"
            >
              Related Topics
            </h3>
            <div class="flex flex-wrap gap-2">
              <NuxtLink
                v-for="tag in article.tags"
                :key="tag"
                :to="`/blog?topic=${tag}`"
                class="rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm text-gray-300 transition-all hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300"
              >
                #{{ tag }}
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 404 / Not Found State -->
    <div v-else class="mx-auto max-w-xl px-6 py-36 text-center">
      <div class="mb-4 text-5xl">📄</div>
      <h1 class="text-3xl font-extrabold text-white">Article Not Found</h1>
      <p class="mt-3 text-sm text-gray-400">
        The requested article, book summary, or tech report could not be found.
      </p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-4">
        <NuxtLink
          to="/radar"
          class="rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500"
        >
          Explore Tech Radar
        </NuxtLink>
        <NuxtLink
          to="/blog"
          class="rounded-full border border-white/10 bg-white/5 px-5 py-2 text-xs font-semibold text-gray-300 hover:bg-white/10 hover:text-white"
        >
          View Blog
        </NuxtLink>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
const route = useRoute();

// Get the current path without the trailing slash if present
// Path construction handled inside useAsyncData based on collection

// The blog/books collections don't declare these — only radar (tech_report)
// entries have them. Intersecting (rather than replacing the real collection
// type) keeps `article` fully compatible with ContentRenderer below, while
// letting the template read the radar-specific fields on any branch.
type RadarFields = {
  stage?: string;
  decision?: string;
  decisionReason?: string;
  decisionInFavorOf?: string;
  reviewTrigger?: string;
  decidedDate?: string;
  evaluatedScore?: number;
  satisfaction?: number;
};

const { data: article } = await useAsyncData(
  `blog-${route.params.slug}`,
  async () => {
    const slug = route.params.slug;
    try {
      const blogPost = await queryCollection("blog")
        .path(`/blog/${slug}`)
        .first();
      if (blogPost) return blogPost as typeof blogPost & RadarFields;
    } catch {
      // Ignore error if not found in blog
    }

    try {
      const bookSummary = await queryCollection("books")
        .path(`/books/${slug}`)
        .first();
      if (bookSummary) return bookSummary as typeof bookSummary & RadarFields;
    } catch {
      // Ignore error if not found in books
    }

    try {
      const techReport = await queryCollection("radar")
        .path(`/radar/${slug}`)
        .first();
      if (techReport) return techReport as typeof techReport & RadarFields;
    } catch {
      // Ignore error if not found in radar
    }

    return null;
  },
);

// The template shows its own "not found" state, so only the status code and
// the robots tag have to say that the page doesn't exist.
if (!article.value) {
  const event = useRequestEvent();
  if (event) setResponseStatus(event, 404);
  useSeoMeta({ robots: "noindex" });
}

// Radar snapshot panel — only relevant for tech_report entries. Resolves the
// "rejected/on hold in favor of" link by looking up that item's own report.
const { data: favorOfTarget } = await useAsyncData(
  `blog-${route.params.slug}-favor-of`,
  async () => {
    const targetSlug = article.value?.decisionInFavorOf;
    if (!targetSlug) return null;
    try {
      return await queryCollection("radar")
        .path(`/radar/${targetSlug}`)
        .first();
    } catch {
      return null;
    }
  },
  { watch: [article] },
);

const formatType = (type?: string) => {
  if (type === "book_summary") return "Book Summary";
  if (type === "tech_report") return "Tech Report";
  return "Blog Post";
};

const backLink = computed(() => {
  if (article.value?.type === "tech_report") {
    return { to: "/radar", label: "Back to Tech Radar" };
  }
  if (article.value?.type === "book_summary") {
    return { to: "/blog?type=book_summary", label: "Back to Book Summaries" };
  }
  return { to: "/blog", label: "Back to Blog" };
});

const formatDate = (date?: string) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const siteUrl = "https://mihai.ltd";
const pageUrl = computed(() => `${siteUrl}/blog/${route.params.slug}`);
// crawlers and social cards need absolute image URLs; covers are stored as site paths
const coverUrl = computed(() => {
  const cover = article.value?.cover_image;
  if (!cover) return `${siteUrl}/og-cover.jpg`;
  return cover.startsWith("http") ? cover : `${siteUrl}${cover}`;
});
const publishedIso = computed(() =>
  article.value?.date ? new Date(article.value.date).toISOString() : undefined,
);

useSeoMeta({
  title: () => article.value?.title || "Article Not Found",
  description: () => article.value?.description,
  ogTitle: () => article.value?.title,
  ogDescription: () => article.value?.description,
  ogType: "article",
  ogUrl: () => pageUrl.value,
  ogImage: () => coverUrl.value,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: () => article.value?.title,
  articlePublishedTime: () => publishedIso.value,
  articleAuthor: [siteUrl],
  articleTag: () => article.value?.tags ?? [],
  twitterCard: "summary_large_image",
  twitterImage: () => coverUrl.value,
});

// canonical URL and BlogPosting structured data: date, author and image in search results
useHead(() => ({
  link: [{ rel: "canonical", href: pageUrl.value }],
  script: article.value
    ? [
        {
          type: "application/ld+json",
          innerHTML: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: article.value.title,
              description: article.value.description,
              image: [coverUrl.value],
              datePublished: publishedIso.value,
              keywords: (article.value.tags ?? []).join(", "),
              mainEntityOfPage: pageUrl.value,
              url: pageUrl.value,
              author: {
                "@type": "Person",
                "@id": `${siteUrl}/#person`,
                name: "Mihai Farcas",
                url: siteUrl,
              },
              publisher: {
                "@type": "Person",
                "@id": `${siteUrl}/#person`,
                name: "Mihai Farcas",
                url: siteUrl,
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: siteUrl,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Blog",
                  item: `${siteUrl}/blog`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: article.value.title,
                  item: pageUrl.value,
                },
              ],
            },
          ]),
        },
      ]
    : [],
}));
</script>

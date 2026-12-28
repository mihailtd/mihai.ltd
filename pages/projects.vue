<template>
  <main class="page-glow pt-32 pb-24">
    <div class="mx-auto max-w-5xl px-5">
      <h1 class="text-4xl font-semibold text-yellow-100 md:text-6xl">
        What I'm building
      </h1>
      <p class="mt-4 max-w-2xl text-lg text-pretty text-gray-300">
        One consultancy and three products. They build on each other, so you'll
        also come across them in the blog articles.
      </p>

      <div class="mt-12 divide-y divide-white/10 border-y border-white/10">
        <section
          v-for="project in projects"
          :id="project.id"
          :key="project.id"
          :aria-labelledby="`${project.id}-title`"
          class="group grid scroll-mt-28 gap-6 py-10 md:grid-cols-[5rem_1fr_auto] md:gap-8"
        >
          <img
            :src="project.logo"
            alt=""
            width="80"
            height="80"
            class="size-16 object-contain transition-transform duration-500 ease-out group-hover:scale-110 md:size-20"
          />
          <div>
            <p class="text-sm text-gray-400">{{ project.kind }}</p>
            <h2
              :id="`${project.id}-title`"
              class="text-3xl font-semibold text-white"
            >
              {{ project.name }}
            </h2>
            <p class="mt-3 text-lg text-pretty text-gray-200">
              {{ project.description }}
            </p>
            <p class="mt-2 text-pretty text-gray-400">
              {{ project.connection }}
            </p>
            <p
              v-if="project.articles.length"
              class="mt-4 text-sm text-gray-400"
            >
              Read more:
              <template
                v-for="(article, i) in project.articles"
                :key="article.to"
                ><span v-if="i">, </span
                ><NuxtLink :to="article.to" class="text-link">{{
                  article.title
                }}</NuxtLink></template
              >
            </p>
          </div>
          <a
            :href="project.url"
            target="_blank"
            rel="noopener"
            class="btn-primary h-fit w-fit text-sm"
          >
            {{ project.cta }}
          </a>
        </section>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
const projects: OwnProject[] = Object.values(ownProjects);

useSeoMeta({
  title: "Projects - Mihai Farcas",
  description:
    "What Mihai Farcas is building: Innovi Pro, GraphPG, Innovi Care and RetroAgile, and how they fit together.",
  ogTitle: "Projects - Mihai Farcas",
  ogUrl: "https://mihai.ltd/projects",
  ogImage: "https://mihai.ltd/og-cover.jpg",
});
useHead({ link: [{ rel: "canonical", href: "https://mihai.ltd/projects" }] });
</script>

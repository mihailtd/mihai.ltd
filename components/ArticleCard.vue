<template>
  <NuxtLink
    :to="to"
    class="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-yellow-100"
  >
    <!-- covers are 1200x630: the same ratio here shows them uncropped -->
    <div
      class="aspect-[1200/630] overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition duration-300 ease-out group-hover:-translate-y-1.5 group-hover:border-yellow-100/40 group-hover:shadow-[0_24px_48px_-20px_rgba(96,165,250,0.45)] group-active:translate-y-0"
    >
      <NuxtImg
        v-if="cover"
        :src="cover"
        alt=""
        class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        loading="lazy"
      />
    </div>
    <!-- Article covers already show the title, so it isn't repeated -->
    <component
      :is="headingTag"
      :class="
        titleOnCover
          ? 'sr-only'
          : 'mt-4 text-xl font-semibold text-balance text-white transition-colors group-hover:text-yellow-100'
      "
    >
      {{ title }}
    </component>
    <p
      class="mt-4 line-clamp-3 text-[15px] text-pretty text-gray-300 transition-colors duration-300 group-hover:text-white"
    >
      {{ description }}
    </p>
    <p class="mt-2 text-sm text-gray-400">
      {{ [formattedDate, meta].filter(Boolean).join(" · ") }}
    </p>
  </NuxtLink>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    to: string;
    title?: string;
    description?: string;
    cover?: string;
    date?: string;
    meta?: string;
    titleOnCover?: boolean;
    headingTag?: "h2" | "h3";
  }>(),
  {
    title: "",
    description: "",
    cover: undefined,
    date: undefined,
    meta: undefined,
    headingTag: "h2",
  },
);

// Dates are plain days: format them in UTC so server and browser agree
const formattedDate = computed(() =>
  props.date
    ? new Date(props.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      })
    : "",
);
</script>

<template>
  <aside
    :aria-label="`From the author: ${project.name}`"
    class="group mt-14 flex flex-col gap-5 rounded-2xl border border-yellow-100/20 bg-white/5 p-6 transition-colors duration-300 hover:border-yellow-100/50 sm:flex-row sm:items-center"
  >
    <img
      :src="project.logo"
      alt=""
      width="56"
      height="56"
      class="size-14 shrink-0 object-contain transition-transform duration-500 ease-out group-hover:scale-110"
    />
    <div class="flex-1">
      <p class="text-lg text-pretty text-white">{{ project.pitch }}</p>
      <p v-if="project.id !== 'innovi-pro'" class="mt-1 text-sm text-gray-400">
        Need help with your own project? I also do
        <a
          href="https://innovi.pro/services/software-architecture-audit"
          target="_blank"
          rel="noopener"
          class="text-link"
          >software architecture audits</a
        >.
      </p>
    </div>
    <a
      :href="project.url"
      target="_blank"
      rel="noopener"
      class="btn-primary shrink-0 text-sm"
    >
      {{ project.cta }}
    </a>
  </aside>
</template>

<script setup lang="ts">
const props = defineProps<{ tags?: string[] }>();
const project = computed(() => projectForTags(props.tags));
</script>

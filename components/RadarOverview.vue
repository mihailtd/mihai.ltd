<template>
  <!-- Every technology at once: tiles on larger screens, a list on phones -->
  <div
    class="grid gap-x-10 gap-y-10"
    :class="
      sections.length > 1 ? 'lg:grid-cols-[2fr_1fr_1fr]' : 'lg:grid-cols-1'
    "
  >
    <div
      v-for="(column, index) in columns"
      :key="index"
      class="min-w-0 space-y-10"
    >
      <section v-for="section in column" :key="section.key">
        <h2 class="mb-5 text-2xl font-semibold text-yellow-100">
          {{ section.label }}
        </h2>
        <div
          class="gap-x-8"
          :class="
            section.key === 'tools' || sections.length === 1
              ? 'sm:columns-2'
              : 'sm:columns-2 lg:columns-1'
          "
        >
          <div
            v-for="group in section.groups"
            :key="group.name"
            class="mb-6 break-inside-avoid"
          >
            <h3 class="mb-2 font-sans text-sm font-medium text-gray-400">
              {{ group.name }}
            </h3>
            <TransitionGroup
              name="list"
              tag="ul"
              class="divide-y divide-white/10 sm:flex sm:flex-wrap sm:gap-1.5 sm:divide-y-0"
            >
              <li v-for="entry in group.items" :key="entry.item.slug">
                <button
                  type="button"
                  class="flex w-full items-center justify-between gap-2 py-3 text-left text-white transition duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-100 active:scale-95 sm:w-auto sm:flex-row-reverse sm:justify-end sm:rounded-lg sm:px-3 sm:py-1.5 sm:text-sm sm:hover:-translate-y-0.5 sm:hover:shadow-lg sm:hover:shadow-black/40"
                  :class="tiles[entry.status].tile"
                  @click="emit('select', entry.item)"
                >
                  <span>{{ entry.item.name }}</span>
                  <span class="flex items-center gap-2 text-sm text-gray-300">
                    <span
                      aria-hidden="true"
                      class="font-bold sm:text-white"
                      :class="tiles[entry.status].mark"
                      >{{ tiles[entry.status].symbol }}</span
                    >
                    <span class="sm:sr-only">{{
                      getRadarStatusMeta(entry.status).label
                    }}</span>
                  </span>
                </button>
              </li>
            </TransitionGroup>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T extends RadarOverviewItem">
import type { RadarOverviewItem } from "~/utils/radarLabels";

const props = defineProps<{
  items: T[];
  categories: { key: string; label: string }[];
}>();
const emit = defineEmits<{ select: [item: T] }>();

// Status is always shown by symbol as well as colour.
const tiles: Record<StatusKey, { symbol: string; mark: string; tile: string }> =
  {
    adopt: {
      symbol: "✓",
      mark: "text-emerald-400",
      tile: "sm:bg-emerald-800 sm:hover:bg-emerald-700",
    },
    trial: {
      symbol: "○",
      mark: "text-sky-400",
      tile: "sm:bg-sky-800 sm:hover:bg-sky-700",
    },
    assess: {
      symbol: "?",
      mark: "text-yellow-400",
      tile: "sm:bg-yellow-800 sm:hover:bg-yellow-700",
    },
    hold: {
      symbol: "–",
      mark: "text-orange-400",
      tile: "sm:bg-orange-800 sm:hover:bg-orange-700",
    },
    reject: {
      symbol: "×",
      mark: "text-red-400",
      tile: "sm:bg-red-900 sm:hover:bg-red-800",
    },
  };

const sections = computed(() =>
  props.categories
    .map(({ key, label }) => {
      const groups = new Map<string, { item: T; status: StatusKey }[]>();
      for (const item of props.items) {
        for (const placement of item.placements) {
          if (placement.category !== key) continue;
          const entries = groups.get(placement.subCategory) ?? [];
          entries.push({
            item,
            status: getEffectiveStatus(item.stage, item.decision),
          });
          groups.set(placement.subCategory, entries);
        }
      }
      return {
        key,
        label,
        groups: Array.from(groups, ([name, items]) => ({
          name: radarSubCategoryLabel(name),
          items,
        })),
      };
    })
    .filter((section) => section.groups.length > 0),
);

// The largest section gets its own wide column, the last two share one.
const columns = computed(() => {
  const sorted = [...sections.value].sort(
    (a, b) => b.groups.length - a.groups.length,
  );
  return sorted.length < 4
    ? sorted.map((section) => [section])
    : [[sorted[0]!], [sorted[1]!], sorted.slice(2)];
});
</script>

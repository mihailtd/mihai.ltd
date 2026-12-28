<template>
  <section
    v-if="isOfferActive"
    aria-labelledby="learnworlds-offer-title"
    class="mx-auto max-w-6xl px-5 pt-10"
  >
    <!-- Square-ish card on phones, a single slim row from md up -->
    <div
      class="mx-auto flex aspect-square max-w-sm flex-col overflow-clip rounded-2xl bg-yellow-100 text-slate-950 md:aspect-auto md:max-w-none md:flex-row"
    >
      <div
        class="flex flex-1 flex-col justify-center px-6 py-4 md:px-8 md:py-5"
      >
        <h2
          id="learnworlds-offer-title"
          class="text-2xl font-bold text-balance"
        >
          Got something to teach?
        </h2>
        <p class="mt-1 text-pretty">
          Turn it into a course with LearnWorlds this New Year.
        </p>
        <p class="mt-2 text-xs text-pretty text-slate-700">
          {{ offer.shortTerms }} Affiliate link: I may earn a commission.
        </p>
      </div>

      <!-- Tear-off stub: the notches take the page background colour -->
      <div
        class="relative flex flex-col items-center justify-center gap-3 border-t-2 border-dashed border-slate-950/40 px-6 py-5 md:flex-row md:gap-6 md:border-t-0 md:border-l-2 md:px-8 md:py-4"
      >
        <span
          aria-hidden="true"
          class="absolute -top-3 -left-3 size-6 rounded-full bg-primary"
        ></span>
        <span
          aria-hidden="true"
          class="absolute -top-3 -right-3 size-6 rounded-full bg-primary md:top-auto md:right-auto md:-bottom-3 md:-left-3"
        ></span>
        <p class="text-center leading-tight whitespace-nowrap">
          <span class="block text-4xl font-extrabold tracking-tight"
            >15% off</span
          >
          <span class="text-sm font-medium">for 12 months</span>
        </p>
        <a
          :href="learnWorldsUrl"
          target="_blank"
          rel="sponsored noopener noreferrer"
          class="inline-flex rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold whitespace-nowrap text-white transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-900"
        >
          Try LearnWorlds free
        </a>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const { offer, isOfferActive } = useLearnWorldsOffer();
</script>

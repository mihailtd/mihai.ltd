// LearnWorlds New Year campaign. The affiliate link outlives the campaign;
// everything else here stops showing once `endsAt` has passed.
export const learnWorldsUrl = "https://get.learnworlds.com/evbr2ynlzr52";

export const learnWorldsOffer = {
  // January 9, 2027, 11:59 PM PST
  endsAt: Date.parse("2027-01-10T07:59:59Z"),
  headline: "15% off for 12 months + 10x AI credits",
  terms:
    "15% off for 12 months on new monthly Pro Trainer and Learning Center plans, plus 10x AI credits for 2 months. Start a free trial, then subscribe by January 9, 2027, 11:59 PM PST, even if your trial runs longer.",
  shortTerms:
    "New monthly Pro Trainer and Learning Center plans. Subscribe by January 9, 2027, 11:59 PM PST.",
  // 1200x628
  banner: "/images/partners/learnworlds-new-year-2027.jpg",
};

// Pages are prerendered, so the date has to be checked in the visitor's
// browser. Starting from false keeps an expired offer out of the static HTML.
export function useLearnWorldsOffer() {
  const isOfferActive = ref(false);

  onMounted(() => {
    isOfferActive.value = Date.now() <= learnWorldsOffer.endsAt;
  });

  return { offer: learnWorldsOffer, isOfferActive };
}

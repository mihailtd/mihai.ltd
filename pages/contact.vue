<template>
  <main class="page-glow min-h-screen pt-28 pb-24 md:pt-36">
    <div
      class="mx-auto grid max-w-6xl items-start gap-12 px-5 lg:grid-cols-[1fr_30rem] lg:gap-20"
    >
      <div>
        <h1 class="text-4xl font-semibold text-yellow-100 md:text-6xl">
          How can I help?
        </h1>
        <p class="mt-4 text-lg text-gray-300">
          Send me a message, or pick what fits you best.
        </p>

        <div class="mt-9 divide-y divide-white/10 border-t border-white/10">
          <section class="py-6">
            <h2 class="text-2xl font-semibold text-white">
              Hire me for a project
            </h2>
            <p class="mt-1.5 mb-2 text-pretty text-gray-300">
              For fractional CTO work, AI agents or n8n workflows, see my
              consultancy, Innovi Pro.
            </p>
            <a
              href="https://innovi.pro"
              target="_blank"
              rel="me"
              class="text-link"
              >Work with Innovi Pro</a
            >
            <!-- Feature-flagged: disabled until Google Calendar appointment schedule is tested -->
            <a
              v-if="showCalendarBooking"
              :href="bookingUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-3 block text-blue-300 underline underline-offset-4 hover:text-blue-200"
            >
              <span>Schedule via Google Calendar</span>
            </a>
          </section>
          <section class="py-6">
            <h2 class="text-2xl font-semibold text-white">
              Sponsor a video or article
            </h2>
            <p class="mt-1.5 mb-2 text-pretty text-gray-300">
              For YouTube sponsorships, newsletter features or technical writing
              (dev.to and the n8n blog).
            </p>
            <a href="mailto:contact@mihai.ltd" class="text-link"
              >contact@mihai.ltd</a
            >
          </section>
          <section class="py-6">
            <h2 class="text-2xl font-semibold text-white">Just say hi</h2>
            <p class="mt-1.5 mb-2 text-pretty text-gray-300">
              The easiest way to reach me or talk about my videos is on social
              media.
            </p>
            <p class="flex flex-wrap gap-x-5 gap-y-2">
              <a
                href="https://www.linkedin.com/in/mihai-farcas-ltd/"
                target="_blank"
                class="text-link"
                >LinkedIn</a
              >
              <a
                href="https://github.com/mihailtd"
                target="_blank"
                class="text-link"
                >GitHub</a
              >
              <a
                href="https://youtube.com/@letstalkdev"
                target="_blank"
                class="text-link"
                >YouTube</a
              >
            </p>
          </section>
        </div>
      </div>

      <section class="rounded-2xl border border-white/15 bg-white/5 p-6 sm:p-8">
        <h2 class="mb-4 text-3xl font-semibold text-yellow-100">
          Send a message
        </h2>
        <Transition name="swap" mode="out-in"
          ><div
            v-if="submitted"
            key="sent"
            class="flex flex-col items-center justify-center rounded-xl border border-green-500/30 bg-green-500/10 p-8 text-center"
          >
            <div
              class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20 text-3xl"
            >
              ✅
            </div>
            <h3 class="mb-2 text-xl font-bold text-white">Message Sent!</h3>
            <p class="text-gray-300">
              Thanks for reaching out. I'll get back to you as soon as possible.
            </p>
            <button
              class="mt-6 text-blue-400 hover:text-blue-300 hover:underline"
              @click="submitted = false"
            >
              Send another message
            </button>
          </div>

          <form
            v-else
            key="form"
            ref="contactForm"
            class="flex w-full flex-col items-start"
            @submit.prevent="submit"
          >
            <div
              v-if="error"
              class="mb-4 w-full rounded-md border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-200"
            >
              {{ error }}
            </div>

            <label class="flex w-full flex-col py-2 text-left"
              ><span class="pb-1 text-sm text-gray-300">Name</span>
              <input
                v-model="name"
                required
                class="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-white transition duration-200 placeholder:text-gray-400 hover:border-white/35 focus:border-yellow-100 focus:ring-4 focus:ring-yellow-100/15 focus:outline-hidden"
                placeholder="Your name"
                type="text"
            /></label>
            <label class="flex w-full flex-col py-2 text-left"
              ><span class="pb-1 text-sm text-gray-400">Email</span>
              <input
                v-model="email"
                required
                class="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-white transition duration-200 placeholder:text-gray-400 hover:border-white/35 focus:border-yellow-100 focus:ring-4 focus:ring-yellow-100/15 focus:outline-hidden"
                placeholder="your@email.com"
                type="email"
            /></label>
            <label class="flex w-full flex-col py-2 text-left"
              ><span class="pb-1 text-sm text-gray-400">Message</span
              ><textarea
                v-model="message"
                required
                class="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-white transition duration-200 placeholder:text-gray-400 hover:border-white/35 focus:border-yellow-100 focus:ring-4 focus:ring-yellow-100/15 focus:outline-hidden"
                rows="5"
                minlength="3"
                maxlength="500"
                placeholder="How can I help you?"
              />
            </label>
            <div class="py-2"></div>
            <NuxtTurnstile ref="turnstile" v-model="token" class="pb-4" />
            <button
              type="submit"
              :disabled="pending"
              class="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{ pending ? "Sending…" : "Send message" }}
            </button>
          </form></Transition
        >
        <p class="mt-5 text-sm text-pretty text-gray-400">
          I can't debug code for free by email. Please leave a comment on the
          video or article instead.
        </p>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
// SEO metadata for contact page
useSeoMeta({
  title: "Contact Mihai Farcas - Software Architect & Agentic AI Consultant",
  description:
    "Get in touch with Mihai Farcas for Software Architecture consulting, Agentic AI solutions, n8n automation services, YouTube sponsorships, or technical writing opportunities.",
  ogTitle: "Contact Mihai Farcas - Software Architect & Agentic AI Consultant",
  ogDescription:
    "Contact Mihai Farcas for consulting services, content collaboration, and technical expertise in AI automations and enterprise architecture.",
  ogUrl: "https://mihai.ltd/contact",
  twitterTitle: "Contact Mihai Farcas - Software Architect",
  twitterDescription:
    "Get in touch for consulting services, AI automation solutions, and content collaboration.",
});

// Feature flag: disabled until Google Calendar appointment schedule is tested & ready
const showCalendarBooking = ref(false);
const bookingUrl = ref(
  "https://calendar.google.com/calendar/u/0/appointments/schedules",
);

const contactForm = ref<HTMLFormElement | null>(null);

const name = ref<string>("");
const email = ref<string>("");
const message = ref<string>("");
const token = ref("");
const turnstile = ref();
const submitted = ref(false);
const error = ref("");
const pending = ref(false);

const submit = async () => {
  if (contactForm.value?.checkValidity()) {
    pending.value = true;
    error.value = "";

    try {
      await $fetch("/api/send-message", {
        method: "POST",
        body: {
          name: name.value,
          email: email.value,
          message: message.value,
          source: window.location.origin,
          "cf-turnstile-response": token.value,
        },
      });

      name.value = "";
      email.value = "";
      message.value = "";
      submitted.value = true;
    } catch (e) {
      console.error(e);
      error.value = "Failed to send message. Please try again later.";
    } finally {
      pending.value = false;
      turnstile.value?.reset();
    }
  }
};
</script>

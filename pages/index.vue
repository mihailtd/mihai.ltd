<template>
  <main class="page-glow overflow-x-clip pt-28 pb-24 md:pt-40">
    <section
      class="mx-auto grid max-w-6xl items-center gap-8 px-5 lg:grid-cols-[1fr_auto] lg:gap-16"
    >
      <div class="group relative w-fit lg:order-last">
        <div
          class="absolute -inset-1 rounded-full bg-linear-to-r from-yellow-100 to-blue-600 opacity-25 blur-xl transition duration-1000 group-hover:opacity-60 group-hover:duration-300"
        ></div>
        <img
          src="/mihai_farcas.webp"
          alt="Mihai Farcas"
          fetchpriority="high"
          width="304"
          height="304"
          class="relative size-28 rounded-full border border-white/10 object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] lg:size-76"
        />
      </div>
      <div>
        <p class="text-lg text-gray-400">Mihai Farcas, software architect</p>
        <h1
          class="mt-3 text-[2.6rem] leading-[1.1] font-semibold tracking-tight text-balance text-yellow-100 md:text-6xl"
        >
          I design and build AI agents and the systems behind them.
        </h1>
        <p class="mt-5 max-w-[56ch] text-lg text-pretty text-gray-300">
          I work with PostgreSQL, Kubernetes, LangGraph and n8n, and share what
          I learn on this blog and on my YouTube channel, Let's Talk Dev.
        </p>
        <div class="mt-7 flex flex-wrap gap-3">
          <NuxtLink to="/contact" class="btn-primary">Work with me</NuxtLink>
          <NuxtLink to="/blog" class="btn-outline">Read the blog</NuxtLink>
        </div>
      </div>
    </section>

    <section class="mx-auto mt-20 max-w-6xl px-5">
      <h2 class="section-title">Companies &amp; clients</h2>
      <ul
        class="mt-7 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-3 lg:gap-x-10"
      >
        <li
          v-for="client in clients"
          :key="client.title"
          class="rise group flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-5"
        >
          <NuxtImg
            :src="client.logo"
            :alt="`${client.title} logo`"
            class="h-12 w-24 shrink-0 object-contain object-left transition-transform duration-500 ease-out group-hover:scale-110 lg:object-center"
          />
          <div>
            <h3 class="text-xl font-semibold text-white">
              <a
                v-if="client.links?.[0]"
                :href="client.links[0].url"
                target="_blank"
                rel="noopener"
                class="text-link"
                >{{ client.title }}</a
              >
              <template v-else>{{ client.title }}</template>
            </h3>
            <p class="mt-1 text-sm text-pretty text-gray-300">
              {{ client.subtitle }}
            </p>
            <p class="mt-1.5 hidden text-xs text-pretty text-gray-400 sm:block">
              {{ client.tech }}
            </p>
          </div>
        </li>
      </ul>
    </section>

    <section v-if="latest?.length" class="mx-auto mt-20 max-w-6xl px-5">
      <div class="section-head">
        <h2 class="section-title">Latest articles</h2>
        <NuxtLink to="/blog" class="text-link">All articles</NuxtLink>
      </div>
      <div class="mt-7 grid gap-8 md:grid-cols-3 md:gap-6">
        <ArticleCard
          v-for="article in latest"
          :key="article.to"
          v-bind="article"
          class="rise"
          title-on-cover
          heading-tag="h3"
        />
      </div>
    </section>

    <div class="mt-10"><LearnWorldsTicket /></div>

    <section class="mx-auto mt-20 max-w-6xl px-5">
      <div class="section-head">
        <h2 class="section-title">What I'm working on</h2>
        <NuxtLink to="/projects" class="text-link">Details</NuxtLink>
      </div>
      <div class="mt-7 grid gap-4 md:grid-cols-2">
        <article
          v-for="project in work"
          :key="project.name"
          class="rise group flex gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition duration-300 ease-out hover:-translate-y-1 hover:border-yellow-100/30 hover:bg-white/[0.06] hover:shadow-xl hover:shadow-blue-900/30 sm:p-6"
        >
          <NuxtImg
            :src="project.logo"
            alt=""
            class="h-12 w-14 shrink-0 object-contain transition-transform duration-500 ease-out group-hover:scale-110"
          />
          <div>
            <h3 class="text-2xl font-semibold text-white">
              {{ project.name }}
              <span class="ml-1 font-sans text-sm font-normal text-gray-400">{{
                project.kind
              }}</span>
            </h3>
            <p class="mt-1.5 text-pretty text-gray-300">
              {{ project.description }}
            </p>
            <p class="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
              <a
                v-for="link in project.links"
                :key="link.url"
                :href="link.url"
                target="_blank"
                :rel="
                  link.sponsored ? 'sponsored noopener noreferrer' : 'noopener'
                "
                class="text-link"
                >{{ link.text }}</a
              >
            </p>
            <p
              v-if="project.links.some((link) => link.sponsored)"
              class="mt-2 text-xs text-gray-400"
            >
              The free trial is an affiliate link: I may earn a commission.
            </p>
          </div>
        </article>
      </div>
    </section>

    <section class="mx-auto mt-20 max-w-6xl px-5">
      <div class="section-head">
        <h2 class="section-title">What I work with</h2>
        <NuxtLink to="/radar" class="text-link">Tech radar</NuxtLink>
      </div>
      <div class="mt-7 divide-y divide-white/10 border-y border-white/10">
        <div
          v-for="group in skillGroups"
          :key="group.title"
          class="grid items-center gap-5 py-6 md:grid-cols-[13rem_1fr]"
        >
          <h3 class="text-lg font-semibold text-white">{{ group.title }}</h3>
          <ul class="flex flex-wrap gap-x-2 gap-y-5">
            <li v-for="skill in group.skills" :key="skill.name" class="w-19">
              <component
                :is="skill.url ? 'a' : 'div'"
                v-bind="
                  skill.url
                    ? { href: skill.url, target: '_blank', rel: 'noopener' }
                    : {}
                "
                class="group flex flex-col items-center gap-2 text-center text-xs text-gray-300 transition-colors hover:text-white"
              >
                <NuxtImg
                  :src="skill.logo"
                  alt=""
                  width="40"
                  height="40"
                  class="size-10 object-contain transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-115"
                  :class="skill.plate ? 'rounded-md bg-gray-50 p-1' : ''"
                />
                <span :class="skill.url ? 'text-link' : ''">{{
                  skill.name
                }}</span>
              </component>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="mx-auto mt-20 max-w-6xl px-5">
      <div class="section-head">
        <h2 class="section-title">Books that inspired me</h2>
        <NuxtLink to="/blog?type=book_summary" class="text-link"
          >All summaries</NuxtLink
        >
      </div>
      <div
        class="-mx-5 mt-3 flex snap-x gap-5 overflow-x-auto px-5 py-5 sm:justify-between"
      >
        <NuxtLink
          v-for="book in topBooks"
          :key="book.slug"
          :to="`/blog/${book.slug}`"
          class="group shrink-0 snap-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow-100"
        >
          <NuxtImg
            :src="book.cover"
            :alt="`Summary of ${book.title} by ${book.author}`"
            height="240"
            class="h-44 w-auto rounded-md shadow-lg shadow-black/40 transition duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-2 group-hover:shadow-2xl group-hover:shadow-blue-900/50 md:h-60"
          />
        </NuxtLink>
      </div>
    </section>

    <section class="mx-auto mt-16 max-w-6xl px-5">
      <h2 class="section-title">Find me elsewhere</h2>
      <div class="mt-6 flex flex-wrap gap-3">
        <a
          v-for="link in profileLinks"
          :key="link.url"
          :href="link.url"
          target="_blank"
          rel="noopener"
          :class="link.primary ? 'btn-cream' : 'btn-outline'"
          class="group gap-2.5"
          ><img
            :src="link.logo"
            alt=""
            width="22"
            height="22"
            loading="lazy"
            class="size-5.5 object-contain transition-transform duration-300 ease-out group-hover:scale-120 group-hover:-rotate-6"
          />{{ link.text }}</a
        >
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
// Enhanced SEO metadata for homepage
useSeoMeta({
  title:
    "Mihai Farcas - Software Architect, Agentic AI Expert & Content Creator",
  description:
    "Mihai Farcas is an experienced Software Architect specializing in Agentic AI, AI automations, and n8n consulting. YouTube content creator at Let's Talk Dev with expertise in enterprise architecture, software engineering, and AI-driven automation solutions.",
  ogTitle:
    "Mihai Farcas - Software Architect, Agentic AI Expert & Content Creator",
  ogDescription:
    "Expert Software Architect specializing in Agentic AI, AI automations, n8n consulting. Content creator helping developers build scalable enterprise systems.",
  ogImage: "https://mihai.ltd/og-cover.jpg",
  ogUrl: "https://mihai.ltd/",
  twitterTitle: "Mihai Farcas - Software Architect & Agentic AI Expert",
  twitterDescription:
    "Software Architect specializing in Agentic AI, AI automations, n8n consulting. YouTube content creator at Let's Talk Dev.",
  twitterImage: "https://mihai.ltd/og-cover.jpg",
  twitterCard: "summary_large_image",
});

// Schema.org structured data for SEO
useHead({
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify([
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Mihai Farcas - Software Architect & Content Creator",
          url: "https://mihai.ltd",
          description:
            "Portfolio and professional website of Mihai Farcas, Software Architect specializing in Agentic AI and AI automations",
          author: {
            "@type": "Person",
            name: "Mihai Farcas",
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          dateCreated: "2024-01-01T00:00:00+00:00",
          dateModified: "2026-11-09T00:00:00+00:00",
          mainEntity: {
            "@type": "Person",
            "@id": "https://mihai.ltd/#person",
            name: "Mihai Farcas",
            alternateName: "Mihai Farcaș",
            url: "https://mihai.ltd",
            image: "https://mihai.ltd/mihai_farcas.webp",
            jobTitle: "Software Architect",
            worksFor: {
              "@type": "Organization",
              name: "MARSH",
              url: "https://www.corporate.marsh.com/global/home.html",
            },
            address: {
              "@type": "PostalAddress",
              addressLocality: "Cluj-Napoca",
              addressRegion: "Cluj",
              addressCountry: "RO",
            },
            homeLocation: {
              "@type": "Place",
              name: "Cluj-Napoca, Romania",
            },
            areaServed: "Worldwide",
            knowsAbout: [
              "Software Architecture",
              "Enterprise Architecture",
              "Healthcare Software Architecture",
              "Healthtech",
              "FHIR",
              "HL7",
              "DICOM",
              "Security",
              "Application Security",
              "HIPAA Compliance",
              "DevOps",
              "Kubernetes",
              "Docker",
              "Agentic AI",
              "AI Automations",
              "n8n",
              "PostgreSQL Internals",
              "Rust Database Engines",
              "Spec-Driven Development",
              "LangGraph",
              "Microservices",
              "Node.js",
              "Vue.js",
              "Content Creation",
              "Technical Consulting",
            ],
            sameAs: [
              "https://retroagile.com",
              "https://graphpg.com",
              "https://innovi.pro",
              "https://innovi.care",
              "https://github.com/mihailtd",
              "https://www.linkedin.com/in/mihai-farcas-ltd/",
              "https://youtube.com/@letstalkdev",
              "https://dev.to/mihailtd",
              "https://blog.n8n.io/author/mihai/",
            ],
            creatorOf: [
              {
                "@type": "SoftwareApplication",
                "@id": "https://innovi.care/#software",
                name: "Innovi Care",
                url: "https://innovi.care",
                applicationCategory: "HealthApplication, MedicalApplication",
                description:
                  "Multilingual clinical practice platform and patient portal built on schema-first PostgreSQL RLS and GraphPG.",
              },
              {
                "@type": "SoftwareApplication",
                "@id": "https://retroagile.com/#software",
                name: "RetroAgile",
                url: "https://retroagile.com",
                applicationCategory: "DeveloperApplication",
                description:
                  "Continuous Retrospectives, Agent Churn Auditing, and Spec-Readiness Scoring for human + AI coding agent teams.",
              },
              {
                "@type": "SoftwareApplication",
                "@id": "https://graphpg.com/#software",
                name: "GraphPG",
                url: "https://graphpg.com",
                applicationCategory: "DeveloperApplication",
                description:
                  "Instant GraphQL and REST API Engine for PostgreSQL written in Rust.",
              },
            ],
            alumniOf: {
              "@type": "Organization",
              name: "Software Engineering",
            },
            description:
              "Experienced Software Architect specializing in Agentic AI, AI automations, and enterprise-grade architecture. YouTube content creator at Let's Talk Dev.",
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          "@id": "https://innovi.pro/#organization",
          name: "INNOVI PRO",
          url: "https://innovi.pro",
          description:
            "Specialized consulting in software architecture, enterprise AI systems, and autonomous agent orchestration",
          provider: {
            "@type": "Person",
            "@id": "https://mihai.ltd/#person",
            name: "Mihai Farcas",
          },
          address: {
            "@type": "PostalAddress",
            addressLocality: "Cluj-Napoca",
            addressRegion: "Cluj",
            addressCountry: "RO",
          },
          serviceType: [
            "Software Architecture Consulting",
            "Enterprise Architecture",
            "Healthcare Software Architecture",
            "AI Automation Solutions",
            "n8n Workflow Automation",
            "Architecture and System Audits",
            "DevOps and Cloud Modernization",
            "Application Security & Compliance",
          ],
          areaServed: "Worldwide",
        },
      ]),
    },
  ],
});

// Data-driven so a new logo is just one more entry in the right group,
// instead of copy-pasting markup — the icon grid itself wraps and balances
// regardless of how many are in a given group.
type Skill = { name: string; logo: string; plate?: boolean; url?: string };
type SkillGroup = { title: string; icon: string; skills: Skill[] };

const skillGroups: SkillGroup[] = [
  {
    title: "Languages and Frameworks",
    icon: "/images/programming-monitor-svgrepo-com.svg",
    skills: [
      {
        name: "TypeScript",
        logo: "/images/typescript-official-svgrepo-com.svg",
      },
      { name: "Rust", logo: "/images/tech/rust.svg", plate: true },
      { name: "Python", logo: "/images/python-svgrepo-com.svg" },
      { name: "NodeJS", logo: "/images/nodejs-icon-svgrepo-com.svg" },
      { name: "Bun", logo: "/images/bun-logo.svg" },
      { name: "VueJS", logo: "/images/vue-9-logo-svgrepo-com.svg" },
      { name: "Nuxt", logo: "/images/nuxt-svgrepo-com.svg" },
      { name: "FastAPI", logo: "/images/fastapi.svg" },
      { name: "GraphQL", logo: "/images/graphql-svgrepo-com.svg" },
      { name: "OpenAPI", logo: "/images/swagger-svgrepo-com.svg" },
    ],
  },
  {
    title: "Databases and Analytics",
    icon: "/images/database-svgrepo-com.svg",
    skills: [
      { name: "PostgreSQL", logo: "/images/postgresql-svgrepo-com.svg" },
      {
        name: "GraphPG",
        logo: "/images/tech/graphpg.svg",
        url: "https://graphpg.com",
      },
      { name: "DuckDB", logo: "/images/DuckDB_icon-darkmode.svg" },
      {
        name: "SQL Server",
        logo: "/images/microsoft-sql-server-logo-svgrepo-com.svg",
        plate: true,
      },
      { name: "MongoDB", logo: "/images/mongo-svgrepo-com.svg" },
      { name: "Redis", logo: "/images/redis-logo-svgrepo-com.svg" },
      { name: "RabbitMQ", logo: "/images/rabbitmq-icon-svgrepo-com.svg" },
    ],
  },
  {
    title: "Cloud and DevOps",
    icon: "/images/infinity-svgrepo-com.svg",
    skills: [
      { name: "Kubernetes", logo: "/images/kubernetes-svgrepo-com.svg" },
      { name: "Docker", logo: "/images/docker-svgrepo-com.svg" },
      { name: "ArgoCD", logo: "/images/argo-cd.svg" },
      { name: "GitLab CI/CD", logo: "/images/gitlab-svgrepo-com.svg" },
      { name: "GitHub Actions", logo: "/images/tech/github-actions.svg" },
      { name: "Google Cloud", logo: "/images/google-cloud.svg" },
      { name: "AWS", logo: "/images/aws-light.svg" },
      { name: "Azure", logo: "/images/azure.svg" },
    ],
  },
  {
    title: "AI & Agentic Tooling",
    icon: "/images/Claude_AI_symbol.svg.webp",
    skills: [
      { name: "Claude", logo: "/images/Claude_AI_symbol.svg.webp" },
      { name: "OpenAI", logo: "/images/openai-light.svg" },
      { name: "MCP", logo: "/images/mcp.png" },
    ],
  },
  {
    title: "Tools and Software",
    icon: "/images/toolbox-svgrepo-com.svg",
    skills: [
      { name: "Playwright", logo: "/images/tech/playwright.svg" },
      { name: "Grafana", logo: "/images/grafana-svgrepo-com.svg" },
      { name: "Nextgen Connect", logo: "/images/NXGN.svg", plate: true },
    ],
  },
];

type WorkItem = {
  name: string;
  kind: string;
  description: string;
  logo: string;
  links: { text: string; url: string; sponsored?: boolean }[];
};

const work: WorkItem[] = [
  ...Object.values(ownProjects).map((project) => ({
    name: project.name,
    kind: project.kind,
    description: project.description,
    logo: project.logo,
    links: [{ text: project.cta, url: project.url }],
  })),
  {
    name: "n8n",
    kind: "Creator",
    description:
      "I write for the n8n blog and publish agentic AI workflow templates you can use in your own automations.",
    logo: "/images/logos/N8n.io_idWtnk-fDo_1.png",
    links: [
      {
        text: "Try n8n free",
        url: "https://n8n.partnerlinks.io/ltd",
        sponsored: true,
      },
      { text: "My templates", url: "https://n8n.io/creators/mihailtd/" },
      { text: "My articles", url: "https://blog.n8n.io/author/mihai/" },
    ],
  },
  {
    name: "Let's Talk Dev",
    kind: "YouTube",
    description:
      "In-depth tutorials on software development, architecture, homelab, self-hosting and DevOps.",
    logo: "/images/logo.png",
    links: [
      { text: "Watch the channel", url: "https://youtube.com/@letstalkdev" },
    ],
  },
];

const profileLinks: {
  text: string;
  url: string;
  logo: string;
  primary?: boolean;
}[] = [
  {
    text: "YouTube",
    url: "https://youtube.com/@letstalkdev",
    logo: "/images/social/youtube.svg",
  },
  {
    text: "dev.to",
    url: "https://dev.to/mihailtd",
    logo: "/images/social/dev-to.svg",
  },
  {
    text: "LinkedIn",
    url: "https://www.linkedin.com/in/mihai-farcas-ltd/",
    logo: "/images/social/linkedin.svg",
  },
  {
    text: "GitHub",
    url: "https://github.com/mihailtd",
    logo: "/images/social/github.svg",
  },
  {
    text: "Resume (PDF)",
    url: "https://drive.google.com/file/d/1DoBEPMMXbafSET8aX67J-enLyofGhxjo/view?usp=sharing",
    logo: "/images/pdf-file-svgrepo-com.svg",
  },
  {
    text: "Buy me a coffee",
    url: "https://www.buymeacoffee.com/letstalkdev",
    logo: "/images/social/buy-me-a-coffee.svg",
    primary: true,
  },
];

// The homepage is prerendered, so this runs at build time. If it ever comes
// back empty the section is left out.
const { data: latest } = await useAsyncData(
  "home-latest-articles",
  async () => {
    const posts = await queryCollection("blog")
      .order("date", "DESC")
      .limit(3)
      .all();
    return posts.map((post) => ({
      to: post.path,
      title: post.title,
      description: post.description,
      cover: post.cover_image,
      date: post.date,
    }));
  },
);

const clients = [
  {
    title: "Marsh McLennan",
    subtitle: "Software Architect (current) — Agentic AI apps and automations",
    logo: "/images/logos/mmc.png",
    tech: "Microservices, Python, LangGraph, SQL Server, PostgreSQL, MongoDB, RAG, Graph RAG, Azure OpenAI, Kubernetes",
  },
  {
    title: "n8n",
    subtitle: "Technical Writer",
    logo: "/images/logos/N8n.io_idWtnk-fDo_1.png",
    links: [
      { text: "Check Out My Work", url: "https://blog.n8n.io/author/mihai/" },
    ],
    tech: "Technical Writing, Developer Documentation, Automation",
  },
  {
    title: "Kaiser Permanente",
    subtitle: "Patient portals, directories, patient resources (via Cognizant)",
    logo: "/images/logos/kaiser-permanente.png",
    tech: "Node.js, MongoDB, SQL Server, REST, OAuth, OpenAPI, GitLab CI/CD, Docker, Kubernetes, Splunk",
  },
  {
    title: "Cognizant",
    subtitle: "Technical interviews, workshops, presentations",
    logo: "/images/logos/Cognizant_id6O9Djecd_1.png",
    tech: "Consulting, Technical Leadership, Architecture",
  },
  {
    title: "Lyfegen",
    subtitle: "AI Engineer, freelancer — Agentic AI for pharma",
    logo: "/images/logos/lyfegen.png",
    tech: "Azure, Azure OpenAI, Google Gemini, Python, LangGraph, RAG, Agentic RAG, PostgreSQL",
  },
  {
    title: "medQ",
    subtitle: "Healthcare application for radiologists (US)",
    logo: "/images/logos/medQ-Tagline-180px.png",
    tech: "FHIR, HL7, DICOM, SQL Server, JavaScript",
  },
];

// Hardcoded rather than pulled from queryCollection at request time: Nuxt
// Content's runtime database sync is flaky enough (in dev, and worse on
// Cloudflare Workers without a D1 binding) that it's not worth the homepage
// depending on it. `slug` still points at the real content/books/<slug>.md
// report for "Summary" — only the card's display copy is duplicated here.
// If a book's blurb changes, update it in both places.
const topBooks = [
  {
    slug: "verb-your-enthusiasm",
    title: "Verb Your Enthusiasm",
    cover: "/images/book_covers/verb-your-enthusiasm-cover.jpg",
    author: "Sarah L. Kaufman",
    summary:
      "Sarah L. Kaufman's guide to writing with sharper, more intentional verbs — and why they're the real engine of good prose.",
  },
  {
    slug: "becoming-a-technical-leader",
    title: "Becoming a Technical Leader",
    cover: "/images/book_covers/becoming-a-technical-leader.webp",
    author: "Gerald M. Weinberg",
    summary:
      "This book is a must-read for anyone who wants to become a technical leader. It's full of practical advice and real-world examples that will help you become a better leader.",
  },
  {
    slug: "barking-up-the-wrong-tree",
    title: "Barking Up the Wrong Tree",
    cover: "/images/book_covers/barking-up-the-wrong-tree.webp",
    author: "Eric Barker",
    summary:
      "A thought-provoking book that challenges conventional wisdom about success. Rather than offering cookie-cutter advice, Barker digs into the surprising science behind achievement.",
  },
  {
    slug: "building-evolutionary-architectures",
    title: "Building Evolutionary Architectures",
    cover: "/images/book_covers/building-evolutionary-architectures.webp",
    author: "Neal Ford, Rebecca Parsons, Patrick Kua",
    summary:
      "This book provides a fresh perspective on software architecture. It's a must-read for anyone who wants to build systems that can evolve and adapt to changing requirements.",
  },
  {
    slug: "the-psychology-of-money",
    title: "Psychology of Money",
    cover: "/images/book_covers/the-psychology-of-money.webp",
    author: "Morgan Housel",
    summary:
      "A fascinating exploration of the complex relationship between money and human behavior. Housel's insights will change the way you think about wealth and financial decision-making.",
  },
];
</script>

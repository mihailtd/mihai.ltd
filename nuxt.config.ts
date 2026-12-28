// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";

const isDev = process.env.NODE_ENV !== "production";

export default defineNuxtConfig({
  compatibilityDate: "2026-08-08",
  devtools: { enabled: isDev },
  modules: [
    "@nuxtjs/turnstile",
    "@nuxt/image",
    "@nuxtjs/sitemap",
    "@nuxtjs/robots",
    "@nuxtjs/color-mode",
    "@nuxt/content",
  ],
  css: [
    "@fontsource-variable/inter/index.css",
    "@fontsource-variable/source-serif-4/index.css",
    "@fontsource-variable/inter/wght-italic.css",
    "@/assets/index.css",
    "vue-echarts/style.css",
    "katex/dist/katex.min.css",
    "remark-github-blockquote-alert/alert.css",
  ],
  content: {
    build: {
      markdown: {
        highlight: {
          // the site is dark only: one dark theme, so no light token colours leak onto it
          theme: "github-dark-default",
          langs: [
            "bash",
            "shell",
            "yaml",
            "sql",
            "json",
            "rust",
            "toml",
            "typescript",
            "javascript",
            "powershell",
            "graphql",
            "c",
            "ini",
            "dockerfile",
            "diff",
            "python",
            "vue",
            "html",
            "css",
            "go",
          ],
        },
      },
    },
  },
  mdc: {
    remarkPlugins: {
      "remark-math": {},
    },
    rehypePlugins: {
      "rehype-katex": {},
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  turnstile: {
    siteKey: "0x4AAAAAAAUBxBNAPgRBo5hj",
    // Set NUXT_TURNSTILE_SECRET_KEY as a Cloudflare Worker secret.
    secretKey: "",
  },
  runtimeConfig: {
    // Google Apps Script web app that appends the message to a Google Sheet.
    // Override with NUXT_CONTACT_WEBHOOK_URL / NUXT_CONTACT_WEBHOOK_SECRET.
    contactWebhookUrl:
      "https://script.google.com/macros/s/AKfycbwSFjdg4IwKtacpoAKMrou0wZLkos95X0wh__NaMQV2nkz6J6eB9acdeZhBGnhAcitRIg/exec",
    contactWebhookSecret: "",
  },
  build: {
    transpile: ["echarts", "zrender", "tslib", "vue-echarts"],
  },
  app: {
    pageTransition: { name: "page", mode: "out-in" },
    head: {
      htmlAttrs: { lang: "en" },
      title:
        "Mihai Farcas - Software Architect, Agentic AI Expert & Content Creator",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content:
            "Mihai Farcas is a Software Architect specializing in Agentic AI, AI automations, and n8n consulting. YouTube content creator at Let's Talk Dev, helping developers build scalable enterprise systems.",
        },
        {
          name: "keywords",
          content:
            "Mihai Farcas, software architect, agentic ai, ai automations, n8n, n8n automations, n8n technical writer, content creator, consulting, youtube, software engineering, enterprise architecture, ai agents, langraph, automation workflows",
        },
        {
          name: "author",
          content: "Mihai Farcas",
        },
        // Open Graph
        { property: "og:type", content: "website" },
        { property: "og:url", content: "https://mihai.ltd/" },
        {
          property: "og:title",
          content:
            "Mihai Farcas - Software Architect, Agentic AI Expert & Content Creator",
        },
        {
          property: "og:description",
          content:
            "Mihai Farcas is a Software Architect specializing in Agentic AI, AI automations, and n8n consulting. YouTube content creator at Let's Talk Dev.",
        },
        { property: "og:image", content: "https://mihai.ltd/og-cover.jpg" },
        // Twitter
        { name: "twitter:card", content: "summary_large_image" },
        {
          name: "twitter:title",
          content:
            "Mihai Farcas - Software Architect, Agentic AI Expert & Content Creator",
        },
        {
          name: "twitter:description",
          content:
            "Software Architect specializing in Agentic AI, AI automations, and n8n consulting. YouTube content creator at Let's Talk Dev.",
        },
        { name: "twitter:image", content: "https://mihai.ltd/og-cover.jpg" },
        { name: "twitter:site", content: "@letstalkdev" },
        { name: "twitter:creator", content: "@letstalkdev" },
      ],
      link: [{ rel: "canonical", href: "https://mihai.ltd/" }],
    },
  },
  site: {
    url: "https://mihai.ltd",
    name: "Mihai Farcas - Software Architect & Content Creator",
  },
  image: {},
  robots: {
    groups: [{ userAgent: "*", allow: "/" }],
    sitemap: ["https://mihai.ltd/sitemap.xml"],
  },
  prerender: {
    crawlLinks: true,
    routes: ["/", "/blog", "/radar", "/stack", "/contact", "/sitemap.xml"],
  },
  routeRules: {
    // Content-hashed build assets are safe to cache forever — a filename
    // change invalidates the cache automatically.
    "/_nuxt/**": {
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
    "/images/**": {
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
    // Explicitly prerender blog list, articles, and stack for static Cloudflare Workers serving
    "/blog": { prerender: true },
    "/blog/**": { prerender: true },
    "/stack": { prerender: true },
    "/projects": { prerender: true },
    // Own products used to have radar reports; they live on /projects now
    "/blog/retroagile": {
      prerender: false,
      redirect: { to: "/projects#retroagile", statusCode: 301 },
    },
    "/blog/innovi-care": {
      prerender: false,
      redirect: { to: "/projects#innovi-care", statusCode: 301 },
    },
    // Backward compatibility redirects for legacy /books URLs
    "/books": {
      redirect: { to: "/blog?type=book_summary", statusCode: 301 },
    },
    "/books/**": {
      redirect: { to: "/blog/**", statusCode: 301 },
    },
  },
  nitro: {
    prerender: {
      autoSubfolderIndex: false,
    },
  },
  hooks: {
    // Wrap the Cloudflare handler so missing build files are never cached
    "nitro:init"(nitro) {
      if (!nitro.options.preset.startsWith("cloudflare")) return;
      nitro.options.alias["#cloudflare-entry"] = nitro.options.entry;
      nitro.options.entry = fileURLToPath(
        new URL("./server/cloudflare/entry.ts", import.meta.url),
      );
    },
  },
});

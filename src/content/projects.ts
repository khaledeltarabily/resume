import type { MobileProject } from "@/types/resume";

/**
 * ✏️  Your apps, in the order they appear in the showcase.
 *
 * Screenshots, icons and preview videos go in `public/projects/<slug>/` and are
 * referenced from `media` below, e.g. `/projects/rita/01.png`.
 *
 * Projects marked `draft: true` show up while you run `npm run dev` (with a
 * "Draft" badge) and are left out of production builds. Remove the flag once a
 * template has your real data in it.
 *
 * Search this file for "TODO" to find every spot that still needs your input.
 */
export const projects = [
  /* ------------------------------------------------------------------ */
  /* 1 · Rita — live on the App Store                                   */
  /* ------------------------------------------------------------------ */
  {
    slug: "rita",
    name: "Rita",
    localizedName: { text: "ريتا", lang: "ar", dir: "rtl" },
    tagline: "Telehealth for weight-loss journeys, from first consult to follow-up.",
    description:
      "Rita connects patients with certified specialists over chat, voice and video, guides intragastric-balloon patients through scheduled follow-up, and turns progress into charts, challenges and rewards.",
    category: "Health & Fitness",
    year: 2020, // LinkedIn: Nov 2020 – Jan 2021 (the store listings went live in 2026)
    role: "Mobile Developer — built the app",
    platforms: ["flutter", "ios", "android"],
    stack: ["Flutter", "Dart"], // TODO: add the rest, e.g. "Firebase", "WebRTC"
    links: {
      appStore: "https://apps.apple.com/ie/app/rita-%D8%B1%D9%8A%D8%AA%D8%A7/id6760342575",
      playStore: "https://play.google.com/store/apps/details?id=com.cs.flutter.rita",
    },
    metrics: [
      { value: "1.2s", label: "Launch time" },
      { value: "100MB", label: "Memory" },
      { value: "95%", label: "Test coverage" },
    ],
    impact: [
      { label: "Launch time", before: "2.6s", after: "1.2s", note: "54% faster" },
      { label: "Memory", before: "161MB", after: "100MB", note: "38% less" },
      { label: "Crash rate", after: "<1%", note: "Fixed 10+ bugs" },
      { label: "Test coverage", after: "95%" },
    ],
    features: [
      "Book online sessions and talk to specialists by chat, voice or video",
      "Register an intragastric balloon by QR code, activate its warranty and get scheduled follow-ups",
      "Automatic BMI, weight-progress charts, medical records and session reports",
      "Treatment packages, weight-loss challenges with rewards, and a points wallet",
    ],
    highlights: [
      "Built the app in Flutter, shipping iOS and Android from one codebase",
      "Cut launch time from 2.6s to 1.2s and memory from 161MB to 100MB",
      "Fixed 10+ bugs to keep the crash rate under 1%, backed by 95% test coverage",
    ],
    media: {
      // App screens cut from the App Store mockups at the phone frame's ratio.
      screenshots: [
        "/projects/rita/01.jpg", // Home: service providers
        "/projects/rita/02.jpg", // Sessions
        "/projects/rita/03.jpg", // Chats
        "/projects/rita/04.jpg", // Specialist profile
        "/projects/rita/05.jpg", // Book a session
        "/projects/rita/06.jpg", // Reviews
      ],
      icon: "/projects/rita/icon.png",
    },
    brandColor: "#5a4fcf",
    featured: true,
  },

  /* ------------------------------------------------------------------ */
  /* 2 · Nafeza — Egypt's National Single Window for Trade              */
  /* ------------------------------------------------------------------ */
  {
    slug: "nafeza",
    name: "Nafeza",
    localizedName: { text: "نافذة", lang: "ar", dir: "rtl" },
    tagline: "Customs and trade inquiries for Egypt's traders, on the go.",
    description:
      "The mobile app of Nafeza, Egypt's National Single Window for Trade. Traders follow their customs declarations in real time, search the customs tariff, check official exchange rates and see live queues at logistics service centers, so they can act fast and speed up clearance.",
    category: "Business · Government",
    year: 2020,
    role: "Mobile Application Developer → Senior",
    platforms: ["android", "ios"], // TODO: add "flutter" if the app is built with it
    stack: ["Android", "iOS", "Cross-platform"], // TODO: e.g. "Flutter", "Dart", "REST"
    links: {
      appStore: "https://apps.apple.com/us/app/nafeza/id1481961269",
      playStore: "https://play.google.com/store/apps/details?id=com.mts.nafeza",
      website: "https://www.nafeza.gov.eg",
    },
    metrics: [
      { value: "28→4", label: "Days to release customs" },
      { value: "50K+", label: "Google Play downloads" },
      { value: "4.0★", label: "Google Play rating" },
    ],
    impact: [
      { label: "Launch time", before: "4.2s", after: "1.8s", note: "57% faster" },
      { label: "Memory", before: "180MB", after: "90MB", note: "Half the footprint" },
      { label: "Crash rate", after: "<0.1%", note: "Fixed 30+ bugs" },
      { label: "Retention", before: "35%", after: "90%", note: "After v3" },
      { label: "Rating", before: "3.7★", after: "4.0★", note: "Google Play" },
    ],
    features: [
      "Track declarations live by national ID and mobile number: status, required documents, invoices and financial claims",
      "Declarations split into in-progress and finished, with the details traders need to act",
      "Customs tariff search by 10-digit HS code or goods name",
      "Official customs exchange rates for every currency against the Egyptian pound",
      "Live status of logistics service centers: people waiting, open windows and average wait",
      "Account management with sub-accounts for organizations, e-delegations and Advance Cargo Information (ACID) requests",
      "Transaction notifications and the latest Nafeza news",
    ],
    highlights: [
      "Built and structured the Android and iOS apps from the start, and have maintained them since 2020",
      "Part of the team behind the Nafeza Portal, the web platform the apps are built on",
      // TODO: the engineering story, e.g. architecture, offline handling, Arabic RTL support
    ],
    media: {
      // App screens cut from the Google Play mockups at the phone frame's
      // ratio (padded top and bottom, never cropped at the sides).
      screenshots: [
        "/projects/nafeza/01.jpg", // Home
        "/projects/nafeza/02.jpg", // Track a customs declaration
        "/projects/nafeza/03.jpg", // Logistics service centers map
        "/projects/nafeza/04.jpg", // Advance Cargo Information (ACI) request
        "/projects/nafeza/05.jpg", // Services guide
      ],
      icon: "/projects/nafeza/icon.png",
    },
    brandColor: "#17529e",
  },

  /* ------------------------------------------------------------------ */
  /* 3 · My CG — CitiesGate's community app                             */
  /* ------------------------------------------------------------------ */
  {
    slug: "my-cg",
    name: "My CG",
    tagline: "The whole compound in one app: gate passes, bills, deliveries and home services.",
    description:
      "The resident app for CitiesGate. Residents let visitors in with a QR code, pay community bills, order groceries and laundry with live tracking, and request maintenance and home services step by step — in Arabic and English.",
    category: "Lifestyle · Community",
    year: 2026,
    role: "Mobile Developer — built and published the app", // TODO: check the wording
    platforms: ["ios", "android"], // TODO: add "flutter" if it's built with it
    stack: ["iOS", "Android"], // TODO: e.g. "Flutter", "Dart"
    links: {
      appStore: "https://apps.apple.com/us/app/my-cg-app/id6789907788",
      playStore: "https://play.google.com/store/apps/details?id=com.vosaas.my_cg",
      website: "https://citiesgate.com/",
    },
    metrics: [
      { value: "98%", label: "Test coverage" },
      { value: "AR · EN", label: "Full bilingual, RTL" },
    ],
    impact: [
      { label: "Crash rate", after: "<5%" },
      { label: "Test coverage", after: "98%" },
    ],
    features: [
      "Visitor and vehicle passes with QR codes for fast, secure gate entry",
      "Bills and payments: invoices, payment status and community fees",
      "Groceries, retail and laundry orders, tracked live to the door",
      "Maintenance, cleaning and home-service requests, followed step by step",
      "Community news, events, surveys and vehicle stickers",
      "Multiple properties per account, real-time notifications, Arabic and English",
    ],
    highlights: [
      "Built and published the app on the App Store and Google Play",
      "98% test coverage across the app",
      // TODO: the engineering story, e.g. QR passes, payments, live order tracking
    ],
    media: {
      // App screens cut from the Google Play mockups at the phone frame's ratio.
      screenshots: [
        "/projects/my-cg/01.jpg", // Home
        "/projects/my-cg/02.jpg", // Supermarket
        "/projects/my-cg/03.jpg", // Order tracking
        "/projects/my-cg/04.jpg", // Bills
        "/projects/my-cg/05.jpg", // Visitor QR pass
      ],
      icon: "/projects/my-cg/icon.png",
    },
    brandColor: "#d3f113",
  },

  /* ------------------------------------------------------------------ */
  /* 4 · TEMPLATE — Fintech, native iOS + Android                       */
  /* ------------------------------------------------------------------ */
  {
    slug: "fintech-wallet", // TODO
    name: "Ledger Wallet", // TODO: app name
    tagline: "Banking and payments with instant transfers and biometric security.", // TODO
    description:
      // TODO
      "A fully native banking app: card management, instant peer-to-peer transfers, spending insights and bank-grade security, built separately in SwiftUI and Jetpack Compose for a platform-perfect feel.",
    category: "Finance",
    year: 2025, // TODO
    role: "Senior iOS & Android Engineer", // TODO
    platforms: ["ios", "android"],
    stack: ["Swift", "SwiftUI", "Combine", "Kotlin", "Jetpack Compose", "Coroutines", "Hilt"], // TODO
    links: {
      appStore: "https://apps.apple.com/", // TODO
      playStore: "https://play.google.com/store", // TODO
    },
    metrics: [
      { value: "500k+", label: "Active users" }, // TODO
      { value: "4.8★", label: "Store rating" }, // TODO
      { value: "<1s", label: "Cold start" }, // TODO
    ],
    features: [
      "Instant P2P transfers and QR payments", // TODO
      "Virtual and physical card controls", // TODO
      "Spending insights with category budgets", // TODO
    ],
    highlights: [
      "Face ID / BiometricPrompt with Secure Enclave and Android Keystore-backed keys", // TODO
      "Certificate pinning, jailbreak/root detection and encrypted local storage", // TODO
      "Shared API contract tests keeping both native clients in lock-step", // TODO
    ],
    media: { screenshots: [] }, // TODO: "/projects/fintech-wallet/01.png", …
    brandColor: "#6d5dfc", // TODO
    draft: true,
  },

  /* ------------------------------------------------------------------ */
  /* 5 · TEMPLATE — High-scale Flutter e-commerce                       */
  /* ------------------------------------------------------------------ */
  {
    slug: "shopfront", // TODO
    name: "Shopfront", // TODO
    tagline: "A single Flutter codebase serving millions of shoppers on iOS and Android.", // TODO
    description:
      // TODO
      "A high-traffic commerce app with a server-driven home feed, lightning-fast search, one-tap checkout and live order tracking — shipped weekly from one Flutter codebase.",
    category: "Shopping",
    year: 2024, // TODO
    role: "Flutter Tech Lead", // TODO
    platforms: ["flutter"],
    stack: ["Flutter", "Dart", "Riverpod", "GoRouter", "Dio", "Firebase", "Codemagic"], // TODO
    links: {
      appStore: "https://apps.apple.com/", // TODO
      playStore: "https://play.google.com/store", // TODO
    },
    metrics: [
      { value: "2M+", label: "Downloads" }, // TODO
      { value: "60fps", label: "On mid-range Android" }, // TODO
      { value: "+18%", label: "Checkout conversion" }, // TODO
    ],
    features: [
      "Server-driven home feed and campaigns", // TODO
      "Instant search with filters and voice input", // TODO
      "One-tap checkout with Apple Pay and Google Pay", // TODO
    ],
    highlights: [
      "Server-driven UI so marketing ships campaigns without app releases", // TODO
      "Image pipeline and list virtualization keeping scrolling at 60fps on low-end devices", // TODO
      "Platform channels for native payments and push, with full widget and golden test coverage", // TODO
    ],
    media: { screenshots: [] }, // TODO
    brandColor: "#ff7a45", // TODO
    draft: true,
  },

  /* ------------------------------------------------------------------ */
  /* 6 · TEMPLATE — Real-time social / IoT                              */
  /* ------------------------------------------------------------------ */
  {
    slug: "pulse-home", // TODO
    name: "Pulse Home", // TODO
    tagline: "Real-time control and live status for thousands of connected devices.", // TODO
    description:
      // TODO
      "A smart-home companion that pairs devices over Bluetooth LE, streams live state over MQTT, and lets households share scenes and activity in real time — with widgets and Live Activities on the lock screen.",
    category: "Lifestyle",
    year: 2023, // TODO
    role: "Senior Mobile Engineer", // TODO
    platforms: ["ios", "android"],
    stack: ["Kotlin Multiplatform", "SwiftUI", "Jetpack Compose", "Bluetooth LE", "MQTT", "WidgetKit"], // TODO
    links: {
      appStore: "https://apps.apple.com/", // TODO
      playStore: "https://play.google.com/store", // TODO
    },
    metrics: [
      { value: "120k", label: "Devices online" }, // TODO
      { value: "<150ms", label: "Command latency" }, // TODO
      { value: "99.95%", label: "Crash-free users" }, // TODO
    ],
    features: [
      "Bluetooth LE pairing in under 10 seconds", // TODO
      "Live device status, scenes and automations", // TODO
      "Shared household activity feed", // TODO
    ],
    highlights: [
      "Kotlin Multiplatform core sharing networking, state and BLE protocol logic", // TODO
      "Offline-first sync with conflict resolution for shared scenes", // TODO
      "Live Activities and widgets fed by background push", // TODO
    ],
    media: { screenshots: [] }, // TODO
    brandColor: "#f472b6", // TODO
    draft: true,
  },
] as const satisfies readonly MobileProject[];

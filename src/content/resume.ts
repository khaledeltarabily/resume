import type { Resume } from "@/types/resume";
import { projects } from "./projects";

/**
 * ✏️  Single source of truth for everything on the site.
 *
 * Projects live in `./projects.ts` (they carry screenshots, metrics and
 * highlights, so they get their own file); everything else is here.
 * Search for "TODO" to find every placeholder that still needs your details.
 * Sections hide themselves when their list is empty.
 */
export const resume = {
  profile: {
    name: "Khalid Eltarabeely",
    title: "Senior Mobile Developer",
    titleHighlight: "Mobile",
    tagline: "8+ years building native & cross-platform experiences.",
    headline:
      "I build fast, fluid apps for Android and iOS — with Flutter and native Android — from first prototype to App Store and Google Play release.",
    bio: [
      "I'm a senior mobile developer at Misr Technology Services in Cairo, where I've spent the last seven years building Nafeza, Egypt's National Single Window for Trade. Its apps let traders track customs declarations, search the tariff and check exchange rates from their phone, and the platform helped cut customs release from 28 days to 4.",
      "I started out building Android apps in Java as a freelancer and at agencies, from a lawyer-office app to a live video streaming network, and moved to Flutter to ship to both stores from one codebase. I care about clean code, solid architecture and apps that feel at home on the device in your hand.",
    ],
    location: "Cairo, Egypt",
    email: "khaled.eltarabily@gmail.com",
    availability: {
      isAvailable: true,
      label: "Open to senior mobile roles",
    },
    // cvPath: "/cv.pdf", // TODO: put your CV at public/cv.pdf and uncomment
  },

  socials: [
    { platform: "github", label: "GitHub", url: "https://github.com/khaledeltarabily" },
    { platform: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/khalid-eltarabeely-bb443117a" },
    { platform: "appstore", label: "App Store", url: "https://apps.apple.com/us/developer/khalid-eltarabeely/id6789907790" },
    { platform: "playstore", label: "Google Play", url: "https://play.google.com/store/apps/developer?id=Technology+Geek" },
  ],

  stats: [
    { value: "8+", label: "Years building apps" },
    { value: "10+", label: "Apps shipped" },
    { value: "28→4", label: "Days to clear customs with Nafeza" },
  ],

  highlights: [
    {
      title: "Native craft",
      description: "SwiftUI and Jetpack Compose apps that follow each platform's conventions instead of fighting them.",
    },
    {
      title: "Cross-platform pragmatism",
      description: "Flutter when one codebase wins — with platform channels for the parts that must stay native.",
    },
    {
      title: "Performance at 120fps",
      description: "Profiling with Instruments and Android Studio until launch, scrolling and animations feel instant.",
    },
    {
      title: "Release engineering",
      description: "CI/CD, automated testing, feature flags and staged rollouts that make shipping weekly boring.",
    },
  ],

  // The five beats of the scroll-driven intro. Keep titles short (they're huge).
  // Beat 1 (Sketch) is drawn by the living flow and beat 3 (Test) by the code core,
  // so keep those two in place; the phone tells the rest.
  film: [
    {
      label: "Sketch",
      title: "Starting from a sketch",
      body: "Every app begins as a rough flow: who opens it, what they need in the first ten seconds, and what can wait for version two.",
      tags: ["User flows", "Figma", "Prototypes", "Product specs"],
    },
    {
      label: "Build",
      title: "Native at the core",
      body: "SwiftUI on iOS, Jetpack Compose on Android, Flutter when one codebase is the smarter bet — always working with the platform, never against it.",
      tags: ["Swift", "Kotlin", "Dart", "SwiftUI", "Compose"],
    },
    {
      label: "Test",
      title: "Proven layer by layer",
      body: "Business logic at the core, data and UI layered around it, every dependency pointing inward — and tests through every layer, so each change is proven before it ships.",
      tags: ["Clean Architecture", "MVVM / MVI", "XCTest", "Espresso", "Golden tests"],
    },
    {
      label: "Ship",
      title: "Into both stores",
      body: "Automated builds, tests and signing turn every merge into a release candidate, so shipping weekly feels routine instead of risky.",
      tags: ["App Store", "Google Play", "TestFlight", "Fastlane", "CI/CD"],
    },
    {
      label: "Grow",
      title: "Letting it live",
      body: "Launch is where the real work starts: crash-free sessions, faster cold starts, and features people actually come back for.",
      tags: ["Analytics", "Crashlytics", "Feature flags", "Staged rollouts"],
    },
  ],

  stack: [
    {
      id: "ios",
      title: "Native iOS",
      languages: "Swift · Objective-C",
      summary: "Modern SwiftUI with UIKit where it counts, structured concurrency, and apps that feel like Apple built them.",
      skills: ["Swift", "SwiftUI", "UIKit", "Combine", "async/await", "Core Data", "SwiftData", "WidgetKit", "XCTest", "Objective-C"],
      snippet: {
        filename: "FeedView.swift",
        language: "swift",
        code: `struct FeedView: View {
  @State private var model = FeedModel()

  var body: some View {
    List(model.items) { ItemRow(item: $0) }
      .refreshable { await model.reload() }
      .task { await model.load() }
  }
}`,
      },
    },
    {
      id: "android",
      title: "Native Android",
      languages: "Kotlin · Java",
      summary: "Compose-first UI, coroutines and Flow, and modular architecture that scales with the team.",
      skills: ["Kotlin", "Jetpack Compose", "Coroutines", "Flow", "Hilt", "Room", "WorkManager", "Retrofit", "Espresso", "Java"],
      snippet: {
        filename: "FeedScreen.kt",
        language: "kotlin",
        code: `@Composable
fun FeedScreen(vm: FeedViewModel = hiltViewModel()) {
  val items by vm.items.collectAsStateWithLifecycle()

  LazyColumn {
    items(items, key = { it.id }) { ItemRow(it) }
  }
}`,
      },
    },
    {
      id: "flutter",
      title: "Flutter",
      languages: "Dart",
      summary: "One codebase, two stores — with native platform channels when the product needs them.",
      skills: ["Flutter", "Dart", "Riverpod", "Bloc", "GoRouter", "Platform channels", "Golden tests"],
      snippet: {
        filename: "feed_screen.dart",
        language: "dart",
        code: `class FeedScreen extends ConsumerWidget {
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final items = ref.watch(feedProvider);
    return items.when(
      data: (list) => FeedList(list),
      loading: () => const Loader(),
      error: (e, _) => ErrorView(e),
    );
  }
}`,
      },
    },
    {
      id: "tooling",
      title: "Architecture, CI/CD & Tooling",
      languages: "Ship weekly, sleep well",
      summary: "Clean, modular architecture and automated pipelines from pull request to staged rollout.",
      skills: [
        "Clean Architecture",
        "MVVM / MVI",
        "Modularization",
        "Fastlane",
        "GitHub Actions",
        "Bitrise",
        "Codemagic",
        "Firebase",
        "Crashlytics",
        "Feature flags",
        "REST / GraphQL",
      ],
      pipeline: ["Build", "Test", "Sign", "Ship"],
    },
  ],

  projects,

  // Smaller projects for the "More work" index (each row expands), newest
  // first. Taken from the Projects section on LinkedIn and both store pages.
  moreWork: [
    {
      year: 2026,
      client: "CitiesGate",
      name: "My CG",
      tagline: "A community app for residents: gate passes, bills, deliveries and home services.",
      whatIDid:
        "Built and published the iOS app. Residents create visitor and vehicle passes with QR codes, pay community bills, order groceries and laundry with live tracking, and request maintenance step by step.",
      stack: ["iOS"], // TODO: e.g. "Flutter", "Dart"
      links: { appStore: "https://apps.apple.com/us/app/my-cg-app/id6789907788" },
    },
    {
      year: 2023,
      client: "Independent",
      name: "Expirest",
      tagline: "A marketplace where pharmacists in Egypt sell unsold medicines before they expire.",
      whatIDid:
        "Built the app with Momen: pharmacists post unsold or slow-moving medicines at a discount and get offers from pharmacists across Egypt, so stock doesn't expire on the shelf.",
      result: "1K+ downloads and a 4.6★ rating on Google Play.",
      stack: ["Cross-platform"], // TODO: e.g. "Flutter", "Firebase"
      links: { playStore: "https://play.google.com/store/apps/details?id=com.expire.expirest.expirest" },
    },
    {
      year: 2021,
      client: "Real-estate ERP", // TODO: the client's name
      name: "Solid ERP",
      tagline: "Business process management for real-estate companies, on iOS and Android.",
      whatIDid:
        "Built the iOS and Android apps for an integrated ERP that automates back-office work across technology, services and HR.",
      stack: ["Cross-platform", "iOS", "Android"], // TODO: e.g. "Flutter"
    },
    {
      year: 2021,
      client: "Misr Technology Services",
      name: "Customs Attendance",
      tagline: "Staff attendance and payroll for Egyptian Customs, on iOS and Android.",
      whatIDid:
        "Built and structured the iOS and Android apps: attendance, overtime and remarks, automatic salary calculation and data export.",
      stack: ["Cross-platform", "iOS", "Android"], // TODO: e.g. "Flutter"
    },
    {
      year: 2020,
      client: "Misr Technology Services",
      name: "Nafeza Portal",
      tagline: "The web portal of Egypt's National Single Window for Trade.",
      whatIDid:
        "Built the portal with a team of five. Traders submit customs, inspection and port documents once, through a single platform.",
      result: "Customs release cut from 28 days to 4.",
      stack: ["Web"], // TODO: the portal's stack
      url: "https://www.nafeza.gov.eg",
    },
    {
      year: 2019,
      client: "Wingo Technology",
      name: "WingoLIVE",
      tagline: "A social network for live streaming, video calls and trending videos.",
      whatIDid: "Built the Android app: start a live stream or watch popular ones, make video calls and browse the most popular videos.",
      stack: ["Android", "Java"],
    },
    {
      year: 2019,
      client: "Tech Village",
      name: "Who Caller?",
      tagline: "Identify unknown callers, chat, and block spam calls and SMS.",
      whatIDid: "Built and structured the Android app for a Cairo web and marketing agency.",
      stack: ["Android", "Java"],
    },
    {
      year: 2019,
      client: "Tech Village",
      name: "Ask El Basha",
      tagline: "Helps you choose the right smartphone.",
      whatIDid: "Built and structured the Android app for a Cairo web and marketing agency.",
      stack: ["Android", "Java"],
    },
    {
      year: 2018,
      client: "Self-employed",
      name: "Seebhha",
      tagline: "An ad-free electronic tasbeeh with daily adhkar, reminders and the qibla direction.",
      whatIDid:
        "Designed, built and published the Android app: a tasbeeh counter that remembers each dhikr's count, morning, evening and after-prayer adhkar, custom adhkar, scheduled reminders, night mode and a qibla finder, all offline.",
      result: "50K+ downloads and a 4.8★ rating on Google Play.",
      stack: ["Android", "Java"],
      links: { playStore: "https://play.google.com/store/apps/details?id=com.developer.khaled_pc.electronic_device" },
    },
    {
      year: 2018,
      client: "Freelance",
      name: "Lawyer Office",
      tagline: "A practice-management app that organizes a lawyer's daily routine.",
      whatIDid: "Built and structured the Android app as a freelancer in Port Said.",
      stack: ["Android", "Java"],
    },
    {
      year: 2018,
      client: "Graduation project",
      name: "Tech Care",
      tagline: "Online clinic booking: find a doctor by specialty and reserve an open slot.",
      whatIDid:
        "Built the Android app of the Clinics Online Reservation System: patients search doctors by specialty, find the nearest clinic and book a slot, and doctors manage their clinic and reservations.",
      stack: ["Android", "Java"],
    },
  ],

  // Awards, store features, talks, press. Placeholder data, as above.
  recognition: [
    {
      name: "App Store feature", // TODO
      detail: "Shopfront in “Apps We Love”, MENA storefronts", // TODO
      year: 2024, // TODO
      draft: true,
    },
    {
      name: "Google Play shortlist", // TODO
      detail: "Pulse Home, Best Everyday Essentials", // TODO
      year: 2023, // TODO
      draft: true,
    },
    {
      name: "Conference talk", // TODO
      detail: "“Shipping weekly without drama” — Flutter Cairo meetup", // TODO
      year: 2022, // TODO
      draft: true,
    },
    {
      name: "Hackathon, 1st place", // TODO
      detail: "Offline-first health app built in 48 hours", // TODO
      year: 2019, // TODO
      draft: true,
    },
  ],

  experience: [
    {
      company: "Misr Technology Services",
      role: "Senior Mobile Application Developer",
      location: "Cairo, Egypt",
      start: "2022-01",
      summary: "Leading mobile work on Nafeza, Egypt's National Single Window for Trade.",
      achievements: [
        "Build and maintain the Nafeza apps on Android and iOS, used by traders to follow customs declarations in real time.",
        "Declaration tracking, customs tariff search, official exchange rates and live queue status for logistics service centers, all in one app.",
        // TODO: add what you've led or improved as a senior (team size, releases, numbers)
      ],
      stack: ["Flutter", "Dart", "Android", "Java", "Clean code", "Agile"],
      platforms: ["flutter", "android", "ios"],
    },
    {
      company: "Misr Technology Services",
      role: "Mobile Application Developer",
      location: "Cairo, Egypt",
      start: "2019-12",
      end: "2021-12",
      achievements: [
        "Built and structured the Nafeza mobile app and the Customs Attendance app for iOS and Android.",
        "Helped build the Nafeza Portal, which cut customs release from 28 days to 4 so traders move cargo faster.",
      ],
      stack: ["Flutter", "Android", "Java", "Cross-platform"],
      platforms: ["flutter", "android", "ios"],
    },
    {
      company: "Wingo Technology LLC",
      role: "Android Developer",
      location: "Cairo, Egypt",
      start: "2019-08",
      end: "2019-11",
      achievements: [
        "Built a live video streaming social network: live streams, video calls and trending videos.",
      ],
      stack: ["Android", "Java"],
      platforms: ["android"],
    },
    {
      company: "Tech Village for Marketing Solutions",
      role: "Android Developer",
      location: "Cairo, Egypt",
      start: "2019-02",
      end: "2019-07",
      achievements: [
        "Built and structured the Who Caller? and Ask El Basha Android apps.",
      ],
      stack: ["Android", "Java"],
      platforms: ["android"],
    },
    {
      company: "Self-employed",
      role: "Android Developer (Freelance)",
      location: "Port Said, Egypt",
      start: "2018-02",
      end: "2019-01",
      achievements: [
        "Built and structured a Lawyer Office app for Android.",
      ],
      stack: ["Android", "Java"],
      platforms: ["android"],
    },
  ],

  education: [
    {
      institution: "Suez Canal University",
      degree: "Bachelor of Computers and Informatics, Information Systems",
      start: 2014,
      end: 2018,
      details:
        "Grade: Very Good. Graduation project: Clinics Online Reservation System. I built the Android app, where patients search doctors by specialty, find the nearest clinic and book an open slot.",
    },
  ],

  certifications: [
    {
      name: "The Complete Flutter Development Guide",
      issuer: "Udemy",
      year: 2021,
      url: "https://www.udemy.com/certificate/UC-a07e8c36-b023-4c20-9875-6d50afcc1822/",
    },
  ],
} as const satisfies Resume;

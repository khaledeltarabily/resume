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
      "I build fast, fluid apps for iOS and Android — natively in Swift and Kotlin, and cross-platform with Flutter — from first prototype to App Store and Google Play release.",
    bio: [
      // TODO: make these yours
      "I'm a senior mobile developer who has spent the last eight years shipping apps people open every day. I work natively on iOS and Android, and reach for Flutter when one codebase is the smarter bet — the goal is always an app that feels at home on the device in your hand.",
      "I care about the details users feel but rarely notice: launch time, scrolling that never drops a frame, gestures that respond instantly, and releases that go out without drama. I've led mobile teams, set up CI/CD and release trains, and mentored engineers along the way.",
    ],
    location: "Cairo, Egypt", // TODO
    email: "you@example.com", // TODO: your email (used by the copy button and mailto links)
    availability: {
      isAvailable: true,
      label: "Open to senior mobile roles",
    },
    // cvPath: "/cv.pdf", // TODO: put your CV at public/cv.pdf and uncomment
  },

  socials: [
    { platform: "github", label: "GitHub", url: "https://github.com/your-username" }, // TODO
    { platform: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/your-username" }, // TODO
    { platform: "appstore", label: "App Store", url: "https://apps.apple.com/developer/id000000000" }, // TODO: your App Store developer page
    { platform: "playstore", label: "Google Play", url: "https://play.google.com/store/apps/dev?id=0000000000000000000" }, // TODO: your Play Console developer page
  ],

  stats: [
    { value: "8+", label: "Years building apps" },
    { value: "20+", label: "Apps shipped" }, // TODO
    { value: "3", label: "Platforms, one craft" },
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

  // Smaller projects for the "More work" index (each row expands).
  // TODO: every entry below is placeholder data. Replace it with your own work
  // and delete `draft: true` — drafts only show while you run `npm run dev`.
  moreWork: [
    {
      year: 2025,
      client: "Freelance", // TODO
      name: "Clinic Queue", // TODO
      tagline: "Walk-in queue tickets for clinics, with live wait times.", // TODO
      whatIDid: "Designed and built the Flutter app and its admin dashboard, from first sketch to both stores.", // TODO
      result: "Average waiting-room time down 35% in the pilot clinics.", // TODO
      stack: ["Flutter", "Riverpod", "Firebase"], // TODO
      draft: true,
    },
    {
      year: 2024,
      client: "Acme Mobile", // TODO
      name: "Design System Kit", // TODO
      tagline: "One component library shared by three apps.", // TODO
      whatIDid: "Built SwiftUI and Compose twins of every component, with snapshot tests and a living catalog app.", // TODO
      result: "New screens shipped about twice as fast.", // TODO
      stack: ["SwiftUI", "Jetpack Compose", "Snapshot tests"], // TODO
      draft: true,
    },
    {
      year: 2022,
      client: "Startup Labs", // TODO
      name: "Rider Tracking", // TODO
      tagline: "Live courier tracking for a last-mile delivery startup.", // TODO
      whatIDid: "Built background location updates that respect battery and both platforms' privacy rules.", // TODO
      result: "Battery use cut by 40% compared with the first version.", // TODO
      stack: ["Kotlin", "Swift", "Core Location", "Fused Location"], // TODO
      draft: true,
    },
    {
      year: 2020,
      client: "Agency Co.", // TODO
      name: "Recipe Box", // TODO
      tagline: "Offline-first recipes app with home-screen widgets.", // TODO
      whatIDid: "Took the app from Java to Kotlin, then added widgets, offline sync and dark mode.", // TODO
      stack: ["Kotlin", "Room", "WorkManager", "Glance"], // TODO
      url: "https://example.com", // TODO
      draft: true,
    },
    {
      year: 2018,
      client: "Open source", // TODO
      name: "swift-snapshot-diff", // TODO
      tagline: "A tiny library that diffs UI snapshots in CI.", // TODO
      whatIDid: "Wrote and maintain the library; it posts a visual diff on every pull request.", // TODO
      stack: ["Swift", "GitHub Actions"], // TODO
      url: "https://github.com/your-username", // TODO
      draft: true,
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

  // TODO: replace with your real roles, newest first. Dates are `YYYY-MM`;
  // omit `end` for your current position.
  experience: [
    {
      company: "Acme Mobile", // TODO
      companyUrl: "https://example.com", // TODO
      role: "Senior Mobile Developer", // TODO
      location: "Remote", // TODO
      start: "2023-01", // TODO
      summary: "Leading mobile for a consumer product used by hundreds of thousands of people.", // TODO
      achievements: [
        "Led a team of 5 across native iOS, native Android and a Flutter companion app.", // TODO
        "Cut cold-start time by 40% and lifted crash-free sessions to 99.9%.", // TODO
        "Built a CI/CD release train with Fastlane and staged rollouts, shipping weekly.", // TODO
      ],
      stack: ["Swift", "SwiftUI", "Kotlin", "Compose", "Flutter", "Fastlane"], // TODO
      platforms: ["ios", "android", "flutter"],
    },
    {
      company: "Startup Labs", // TODO
      role: "Flutter Developer", // TODO
      location: "Cairo, Egypt", // TODO
      start: "2021-03", // TODO
      end: "2022-12", // TODO
      achievements: [
        "Rebuilt two separate native apps as one Flutter codebase, halving release effort.", // TODO
        "Introduced Riverpod, golden tests and a shared design system.", // TODO
      ],
      stack: ["Flutter", "Dart", "Riverpod", "Firebase"], // TODO
      platforms: ["flutter"],
    },
    {
      company: "Agency Co.", // TODO
      role: "Android Developer", // TODO
      start: "2019-06", // TODO
      end: "2021-02", // TODO
      achievements: [
        "Shipped 8 client apps to Google Play, migrating Java codebases to Kotlin.", // TODO
        "Adopted MVVM with Jetpack, Room and WorkManager for offline-first features.", // TODO
      ],
      stack: ["Kotlin", "Java", "Jetpack", "Room", "Retrofit"], // TODO
      platforms: ["android"],
    },
    {
      company: "First Company", // TODO
      role: "Junior iOS Developer", // TODO
      start: "2017-09", // TODO
      end: "2019-05", // TODO
      achievements: [
        "Built features in Swift and Objective-C for an app with 4.7★ on the App Store.", // TODO
        "Wrote the team's first XCTest suites and automated TestFlight builds.", // TODO
      ],
      stack: ["Swift", "Objective-C", "UIKit", "Core Data"], // TODO
      platforms: ["ios"],
    },
  ],

  education: [
    {
      institution: "Cairo University", // TODO
      degree: "B.Sc. in Computer Science", // TODO
      start: 2013, // TODO
      end: 2017, // TODO
      details: "Faculty of Computers and Artificial Intelligence.", // TODO
    },
  ],

  certifications: [
    // TODO: replace with yours and delete `draft: true`.
    { name: "Associate Android Developer", issuer: "Google", year: 2020, draft: true },
  ],
} as const satisfies Resume;

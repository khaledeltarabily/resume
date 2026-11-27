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
    // TODO: add yours, e.g.
    // { name: "Associate Android Developer", issuer: "Google", year: 2020, url: "https://…" },
  ],
} as const satisfies Resume;

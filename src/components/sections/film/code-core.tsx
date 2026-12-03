"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { createCodeCoreScene, type CodeCoreScene, type CodeCoreShell } from "./code-core-scene";

/** The label on the core: the business rules everything else depends on. */
const CORE_LABEL = "Domain";

/**
 * Names on the nodes, innermost shell first: use cases, data, platform UI.
 * The first `pinned` of each stay labelled as their node turns to the front;
 * point at any other node to read its name. The platform shell is shaded
 * iOS → Flutter → Android from top to bottom: its pinned names take those
 * bands in turn (so list them Swift, Dart, Kotlin, Swift…), and the rest go
 * to the band of their language.
 */
const SHELLS: readonly CodeCoreShell[] = [
  {
    pinned: 2,
    names: [
      "GetFeedUseCase",
      "CheckoutUseCase",
      "SignInUseCase",
      "SearchUseCase",
      "PlaceOrderUseCase",
      "SyncCartUseCase",
      "RefreshSessionUseCase",
      "UpdateProfileUseCase",
    ],
  },
  {
    pinned: 3,
    names: [
      "FeedRepository",
      "AuthRepository",
      "CartStore",
      "ApiClient",
      "TokenStore",
      "ImageCache",
      "OfflineQueue",
      "AppDatabase",
      "SyncWorker",
      "RemoteConfig",
    ],
  },
  {
    pinned: 6,
    names: [
      "FeedView.swift",
      "feed_screen.dart",
      "FeedScreen.kt",
      "ProfileView.swift",
      "cart_page.dart",
      "CheckoutScreen.kt",
      "SettingsView.swift",
      "PaywallView.swift",
      "login_page.dart",
      "order_tile.dart",
      "SearchScreen.kt",
      "OrderCard.kt",
      "HomeViewModel",
      "OrderViewModel",
      "DeepLinkRouter",
    ],
  },
];

/** What a full test run counts up to. */
const TEST_COUNT = 1248;

/**
 * The "Test" beat of the intro: the app's architecture as a living core. The
 * domain glows at the center, use cases, data and platform UI wrap around it
 * in turning shells, and every dependency points inward. When the slide
 * arrives, the pieces fly together out of drifting code; then a test run
 * sweeps out from the core, shell by shell, turning each node green, again
 * every few seconds or whenever you click or tap. It sits where the phone
 * stands on the other beats (`stageRef`), draws over the whole frame, and
 * only animates while its slide is on screen. `textRef` is the slide's copy:
 * labels step out of its way.
 */
export function CodeCore({
  isActive,
  stageRef,
  textRef,
}: {
  isActive: boolean;
  stageRef: RefObject<HTMLElement | null>;
  textRef?: RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bloomRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<CodeCoreScene | null>(null);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scene = createCodeCoreScene(canvas, {
      bloom: bloomRef.current,
      reduceMotion,
      coreLabel: CORE_LABEL,
      shells: SHELLS,
      testCount: TEST_COUNT,
      getStage: () => stageRef.current?.getBoundingClientRect() ?? null,
      getQuietZone: () => textRef?.current?.getBoundingClientRect() ?? null,
    });
    sceneRef.current = scene;
    return () => {
      scene.destroy();
      sceneRef.current = null;
    };
  }, [reduceMotion, stageRef, textRef]);

  // Declared after the effect above, so a rebuilt scene picks up the current state.
  useEffect(() => {
    sceneRef.current?.setActive(isActive);
  }, [isActive, reduceMotion]);

  return (
    <div
      aria-hidden
      data-active={isActive || undefined}
      className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-700 ease-out data-active:opacity-100"
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      {/* A quarter-size copy of each frame, blurred by the compositor: the glow. */}
      <canvas
        ref={bloomRef}
        className="absolute inset-0 hidden size-full opacity-70 mix-blend-screen blur-[12px] dark:pointer-fine:block"
      />
    </div>
  );
}

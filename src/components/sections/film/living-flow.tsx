"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { createLivingFlowScene, type LivingFlowScene } from "./living-flow-scene";

/** Rides above the head, like the starting point of a prototype. */
const FLOW_LABEL = "Onboarding flow";

/**
 * The "Sketch" beat of the intro: a user flow that comes alive. Twelve
 * wireframe phones strung on a glowing spine swim after the light that
 * follows your cursor (or your tap), circling it when they arrive, hairs
 * rippling in iOS blue → Flutter cyan → Android green. It fills the whole
 * frame behind the text, and only animates while its slide is on screen.
 * `textRef` is the slide's copy: the flow's tag fades out when it drifts over it.
 */
export function LivingFlow({
  isActive,
  textRef,
}: {
  isActive: boolean;
  textRef?: RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bloomRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<LivingFlowScene | null>(null);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scene = createLivingFlowScene(canvas, {
      bloom: bloomRef.current,
      reduceMotion,
      label: FLOW_LABEL,
      getQuietZone: () => textRef?.current?.getBoundingClientRect() ?? null,
    });
    sceneRef.current = scene;
    return () => {
      scene.destroy();
      sceneRef.current = null;
    };
  }, [reduceMotion, textRef]);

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

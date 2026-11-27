/** Decorative, fixed background: aurora blobs, a faded grid and film grain. */
export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="aurora absolute -top-[20%] left-[10%] size-[40rem] rounded-full bg-[var(--blob-1)] blur-[120px]" />
      <div className="aurora aurora-delay-1 absolute top-[30%] -right-[10%] size-[36rem] rounded-full bg-[var(--blob-2)] blur-[120px]" />
      <div className="aurora aurora-delay-2 absolute -bottom-[20%] left-[30%] size-[32rem] rounded-full bg-[var(--blob-3)] blur-[120px]" />
      <div className="bg-grid absolute inset-0" />
      <div className="bg-noise absolute inset-0 opacity-[0.035] mix-blend-overlay dark:opacity-[0.06]" />
    </div>
  );
}

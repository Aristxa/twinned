/** Two overlapping discs: you and your twin. */
export function TwinMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <circle cx="12" cy="16" r="9" fill="#ff6b4a" />
      <circle cx="20" cy="16" r="9" fill="#9c8cff" style={{ mixBlendMode: "screen" }} />
    </svg>
  );
}

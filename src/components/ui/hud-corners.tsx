/** Four corner brackets for a `.hud-frame` panel. Decorative only. */
export function HudCorners() {
  return (
    <>
      {(["tl", "tr", "bl", "br"] as const).map((corner) => (
        <span key={corner} className="hud-corner" data-corner={corner} aria-hidden="true" />
      ))}
    </>
  );
}

/**
 * Below this share of its natural size a diagram's 15px labels fall under
 * about 12px. Narrower screens scroll the diagram sideways instead.
 */
export const MIN_SCALE = 0.8;

/**
 * Size a rendered Mermaid SVG from its own viewBox: full width up to its
 * natural size on wide screens, never below MIN_SCALE of it on narrow ones.
 * The SVG is hidden from assistive technology; its container carries the
 * accessible name and description.
 */
export function sizeSvg(svg: string) {
  const viewBox = svg.match(/viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) [\d.]+"/);
  const natural = viewBox ? Math.ceil(Number(viewBox[1])) : null;
  const cleaned = svg
    .replace(/<svg\b([^>]*?)\swidth="[^"]*"/, "<svg$1")
    .replace(/<svg\b([^>]*?)\sstyle="[^"]*"/, "<svg$1");
  const style = natural
    ? `width:100%;max-width:${natural}px;min-width:${Math.round(natural * MIN_SCALE)}px;height:auto;display:block;margin-inline:auto`
    : "width:100%;height:auto;display:block";
  return cleaned.replace(
    /<svg\b/,
    `<svg style="${style}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"`,
  );
}

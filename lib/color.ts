const HEX_COLOR_RE = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i;

/** Parses "#rrggbb" (the leading "#" is optional) into [r, g, b], or null when the string is not a six-digit hex colour. */
export function parseHexColor(hex: string): [number, number, number] | null {
  const m = HEX_COLOR_RE.exec(hex);
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
}

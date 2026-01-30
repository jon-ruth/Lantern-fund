// Generative lantern artwork system
// Creates unique SVG lanterns based on token ID

export interface LanternTraits {
  bodyColor: string;
  glowColor: string;
  pattern: string;
  decoration: string;
  background: string;
  handleStyle: string;
}

const BODY_COLORS = [
  "#FF6B35", // Orange
  "#FFD93D", // Yellow
  "#FF69B4", // Pink
  "#9B59B6", // Purple
  "#3498DB", // Blue
  "#2ECC71", // Green
  "#E74C3C", // Red
  "#F39C12", // Gold
];

const GLOW_COLORS = [
  "#FFF9C4", // Warm white
  "#FFECB3", // Amber
  "#FFE0B2", // Peach
  "#F8BBD9", // Pink glow
  "#B3E5FC", // Cool white
];

const PATTERNS = ["none", "dots", "stripes", "waves", "stars", "diamonds"];

const DECORATIONS = ["none", "ribbon", "tassel", "bells", "flowers", "hearts"];

const BACKGROUNDS = [
  "linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)", // Night sky
  "linear-gradient(180deg, #2d1b69 0%, #11998e 100%)", // Aurora
  "linear-gradient(180deg, #0f0c29 0%, #302b63 50%, #24243e 100%)", // Deep purple
  "linear-gradient(180deg, #000428 0%, #004e92 100%)", // Ocean night
  "linear-gradient(180deg, #1f1c2c 0%, #928dab 100%)", // Twilight
];

const HANDLE_STYLES = ["simple", "curved", "ornate", "rope", "chain"];

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

function pickRandom<T>(arr: T[], random: () => number): T {
  return arr[Math.floor(random() * arr.length)];
}

export function generateTraits(tokenId: number): LanternTraits {
  const random = seededRandom(tokenId);

  return {
    bodyColor: pickRandom(BODY_COLORS, random),
    glowColor: pickRandom(GLOW_COLORS, random),
    pattern: pickRandom(PATTERNS, random),
    decoration: pickRandom(DECORATIONS, random),
    background: pickRandom(BACKGROUNDS, random),
    handleStyle: pickRandom(HANDLE_STYLES, random),
  };
}

function generatePattern(pattern: string, bodyColor: string): string {
  const patternOpacity = "0.3";

  switch (pattern) {
    case "dots":
      return `
        <pattern id="lanternPattern" patternUnits="userSpaceOnUse" width="10" height="10">
          <circle cx="5" cy="5" r="2" fill="white" opacity="${patternOpacity}"/>
        </pattern>
      `;
    case "stripes":
      return `
        <pattern id="lanternPattern" patternUnits="userSpaceOnUse" width="8" height="8">
          <line x1="0" y1="0" x2="8" y2="8" stroke="white" stroke-width="1" opacity="${patternOpacity}"/>
        </pattern>
      `;
    case "waves":
      return `
        <pattern id="lanternPattern" patternUnits="userSpaceOnUse" width="20" height="10">
          <path d="M0 5 Q5 0 10 5 T20 5" stroke="white" stroke-width="1" fill="none" opacity="${patternOpacity}"/>
        </pattern>
      `;
    case "stars":
      return `
        <pattern id="lanternPattern" patternUnits="userSpaceOnUse" width="20" height="20">
          <polygon points="10,2 12,8 18,8 13,12 15,18 10,14 5,18 7,12 2,8 8,8" fill="white" opacity="${patternOpacity}" transform="scale(0.5) translate(10,10)"/>
        </pattern>
      `;
    case "diamonds":
      return `
        <pattern id="lanternPattern" patternUnits="userSpaceOnUse" width="12" height="12">
          <polygon points="6,0 12,6 6,12 0,6" fill="white" opacity="${patternOpacity}" transform="scale(0.5) translate(6,6)"/>
        </pattern>
      `;
    default:
      return "";
  }
}

function generateDecoration(decoration: string, bodyColor: string): string {
  switch (decoration) {
    case "ribbon":
      return `<path d="M85 180 Q100 200 115 180" stroke="#E74C3C" stroke-width="4" fill="none"/>
              <path d="M90 185 L80 210 M110 185 L120 210" stroke="#E74C3C" stroke-width="3" fill="none"/>`;
    case "tassel":
      return `<line x1="100" y1="180" x2="100" y2="210" stroke="#F1C40F" stroke-width="2"/>
              <circle cx="100" cy="215" r="5" fill="#F1C40F"/>
              <line x1="95" y1="220" x2="95" y2="235" stroke="#F1C40F" stroke-width="1"/>
              <line x1="100" y1="220" x2="100" y2="240" stroke="#F1C40F" stroke-width="1"/>
              <line x1="105" y1="220" x2="105" y2="235" stroke="#F1C40F" stroke-width="1"/>`;
    case "bells":
      return `<ellipse cx="85" cy="185" rx="5" ry="6" fill="#F1C40F"/>
              <ellipse cx="115" cy="185" rx="5" ry="6" fill="#F1C40F"/>
              <circle cx="85" cy="190" r="2" fill="#C9A227"/>
              <circle cx="115" cy="190" r="2" fill="#C9A227"/>`;
    case "flowers":
      return `<circle cx="75" cy="120" r="8" fill="#FF69B4" opacity="0.8"/>
              <circle cx="125" cy="120" r="8" fill="#FF69B4" opacity="0.8"/>
              <circle cx="75" cy="120" r="4" fill="#FFD93D"/>
              <circle cx="125" cy="120" r="4" fill="#FFD93D"/>`;
    case "hearts":
      return `<path d="M75 115 C70 105 55 105 55 120 C55 130 75 140 75 140 C75 140 95 130 95 120 C95 105 80 105 75 115" fill="#E74C3C" transform="scale(0.4) translate(60, 180)"/>
              <path d="M75 115 C70 105 55 105 55 120 C55 130 75 140 75 140 C75 140 95 130 95 120 C95 105 80 105 75 115" fill="#E74C3C" transform="scale(0.4) translate(210, 180)"/>`;
    default:
      return "";
  }
}

function generateHandle(handleStyle: string): string {
  switch (handleStyle) {
    case "curved":
      return `<path d="M70 50 Q50 30 70 15 L130 15 Q150 30 130 50" stroke="#8B4513" stroke-width="4" fill="none"/>`;
    case "ornate":
      return `<path d="M70 50 L70 20 Q100 5 130 20 L130 50" stroke="#DAA520" stroke-width="4" fill="none"/>
              <circle cx="70" cy="20" r="5" fill="#DAA520"/>
              <circle cx="130" cy="20" r="5" fill="#DAA520"/>
              <circle cx="100" cy="10" r="7" fill="#DAA520"/>`;
    case "rope":
      return `<path d="M75 50 Q75 25 100 20 Q125 25 125 50" stroke="#8B7355" stroke-width="5" fill="none" stroke-dasharray="5,3"/>`;
    case "chain":
      return `<g stroke="#A0A0A0" stroke-width="2" fill="none">
                <ellipse cx="75" cy="40" rx="5" ry="8"/>
                <ellipse cx="85" cy="30" rx="5" ry="8"/>
                <ellipse cx="100" cy="25" rx="5" ry="8"/>
                <ellipse cx="115" cy="30" rx="5" ry="8"/>
                <ellipse cx="125" cy="40" rx="5" ry="8"/>
              </g>`;
    default:
      return `<path d="M75 50 L75 25 L125 25 L125 50" stroke="#8B4513" stroke-width="4" fill="none"/>`;
  }
}

export function generateLanternSVG(tokenId: number): string {
  const traits = generateTraits(tokenId);

  const patternDef = generatePattern(traits.pattern, traits.bodyColor);
  const decoration = generateDecoration(traits.decoration, traits.bodyColor);
  const handle = generateHandle(traits.handleStyle);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="400" height="500">
      <defs>
        ${patternDef}
        <filter id="glow">
          <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <radialGradient id="innerGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style="stop-color:${traits.glowColor};stop-opacity:1"/>
          <stop offset="100%" style="stop-color:${traits.bodyColor};stop-opacity:0.8"/>
        </radialGradient>
        <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${traits.bodyColor};stop-opacity:1"/>
          <stop offset="100%" style="stop-color:${traits.bodyColor};stop-opacity:0.7"/>
        </linearGradient>
      </defs>

      <!-- Background -->
      <rect width="200" height="250" fill="url(#bg)"/>
      <style>
        #bg { background: ${traits.background} }
      </style>
      <rect width="200" height="250" fill="#1a1a2e"/>

      <!-- Stars in background -->
      <circle cx="30" cy="30" r="1" fill="white" opacity="0.8"/>
      <circle cx="170" cy="45" r="1.5" fill="white" opacity="0.6"/>
      <circle cx="50" cy="80" r="1" fill="white" opacity="0.7"/>
      <circle cx="150" cy="20" r="1" fill="white" opacity="0.9"/>
      <circle cx="20" cy="200" r="1.2" fill="white" opacity="0.5"/>
      <circle cx="180" cy="180" r="1" fill="white" opacity="0.7"/>

      <!-- Handle -->
      ${handle}

      <!-- Lantern top cap -->
      <rect x="70" y="45" width="60" height="10" rx="2" fill="#333"/>

      <!-- Lantern body -->
      <rect x="75" y="55" width="50" height="120" rx="5" fill="url(#bodyGradient)" filter="url(#glow)"/>

      <!-- Inner glow -->
      <rect x="80" y="60" width="40" height="110" rx="3" fill="url(#innerGlow)" opacity="0.9"/>

      <!-- Pattern overlay -->
      ${traits.pattern !== "none" ? `<rect x="75" y="55" width="50" height="120" rx="5" fill="url(#lanternPattern)"/>` : ""}

      <!-- Lantern frame lines -->
      <line x1="75" y1="85" x2="125" y2="85" stroke="#333" stroke-width="2" opacity="0.5"/>
      <line x1="75" y1="115" x2="125" y2="115" stroke="#333" stroke-width="2" opacity="0.5"/>
      <line x1="75" y1="145" x2="125" y2="145" stroke="#333" stroke-width="2" opacity="0.5"/>

      <!-- Lantern bottom cap -->
      <rect x="70" y="175" width="60" height="10" rx="2" fill="#333"/>

      <!-- Decorations -->
      ${decoration}

      <!-- Light rays -->
      <g opacity="0.3" fill="${traits.glowColor}">
        <polygon points="100,115 60,90 65,95"/>
        <polygon points="100,115 140,90 135,95"/>
        <polygon points="100,115 60,140 65,135"/>
        <polygon points="100,115 140,140 135,135"/>
      </g>

      <!-- Token ID badge -->
      <rect x="145" y="220" width="45" height="20" rx="10" fill="#333" opacity="0.8"/>
      <text x="167" y="234" font-family="monospace" font-size="10" fill="white" text-anchor="middle">#${tokenId}</text>
    </svg>
  `;
}

export function generateLanternDataURI(tokenId: number): string {
  const svg = generateLanternSVG(tokenId);
  const encoded = Buffer.from(svg).toString("base64");
  return `data:image/svg+xml;base64,${encoded}`;
}

export function getTraitRarity(trait: string, value: string): string {
  // All traits have equal distribution in this version
  return "Common";
}

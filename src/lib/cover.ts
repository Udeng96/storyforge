function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

interface CoverTheme {
  bg1: string;
  bg2: string;
  bg3: string;
  accent: string;
  textColor: string;
  subTextColor: string;
  decoColor: string;
  pattern: string;
}

const themes: CoverTheme[] = [
  // 로맨스 판타지 - 핑크/퍼플
  { bg1: "#1a0a2e", bg2: "#3d1259", bg3: "#6b2fa0", accent: "#e8a0bf", textColor: "#ffffff", subTextColor: "#c9a0d4", decoColor: "#d4a0e8", pattern: "romance" },
  // 판타지 - 딥 블루/골드
  { bg1: "#0a1628", bg2: "#132d5e", bg3: "#1a4080", accent: "#ffd700", textColor: "#ffffff", subTextColor: "#8eb8e5", decoColor: "#ffd700", pattern: "fantasy" },
  // 다크 판타지 - 블랙/레드
  { bg1: "#0d0d0d", bg2: "#2a0a0a", bg3: "#4a1515", accent: "#ff3b3b", textColor: "#ffffff", subTextColor: "#cc8888", decoColor: "#ff3b3b", pattern: "dark" },
  // 현대 로맨스 - 웜 코랄
  { bg1: "#1a0f0f", bg2: "#3d1f1f", bg3: "#6b3535", accent: "#ffb088", textColor: "#ffffff", subTextColor: "#e8b8a0", decoColor: "#ff9068", pattern: "modern" },
  // 무협 - 딥 그린/골드
  { bg1: "#0a1a0f", bg2: "#153d1f", bg3: "#1f5a2e", accent: "#d4af37", textColor: "#ffffff", subTextColor: "#a0c8a8", decoColor: "#d4af37", pattern: "martial" },
  // 미스터리 - 네이비/실버
  { bg1: "#0a0f1a", bg2: "#151f3d", bg3: "#202f5a", accent: "#c0c0c0", textColor: "#ffffff", subTextColor: "#8899bb", decoColor: "#a0b0d0", pattern: "mystery" },
  // SF - 사이버펑크
  { bg1: "#0a0a1a", bg2: "#0f1a3d", bg3: "#1a2a5a", accent: "#00e5ff", textColor: "#ffffff", subTextColor: "#70c0d0", decoColor: "#00e5ff", pattern: "scifi" },
  // 힐링 - 그린/민트
  { bg1: "#0a1a15", bg2: "#153d2f", bg3: "#1f5a45", accent: "#7dffcf", textColor: "#ffffff", subTextColor: "#a0d8c0", decoColor: "#7dffcf", pattern: "healing" },
  // 궁정 - 딥 퍼플/골드
  { bg1: "#150a28", bg2: "#2a1555", bg3: "#3f1f80", accent: "#f0c060", textColor: "#ffffff", subTextColor: "#b8a0d8", decoColor: "#f0c060", pattern: "royal" },
  // 학원물 - 블루/화이트
  { bg1: "#0f1a2e", bg2: "#1a2d55", bg3: "#254080", accent: "#ffffff", textColor: "#ffffff", subTextColor: "#90b0d8", decoColor: "#ffffff", pattern: "school" },
];

function getDecoPattern(theme: CoverTheme): string {
  const c = theme.decoColor;
  switch (theme.pattern) {
    case "romance":
      return `
        <circle cx="60" cy="80" r="120" fill="${c}" fill-opacity="0.03"/>
        <circle cx="340" cy="460" r="100" fill="${c}" fill-opacity="0.04"/>
        <path d="M200 60 Q220 30 240 60 Q260 30 280 60 Q260 90 240 110 Q220 90 200 60Z" fill="${c}" fill-opacity="0.08"/>`;
    case "fantasy":
      return `
        <circle cx="200" cy="100" r="60" fill="none" stroke="${c}" stroke-opacity="0.1" stroke-width="1"/>
        <circle cx="200" cy="100" r="80" fill="none" stroke="${c}" stroke-opacity="0.06" stroke-width="1"/>
        <path d="M185 85 L200 55 L215 85 L245 90 L220 110 L225 140 L200 125 L175 140 L180 110 L155 90Z" fill="${c}" fill-opacity="0.1"/>`;
    case "dark":
      return `
        <line x1="0" y1="0" x2="400" y2="560" stroke="${c}" stroke-opacity="0.03" stroke-width="80"/>
        <line x1="400" y1="0" x2="0" y2="560" stroke="${c}" stroke-opacity="0.02" stroke-width="60"/>`;
    case "martial":
      return `
        <circle cx="200" cy="280" r="150" fill="none" stroke="${c}" stroke-opacity="0.06" stroke-width="2"/>
        <circle cx="200" cy="280" r="120" fill="none" stroke="${c}" stroke-opacity="0.04" stroke-width="1"/>
        <line x1="100" y1="100" x2="300" y2="100" stroke="${c}" stroke-opacity="0.08" stroke-width="1"/>`;
    case "scifi":
      return `
        <rect x="40" y="40" width="320" height="480" rx="4" fill="none" stroke="${c}" stroke-opacity="0.06" stroke-width="1" stroke-dasharray="4 8"/>
        <line x1="40" y1="140" x2="360" y2="140" stroke="${c}" stroke-opacity="0.04" stroke-width="1"/>
        <line x1="40" y1="420" x2="360" y2="420" stroke="${c}" stroke-opacity="0.04" stroke-width="1"/>`;
    default:
      return `
        <circle cx="70" cy="90" r="100" fill="${c}" fill-opacity="0.03"/>
        <circle cx="330" cy="470" r="80" fill="${c}" fill-opacity="0.03"/>`;
  }
}

function wrapTitle(title: string, maxChars: number): string[] {
  const lines: string[] = [];
  let remaining = title;
  while (remaining.length > 0 && lines.length < 3) {
    if (remaining.length <= maxChars) {
      lines.push(remaining);
      break;
    }
    // 공백이나 적절한 위치에서 끊기
    let breakAt = maxChars;
    const spaceIdx = remaining.lastIndexOf(" ", maxChars);
    if (spaceIdx > maxChars / 2) breakAt = spaceIdx;
    lines.push(remaining.slice(0, breakAt).trim());
    remaining = remaining.slice(breakAt).trim();
  }
  return lines;
}

function escapeXml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export function generateCoverSvg(title: string, seed?: number): string {
  const hash = seed ?? hashString(title);
  const theme = themes[hash % themes.length];

  const titleLines = wrapTitle(title, 7);
  const titleStartY = 240 - (titleLines.length - 1) * 28;

  const titleElements = titleLines
    .map((line, i) => {
      const y = titleStartY + i * 56;
      return `
      <text x="200" y="${y}" text-anchor="middle" font-family="'Noto Sans KR', 'Malgun Gothic', sans-serif" font-weight="900" font-size="40" letter-spacing="2" fill="none" stroke="${theme.accent}" stroke-width="0.5" stroke-opacity="0.3">${escapeXml(line)}</text>
      <text x="200" y="${y}" text-anchor="middle" font-family="'Noto Sans KR', 'Malgun Gothic', sans-serif" font-weight="900" font-size="40" letter-spacing="2" fill="${theme.textColor}">${escapeXml(line)}</text>`;
    })
    .join("");

  const decoY = titleStartY + titleLines.length * 56 + 10;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="560" viewBox="0 0 400 560">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0%" stop-color="${theme.bg1}"/>
      <stop offset="50%" stop-color="${theme.bg2}"/>
      <stop offset="100%" stop-color="${theme.bg3}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.4" r="0.6">
      <stop offset="0%" stop-color="${theme.accent}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${theme.bg1}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="white" stop-opacity="0.06"/>
      <stop offset="50%" stop-color="white" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="400" height="560" fill="url(#bg)"/>
  <rect width="400" height="560" fill="url(#glow)"/>
  <rect width="400" height="280" fill="url(#shine)"/>

  <!-- Decorative elements -->
  ${getDecoPattern(theme)}

  <!-- Frame -->
  <rect x="24" y="24" width="352" height="512" rx="4" fill="none" stroke="${theme.accent}" stroke-opacity="0.12" stroke-width="0.5"/>
  <rect x="32" y="32" width="336" height="496" rx="2" fill="none" stroke="${theme.accent}" stroke-opacity="0.06" stroke-width="0.5"/>

  <!-- Top ornament -->
  <line x1="140" y1="80" x2="260" y2="80" stroke="${theme.accent}" stroke-opacity="0.2" stroke-width="0.5"/>
  <circle cx="200" cy="80" r="3" fill="${theme.accent}" fill-opacity="0.3"/>
  <circle cx="160" cy="80" r="1.5" fill="${theme.accent}" fill-opacity="0.2"/>
  <circle cx="240" cy="80" r="1.5" fill="${theme.accent}" fill-opacity="0.2"/>

  <!-- Title -->
  ${titleElements}

  <!-- Divider -->
  <line x1="150" y1="${decoY}" x2="250" y2="${decoY}" stroke="${theme.accent}" stroke-opacity="0.25" stroke-width="1"/>
  <circle cx="200" cy="${decoY}" r="2.5" fill="${theme.accent}" fill-opacity="0.4"/>

  <!-- Subtitle area -->
  <text x="200" y="${decoY + 35}" text-anchor="middle" font-family="'Noto Sans KR', sans-serif" font-weight="300" font-size="13" fill="${theme.subTextColor}" letter-spacing="4">W E B  N O V E L</text>

  <!-- Bottom branding -->
  <line x1="140" y1="480" x2="260" y2="480" stroke="${theme.accent}" stroke-opacity="0.12" stroke-width="0.5"/>
  <text x="200" y="505" text-anchor="middle" font-family="'Georgia', serif" font-size="12" fill="${theme.subTextColor}" fill-opacity="0.4" letter-spacing="3">StoryForge</text>
</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function generateCoverUrl(title: string, _description?: string | null): string {
  return generateCoverSvg(title);
}

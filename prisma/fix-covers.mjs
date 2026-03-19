import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

const themes = [
  { bg1: "#1a0a2e", bg2: "#3d1259", bg3: "#6b2fa0", accent: "#e8a0bf", textColor: "#ffffff", subTextColor: "#c9a0d4", decoColor: "#d4a0e8" },
  { bg1: "#0a1628", bg2: "#132d5e", bg3: "#1a4080", accent: "#ffd700", textColor: "#ffffff", subTextColor: "#8eb8e5", decoColor: "#ffd700" },
  { bg1: "#0d0d0d", bg2: "#2a0a0a", bg3: "#4a1515", accent: "#ff3b3b", textColor: "#ffffff", subTextColor: "#cc8888", decoColor: "#ff3b3b" },
  { bg1: "#0a1a0f", bg2: "#153d1f", bg3: "#1f5a2e", accent: "#d4af37", textColor: "#ffffff", subTextColor: "#a0c8a8", decoColor: "#d4af37" },
  { bg1: "#0a0a1a", bg2: "#0f1a3d", bg3: "#1a2a5a", accent: "#00e5ff", textColor: "#ffffff", subTextColor: "#70c0d0", decoColor: "#00e5ff" },
];

function escapeXml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function generateCover(title) {
  const hash = hashString(title);
  const t = themes[hash % themes.length];
  const lines = [];
  let rem = title;
  while (rem.length > 0 && lines.length < 3) {
    if (rem.length <= 7) { lines.push(rem); break; }
    lines.push(rem.slice(0, 7));
    rem = rem.slice(7);
  }
  const sy = 240 - (lines.length - 1) * 28;
  const te = lines.map((l, i) => `<text x="200" y="${sy + i * 56}" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="40" letter-spacing="2" fill="${t.textColor}">${escapeXml(l)}</text>`).join("");
  const dy = sy + lines.length * 56 + 10;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="560" viewBox="0 0 400 560"><defs><linearGradient id="bg" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0%" stop-color="${t.bg1}"/><stop offset="50%" stop-color="${t.bg2}"/><stop offset="100%" stop-color="${t.bg3}"/></linearGradient></defs><rect width="400" height="560" fill="url(#bg)"/><rect x="24" y="24" width="352" height="512" rx="4" fill="none" stroke="${t.accent}" stroke-opacity="0.12" stroke-width="0.5"/><line x1="140" y1="80" x2="260" y2="80" stroke="${t.accent}" stroke-opacity="0.2" stroke-width="0.5"/><circle cx="200" cy="80" r="3" fill="${t.accent}" fill-opacity="0.3"/>${te}<line x1="150" y1="${dy}" x2="250" y2="${dy}" stroke="${t.accent}" stroke-opacity="0.25" stroke-width="1"/><text x="200" y="${dy + 35}" text-anchor="middle" font-family="sans-serif" font-weight="300" font-size="13" fill="${t.subTextColor}" letter-spacing="4">W E B  N O V E L</text><text x="200" y="505" text-anchor="middle" font-family="Georgia,serif" font-size="12" fill="${t.subTextColor}" fill-opacity="0.4" letter-spacing="3">StoryForge</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

async function main() {
  const books = await prisma.book.findMany();
  console.log(`Found ${books.length} books`);
  for (const book of books) {
    const cover = generateCover(book.title);
    await prisma.book.update({ where: { id: book.id }, data: { coverImage: cover } });
    console.log(`Updated: ${book.title}`);
  }
  console.log("Done!");
}

main().finally(() => prisma.$disconnect());

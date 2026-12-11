import fs from 'node:fs';

const numbers = [
  { n: 1, title: 'The Leader / Innovator', planet: 'Sun', elem: 'Fire', color: '#B45309', glyph: '☉' },
  { n: 2, title: 'The Mediator / Diplomat', planet: 'Moon', elem: 'Water', color: '#475569', glyph: '☽' },
  { n: 3, title: 'The Communicator / Creative', planet: 'Jupiter', elem: 'Air', color: '#854D0E', glyph: '♃' },
  { n: 4, title: 'The Builder / Organizer', planet: 'Rahu / Uranus', elem: 'Earth', color: '#334155', glyph: '♅' },
  { n: 5, title: 'The Adventurer / Explorer', planet: 'Mercury', elem: 'Air', color: '#047857', glyph: '☿' },
  { n: 6, title: 'The Nurturer / Caregiver', planet: 'Venus', elem: 'Earth', color: '#9D174D', glyph: '♀' },
  { n: 7, title: 'The Seeker / Analyst', planet: 'Ketu / Neptune', elem: 'Water', color: '#4338CA', glyph: '♆' },
  { n: 8, title: 'The Powerhouse / Achiever', planet: 'Saturn', elem: 'Earth', color: '#1E293B', glyph: '♄' },
  { n: 9, title: 'The Humanitarian / Visionary', planet: 'Mars', elem: 'Fire', color: '#B91C1C', glyph: '♂' }
];

for (const item of numbers) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="100%" height="100%">
  <defs>
    <radialGradient id="bg${item.n}" cx="50%" cy="45%" r="65%">
      <stop offset="0%" stop-color="${item.color}" stop-opacity="0.75" />
      <stop offset="100%" stop-color="#0B0F19" stop-opacity="0.98" />
    </radialGradient>
    <linearGradient id="goldLine${item.n}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F3E5AB" />
      <stop offset="50%" stop-color="#C59B27" />
      <stop offset="100%" stop-color="#8F6B12" />
    </linearGradient>
  </defs>
  <rect width="400" height="260" rx="16" fill="url(#bg${item.n})" stroke="#C59B27" stroke-width="1.2" stroke-opacity="0.4" />
  
  <!-- Sacred Circles & Geometries -->
  <circle cx="200" cy="115" r="75" fill="none" stroke="url(#goldLine${item.n})" stroke-width="1" stroke-dasharray="3 5" opacity="0.45" />
  <circle cx="200" cy="115" r="55" fill="none" stroke="url(#goldLine${item.n})" stroke-width="1.5" opacity="0.65" />
  <polygon points="200,50 255,150 145,150" fill="none" stroke="#C59B27" stroke-width="0.8" opacity="0.35" />
  <polygon points="200,180 255,80 145,80" fill="none" stroke="#C59B27" stroke-width="0.8" opacity="0.25" />

  <!-- Center Archetype Number -->
  <circle cx="200" cy="115" r="34" fill="#0F172A" stroke="#C59B27" stroke-width="2" />
  <text x="200" y="126" fill="#F3E5AB" font-family="Georgia, serif" font-size="34" font-weight="bold" text-anchor="middle">${item.n}</text>
  <text x="200" y="93" fill="#C59B27" font-family="sans-serif" font-size="12" text-anchor="middle">${item.glyph}</text>

  <!-- Labels -->
  <text x="200" y="212" fill="#F3E5AB" font-family="Georgia, serif" font-size="15" font-weight="bold" text-anchor="middle">${item.title}</text>
  <text x="200" y="232" fill="#CBD5E1" font-family="sans-serif" font-size="11" text-anchor="middle">Planetary: ${item.planet} • Element: ${item.elem}</text>
</svg>`;

  fs.writeFileSync(`public/media/lifepath-${item.n}.svg`, svg);
}

console.log('SUCCESS: Generated all 9 lifepath SVGs');

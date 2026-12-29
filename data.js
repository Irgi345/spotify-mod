// Core catalog, synced lyrics, artwork fallbacks, and SoundFreely 5+ min tracks
const FALLBACK_POSTER_SVG = (title, subtitle, accent = '#1F1F23') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#18181B"/>
        <stop offset="100%" stop-color="#09090B"/>
      </linearGradient>
    </defs>
    <rect width="600" height="600" fill="url(#g)"/>
    <rect x="28" y="28" width="544" height="544" rx="16" fill="none" stroke="${accent}" stroke-width="1.5"/>
    <circle cx="300" cy="245" r="68" fill="none" stroke="#3F3F46" stroke-width="2"/>
    <polygon points="285,220 325,245 285,270" fill="#1ED760"/>
    <text x="300" y="395" text-anchor="middle" fill="#FAFAFA" font-family="Plus Jakarta Sans, sans-serif" font-size="30" font-weight="700">${title}</text>
    <text x="300" y="435" text-anchor="middle" fill="#A1A1AA" font-family="Plus Jakarta Sans, sans-serif" font-size="18">${subtitle}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
};

// Custom editorial cover generator so images match the reference aesthetic 100% and never break
const CREATE_CUSTOM_COVER = (type) => {
  const svgs = {
    midnight: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2A2922"/>
          <stop offset="50%" stop-color="#1A1915"/>
          <stop offset="100%" stop-color="#0C0D0B"/>
        </linearGradient>
        <radialGradient id="light" cx="0.65" cy="0.35" r="0.55">
          <stop offset="0%" stop-color="#D4C9A8" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="600" height="600" fill="url(#bg)"/>
      <rect width="600" height="600" fill="url(#light)"/>
      <ellipse cx="305" cy="275" rx="115" ry="145" fill="#3B352B" opacity="0.7"/>
      <path d="M210 320 C220 230, 270 185, 320 190 C375 195, 410 250, 400 340 C390 420, 350 490, 290 500 C230 510, 200 410, 210 320Z" fill="#171513"/>
      <path d="M265 165 C310 155, 365 185, 380 265 C392 330, 365 395, 345 415 C330 345, 335 245, 265 165Z" fill="#0F0E0D"/>
      <path d="M320 215 C355 240, 370 305, 345 370" stroke="#8C826B" stroke-width="5" fill="none" opacity="0.65"/>
      <text x="300" y="295" text-anchor="middle" fill="#F4F1EA" font-family="Playfair Display, Georgia, serif" font-size="64" font-weight="500" letter-spacing="-1">Midnight</text>
      <text x="300" y="358" text-anchor="middle" fill="#F4F1EA" font-family="Playfair Display, Georgia, serif" font-size="64" font-weight="500" letter-spacing="-1">Echoes</text>
    </svg>`,
    nocturne: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="n" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0B1320"/>
          <stop offset="55%" stop-color="#152238"/>
          <stop offset="100%" stop-color="#1C1917"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#n)"/>
      <rect x="70" y="120" width="180" height="420" fill="#0D1117"/>
      <rect x="250" y="240" width="280" height="300" fill="#141210"/>
      <polygon points="250,240 530,170 530,260 250,300" fill="#1F1B18"/>
      <path d="M125 210 A22 22 0 1 0 155 195 A17 17 0 1 1 125 210Z" fill="#E2E8F0"/>
      <rect x="290" y="330" width="95" height="150" fill="#3B2F23" opacity="0.7"/>
      <text x="300" y="360" text-anchor="middle" fill="#E5E7EB" font-family="Plus Jakarta Sans, sans-serif" font-size="28" font-weight="700">Nocturne</text>
      <text x="300" y="392" text-anchor="middle" fill="#9CA3AF" font-family="Plus Jakarta Sans, sans-serif" font-size="22" font-weight="500">Vol. 2</text>
    </svg>`,
    velvet: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8A9BB0"/>
          <stop offset="42%" stop-color="#D7B5B8"/>
          <stop offset="68%" stop-color="#7A3E48"/>
          <stop offset="100%" stop-color="#3B1720"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#sky)"/>
      <path d="M0 390 Q180 310 340 385 T600 350 L600 600 L0 600 Z" fill="#5E232E"/>
      <path d="M0 455 Q210 380 420 450 T600 435 L600 600 L0 600 Z" fill="#3D141D"/>
      <path d="M0 520 Q260 455 600 510 L600 600 L0 600 Z" fill="#240B11"/>
    </svg>`,
    ocean: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="osky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8BA4B8"/>
          <stop offset="45%" stop-color="#D6C9BD"/>
          <stop offset="58%" stop-color="#527A8A"/>
          <stop offset="100%" stop-color="#1E3F4D"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#osky)"/>
      <rect y="335" width="600" height="265" fill="#274E5D"/>
      <path d="M0 360 Q120 340 240 360 T480 360 T600 355 L600 390 L0 390 Z" fill="#3A6979" opacity="0.75"/>
      <path d="M0 420 Q150 395 300 425 T600 415 L600 465 L0 465 Z" fill="#1D3B48" opacity="0.85"/>
      <path d="M0 495 Q180 470 360 505 T600 490 L600 600 L0 600 Z" fill="#132934"/>
    </svg>`,
    pulse: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <rect width="600" height="600" fill="#071316"/>
      <path d="M60 300 L140 298 L170 270 L200 340 L235 190 L270 410 L305 240 L340 350 L375 280 L415 305 L520 300" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linejoin="round"/>
      <path d="M120 300 L190 280 L225 330 L265 220 L300 385 L335 265 L385 315 L460 300" fill="none" stroke="#67E8F9" stroke-width="2" opacity="0.65"/>
      <line x1="40" y1="300" x2="560" y2="300" stroke="#164E63" stroke-width="1"/>
    </svg>`,
    monolith: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="msky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E5E7EB"/>
          <stop offset="68%" stop-color="#9CA3AF"/>
          <stop offset="100%" stop-color="#27272A"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#msky)"/>
      <rect y="455" width="600" height="145" fill="#18181B"/>
      <polygon points="275,445 305,135 365,142 350,445" fill="#3F3F46"/>
      <polygon points="305,135 365,142 350,445 315,445" fill="#27272A"/>
      <polygon points="270,445 355,445 390,480 245,480" fill="#141417" opacity="0.7"/>
    </svg>`,
    featured: `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="450" viewBox="0 0 1200 450">
      <defs>
        <linearGradient id="fbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#16222F"/>
          <stop offset="55%" stop-color="#1E2B38"/>
          <stop offset="100%" stop-color="#0B0F14"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="450" fill="url(#fbg)"/>
      <polygon points="0,90 620,10 740,145 740,450 0,450" fill="#0F151C"/>
      <polygon points="620,10 740,145 740,450 580,450" fill="#18222E"/>
      <rect x="670" y="170" width="440" height="280" fill="#121820"/>
      <rect x="755" y="215" width="95" height="90" fill="#C99E67" opacity="0.55"/>
      <rect x="890" y="215" width="95" height="90" fill="#C99E67" opacity="0.35"/>
      <line x1="755" y1="260" x2="850" y2="260" stroke="#0F151C" stroke-width="4"/>
      <line x1="802" y1="215" x2="802" y2="305" stroke="#0F151C" stroke-width="4"/>
    </svg>`,
    focus: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
      <rect width="300" height="300" fill="#171412"/>
      <rect x="55" y="65" width="190" height="170" fill="#261F1B"/>
      <rect x="95" y="95" width="110" height="110" fill="#4A3728"/>
      <rect x="115" y="115" width="70" height="70" fill="#C99E67" opacity="0.55"/>
    </svg>`,
    ambient: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
      <rect width="300" height="300" fill="#182230"/>
      <polygon points="0,190 90,115 160,175 225,110 300,185 300,300 0,300" fill="#243447"/>
      <polygon points="0,220 110,165 210,230 300,190 300,300 0,300" fill="#131D29"/>
    </svg>`,
    liked: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8B5CF6"/>
          <stop offset="100%" stop-color="#6366F1"/>
        </linearGradient>
      </defs>
      <rect width="300" height="300" fill="url(#lg)"/>
      <path d="M150 198 L102 150 A30 30 0 0 1 150 110 A30 30 0 0 1 198 150 Z" fill="#FFFFFF"/>
    </svg>`,
    avatar: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#1E1E24"/>
      <circle cx="60" cy="46" r="22" fill="#3F3F46"/>
      <path d="M22 112 C28 82, 92 82, 98 112" fill="#27272A"/>
    </svg>`
  };
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svgs[type] || svgs.midnight);
};

// Synced lyrics for Midnight Echoes (matches both desktop & mobile reference lines at 02:14 = 134s)
const MIDNIGHT_LYRICS = [
  { time: 0, text: "When spot, what we your serve it" },
  { time: 18, text: "Subtle translucent gray efforts backed" },
  { time: 36, text: "Beautifully dimmed, subtle translucent gray" },
  { time: 55, text: "You're warning this, simply trajent" },
  { time: 76, text: "Through the quiet city streets" },
  { time: 104, text: "Every shadow fades away" },
  { time: 134, text: "Midnight Echoes hole, subtle focus glow" },
  { time: 168, text: "Midnight echoes in the dark" },
  { time: 202, text: "For has to softly warm tracked" },
  { time: 238, text: "Adding loves and proine" },
  { time: 274, text: "True pign the code murts out again" },
  { time: 312, text: "Her betherp you can emezalie" }
];

const GENERIC_LYRICS = (title, artist) => [
  { time: 0, text: `${title} — opening resonance` },
  { time: 45, text: "Distant waves across the nocturnal air" },
  { time: 110, text: "Holding every frame in soft focus" },
  { time: 180, text: "Echoes drifting through the quiet room" },
  { time: 250, text: `${artist} — ambient horizon` },
  { time: 310, text: "Fading gently into stillness" }
];

const DEFAULT_TRACKS = [
  {
    id: 'midnight-echoes',
    title: 'Midnight Echoes',
    artist: 'Aura & The Architects',
    album: 'Nocturnal Sessions',
    duration: 342, // 05:42
    provider: 'AUDIUS',
    quality: 'HI-RES / AUDIUS',
    cover: CREATE_CUSTOM_COVER('midnight'),
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    lyrics: MIDNIGHT_LYRICS
  },
  {
    id: 'nocturne-vol2',
    title: 'Nocturne Vol. 2',
    artist: 'Kaelen',
    album: 'Nocturne',
    duration: 328,
    provider: 'AUDIUS',
    quality: 'HI-RES / AUDIUS',
    cover: CREATE_CUSTOM_COVER('nocturne'),
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    lyrics: GENERIC_LYRICS('Nocturne Vol. 2', 'Kaelen')
  },
  {
    id: 'velvet-horizon',
    title: 'Velvet Horizon',
    artist: 'Sora',
    album: 'Dune Solitude',
    duration: 315,
    provider: 'INTERNET ARCHIVE',
    quality: 'ARCHIVE LOSSLESS',
    cover: CREATE_CUSTOM_COVER('velvet'),
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    lyrics: GENERIC_LYRICS('Velvet Horizon', 'Sora')
  },
  {
    id: 'ocean-drifts',
    title: 'Ocean Drifts',
    artist: 'Luna',
    album: 'Tidal Calm',
    duration: 364,
    provider: 'SOUNDFREELY',
    quality: 'LOSSLESS 24-BIT',
    cover: CREATE_CUSTOM_COVER('ocean'),
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    lyrics: GENERIC_LYRICS('Ocean Drifts', 'Luna')
  },
  {
    id: 'silent-pulse',
    title: 'Silent Pulse',
    artist: 'Vesper',
    album: 'Signal Theory',
    duration: 348,
    provider: 'AUDIUS',
    quality: 'HI-RES / AUDIUS',
    cover: CREATE_CUSTOM_COVER('pulse'),
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    lyrics: GENERIC_LYRICS('Silent Pulse', 'Vesper')
  },
  {
    id: 'monolith',
    title: 'Monolith',
    artist: 'Kairo',
    album: 'Concrete Forms',
    duration: 382,
    provider: 'INTERNET ARCHIVE',
    quality: 'ARCHIVE LOSSLESS',
    cover: CREATE_CUSTOM_COVER('monolith'),
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    lyrics: GENERIC_LYRICS('Monolith', 'Kairo')
  }
];

// SoundFreely 5+ minute verified catalog
const SOUNDFREELY_CATALOG = [
  {
    id: 'sf-deep-focus-1',
    title: 'Deep Focus 5+ Min',
    artist: 'Nordic Space Ensemble',
    album: 'Deep Focus Series',
    duration: 335,
    provider: 'SOUNDFREELY',
    quality: 'LOSSLESS 24-BIT',
    cover: CREATE_CUSTOM_COVER('focus'),
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    lyrics: GENERIC_LYRICS('Deep Focus 5+ Min', 'Nordic Space Ensemble')
  },
  {
    id: 'sf-ambient-night-1',
    title: 'Ambient Night',
    artist: 'Mira & Nocturne',
    album: 'Night Fjord',
    duration: 356,
    provider: 'SOUNDFREELY',
    quality: 'LOSSLESS 24-BIT',
    cover: CREATE_CUSTOM_COVER('ambient'),
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    lyrics: GENERIC_LYRICS('Ambient Night', 'Mira & Nocturne')
  },
  {
    id: 'sf-archive-echoes',
    title: 'Quiet Horizon (Extended)',
    artist: 'Elysian Field',
    album: 'Archive Sessions',
    duration: 412,
    provider: 'INTERNET ARCHIVE',
    quality: 'ARCHIVE LOSSLESS',
    cover: CREATE_CUSTOM_COVER('ocean'),
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
    lyrics: GENERIC_LYRICS('Quiet Horizon', 'Elysian Field')
  },
  {
    id: 'sf-audius-tape',
    title: 'Analog Frequencies',
    artist: 'Tape Archivist',
    album: 'Warm Tape Vol. 1',
    duration: 324,
    provider: 'AUDIUS',
    quality: 'HI-RES / AUDIUS',
    cover: CREATE_CUSTOM_COVER('velvet'),
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
    lyrics: GENERIC_LYRICS('Analog Frequencies', 'Tape Archivist')
  }
];

const QUICK_ACCESS_ITEMS = [
  { id: 'qa-1', title: 'Midnight Echoes', trackId: 'midnight-echoes', cover: CREATE_CUSTOM_COVER('nocturne') },
  { id: 'qa-2', title: 'Deep Focus 5+ Min', trackId: 'sf-deep-focus-1', cover: CREATE_CUSTOM_COVER('focus') },
  { id: 'qa-3', title: 'Lagu Disukai', action: 'liked', cover: CREATE_CUSTOM_COVER('liked') },
  { id: 'qa-4', title: 'Ambient Night', trackId: 'sf-ambient-night-1', cover: CREATE_CUSTOM_COVER('ambient') }
];

const GENRE_CATEGORIES = [
  { name: 'Nocturnal Ambient', query: 'Midnight' },
  { name: 'Long-Form Focus 5+ Min', query: 'Deep Focus' },
  { name: 'Archive Lossless', query: 'Horizon' },
  { name: 'Audius Hi-Res', query: 'Pulse' },
  { name: 'Cinematic Monolith', query: 'Monolith' },
  { name: 'Ocean & Tidal', query: 'Ocean' },
  { name: 'Warm Analog', query: 'Analog' },
  { name: 'Desert Twilight', query: 'Velvet' }
];
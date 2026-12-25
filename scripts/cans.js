/**
 * ZEST — Sparkling Drinks | Phase 1 Can Concept Renderer
 * Generates consistent metallic silver 330ml slim-can SVG concepts
 * with flavour-specific abstract sculptural artwork.
 */

window.ZEST_FLAVOURS = [
  {
    id: 'sunburst',
    name: 'SUNBURST',
    pairing: 'Orange & Tangerine',
    canPhoto: 'assets/media/can-sunburst.webp',
    photo: 'assets/media/flavour-sunburst.webp',
    color: '#FF7438',
    secondary: '#FFB347',
    accent: '#B9F36B',
    description: 'Flowing solar ribbons, luminous citrus spheres and warm kinetic energy.',
    sensory: 'Bright tangerine zest meets crisp, high-pressure effervescence. Warm, radiant, unmistakably electric.',
    notes: ['Sun-drenched citrus aura', 'Silky sculptural fizz', 'Crisp metallic finish']
  },
  {
    id: 'berry-blast',
    name: 'BERRY BLAST',
    pairing: 'Raspberry & Lime',
    canPhoto: 'assets/media/can-berry-blast.webp',
    photo: 'assets/media/flavour-berry-blast.webp',
    color: '#F34F91',
    secondary: '#FF85B8',
    accent: '#B9F36B',
    description: 'Voltage-pink translucent forms cut through with sharp Electric Lime geometry.',
    sensory: 'Sharp raspberry tang colliding with a bright lime snap. High-contrast refreshment built to stand out.',
    notes: ['Bold magenta tension', 'Electric Lime edge', 'High-sparkle lift']
  },
  {
    id: 'citrus-kick',
    name: 'CITRUS KICK',
    pairing: 'Lemon & Lime',
    canPhoto: 'assets/media/can-citrus-kick.webp',
    photo: 'assets/media/flavour-citrus-kick.webp',
    color: '#E8F34A',
    secondary: '#B9F36B',
    accent: '#FFFFFF',
    description: 'Twisting acid-yellow forms, crystalline spheres and razor-sharp freshness.',
    sensory: 'Pure, razor-clean lemon-lime brightness with an ultra-crisp sparkling snap from first pop to last drop.',
    notes: ['High-voltage citrus', 'Crystalline clarity', 'Zero-hesitation fizz']
  },
  {
    id: 'berry-pop',
    name: 'BERRY POP',
    pairing: 'Blueberry & Grape',
    canPhoto: 'assets/media/can-berry-pop.webp',
    photo: 'assets/media/flavour-berry-pop.webp',
    color: '#8066F5',
    secondary: '#B49BFF',
    accent: '#B9F36B',
    description: 'Deep ultraviolet glass-like ribbons, layered orbs and cool studio reflections.',
    sensory: 'Deep, velvet-dark berry resonance lifted by cool, shimmering carbonation and twilight iridescence.',
    notes: ['Deep violet depth', 'Cool glass reflections', 'Smooth midnight fizz']
  }
];

/**
 * Builds an inline SVG representing a 330ml metallic silver slim can
 * with flavour-specific abstract artwork and condensation droplets.
 */
window.createZestCanSVG = function createZestCanSVG(flavourId, uniquePrefix = 'can') {
  const flavour =
    window.ZEST_FLAVOURS.find((item) => item.id === flavourId) || window.ZEST_FLAVOURS[0];
  const uid = `${uniquePrefix}-${flavour.id}`;

  return `
    <svg class="zest-can-svg" viewBox="0 0 280 540" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ZEST ${flavour.name} 330ml metallic silver can concept">
      <defs>
        <!-- Brushed aluminium body gradient -->
        <linearGradient id="${uid}-metal" x1="36" y1="0" x2="244" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#6B7282"/>
          <stop offset="12%" stop-color="#C8CEDB"/>
          <stop offset="26%" stop-color="#F6F8FC"/>
          <stop offset="38%" stop-color="#D5DBE6"/>
          <stop offset="58%" stop-color="#98A0B0"/>
          <stop offset="78%" stop-color="#E4E8F0"/>
          <stop offset="92%" stop-color="#7D8596"/>
          <stop offset="100%" stop-color="#535A68"/>
        </linearGradient>

        <!-- Rim & shoulder gradient -->
        <linearGradient id="${uid}-rim" x1="56" y1="0" x2="224" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#7C8394"/>
          <stop offset="25%" stop-color="#F4F6FA"/>
          <stop offset="55%" stop-color="#AEB5C4"/>
          <stop offset="82%" stop-color="#ECEFF5"/>
          <stop offset="100%" stop-color="#697080"/>
        </linearGradient>

        <!-- Flavour abstract ribbon gradient -->
        <linearGradient id="${uid}-ribbon-a" x1="40" y1="120" x2="240" y2="430" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${flavour.color}"/>
          <stop offset="55%" stop-color="${flavour.secondary}"/>
          <stop offset="100%" stop-color="${flavour.accent}"/>
        </linearGradient>

        <linearGradient id="${uid}-ribbon-b" x1="230" y1="150" x2="50" y2="450" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${flavour.accent}" stop-opacity="0.9"/>
          <stop offset="50%" stop-color="${flavour.color}" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#10131F" stop-opacity="0.65"/>
        </linearGradient>

        <!-- Translucent sphere gradient -->
        <radialGradient id="${uid}-orb" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
          <stop offset="40%" stop-color="${flavour.secondary}" stop-opacity="0.85"/>
          <stop offset="100%" stop-color="${flavour.color}" stop-opacity="0.2"/>
        </radialGradient>

        <!-- Cylindrical sheen overlay -->
        <linearGradient id="${uid}-sheen" x1="36" y1="0" x2="244" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0B0D16" stop-opacity="0.45"/>
          <stop offset="18%" stop-color="#FFFFFF" stop-opacity="0.26"/>
          <stop offset="30%" stop-color="#FFFFFF" stop-opacity="0.45"/>
          <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.0"/>
          <stop offset="72%" stop-color="#0B0D16" stop-opacity="0.16"/>
          <stop offset="84%" stop-color="#FFFFFF" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#0B0D16" stop-opacity="0.5"/>
        </linearGradient>

        <!-- Can body clip path -->
        <clipPath id="${uid}-body-clip">
          <path d="M52 54 L228 54 L244 90 L244 472 L226 502 C220 510 60 510 54 502 L36 472 L36 90 Z"/>
        </clipPath>
      </defs>

      <!-- Ground studio shadow -->
      <ellipse cx="140" cy="518" rx="88" ry="12" fill="#05070E" opacity="0.55"/>

      <!-- Pull tab & top lid detail -->
      <ellipse cx="140" cy="36" rx="74" ry="10" fill="#B5BCC9"/>
      <ellipse cx="140" cy="35" rx="68" ry="7.5" fill="#7D8596"/>
      <path d="M124 34 C124 27 156 27 156 34 C156 38 124 38 124 34 Z" fill="#E6EAF2" stroke="#62697A" stroke-width="1.5"/>
      <circle cx="140" cy="34" r="2.6" fill="#525866"/>

      <!-- Top rim -->
      <path d="M52 54 C52 44 64 38 66 36 L214 36 C216 38 228 44 228 54 Z" fill="url(#${uid}-rim)"/>
      <rect x="50" y="51" width="180" height="6" rx="3" fill="#EEF1F6" opacity="0.85"/>

      <!-- Main metallic silver can body -->
      <path d="M52 54 L228 54 L244 90 L244 472 L226 502 C220 510 60 510 54 502 L36 472 L36 90 Z" fill="url(#${uid}-metal)"/>

      <!-- Clipped abstract 3D-inspired artwork -->
      <g clip-path="url(#${uid}-body-clip)">
        <!-- Subtle flavour atmosphere -->
        <ellipse cx="140" cy="275" rx="115" ry="155" fill="${flavour.color}" opacity="0.16"/>

        <!-- Flowing abstract liquid ribbon 1 -->
        <path d="M18 175 C64 118 135 245 202 182 C245 142 268 185 262 248 C254 316 142 280 96 348 C62 398 118 452 256 420"
              stroke="url(#${uid}-ribbon-a)" stroke-width="34" stroke-linecap="round" opacity="0.92"/>

        <!-- Flowing abstract liquid ribbon 2 -->
        <path d="M262 128 C206 164 185 265 112 252 C52 242 24 310 52 372 C84 442 195 390 258 468"
              stroke="url(#${uid}-ribbon-b)" stroke-width="18" stroke-linecap="round" opacity="0.88"/>

        <!-- Sculptural translucent spheres -->
        <circle cx="192" cy="156" r="24" fill="url(#${uid}-orb)"/>
        <circle cx="82" cy="364" r="18" fill="url(#${uid}-orb)"/>
        <circle cx="204" cy="396" r="12" fill="url(#${uid}-orb)"/>
        <circle cx="74" cy="154" r="9" fill="${flavour.accent}" opacity="0.85"/>

        <!-- Dark contrast band for crisp typography -->
        <rect x="36" y="218" width="208" height="128" fill="#10131F" opacity="0.72"/>
        <rect x="36" y="218" width="208" height="2" fill="${flavour.color}" opacity="0.9"/>
        <rect x="36" y="344" width="208" height="2" fill="${flavour.accent}" opacity="0.75"/>

        <!-- Brand & Flavour Typography on Can -->
        <text x="140" y="276" text-anchor="middle" font-family="'Space Grotesk', Arial, sans-serif" font-size="56" font-weight="700" letter-spacing="-2.5" fill="#F7F4EF">ZEST</text>
        <text x="140" y="302" text-anchor="middle" font-family="'Space Grotesk', Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="3.5" fill="${flavour.color}">${flavour.name}</text>
        <text x="140" y="324" text-anchor="middle" font-family="'Inter', Arial, sans-serif" font-size="9.5" font-weight="600" letter-spacing="2.2" fill="#F7F4EF" opacity="0.78">SPARKLING DRINK · 330 ML</text>

        <!-- Condensation droplets -->
        <g fill="#FFFFFF" opacity="0.68">
          <circle cx="68" cy="116" r="2.2"/>
          <circle cx="76" cy="128" r="1.4"/>
          <circle cx="212" cy="198" r="2.5"/>
          <circle cx="205" cy="208" r="1.5"/>
          <circle cx="62" cy="396" r="2.1"/>
          <circle cx="176" cy="436" r="2.4"/>
          <circle cx="185" cy="444" r="1.3"/>
          <circle cx="104" cy="456" r="1.8"/>
        </g>

        <!-- Cylindrical metallic sheen overlay -->
        <rect x="36" y="54" width="208" height="456" fill="url(#${uid}-sheen)"/>
      </g>

      <!-- Bottom rim bevel -->
      <path d="M54 502 C60 510 220 510 226 502 L220 512 C214 518 66 518 60 512 Z" fill="#5D6475"/>
      <path d="M36 472 L244 472" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1"/>
    </svg>
  `;
};

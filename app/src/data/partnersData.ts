import type { Partner, PartnerCategory } from '../types';

/**
 * Helper to generate crisp, self-contained SVG Data URIs for fictional example partner logos.
 * Uses the Marine Afrique royal navy (#0D2B45), sovereign gold (#C9A84C), and light gold (#E8D5A3).
 */
function createLogoSvg(title: string, subtitle: string, iconSvg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 80" width="280" height="80" fill="none">
    <rect width="280" height="80" rx="12" fill="transparent"/>
    <g transform="translate(14, 14)">
      <rect width="52" height="52" rx="10" fill="#0D2B45" stroke="#C9A84C" stroke-width="1.5"/>
      <g transform="translate(10, 10)" stroke="#E8D5A3" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
        ${iconSvg}
      </g>
    </g>
    <text x="76" y="36" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#0D2B45" letter-spacing="0.5">
      ${title}
    </text>
    <text x="76" y="52" font-family="ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#C9A84C" letter-spacing="1.5">
      ${subtitle}
    </text>
  </svg>`.replace(/\s+/g, ' ');

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 1. Bank Portico + Marine Wave
const logoBank1 = createLogoSvg(
  'BANQUE MARITIME',
  'DÉVELOPPEMENT AFRIQUE',
  '<path d="M2 10 L16 3 L30 10 Z"/><line x1="6" y1="10" x2="6" y2="24"/><line x1="16" y1="10" x2="16" y2="24"/><line x1="26" y1="10" x2="26" y2="24"/><line x1="2" y1="24" x2="30" y2="24"/><path d="M4 28 Q10 24 16 28 T28 28"/>'
);

// 2. Sovereign Compass Rose
const logoInst1 = createLogoSvg(
  'ALLIANCE OCÉANIQUE',
  'INSTITUTION SOUVERAINE',
  '<circle cx="16" cy="16" r="14"/><polygon points="16,4 20,12 28,16 20,20 16,28 12,20 4,16 12,12" fill="#C9A84C" stroke="#0D2B45" stroke-width="1"/><circle cx="16" cy="16" r="2" fill="#0D2B45"/>'
);

// 3. Port & Digital Nodes
const logoTech1 = createLogoSvg(
  'PORT TECH ALLIANCE',
  'INFRASTRUCTURE DIGITALE',
  '<rect x="4" y="6" width="24" height="20" rx="3"/><line x1="4" y1="12" x2="28" y2="12"/><line x1="10" y1="18" x2="14" y2="18"/><line x1="18" y1="18" x2="22" y2="18"/><circle cx="8" cy="22" r="1"/><circle cx="24" cy="22" r="1"/>'
);

// 4. Ecological Wave & Shield
const logoOng1 = createLogoSvg(
  'ÉCOLOGIE LITTORALE',
  'ONG INTERNATIONALE',
  '<path d="M16 4 L28 8 V18 C28 24 16 30 16 30 C16 30 4 24 4 18 V8 Z"/><path d="M10 18 Q16 12 22 18"/>'
);

// 5. Investment Diamond & Anchor
const logoBank2 = createLogoSvg(
  'FONDS CÔTIER BLEU',
  'FINANCE DURABLE',
  '<polygon points="16,4 28,12 16,30 4,12"/><circle cx="16" cy="14" r="3"/>'
);

// 6. Beacon & Laurel Research
const logoInst2 = createLogoSvg(
  'INSTITUT BLEU',
  'RECHERCHE & FORMATION',
  '<line x1="16" y1="4" x2="16" y2="28"/><circle cx="16" cy="8" r="4"/><path d="M8 20 Q16 24 24 20"/><path d="M6 26 Q16 30 26 26"/>'
);

// 7. Marine Offshore Energy
const logoTech2 = createLogoSvg(
  'SOLUTIONS OFFSHORE',
  'ÉNERGIES MARINES',
  '<circle cx="16" cy="16" r="12"/><path d="M16 4 L16 16 L24 22"/><path d="M16 16 L8 22"/><circle cx="16" cy="16" r="2" fill="#C9A84C"/>'
);

// 8. Sustainable Fisheries
const logoOng2 = createLogoSvg(
  'HALIEUTIQUE DURABLE',
  'SOUVERAINETÉ ALIMENTAIRE',
  '<path d="M4 16 Q16 8 28 16 Q16 24 4 16 Z"/><circle cx="22" cy="14" r="1.5" fill="#C9A84C"/><path d="M28 16 L31 12 V20 Z"/>'
);

// 9. Maritime Radar & Customs
const logoInst3 = createLogoSvg(
  'UNION DOUANIÈRE',
  'SURVEILLANCE MARITIME',
  '<circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="8"/><line x1="16" y1="3" x2="16" y2="29"/><line x1="3" y1="16" x2="29" y2="16"/>'
);

// 10. Blue Media Network
const logoMedia1 = createLogoSvg(
  'MÉDIAS OCÉAN',
  'DIFFUSION PANAFRICAINE',
  '<rect x="4" y="6" width="24" height="18" rx="3"/><circle cx="16" cy="15" r="4"/><line x1="10" y1="28" x2="22" y2="28"/><line x1="16" y1="24" x2="16" y2="28"/>'
);

/**
 * 10 fictional example partners clearly marked "Partenaire exemple".
 * Compliant with user instructions:
 * - Minimal data model: id, name, logo, website, category/type, order, active
 * - No real unauthorized brand logos used.
 * - Dynamically consumed by the carousel and database layer.
 */
export const INITIAL_PARTNERS: Partner[] = [
  {
    id: 'partenaire-exemple-1',
    name: 'Partenaire exemple — Banque Maritime de Développement',
    category: 'banque',
    type: 'financier',
    logo: logoBank1,
    website: 'https://example.com/banque-maritime',
    order: 1,
    active: true,
    benefits: ['Financement structurant', 'Micro-crédits côtiers'],
  },
  {
    id: 'partenaire-exemple-2',
    name: 'Partenaire exemple — Alliance Panafricaine pour l’Océan',
    category: 'institutionnel',
    type: 'institutionnel',
    logo: logoInst1,
    website: 'https://example.com/alliance-ocean',
    order: 2,
    active: true,
    benefits: ['Harmonisation juridique', 'Diplomatie maritime'],
  },
  {
    id: 'partenaire-exemple-3',
    name: 'Partenaire exemple — Consortium Technologique Portuaire',
    category: 'entreprise',
    type: 'technique',
    logo: logoTech1,
    website: 'https://example.com/port-tech',
    order: 3,
    active: true,
    benefits: ['Numérisation portuaire', 'IoT de navigation'],
  },
  {
    id: 'partenaire-exemple-4',
    name: 'Partenaire exemple — Organisation Écologique Littorale',
    category: 'ong',
    type: 'technique',
    logo: logoOng1,
    website: 'https://example.com/ong-littorale',
    order: 4,
    active: true,
    benefits: ['Restauration des mangroves', 'Protection de la biodiversité'],
  },
  {
    id: 'partenaire-exemple-5',
    name: 'Partenaire exemple — Fonds d’Investissement Côtier',
    category: 'banque',
    type: 'financier',
    logo: logoBank2,
    website: 'https://example.com/fonds-cotier',
    order: 5,
    active: true,
    benefits: ['Obligations bleues', 'Capital-développement'],
  },
  {
    id: 'partenaire-exemple-6',
    name: 'Partenaire exemple — Institut Panafricain de Recherche Marine',
    category: 'institutionnel',
    type: 'institutionnel',
    logo: logoInst2,
    website: 'https://example.com/institut-marine',
    order: 6,
    active: true,
    benefits: ['Bourses scientifiques', 'Cartographie bathymétrique'],
  },
  {
    id: 'partenaire-exemple-7',
    name: 'Partenaire exemple — Solutions Énergies Marines & Offshore',
    category: 'entreprise',
    type: 'technique',
    logo: logoTech2,
    website: 'https://example.com/energies-marines',
    order: 7,
    active: true,
    benefits: ['Hydroliennes estuariennes', 'Micro-réseaux insulaires'],
  },
  {
    id: 'partenaire-exemple-8',
    name: 'Partenaire exemple — Initiative Pêche Durable & Climat',
    category: 'ong',
    type: 'technique',
    logo: logoOng2,
    website: 'https://example.com/peche-durable',
    order: 8,
    active: true,
    benefits: ['Coopératives artisanales', 'Traçabilité des captures'],
  },
  {
    id: 'partenaire-exemple-9',
    name: 'Partenaire exemple — Union Douanière & Surveillance Côtière',
    category: 'institutionnel',
    type: 'institutionnel',
    logo: logoInst3,
    website: 'https://example.com/union-maritime',
    order: 9,
    active: true,
    benefits: ['Sécurité des corridors', 'Souveraineté des ZEE'],
  },
  {
    id: 'partenaire-exemple-10',
    name: 'Partenaire exemple — Plateforme Médias & Savoirs Océan',
    category: 'autre',
    type: 'media',
    logo: logoMedia1,
    website: 'https://example.com/medias-ocean',
    order: 10,
    active: true,
    benefits: ['Plaidoyer international', 'Publications scientifiques'],
  },
];

/**
 * Standard category labels and badges for UI display.
 */
export const PARTNER_CATEGORIES: { id: 'all' | PartnerCategory; label: string; count?: number }[] = [
  { id: 'all', label: 'Tous les partenaires' },
  { id: 'institutionnel', label: 'Institutionnels' },
  { id: 'banque', label: 'Banques & Finance' },
  { id: 'entreprise', label: 'Entreprises' },
  { id: 'ong', label: 'ONG & Climat' },
  { id: 'autre', label: 'Médias & Autres' },
];

/**
 * Normalizes partner category for unified filtering.
 */
export function normalizePartnerCategory(p: Partner): PartnerCategory {
  if (p.category) return p.category;
  if (p.type === 'institutionnel') return 'institutionnel';
  if (p.type === 'financier') return 'banque';
  if (p.type === 'technique') return 'entreprise';
  if (p.type === 'media') return 'autre';
  return 'autre';
}


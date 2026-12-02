import type { OrganigramMember } from '../../../types';

// ============================================================
// Organigramme — logique pure (testable, sans React)
// ============================================================

const HONORIFICS = new Set(['m', 'mme', 'me', 'mlle', 'dr', 'pr', 'prof', 'née', 'nee', 'né', 'ne']);

/** Initiales élégantes, sans civilité (ex. « Mme Popo née Ouattara » → « PO »). */
export function getInitials(name: string): string {
  const words = name
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter((word) => !HONORIFICS.has(word.toLowerCase().replace(/\.$/, '')));

  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

  const [first, second] = words;
  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
}

/** Tri public : ordre défini dans l'admin, puis niveau hiérarchique. */
export function sortOrganigramMembers(members: OrganigramMember[]): OrganigramMember[] {
  return [...members].sort((a, b) => {
    const order = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    if (order !== 0) return order;
    const level = (a.level ?? 0) - (b.level ?? 0);
    if (level !== 0) return level;
    return a.name.localeCompare(b.name, 'fr');
  });
}

/** Membres publiés sur le site public. */
export function getVisibleMembers(members: OrganigramMember[]): OrganigramMember[] {
  return sortOrganigramMembers(members.filter((member) => member.visible !== false));
}

export interface MemberBadge {
  label: string;
  /** Pleine (or massif) ou discrète (contour) */
  tone: 'solid' | 'outline';
}

/** Badge hiérarchique affiché sur la carte. */
export function getMemberBadge(member: OrganigramMember): MemberBadge | null {
  if (member.level === 0) return { label: 'Haute Direction', tone: 'solid' };
  if (member.level === 1) return { label: 'Direction Exécutive', tone: 'outline' };
  return null;
}

export interface OrganigramFilterOption {
  id: string;
  label: string;
  count: number;
}

export interface OrganigramFilterSet {
  primary: OrganigramFilterOption[];
  /** Sous-filtres département, révélés quand « Départements » est actif. */
  departments: OrganigramFilterOption[];
}

export const FILTER_ALL = 'all';
export const FILTER_DIRECTION = 'direction';
export const FILTER_DEPARTMENTS = 'departments';
export const FILTER_DEPARTMENT_PREFIX = 'dept:';

export function isDirectionLevel(level: number): boolean {
  return level <= 2;
}

export function buildFilterSet(members: OrganigramMember[]): OrganigramFilterSet {
  const direction = members.filter((m) => isDirectionLevel(m.level ?? 0));
  const departments = members.filter((m) => !isDirectionLevel(m.level ?? 0));

  const primary: OrganigramFilterOption[] = [
    { id: FILTER_ALL, label: 'Tous', count: members.length },
  ];
  if (direction.length > 0) {
    primary.push({ id: FILTER_DIRECTION, label: 'Direction', count: direction.length });
  }
  if (departments.length > 0) {
    primary.push({ id: FILTER_DEPARTMENTS, label: 'Départements', count: departments.length });
  }

  const departmentCounts = new Map<string, number>();
  for (const member of departments) {
    const name = member.department?.trim();
    if (!name) continue;
    departmentCounts.set(name, (departmentCounts.get(name) ?? 0) + 1);
  }

  const departmentOptions: OrganigramFilterOption[] = [...departmentCounts.entries()].map(
    ([name, count]) => ({
      id: `${FILTER_DEPARTMENT_PREFIX}${name}`,
      label: name,
      count,
    }),
  );

  return { primary, departments: departmentOptions };
}

/** Applique un filtre (identifiant stable, indépendant de l'index). */
export function filterMembers(members: OrganigramMember[], filterId: string): OrganigramMember[] {
  if (filterId === FILTER_DIRECTION) {
    return members.filter((m) => isDirectionLevel(m.level ?? 0));
  }
  if (filterId === FILTER_DEPARTMENTS) {
    return members.filter((m) => !isDirectionLevel(m.level ?? 0));
  }
  if (filterId.startsWith(FILTER_DEPARTMENT_PREFIX)) {
    const department = filterId.slice(FILTER_DEPARTMENT_PREFIX.length);
    return members.filter(
      (m) => !isDirectionLevel(m.level ?? 0) && (m.department ?? '').trim() === department,
    );
  }
  return members;
}

/** Le filtre existe-t-il encore après une mise à jour des données ? */
export function isFilterAvailable(filters: OrganigramFilterSet, filterId: string): boolean {
  if (filterId === FILTER_ALL) return true;
  return (
    filters.primary.some((option) => option.id === filterId) ||
    filters.departments.some((option) => option.id === filterId)
  );
}

export type SocialNetwork = 'phone' | 'email' | 'linkedin' | 'facebook' | 'x' | 'instagram';

export interface SocialLink {
  network: SocialNetwork;
  label: string;
  href: string;
  external: boolean;
}

/**
 * Contacts réellement publiables : le téléphone et l'e-mail ne sortent
 * que si l'admin a explicitement coché « Afficher publiquement ».
 */
export function buildSocialLinks(member: OrganigramMember): SocialLink[] {
  const links: SocialLink[] = [];

  if (member.phonePublic === true && member.phone) {
    const dialable = member.phone.replace(/[^\d+]/g, '');
    if (dialable) {
      links.push({
        network: 'phone',
        label: `Appeler ${member.name}`,
        href: `tel:${dialable}`,
        external: false,
      });
    }
  }

  if (member.emailPublic === true && member.email) {
    links.push({
      network: 'email',
      label: `Écrire à ${member.name}`,
      href: `mailto:${member.email}`,
      external: false,
    });
  }

  const socials: Array<{ network: SocialNetwork; url?: string; label: string }> = [
    { network: 'linkedin', url: member.linkedinUrl, label: `LinkedIn de ${member.name}` },
    { network: 'facebook', url: member.facebookUrl, label: `Facebook de ${member.name}` },
    { network: 'x', url: member.xUrl, label: `X de ${member.name}` },
    { network: 'instagram', url: member.instagramUrl, label: `Instagram de ${member.name}` },
  ];

  for (const social of socials) {
    const url = social.url?.trim();
    if (!url) continue;
    links.push({ network: social.network, label: social.label, href: url, external: true });
  }

  return links;
}

/** Normalise un libellé pour comparer fonction et département. */
function normalizeLabel(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Département à afficher sous la fonction.
 * Masqué quand la fonction le contient déjà : la base saisit souvent
 * « Conseil d'Administration (Présidente) » avec le département
 * « Conseil d'Administration », et la carte afficherait deux fois la même ligne.
 */
export function getMemberDepartment(member: OrganigramMember): string {
  const department = member.department?.trim() ?? '';
  if (!department) return '';
  const position = normalizeLabel(member.position ?? '');
  if (position.includes(normalizeLabel(department))) return '';
  return department;
}

/** Texte de description de la carte : vide tant qu'aucune bio n'est saisie. */
export function getCardDescription(member: OrganigramMember): string {
  return member.shortBio?.trim() || '';
}

export function getFullDescription(member: OrganigramMember): string {
  return member.fullBio?.trim() || member.shortBio?.trim() || member.position;
}

// ============================================================
// Palette des arches & couleurs dérivées
// ============================================================

export const ARCH_PALETTE = [
  '#FFC93C', // Jaune soleil
  '#D98BE0', // Orchidée
  '#6FCFE0', // Turquoise clair
  '#FF5C8A', // Rose framboise
  '#FF8A65', // Corail
  '#7ED9A8', // Vert menthe
  '#8FA8FF', // Bleu lavande
  '#FFB347', // Orange doré
] as const;

export function getMemberSlug(member: Pick<OrganigramMember, 'name' | 'slug'>): string {
  if (member.slug?.trim()) return member.slug.trim();
  return member.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'membre';
}

export function getMemberAccent(member: Pick<OrganigramMember, 'accent'>, index = 0): string {
  const custom = member.accent?.trim();
  if (custom && /^#[0-9a-fA-F]{6}$/.test(custom)) return custom;
  return ARCH_PALETTE[((index % ARCH_PALETTE.length) + ARCH_PALETTE.length) % ARCH_PALETTE.length];
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function mixChannel(c: number, target: number, ratio: number): number {
  return Math.round(c + (target - c) * ratio);
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
}

export interface ArchColors {
  base: string;
  top: string;
  bottom: string;
  glow: string;
  contrastText: string;
}

/**
 * Calcule le dégradé subtil (plus clair en haut, plus soutenu en bas),
 * la lueur de survol et la couleur de contraste AA pour les initiales de repli.
 */
export function buildArchColors(hex: string): ArchColors {
  const [r, g, b] = hexToRgb(hex);
  const top = rgbToHex(mixChannel(r, 255, 0.22), mixChannel(g, 255, 0.22), mixChannel(b, 255, 0.22));
  const bottom = rgbToHex(mixChannel(r, 0, 0.14), mixChannel(g, 0, 0.14), mixChannel(b, 0, 0.14));
  const glow = `rgba(${r}, ${g}, ${b}, 0.38)`;

  // Luminance relative WCAG 2.x pour choisir un texte à contraste >= 4.5:1
  const toLin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  const contrastText = lum > 0.36 ? '#071A2F' : '#FFFFFF';

  return { base: hex, top, bottom, glow, contrastText };
}

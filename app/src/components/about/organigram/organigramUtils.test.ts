import { describe, expect, it } from 'vitest';
import type { OrganigramMember } from '../../../types';
import {
  ARCH_PALETTE,
  FILTER_ALL,
  FILTER_DEPARTMENTS,
  FILTER_DIRECTION,
  buildArchColors,
  buildFilterSet,
  buildSocialLinks,
  filterMembers,
  getCardDescription,
  getFullDescription,
  getInitials,
  getMemberAccent,
  getMemberBadge,
  getMemberDepartment,
  getMemberSlug,
  getVisibleMembers,
  isFilterAvailable,
} from './organigramUtils';

function makeMember(overrides: Partial<OrganigramMember> = {}): OrganigramMember {
  return {
    id: 'org-test',
    name: 'Koura Niele Ouattara',
    position: 'Présidente',
    level: 0,
    sortOrder: 0,
    ...overrides,
  };
}

describe('getInitials', () => {
  it('ignore les civilités et garde les deux premières initiales', () => {
    expect(getInitials('Mme Popo née Ouattara Anne')).toBe('PO');
    expect(getInitials('Me Djire Ousmane')).toBe('DO');
  });

  it('gère un nom unique et les accents', () => {
    expect(getInitials('Élodie')).toBe('ÉL');
  });

  it('retourne un point d’interrogation pour un nom vide', () => {
    expect(getInitials('   ')).toBe('?');
  });
});

describe('getMemberBadge', () => {
  it('met en avant la haute direction et la direction exécutive', () => {
    expect(getMemberBadge(makeMember({ level: 0 }))).toEqual({
      label: 'Haute Direction',
      tone: 'solid',
    });
    expect(getMemberBadge(makeMember({ level: 1 }))).toEqual({
      label: 'Direction Exécutive',
      tone: 'outline',
    });
  });

  it('n’affiche aucun badge pour les niveaux opérationnels', () => {
    expect(getMemberBadge(makeMember({ level: 3 }))).toBeNull();
  });
});

describe('filtres', () => {
  const members = [
    makeMember({ id: 'a', name: 'A', level: 0, department: 'Direction', sortOrder: 0 }),
    makeMember({ id: 'b', name: 'B', level: 2, department: 'Projets', sortOrder: 1 }),
    makeMember({ id: 'c', name: 'C', level: 3, department: 'Projets', sortOrder: 2 }),
    makeMember({ id: 'd', name: 'D', level: 4, department: 'Santé', sortOrder: 3 }),
    makeMember({ id: 'e', name: 'E', level: 4, department: 'Projets', sortOrder: 4 }),
  ];

  it('compte les groupes et les départements', () => {
    const filters = buildFilterSet(members);
    expect(filters.primary).toEqual([
      { id: FILTER_ALL, label: 'Tous', count: 5 },
      { id: FILTER_DIRECTION, label: 'Direction', count: 2 },
      { id: FILTER_DEPARTMENTS, label: 'Départements', count: 3 },
    ]);
    expect(filters.departments).toEqual([
      { id: 'dept:Projets', label: 'Projets', count: 2 },
      { id: 'dept:Santé', label: 'Santé', count: 1 },
    ]);
  });

  it('filtre par direction et par département', () => {
    expect(filterMembers(members, FILTER_DIRECTION).map((m) => m.id)).toEqual(['a', 'b']);
    expect(filterMembers(members, 'dept:Projets').map((m) => m.id)).toEqual(['c', 'e']);
    expect(filterMembers(members, FILTER_ALL)).toHaveLength(5);
  });

  it('signale un filtre disparu après mise à jour des données', () => {
    const filters = buildFilterSet(members);
    expect(isFilterAvailable(filters, 'dept:Santé')).toBe(true);
    expect(isFilterAvailable(filters, 'dept:Inconnu')).toBe(false);
  });
});

describe('département affiché', () => {
  it('masque le département déjà contenu dans la fonction', () => {
    const member = makeMember({
      position: "Conseil d'Administration (Présidente)",
      department: "Conseil d'Administration",
    });
    expect(getMemberDepartment(member)).toBe('');
  });

  it('ignore les accents et la casse lors de la comparaison', () => {
    const member = makeMember({
      position: 'Département Gestion des Projets',
      department: 'GESTION DES PROJETS',
    });
    expect(getMemberDepartment(member)).toBe('');
  });

  it('affiche un département réellement distinct', () => {
    const member = makeMember({
      position: 'Coordination des Actions',
      department: 'Programmes',
    });
    expect(getMemberDepartment(member)).toBe('Programmes');
  });

  it('retourne une chaîne vide quand le département est absent', () => {
    expect(getMemberDepartment(makeMember({ department: undefined }))).toBe('');
  });
});

describe('visibilité', () => {
  it('exclut les membres masqués et respecte l’ordre défini', () => {
    const members = [
      makeMember({ id: 'late', sortOrder: 4 }),
      makeMember({ id: 'hidden', sortOrder: 1, visible: false }),
      makeMember({ id: 'first', sortOrder: 0 }),
    ];
    expect(getVisibleMembers(members).map((m) => m.id)).toEqual(['first', 'late']);
  });
});

describe('liens publics', () => {
  it('ne publie jamais téléphone ou e-mail sans accord explicite', () => {
    const privateMember = makeMember({
      email: 'contact@ong.org',
      phone: '+225 01 02 03 04 05',
    });
    expect(buildSocialLinks(privateMember)).toHaveLength(0);

    const publicMember = makeMember({
      email: 'contact@ong.org',
      emailPublic: true,
      phone: '+225 01 02 03 04 05',
      phonePublic: true,
    });
    const links = buildSocialLinks(publicMember);
    expect(links.map((link) => link.network)).toEqual(['phone', 'email']);
    expect(links[0].href).toBe('tel:+2250102030405');
    expect(links[1].href).toBe('mailto:contact@ong.org');
  });

  it('conserve les réseaux sociaux publics', () => {
    const member = makeMember({
      linkedinUrl: 'https://linkedin.com/in/test',
      xUrl: 'https://x.com/test',
    });
    const links = buildSocialLinks(member);
    expect(links.map((link) => link.network)).toEqual(['linkedin', 'x']);
    expect(links.every((link) => link.external)).toBe(true);
  });
});

describe('descriptions', () => {
  it('masque la description de carte tant qu’aucune bio n’est saisie', () => {
    const member = makeMember({ position: 'Trésorière' });
    expect(getCardDescription(member)).toBe('');
    expect(getFullDescription(member)).toBe('Trésorière');
  });

  it('privilégie la bio complète puis la bio courte', () => {
    const member = makeMember({ shortBio: 'Courte', fullBio: 'Longue' });
    expect(getCardDescription(member)).toBe('Courte');
    expect(getFullDescription(member)).toBe('Longue');
  });
});

describe('arches & slugs', () => {
  it('génère un slug propre sans accents ni caractères spéciaux', () => {
    expect(getMemberSlug(makeMember({ name: 'Mme Popo née Ouattara Anne' }))).toBe(
      'mme-popo-nee-ouattara-anne',
    );
    expect(getMemberSlug(makeMember({ slug: 'koura-presidence' }))).toBe('koura-presidence');
  });

  it('attribue une couleur custom valide ou tourne dans la palette', () => {
    expect(getMemberAccent(makeMember({ accent: '#123ABC' }), 2)).toBe('#123ABC');
    expect(getMemberAccent(makeMember({ accent: 'invalide' }), 0)).toBe(ARCH_PALETTE[0]);
    expect(getMemberAccent(makeMember(), 3)).toBe(ARCH_PALETTE[3]);
    expect(getMemberAccent(makeMember(), ARCH_PALETTE.length + 1)).toBe(ARCH_PALETTE[1]);
  });

  it('choisit un texte de contraste AA adapté à la luminosité de l’arche', () => {
    expect(buildArchColors('#FFC93C').contrastText).toBe('#071A2F');
    expect(buildArchColors('#0B1F3A').contrastText).toBe('#FFFFFF');
  });
});

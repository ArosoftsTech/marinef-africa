import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import AfricaMap, {
  getCountryStatus,
  getCountryProjects,
  getCountryLeaders,
  getCountryTimeline,
  getCountryFunding,
  getCountryScore,
  getStatusConfig,
  getCountryDensityData,
  getCountryMilestone,
  getCoords,
  type CountryStatus,
} from './AfricaMap';

// ============================================================
// Hoisted Leaflet mock (accessible dans vi.mock)
// ============================================================

const mockLeaflet = vi.hoisted(() => {
  const mockMap = {
    addTo: vi.fn().mockReturnThis(),
    remove: vi.fn(),
    setView: vi.fn(),
    flyTo: vi.fn(),
    invalidateSize: vi.fn(),
    hasLayer: vi.fn().mockReturnValue(false),
    removeLayer: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
    eachLayer: vi.fn(),
  };

  return {
    default: {
      map: vi.fn(() => mockMap),
      tileLayer: vi.fn(() => ({ addTo: vi.fn().mockReturnThis(), remove: vi.fn() })),
      marker: vi.fn(() => ({
        addTo: vi.fn().mockReturnThis(),
        bindPopup: vi.fn().mockReturnThis(),
        on: vi.fn().mockReturnThis(),
        remove: vi.fn(),
        openPopup: vi.fn(),
      })),
      circle: vi.fn(() => ({
        addTo: vi.fn().mockReturnThis(),
        on: vi.fn().mockReturnThis(),
        remove: vi.fn(),
      })),
      geoJSON: vi.fn(() => ({
        addTo: vi.fn().mockReturnThis(),
        remove: vi.fn(),
        resetStyle: vi.fn(),
      })),
      divIcon: vi.fn(() => ({})),
      control: { zoom: vi.fn(() => ({ addTo: vi.fn() })) },
    },
    Map: class {},
    TileLayer: class {},
    Marker: class {},
    Circle: class {},
    GeoJSON: class {},
    DivIcon: class {},
    Control: { Zoom: class {} },
  };
});

vi.mock('leaflet', () => mockLeaflet);
vi.mock('leaflet/dist/leaflet.css', () => ({}));

// ============================================================
// Mock dompurify (chargé dynamiquement)
// ============================================================

vi.mock('dompurify', () => ({
  default: { sanitize: (str: string) => str },
}));

// ============================================================
// Mock db module
// ============================================================

const mockCountries = [
  {
    id: 'cote-divoire', name: "Côte d'Ivoire",
    marinefName: 'Marine Foundation Côte d\'Ivoire',
    president: 'Mme Koura Niele Ouattara',
    region: "Afrique de l'Ouest", hq: 'Abidjan, Cocody',
    website: 'https://ci.marinefoundation.org',
    contactEmail: 'k.ouattara@marinefoundation.org',
    creationDate: '2024-01-15', x: 50, y: 60,
  },
  {
    id: 'senegal', name: 'Sénégal',
    marinefName: 'Marine Foundation Sénégal',
    president: 'Dre. Fatoumata Ndiaye',
    region: "Afrique de l'Ouest", hq: 'Dakar, Plateau',
    website: 'https://sn.marinefoundation.org',
    contactEmail: 'f.ndiaye@marinefoundation.org',
    creationDate: '2024-02-20', x: 45, y: 45,
  },
  {
    id: 'unknown-country', name: 'Unknown', marinefName: 'Test',
    president: 'Test', region: 'Afrique Centrale', hq: 'Test',
    website: 'https://test.org', contactEmail: 'test@test.org',
    creationDate: '2024-06-01', x: 30, y: 50,
  },
];

vi.mock('../lib/db', () => ({
  getAfricaCountries: vi.fn(() => mockCountries),
}));

// ============================================================
// Mock motion + lucide
// ============================================================

vi.mock('motion/react', () => ({
  motion: { div: ({ children, ...props }: any) => {
    const { initial, animate, exit, transition, ...rest } = props;
    return <div {...rest}>{children}</div>;
  } },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

vi.mock('lucide-react', () => {
  const icon = (name: string) => (props: any) => <svg data-testid={`icon-${name}`} {...props} />;
  return {
    Globe: icon('Globe'), MapPin: icon('MapPin'), Calendar: icon('Calendar'),
    User: icon('User'), Search: icon('Search'), ArrowRight: icon('ArrowRight'),
    Mail: icon('Mail'), Filter: icon('Filter'), Building: icon('Building'),
    Compass: icon('Compass'), Layers: icon('Layers'), RefreshCw: icon('RefreshCw'),
    HelpCircle: icon('HelpCircle'), ZoomIn: icon('ZoomIn'), Sparkle: icon('Sparkle'),
    Sparkles: icon('Sparkles'), ArrowUpRight: icon('ArrowUpRight'),
    ExternalLink: icon('ExternalLink'), Map: icon('Map'), Phone: icon('Phone'),
    CheckCircle: icon('CheckCircle'), SearchIcon: icon('SearchIcon'),
    Loader2: icon('Loader2'),
  };
});

// ============================================================
// Tests - Fonctions pures Feature 6
// ============================================================

describe('AfricaMap helpers Feature 6', () => {
  describe('getCountryStatus', () => {
    it('retourne actif pour cote-divoire', () => {
      expect(getCountryStatus('cote-divoire')).toBe('actif');
    });
    it('retourne developpement pour nigeria', () => {
      expect(getCountryStatus('nigeria')).toBe('developpement');
    });
    it('retourne prioritaire pour mali', () => {
      expect(getCountryStatus('mali')).toBe('prioritaire');
    });
    it('retourne standby pour mauritanie', () => {
      expect(getCountryStatus('mauritanie')).toBe('standby');
    });
    it('retourne standby pour pays inconnu (fallback)', () => {
      expect(getCountryStatus('pays-inexistant')).toBe('standby');
    });
  });

  describe('getCountryProjects', () => {
    it('retourne 5 projets pour cote-divoire', () => {
      expect(getCountryProjects('cote-divoire').length).toBe(5);
    });
    it('retourne les codes projets', () => {
      const codes = getCountryProjects('cote-divoire').map(p => p.code);
      expect(codes).toContain('FEFA');
      expect(codes).toContain('CFAE');
      expect(codes).toContain('FCT');
    });
    it('retourne tableau vide pour pays sans projets', () => {
      expect(getCountryProjects('pays-inexistant')).toEqual([]);
    });
    it('chaque projet a les champs requis', () => {
      getCountryProjects('cote-divoire').forEach(p => {
        expect(p).toHaveProperty('code');
        expect(p).toHaveProperty('name');
        expect(p).toHaveProperty('status');
        expect(p).toHaveProperty('budget');
        expect(typeof p.beneficiaries).toBe('number');
      });
    });
  });

  describe('getCountryLeaders', () => {
    it('retourne 5 dirigeants pour cote-divoire', () => {
      expect(getCountryLeaders('cote-divoire').length).toBe(5);
    });
    it('retourne fallback president pour pays inconnu', () => {
      const leaders = getCountryLeaders('pays-inconnu', 'President Test');
      expect(leaders.length).toBe(1);
      expect(leaders[0].name).toBe('President Test');
      expect(leaders[0].role).toContain('Président');
    });
    it('retourne tableau vide si pas de leaders ni fallback', () => {
      expect(getCountryLeaders('pays-inconnu')).toEqual([]);
    });
  });

  describe('getCountryTimeline', () => {
    it('retourne des jalons pour cote-divoire', () => {
      expect(getCountryTimeline('cote-divoire').length).toBeGreaterThanOrEqual(3);
    });
    it('retourne un jalon generique pour pays inconnu', () => {
      const t = getCountryTimeline('pays-inconnu');
      expect(t.length).toBe(1);
      expect(t[0].year).toMatch(/^\d{4}-01$/);
      expect(t[0].event).toBeTruthy();
    });
  });

  describe('getCountryFunding', () => {
    it('retourne le financement pour cote-divoire (3.4M alloue)', () => {
      expect(getCountryFunding('cote-divoire').allocated).toBe(3400000);
    });
    it('retourne le DEFAULT_FUNDING pour pays inconnu', () => {
      const f = getCountryFunding('pays-inconnu');
      expect(f.allocated).toBe(150000);
      expect(f.source).toBe('Marine Foundation');
    });
  });

  describe('getCountryScore', () => {
    it('retourne un score entre 5 et 100', () => {
      ['cote-divoire', 'senegal', 'mali', 'pays-inconnu'].forEach(id => {
        const score = getCountryScore(id);
        expect(score).toBeGreaterThanOrEqual(5);
        expect(score).toBeLessThanOrEqual(100);
      });
    });
    it('cote-divoire a un score plus eleve que mauritanie (standby)', () => {
      expect(getCountryScore('cote-divoire')).toBeGreaterThan(getCountryScore('mauritanie'));
    });
  });

  describe('getStatusConfig', () => {
    const statuses: CountryStatus[] = ['actif', 'developpement', 'prioritaire', 'standby'];
    statuses.forEach(status => {
      it(`retourne la config pour ${status}`, () => {
        const cfg = getStatusConfig(status);
        expect(cfg.label).toBeTruthy();
        expect(cfg.color).toMatch(/^text-/);
        expect(cfg.bg).toMatch(/^bg-/);
        expect(cfg.dot).toMatch(/^bg-/);
      });
    });
  });

  describe('getCountryDensityData', () => {
    it('retourne les donnees pour cote-divoire', () => {
      expect(getCountryDensityData('cote-divoire').schools).toBe(28);
    });
    it('calcule pour pays inconnu', () => {
      const d = getCountryDensityData('pays-inconnu');
      expect(d.schools).toBeGreaterThan(0);
      expect(d.healthCenters).toBeGreaterThan(0);
    });
  });

  describe('getCountryMilestone', () => {
    it('retourne le jalon pour cote-divoire', () => {
      expect(getCountryMilestone('cote-divoire', 'CIV').milestone).toContain('Abidjan');
    });
    it('genere un jalon pour pays inconnu', () => {
      expect(getCountryMilestone('xyz', 'X').milestone).toBeTruthy();
    });
  });

  describe('getCoords', () => {
    it('retourne les coordonnees exactes pour cote-divoire', () => {
      const [lat, lng] = getCoords(mockCountries[0] as any);
      expect(lat).toBe(7.54);
      expect(lng).toBe(-5.5471);
    });
    it('calcule un fallback pour pays sans coordonnees', () => {
      const [lat, lng] = getCoords(mockCountries[2] as any);
      expect(lat).toBeCloseTo(4.82, 1);
      expect(lng).toBeCloseTo(3, 1);
    });
  });
});

// ============================================================
// Tests - Rendu du composant
// ============================================================

function createMockIntersectionObserver() {
  return class {
    constructor(callback: IntersectionObserverCallback) {
      setTimeout(() => {
        const entry = {
          isIntersecting: true,
          boundingClientRect: {} as DOMRectReadOnly,
          intersectionRect: {} as DOMRectReadOnly,
          intersectionRatio: 0.1,
          rootBounds: null,
          target: document.createElement('div'),
          time: Date.now(),
        };
        callback([entry] as IntersectionObserverEntry[], this as unknown as IntersectionObserver);
      }, 0);
    }
    observe = vi.fn();
    disconnect = vi.fn();
    unobserve = vi.fn();
    takeRecords = () => ([] as IntersectionObserverEntry[]);
  };
}

describe('AfricaMap rendu', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Stub globals for Leaflet/React
    vi.stubGlobal('requestAnimationFrame', vi.fn((cb: FrameRequestCallback) => { cb(0); return 0; }));
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('GeoJSON fetch mock')));
    vi.stubGlobal('IntersectionObserver', createMockIntersectionObserver());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('affiche le titre principal', () => {
    render(<AfricaMap />);
    expect(screen.getByText(/Carte Réelle Interactive/)).toBeInTheDocument();
  });

  it('affiche le nombre 54 pays', () => {
    render(<AfricaMap />);
    const cinquanteQuatre = screen.getAllByText(/54/);
    expect(cinquanteQuatre.length).toBeGreaterThanOrEqual(1);
  });

  it('affiche le visualisateur SIG', () => {
    render(<AfricaMap />);
    expect(screen.getByText(/Visualisateur SIG/)).toBeInTheDocument();
  });

  it('affiche les controles de calques', () => {
    render(<AfricaMap />);
    expect(screen.getByText(/Contrôle de Calques/)).toBeInTheDocument();
  });

  it('affiche les 3 fonds de carte', () => {
    render(<AfricaMap />);
    expect(screen.getByText(/Souveraineté Sombre/)).toBeInTheDocument();
    expect(screen.getByText(/Standard OSM/)).toBeInTheDocument();
    expect(screen.getByText(/Esri Satellite/)).toBeInTheDocument();
  });

  it('affiche les 3 calques thematiques', () => {
    render(<AfricaMap />);
    expect(screen.getByText(/Standard \(Bureaux\)/)).toBeInTheDocument();
    expect(screen.getByText(/École & Bourse MFC/)).toBeInTheDocument();
    expect(screen.getByText(/Cliniques Mobiles HDA/)).toBeInTheDocument();
  });

  it('affiche le skeleton de chargement avant chargement leaflet', () => {
    render(<AfricaMap />);
    expect(screen.getByText(/CARTE INTERACTIVE SIG/)).toBeInTheDocument();
  });

  it('initialise Leaflet L.map avec les bons parametres', async () => {
    render(<AfricaMap />);
    await waitFor(() => {
      expect(mockLeaflet.default.map).toHaveBeenCalledWith(
        expect.any(HTMLDivElement),
        expect.objectContaining({ center: [2.5, 17.0], zoom: 3 }),
      );
    });
  });

  it('cree des markers Leaflet pour chaque pays', async () => {
    render(<AfricaMap />);
    // 3 pays dans mockCountries → au moins 3 markers
    await waitFor(() => {
      expect(mockLeaflet.default.marker).toHaveBeenCalledTimes(3);
    });
  });

  it('bindPopup sur chaque marker', async () => {
    render(<AfricaMap />);
    await waitFor(() => {
      const markers = mockLeaflet.default.marker.mock.results;
      expect(markers.length).toBe(3);
      markers.forEach((result: any) => {
        expect(result.value.bindPopup).toHaveBeenCalled();
      });
    });
  });

  it('affiche la barre de recherche', () => {
    render(<AfricaMap />);
    expect(screen.getByPlaceholderText(/Rechercher pays/)).toBeInTheDocument();
  });

  it('affiche les filtres de statut', () => {
    render(<AfricaMap />);
    expect(screen.getByText(/Statut:/)).toBeInTheDocument();
    expect(screen.getByText(/En Développement/)).toBeInTheDocument();
    expect(screen.getByText(/Prioritaire/)).toBeInTheDocument();
    expect(screen.getByText(/Standby/)).toBeInTheDocument();
    // "Tous" et "Actif" apparaissent plusieurs fois — verifier presence
    const tous = screen.getAllByText('Tous');
    const actif = screen.getAllByText('Actif');
    expect(tous.length).toBeGreaterThanOrEqual(1);
    expect(actif.length).toBeGreaterThanOrEqual(1);
  });

  it('affiche les cartes pays dans l annuaire', () => {
    render(<AfricaMap />);
    const cotes = screen.getAllByText(/Côte d'Ivoire/);
    expect(cotes.length).toBeGreaterThanOrEqual(1);
    const senegals = screen.getAllByText(/Sénégal/);
    expect(senegals.length).toBeGreaterThanOrEqual(1);
  });

  it('affiche Hub National dans la carte detail', () => {
    render(<AfricaMap />);
    const hubs = screen.getAllByText(/Hub National/);
    expect(hubs.length).toBeGreaterThanOrEqual(1);
  });

  it('affiche la legende thematique avec les 5 regions', async () => {
    render(<AfricaMap />);
    await waitFor(() => {
      expect(screen.getByText(/Légende thématique/)).toBeInTheDocument();
    });
    // Les noms de regions apparaissent aussi dans les filtres → getAllByText
    expect(screen.getAllByText(/Afrique Ouest/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Afrique Nord/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Afrique Centrale/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Afrique Est/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Afrique Australe/).length).toBeGreaterThanOrEqual(1);
  });

  // ─── Interactions ──────────────────────────────────

  describe('filtres', () => {
    it('filtre les pays par recherche', async () => {
      render(<AfricaMap />);
      const input = screen.getByPlaceholderText(/Rechercher pays/);
      await act(async () => {
        fireEvent.change(input, { target: { value: 'Ivoire' } });
      });
      const cotes = screen.getAllByText(/Côte d'Ivoire/);
      expect(cotes.length).toBeGreaterThanOrEqual(1);
      // Le detail card montre toujours le Senegal par defaut — on ne peut pas
      // verifier l'absence totale de "Sénégal" sur la page
      // On verifie a la place que le nombre de cartes annuaire a diminue
      const directoryCards = document.querySelectorAll('[class*="cursor-pointer"][class*="rounded-xl"]');
      expect(directoryCards.length).toBeLessThan(3);
    });

    it('affiche message aucun resultat si filtre trop strict', async () => {
      render(<AfricaMap />);
      const input = screen.getByPlaceholderText(/Rechercher pays/);
      await act(async () => {
        fireEvent.change(input, { target: { value: 'XXXXXXXXX' } });
      });
      expect(screen.getByText(/Aucune direction nationale/)).toBeInTheDocument();
    });

    it('reinitialise les filtres via le bouton', async () => {
      render(<AfricaMap />);
      const input = screen.getByPlaceholderText(/Rechercher pays/);
      await act(async () => {
        fireEvent.change(input, { target: { value: 'XXXXXXXXX' } });
      });
      expect(screen.getByText(/Aucune direction nationale/)).toBeInTheDocument();

      await act(async () => {
        fireEvent.click(screen.getByText(/Réinitialiser les filtres/));
      });
      const senegals = screen.getAllByText(/Sénégal/);
      expect(senegals.length).toBeGreaterThanOrEqual(1);
    });

    it('filtre par statut', async () => {
      render(<AfricaMap />);
      // "Actif" apparait 3+ fois : filtre statut, badge dans carte detail
      // On clique sur le bouton dans les filtres (en haut du rendu)
      const actifBtns = screen.getAllByText('Actif');
      await act(async () => {
        fireEvent.click(actifBtns[0]);
      });
      const senegals = screen.getAllByText(/Sénégal/);
      expect(senegals.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('carte detail enrichie', () => {
    it('affiche les infos du pays par defaut (Senegal)', () => {
      render(<AfricaMap />);
      const titles = screen.getAllByText('Marine Foundation Sénégal');
      expect(titles.length).toBeGreaterThanOrEqual(1);
      const reps = screen.getAllByText(/Représentation Officielle au Sénégal/);
      expect(reps.length).toBeGreaterThanOrEqual(1);
    });

  it('affiche les stats resume (projets, dirigeants, budget)', () => {
    render(<AfricaMap />);
    // Ces textes apparaissent plusieurs fois dans la carte detail
    const projets = screen.getAllByText('Projets');
    expect(projets.length).toBeGreaterThanOrEqual(1);
    const dirigeants = screen.getAllByText('Dirigeants');
    expect(dirigeants.length).toBeGreaterThanOrEqual(1);
    const budgets = screen.getAllByText('Budget');
    expect(budgets.length).toBeGreaterThanOrEqual(1);
  });

    it('affiche la section financement', () => {
      render(<AfricaMap />);
      expect(screen.getByText(/Financement/)).toBeInTheDocument();
    });

    it('affiche le bouton ecrire', () => {
      render(<AfricaMap />);
      expect(screen.getByText('Écrire')).toBeInTheDocument();
    });
  });

  describe('navigation annuaire', () => {
    it('clic sur carte pays change la selection', async () => {
      render(<AfricaMap />);
      // Cliquer sur le premier element contenant "Côte d'Ivoire" dans l'annuaire
      const countryCards = screen.getAllByText(/Côte d'Ivoire/);
      // On prend le premier qui est dans une carte cliquable
      await act(async () => {
        fireEvent.click(countryCards[0]);
      });
      // Apres clic, la carte detail doit montrer la Cote d'Ivoire
      const detailTitles = screen.getAllByText(/Marine Foundation Côte d'Ivoire/);
      expect(detailTitles.length).toBeGreaterThanOrEqual(1);
    });
  });
});

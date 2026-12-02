import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { getAfricaCountries } from '../lib/db';

// ============================================================
// Hoisted mocks pour Leaflet (evite TDZ avec vi.mock)
// Tous les vi.fn exposes ici sont reutilisables dans les tests
// ============================================================

const {
  mockMap, mockTileLayer, mockMarker, mockCircle, mockGeoJSON, mockControlZoom,
  mockLMap, mockLTileLayer, mockLMarker, mockLDivIcon, mockLCircle, mockLGeoJSON, mockLControlZoom,
} = vi.hoisted(() => {
  const mockTileLayerObj = {
    addTo: vi.fn().mockReturnThis(),
    remove: vi.fn(),
  };

  const mockMarkerObj = {
    addTo: vi.fn().mockReturnThis(),
    bindPopup: vi.fn().mockReturnThis(),
    on: vi.fn().mockReturnThis(),
    openPopup: vi.fn(),
    remove: vi.fn(),
  };

  const mockCircleObj = {
    addTo: vi.fn().mockReturnThis(),
    on: vi.fn().mockReturnThis(),
    remove: vi.fn(),
  };

  const mockGeoJSONObj = {
    addTo: vi.fn().mockReturnThis(),
    remove: vi.fn(),
    resetStyle: vi.fn(),
  };

  const mockMapObj = {
    addLayer: vi.fn(),
    removeLayer: vi.fn(),
    hasLayer: vi.fn(() => true),
    flyTo: vi.fn(),
    setView: vi.fn(),
    on: vi.fn(),
    remove: vi.fn(),
    invalidateSize: vi.fn(),
    off: vi.fn(),
    eachLayer: vi.fn(),
  };

  const mockControlZoomObj = {
    addTo: vi.fn().mockReturnThis(),
  };

  // Les fonctions L.map, L.tileLayer, etc. exposes pour les tests
  const mLMap = vi.fn(() => mockMapObj);
  const mLTileLayer = vi.fn(() => mockTileLayerObj);
  const mLMarker = vi.fn(() => mockMarkerObj);
  const mLDivIcon = vi.fn(() => ({}) as any);
  const mLCircle = vi.fn(() => mockCircleObj);
  const mLGeoJSON = vi.fn(() => mockGeoJSONObj);
  const mLControlZoom = vi.fn(() => mockControlZoomObj);

  return {
    mockMap: mockMapObj,
    mockTileLayer: mockTileLayerObj,
    mockMarker: mockMarkerObj,
    mockCircle: mockCircleObj,
    mockGeoJSON: mockGeoJSONObj,
    mockControlZoom: mockControlZoomObj,
    mockLMap: mLMap,
    mockLTileLayer: mLTileLayer,
    mockLMarker: mLMarker,
    mockLDivIcon: mLDivIcon,
    mockLCircle: mLCircle,
    mockLGeoJSON: mLGeoJSON,
    mockLControlZoom: mLControlZoom,
  };
});

vi.mock('leaflet', () => ({
  default: {
    map: mockLMap,
    tileLayer: mockLTileLayer,
    marker: mockLMarker,
    divIcon: mockLDivIcon,
    circle: mockLCircle,
    geoJSON: mockLGeoJSON,
    control: {
      zoom: mockLControlZoom,
    },
    Browser: {
      mobile: false,
    },
  },
  Map: vi.fn(),
  TileLayer: vi.fn(),
  Marker: vi.fn(),
  DivIcon: vi.fn(),
  Circle: vi.fn(),
  GeoJSON: vi.fn(),
  Control: { Zoom: vi.fn() },
}));

vi.mock('leaflet/dist/leaflet.css', () => ({}));

// ============================================================
// Mock des donnees pays
// ============================================================

const mockCountries = [
  { id: 'senegal', name: 'Sénégal', marinefName: 'Marinef Sénégal', website: 'https://senegal.marinefoundation.org', hq: 'Dakar, Plateau', creationDate: '14 Mars 2024', president: 'Dre. Fatoumata Ndiaye', region: "Afrique de l'Ouest", x: 12, y: 38, contactEmail: 'senegal@marinefoundation.org' },
  { id: 'cote-divoire', name: "Côte d'Ivoire", marinefName: "Marinef Côte d'Ivoire", website: 'https://cotedivoire.marinefoundation.org', hq: 'Abidjan, Cocody', creationDate: '08 Janvier 2024', president: 'Mme Koura Niele Ouattara', region: "Afrique de l'Ouest", x: 23, y: 50, contactEmail: 'abidjan.hub@marinefoundation.org' },
  { id: 'maroc', name: 'Maroc', marinefName: 'Marinef Maroc', website: 'https://maroc.marinefoundation.org', hq: 'Casablanca, Anfa', creationDate: '22 Juin 2024', president: 'M. Yassine El Mansouri', region: 'Afrique du Nord', x: 22, y: 15, contactEmail: 'maroc@marinefoundation.org' },
  { id: 'gabon', name: 'Gabon', marinefName: 'Marinef Gabon', website: 'https://gabon.marinefoundation.org', hq: 'Libreville', creationDate: '20 Avril 2024', president: 'Dr. Marc Ondimba', region: 'Afrique Centrale', x: 44, y: 57, contactEmail: 'gabon@marinefoundation.org' },
] as any;

vi.mock('../lib/db', () => ({
  getAfricaCountries: vi.fn(() => mockCountries),
  refreshAfricaCountries: vi.fn(() => Promise.resolve()),
}));

// ============================================================
// Mock IntersectionObserver pour jsdom
// ============================================================



// ============================================================
// Import du composant APRES les mocks
// ============================================================

import InteractiveMap, { getCoords, getCountryMilestone, getCountryDensityData } from './InteractiveMap';

// ============================================================
// Tests
// ============================================================

describe('InteractiveMap — helpers purs', () => {
  describe('getCoords', () => {
    it('retourne les coordonnees exactes pour un pays connu', () => {
      const country = { id: 'senegal' } as any;
      const [lat, lng] = getCoords(country);
      expect(lat).toBeCloseTo(14.4974, 2);
      expect(lng).toBeCloseTo(-14.4524, 2);
    });

    it('retourne les coordonnees pour cote-divoire', () => {
      const country = { id: 'cote-divoire' } as any;
      const [lat, lng] = getCoords(country);
      expect(lat).toBeCloseTo(7.54, 1);
      expect(lng).toBeCloseTo(-5.5471, 1);
    });

    it('retourne le fallback [2.5, 17.0] pour un pays inconnu', () => {
      const country = { id: 'unknown-country' } as any;
      const [lat, lng] = getCoords(country);
      expect(lat).toBe(2.5);
      expect(lng).toBe(17.0);
    });
  });

  describe('getCountryMilestone', () => {
    it('retourne les donnees specifiques pour cote-divoire', () => {
      const m = getCountryMilestone('cote-divoire');
      expect(m.stats).toContain('12+ Projets');
      expect(m.milestone).toContain('Grand-Lahou');
      expect(m.color).toBe('text-amber-500');
      expect(m.budget).toBe('2 500 000 EUR');
      expect(m.beneficiaries).toBe('8 000+ Familles');
    });

    it('retourne les donnees specifiques pour senegal', () => {
      const m = getCountryMilestone('senegal');
      expect(m.stats).toContain('8 Projets');
      expect(m.milestone).toContain('Saint-Louis');
      expect(m.color).toBe('text-emerald-500');
      expect(m.budget).toBe('450 000 EUR');
      expect(m.beneficiaries).toBe('2 400+ Élèves');
    });

    it('retourne les donnees specifiques pour maroc', () => {
      const m = getCountryMilestone('maroc');
      expect(m.stats).toContain('5 Projets');
      expect(m.color).toBe('text-teal-500');
    });

    it('retourne les donnees specifiques pour gabon', () => {
      const m = getCountryMilestone('gabon');
      expect(m.stats).toContain('4 Projets');
      expect(m.color).toBe('text-rose-500');
    });

    it('retourne des donnees hash-based pour un pays inconnu', () => {
      const m = getCountryMilestone('unknown');
      expect(m.stats).toBeTruthy();
      expect(m.milestone).toBeTruthy();
      expect(m.color).toBe('text-[#C9A84C]');
      expect(m.budget).toBeTruthy();
      expect(m.beneficiaries).toBeTruthy();
    });
  });

  describe('getCountryDensityData', () => {
    it('retourne des donnees deterministes basees sur le hash du id', () => {
      const a = getCountryDensityData('pays-test');
      const b = getCountryDensityData('pays-test');
      expect(a).toEqual(b);
    });

    it('retourne des donnees differentes pour deux ids differents', () => {
      const a = getCountryDensityData('aaaa');
      const b = getCountryDensityData('bbbb');
      expect(a.schools).not.toBe(b.schools);
    });

    it('retourne un nombre > 0 pour schools et healthCenters', () => {
      const d = getCountryDensityData('test');
      expect(d.schools).toBeGreaterThan(0);
      expect(d.healthCenters).toBeGreaterThan(0);
    });
  });
});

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

describe('InteractiveMap — rendu', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('fetch mock'))));
    vi.stubGlobal('IntersectionObserver', createMockIntersectionObserver());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('affiche le wrapper principal (#qgis-interactive-wrapper)', () => {
    render(<InteractiveMap />);
    expect(document.getElementById('qgis-interactive-wrapper')).toBeInTheDocument();
  });

  it('affiche le titre du panneau de controles', () => {
    render(<InteractiveMap />);
    const controls = screen.getAllByText(/Sélectionneurs de couches/);
    expect(controls.length).toBeGreaterThanOrEqual(1);
  });

  it('affiche le skeleton de chargement avant chargement leaflet', () => {
    render(<InteractiveMap />);
    expect(screen.getByText(/CARTE INTERACTIVE/)).toBeInTheDocument();
  });

  it('initialise la carte Leaflet avec les bons parametres', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockLMap).toHaveBeenCalledWith(
        expect.any(HTMLElement),
        expect.objectContaining({
          center: [2.5, 17.0],
          zoom: 3,
          minZoom: 2,
          maxZoom: 10,
          zoomControl: false,
          scrollWheelZoom: false,
        })
      );
    });
  });

  it('ajoute le controle de zoom en bas a droite', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockLControlZoom).toHaveBeenCalledWith({ position: 'bottomright' });
    });
    expect(mockControlZoom.addTo).toHaveBeenCalled();
  });

  it('cree 3 calques de tuiles (dark, osm, satellite)', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockLTileLayer).toHaveBeenCalledTimes(3);
    });
  });

  it('affiche les boutons de fond de carte (Sombre, OSM, Satellite)', () => {
    render(<InteractiveMap />);
    expect(screen.getAllByText('Sombre').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('OSM').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Satellite').length).toBeGreaterThanOrEqual(1);
  });

  it('affiche les boutons de calques thematiques (Standard, Ecoles, Cliniques)', () => {
    render(<InteractiveMap />);
    expect(screen.getAllByText('Standard').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Écoles MFC').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Cliniques HDA').length).toBeGreaterThanOrEqual(1);
  });

  it('affiche le bouton de visibilite des hubs', () => {
    render(<InteractiveMap />);
    expect(screen.getAllByText(/Visibles \(54\)/).length).toBeGreaterThanOrEqual(1);
  });

  it('affiche les boutons de filtre region', () => {
    render(<InteractiveMap />);
    expect(screen.getByText(/Toute l['’]Afrique/)).toBeInTheDocument();
    expect(screen.getByText(/AO \(Ouest\)/)).toBeInTheDocument();
    expect(screen.getByText(/AN \(Nord\)/)).toBeInTheDocument();
    expect(screen.getByText(/AC \(Centre\)/)).toBeInTheDocument();
    expect(screen.getByText(/AE \(Est\)/)).toBeInTheDocument();
    expect(screen.getByText(/AA \(Sud\)/)).toBeInTheDocument();
  });

  it('affiche le champ de recherche apres chargement leaflet', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Chercher pays...')).toBeInTheDocument();
    });
  });

  it('affiche la legende regionale apres chargement leaflet', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(screen.getByText(/Légende Régions/)).toBeInTheDocument();
    });
  });

  it('affiche le panneau de details du pays selectionne par defaut', () => {
    render(<InteractiveMap />);
    expect(screen.getByText(/Côte d'Ivoire/)).toBeInTheDocument();
  });

  it('appelle getAfricaCountries pour charger la liste des pays', () => {
    render(<InteractiveMap />);
    expect(getAfricaCountries).toHaveBeenCalled();
  });

  it('nettoie la carte lors du demontage', async () => {
    const { unmount } = render(<InteractiveMap />);
    // Attendre que leaflet soit charge avant de demonter
    await waitFor(() => {
      expect(mockLMap).toHaveBeenCalled();
    });
    unmount();
    expect(mockMap.remove).toHaveBeenCalled();
  });
});

describe('InteractiveMap — interactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('fetch mock'))));
    vi.stubGlobal('IntersectionObserver', createMockIntersectionObserver());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('change le fond de carte quand on clique sur OSM', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockLMap).toHaveBeenCalled();
    });

    const osmBtns = screen.getAllByText('OSM');
    act(() => { fireEvent.click(osmBtns[0]); });

    expect(mockLTileLayer).toHaveBeenCalled();
  });

  it('change le fond de carte quand on clique sur Satellite', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockLMap).toHaveBeenCalled();
    });

    const satBtns = screen.getAllByText('Satellite');
    act(() => { fireEvent.click(satBtns[0]); });

    expect(mockLTileLayer).toHaveBeenCalled();
  });

  it('active le calque thematique Ecoles MFC au clic', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockLMap).toHaveBeenCalled();
    });

    const schoolsBtn = screen.getAllByText('Écoles MFC');
    act(() => { fireEvent.click(schoolsBtn[0]); });
    expect(mockLCircle).toHaveBeenCalled();
  });

  it('active le calque thematique Cliniques HDA au clic', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockLMap).toHaveBeenCalled();
    });

    const healthBtn = screen.getAllByText('Cliniques HDA');
    act(() => { fireEvent.click(healthBtn[0]); });
    expect(mockLCircle).toHaveBeenCalled();
  });

  it('bascule la visibilite des hubs au clic sur le bouton', () => {
    render(<InteractiveMap />);
    const visibleBtn = screen.getAllByText(/Visibles \(54\)/);
    act(() => { fireEvent.click(visibleBtn[0]); });
    expect(screen.getByText(/Masqués/)).toBeInTheDocument();
  });

  it('basculer les hubs les masque et les re-affiche', () => {
    render(<InteractiveMap />);
    const visibleBtn = screen.getAllByText(/Visibles \(54\)/);
    act(() => { fireEvent.click(visibleBtn[0]); });
    expect(screen.getByText(/Masqués/)).toBeInTheDocument();

    const hiddenBtn = screen.getAllByText(/Masqués/);
    act(() => { fireEvent.click(hiddenBtn[0]); });
    expect(screen.getByText(/Visibles \(54\)/)).toBeInTheDocument();
  });

  it('change la valeur de la barre de recherche apres chargement leaflet', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Chercher pays...')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Chercher pays...') as HTMLInputElement;
    act(() => { fireEvent.change(searchInput, { target: { value: 'Maroc' } }); });
    expect(searchInput.value).toBe('Maroc');
  });

  it('filtre par region au clic sur un bouton de region', () => {
    render(<InteractiveMap />);
    const nordBtn = screen.getAllByText(/AN \(Nord\)/);
    act(() => { fireEvent.click(nordBtn[0]); });
    expect(screen.getByText(/Maroc/)).toBeInTheDocument();
  });

  it('appelle map.flyTo quand un pays est selectionne via le bouton region', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockLMap).toHaveBeenCalled();
    });

    const nordBtn = screen.getAllByText(/AN \(Nord\)/);
    act(() => { fireEvent.click(nordBtn[0]); });
    expect(mockMap.flyTo).toHaveBeenCalled();
  });

  it('affiche l indicateur de chargement GeoJSON apres chargement leaflet', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(screen.getByText(/Tracé des contours vectoriels/)).toBeInTheDocument();
    });
  });

  it('n affiche pas l indicateur de chargement une fois le fetch termine', async () => {
    const mockGeoData = { type: 'FeatureCollection', features: [] };
    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(mockGeoData) })
    ));
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(screen.queryByText(/Tracé des contours vectoriels/)).toBeNull();
    });
  });
});

describe('InteractiveMap — popups et marqueurs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('fetch mock'))));
    vi.stubGlobal('IntersectionObserver', createMockIntersectionObserver());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('cree un marqueur par pays avec L.marker', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockLMarker).toHaveBeenCalledTimes(4);
    });
  });

  it('appelle bindPopup sur chaque marqueur', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockMarker.bindPopup).toHaveBeenCalledTimes(4);
    });
  });    it('passe une chaine HTML enrichie a bindPopup', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      const calls = mockMarker.bindPopup.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      calls.forEach((callArgs: any[]) => {
        const htmlContent = callArgs[0];
        const options = callArgs[1];
        expect(htmlContent).toContain('<div');
        expect(htmlContent).toContain('Président');
        expect(htmlContent).toContain('Financement');
        expect(options).toEqual({ closeButton: false, offset: [0, -6] });
      });
    });
  });    it('contient les infos du pays dans le contenu du popup', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      const calls = mockMarker.bindPopup.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      const hasSenegal = calls.some((callArgs: any[]) => callArgs[0].includes('Sénégal'));
      expect(hasSenegal).toBe(true);
      const hasCote = calls.some((callArgs: any[]) => callArgs[0].includes('Côte'));
      expect(hasCote).toBe(true);
    });
  });

  it('contient la region dans le popup', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      const calls = mockMarker.bindPopup.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      const hasRegion = calls.some((callArgs: any[]) => callArgs[0].includes('Ouest') || callArgs[0].includes('Nord'));
      expect(hasRegion).toBe(true);
    });
  });

  it('contient le nom marinef dans le popup', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      const calls = mockMarker.bindPopup.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      const hasMarinef = calls.some((callArgs: any[]) => callArgs[0].includes('Marinef'));
      expect(hasMarinef).toBe(true);
    });
  });

  it('enregistre les events mouseover, mouseout, popupopen sur chaque marqueur', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockMarker.on).toHaveBeenCalled();
      const eventNames = mockMarker.on.mock.calls.map((c: any) => c[0]);
      expect(eventNames).toContain('mouseover');
      expect(eventNames).toContain('mouseout');
      expect(eventNames).toContain('popupopen');
    });
  });

  it('utilise L.divIcon avec un HTML personnalise pour chaque marqueur', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      expect(mockLDivIcon).toHaveBeenCalledTimes(4);
      const divCalls = mockLDivIcon.mock.calls;
      expect(divCalls.length).toBeGreaterThan(0);
      const firstArg = divCalls[0] as any;
      const htmlArg = firstArg.html || (firstArg[0] && firstArg[0].html);
      if (htmlArg) expect(htmlArg).toContain('Sén');
    });
  });

  it('binding popup utilise closeButton: false et offset', async () => {
    render(<InteractiveMap />);
    await waitFor(() => {
      const calls = mockMarker.bindPopup.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      calls.forEach((callArgs: any[]) => {
        expect(callArgs[1].closeButton).toBe(false);
        expect(callArgs[1].offset).toEqual([0, -6]);
      });
    });
  });
});

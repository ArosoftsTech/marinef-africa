import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  Globe, 
  User, 
  Layers, 
  ExternalLink, 
  Clock, 
  Building, 
  Search,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { getAfricaCountries, refreshAfricaCountries } from '../lib/db';
import { AfricaCountry } from '../data/africaCountries';
import { logger } from '../lib/logger';
import { useRealtimeSubscription } from '../hooks/useRealtimeSubscription';

// Genuine Latitude & Longitude Coordinates for the 54 African Countries to support precision positioning
const COUNTRY_COORDS: Record<string, [number, number]> = {
  'senegal': [14.4974, -14.4524],
  'cote-divoire': [7.5400, -5.5471],
  'maroc': [31.7917, -7.0926],
  'algerie': [28.0339, 1.6596],
  'tunisie': [33.8869, 9.5375],
  'egypte': [26.8206, 30.8025],
  'libye': [26.3351, 17.2283],
  'mauritanie': [21.0079, -10.9408],
  'mali': [17.5707, -3.9962],
  'niger': [17.6078, 8.0817],
  'tchad': [15.4542, 18.7322],
  'soudan': [12.8628, 30.2176],
  'erythree': [15.1794, 39.7823],
  'djibouti': [11.8251, 42.5903],
  'ethiopie': [9.1450, 40.4897],
  'somalie': [5.1521, 46.1996],
  'kenya': [-0.0236, 37.9062],
  'ouganda': [1.3733, 32.2903],
  'rdc': [-4.0383, 21.7587],
  'congo-brazzaville': [-0.2280, 15.8277],
  'gabon': [-0.8037, 11.6094],
  'rca': [6.6111, 20.9394],
  'cameroun': [7.3697, 12.3547],
  'guinee-equatoriale': [1.6508, 10.2679],
  'sao-tome': [0.1863, 6.6131],
  'burundi': [-3.3731, 29.9189],
  'rwanda': [-1.9403, 29.8739],
  'tanzanie': [-6.3690, 34.8888],
  'malawi': [-13.2543, 34.3015],
  'zambie': [-13.1339, 27.8493],
  'angola': [-11.2027, 17.8739],
  'namibie': [-22.9576, 18.4904],
  'botswana': [-22.3285, 24.6849],
  'zimbabwe': [-19.0154, 29.1549],
  'mozambique': [-18.6657, 35.5296],
  'afrique-du-sud': [-30.5595, 22.9375],
  'lesotho': [-29.6100, 28.2336],
  'eswatini': [-26.5225, 31.4659],
  'madagascar': [-18.7669, 46.8691],
  'maurice': [-20.3484, 57.5522],
  'comores': [-11.8750, 43.8722],
  'seychelles': [-4.6796, 55.4920],
  'cap-vert': [16.0021, -24.0132],
  'gambie': [13.4432, -15.3101],
  'guinee-bissau': [11.8037, -15.1804],
  'guinee': [9.9456, -9.6966],
  'sierra-leone': [8.4606, -11.7799],
  'liberia': [6.4281, -9.4295],
  'burkina-faso': [12.2383, -1.5616],
  'ghana': [7.9465, -1.0232],
  'togo': [8.6195, 0.8248],
  'benin': [9.3077, 2.3158],
  'nigeria': [9.0820, 8.6753],
  'soudan-du-sud': [6.8770, 31.3070],
};

export const getCoords = (country: AfricaCountry): [number, number] => {
  return COUNTRY_COORDS[country.id] || [2.5, 17.0];
};

// Generates dynamic project details for qgis2web attribute layout
export const getCountryMilestone = (id: string) => {
  const milestones: Record<string, { stats: string; milestone: string; color: string; budget: string; beneficiaries: string }> = {
    'cote-divoire': {
      stats: "12+ Projets Actifs",
      milestone: "Lancement de la coopérative FCT de Grand-Lahou & campus Sea Campus Abidjan Cocody",
      color: "text-amber-500",
      budget: "2 500 000 EUR",
      beneficiaries: "8 000+ Familles"
    },
    'senegal': {
      stats: "8 Projets d'Impact",
      milestone: "Inauguration du centre de secours côtier HDA de Saint-Louis & bourses CFAE",
      color: "text-emerald-500",
      budget: "450 000 EUR",
      beneficiaries: "2 400+ Élèves"
    },
    'maroc': {
      stats: "5 Projets Actifs",
      milestone: "Pacte littoral d'aménagement durable de la pêche artisanale",
      color: "text-teal-500",
      budget: "600 000 EUR",
      beneficiaries: "1 200+ Pêcheurs"
    },
    'gabon': {
      stats: "4 Projets en cours",
      milestone: "Déploiement des cliniques de santé pédiatriques mobiles de l'Estuaire",
      color: "text-rose-500",
      budget: "380 000 EUR",
      beneficiaries: "1 500+ Patients"
    }
  };

  if (milestones[id]) return milestones[id];

  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const projectsCount = (hash % 5) + 2;
  const budgetVal = (hash % 10) * 45 + 50;
  const studentsCount = (hash % 8) * 120 + 200;

  return {
    stats: `${projectsCount} Projets Locaux`,
    milestone: "Formations de secours littoral et déploiements sanitaires en milieu rural marin",
    color: "text-[#C9A84C]",
    budget: `${budgetVal} 000 EUR`,
    beneficiaries: `${studentsCount}+ Citoyens`
  };
};

export const getCountryDensityData = (id: string) => {
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const schools = (hash % 15) + 3;
  const healthCenters = (hash % 8) + 1;
  return { schools, healthCenters };
};

export default function InteractiveMap() {
  const [countriesList, setCountriesList] = useState<AfricaCountry[]>(() => getAfricaCountries());
  const [dataError, setDataError] = useState(false);

  // Timeout: if data hasn't loaded after 15s, show error state
  useEffect(() => {
    if (countriesList.length > 0) {
      setDataError(false);
      return;
    }
    const timer = setTimeout(() => {
      if (!getAfricaCountries().length) setDataError(true);
    }, 15000);
    return () => clearTimeout(timer);
  }, [countriesList]);

  const handleRetry = useCallback(async () => {
    setDataError(false);
    await refreshAfricaCountries();
    const updated = getAfricaCountries();
    if (updated.length) setCountriesList(updated);
    else setDataError(true);
  }, []);
  
  // Controls & States inspired by qgis2web layout
  const [activeBaseMap, setActiveBaseMap] = useState<'dark' | 'osm' | 'satellite'>('dark');
  const [activeOverlay, setActiveOverlay] = useState<'none' | 'schools' | 'health'>('none');
  const [showHubs, setShowHubs] = useState(true);
  
  const [selectedCountryState, setSelectedCountryState] = useState<AfricaCountry | null>(null);
  const [hoveredCountry, setHoveredCountry] = useState<AfricaCountry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  
  const [geoJsonData, setGeoJsonData] = useState<any>(null);
  const [loadingGeoJson, setLoadingGeoJson] = useState(false);  
  // Leaflet lazy loading state
  const [leafletReady, setLeafletReady] = useState(false);
  const [isMapVisible, setIsMapVisible] = useState(false);
  const leafletRef = useRef<any>(null);
  const observerRef = useRef<HTMLDivElement>(null);

  // References
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});
  const polygonLayerRef = useRef<any>(null);
  const circleOverlaysRef = useRef<any[]>([]);
  const tileLayersRef = useRef<Record<string, any>>({});

  const regions = [
    { id: 'all', label: 'Toute l’Afrique' },
    { id: 'Afrique de l\'Ouest', label: 'AO (Ouest)' },
    { id: 'Afrique du Nord', label: 'AN (Nord)' },
    { id: 'Afrique Centrale', label: 'AC (Centre)' },
    { id: 'Afrique de l\'Est', label: 'AE (Est)' },
    { id: 'Afrique Australe', label: 'AA (Sud)' }
  ];

  const selectedCountry = useMemo(() => {
    return selectedCountryState || countriesList.find(c => c.id === 'cote-divoire') || countriesList[0];
  }, [selectedCountryState, countriesList]);

  // On mount: refresh from Supabase directly (fast with public read RLS)
  useEffect(() => {
    refreshAfricaCountries().then(() => setCountriesList(getAfricaCountries()));
  }, []);

  // Re-read from localStorage when data changes
  useEffect(() => {
    const handleUpdate = () => setCountriesList(getAfricaCountries());
    window.addEventListener('mfg_data_changed', handleUpdate);
    return () => window.removeEventListener('mfg_data_changed', handleUpdate);
  }, []);

  // Cross-tab / cross-user sync via Supabase Realtime
  const handleRealtimeChange = useCallback(() => {
    refreshAfricaCountries().then(() => setCountriesList(getAfricaCountries()));
  }, []);
  useRealtimeSubscription('africa_countries', handleRealtimeChange);

  // Fetch real GIS boundary coordinates
  useEffect(() => {
    setLoadingGeoJson(true);
    fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson')
      .then(res => {
        if (!res.ok) throw new Error("Vector load crash");
        return res.json();
      })
      .then(data => {
        setGeoJsonData(data);
      })
      .catch((err) => {
        logger.warn("Could not download map vector overlays. Interactive points are active.", err);
      })
      .finally(() => {
        setLoadingGeoJson(false);
      });
  }, []);

  // Filter lists based on query
  const filteredCountries = useMemo(() => {
    return countriesList.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            c.president.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRegion = selectedRegion === 'all' || c.region === selectedRegion;
      return matchesSearch && matchesRegion;
    });
  }, [countriesList, searchQuery, selectedRegion]);

  // IntersectionObserver pour detecter quand la carte est visible
  useEffect(() => {
    const target = observerRef.current;
    if (!target) return;

    let mounted = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          setIsMapVisible(true);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(target);
    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, []);

  // Chargement dynamique de leaflet + CSS quand la carte devient visible
  useEffect(() => {
    if (!isMapVisible || leafletRef.current) return;

    let mounted = true;

    (async () => {
      try {
        const mod = await import('leaflet');
        await import('leaflet/dist/leaflet.css');
        if (!mounted) return;
        leafletRef.current = mod.default || mod;
        setLeafletReady(true);
      } catch (err) {
        logger.error('Failed to load leaflet:', err);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isMapVisible]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!leafletReady || !leafletRef.current || !mapContainerRef.current) return;

    const L = leafletRef.current;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [2.5, 17.0],
      zoom: 3,
      minZoom: 2,
      maxZoom: 10,
      zoomControl: false,
      scrollWheelZoom: false, // Prevents disrupting generic page vertical scrolling
      dragging: !L.Browser.mobile // Disable simple dragging on mobile to facilitate scrolling
    });

    mapInstanceRef.current = map;
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Setup base layer tile providers
    const darkTile = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap, © CartoDB Dark'
    });
    
    const osmTile = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    });

    const satelliteTile = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Esri Satellite Tiles'
    });

    tileLayersRef.current = {
      dark: darkTile,
      osm: osmTile,
      satellite: satelliteTile
    };

    tileLayersRef.current[activeBaseMap].addTo(map);

    // Synchronize size validation
    const sizeTimer = setTimeout(() => {
      if (mapInstanceRef.current) {
        try {
          map.invalidateSize();
        } catch (e) {
          logger.warn("invalidateSize error:", e);
        }
      }
    }, 450);

    return () => {
      clearTimeout(sizeTimer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [leafletReady]);

  // Update Base Layer
  useEffect(() => {
    if (!leafletReady) return;
    const map = mapInstanceRef.current;
    if (!map || !tileLayersRef.current) return;

    Object.values(tileLayersRef.current).forEach(tile => {
      if (map.hasLayer(tile)) {
        map.removeLayer(tile);
      }
    });

    tileLayersRef.current[activeBaseMap].addTo(map);
  }, [activeBaseMap, leafletReady]);

  // Update Vector Borders style on hover and selection
  useEffect(() => {
    if (!leafletReady || !leafletRef.current) return;
    const L = leafletRef.current;
    const map = mapInstanceRef.current;
    if (!map || !geoJsonData) return;

    if (polygonLayerRef.current) {
      map.removeLayer(polygonLayerRef.current);
      polygonLayerRef.current = null;
    }

    const layer = L.geoJSON(geoJsonData, {
      filter: (feature: any) => {
        const adminName = feature.properties?.name || feature.properties?.ADMIN || feature.properties?.NAME || '';
        const region = feature.properties?.region_un || feature.properties?.continent || '';
        const inDB = countriesList.some(c => 
          c.name.toLowerCase() === adminName.toLowerCase() || 
          adminName.toLowerCase().includes(c.name.toLowerCase()) || 
          c.name.toLowerCase().includes(adminName.toLowerCase())
        );
        return inDB || region.toLowerCase().includes('africa');
      },
      style: (feature: any) => {
        const adminName = feature.properties?.name || feature.properties?.ADMIN || feature.properties?.NAME || '';
        const matched = countriesList.find(c => 
          c.name.toLowerCase() === adminName.toLowerCase() || 
          adminName.toLowerCase().includes(c.name.toLowerCase()) || 
          c.name.toLowerCase().includes(adminName.toLowerCase())
        );

        const isSel = selectedCountry && matched && selectedCountry.id === matched.id;
        const isHov = hoveredCountry && matched && hoveredCountry.id === matched.id;

        let regionCol = '#1e293b';
        if (matched) {
          if (matched.region === "Afrique de l'Ouest") regionCol = '#C9A84C';
          else if (matched.region === "Afrique du Nord") regionCol = '#E8D5A3';
          else if (matched.region === "Afrique Centrale") regionCol = '#D97736';
          else if (matched.region === "Afrique de l'Est") regionCol = '#529985';
          else if (matched.region === "Afrique Australe") regionCol = '#B25068';
        }

        return {
          fillColor: isSel ? regionCol : isHov ? '#C9A84C' : regionCol,
          weight: isSel ? 2.5 : isHov ? 1.8 : 0.6,
          opacity: 0.8,
          color: isSel ? '#FFFFFF' : '#C9A84C',
          dashArray: isSel ? '' : '3, 4',
          fillOpacity: isSel ? 0.35 : isHov ? 0.25 : 0.05
        } as any;
      },
      onEachFeature: (feature: any, layerObj: any) => {
        const adminName = feature.properties?.name || feature.properties?.ADMIN || feature.properties?.NAME || '';
        const matched = countriesList.find(c => 
          c.name.toLowerCase() === adminName.toLowerCase() || 
          adminName.toLowerCase().includes(c.name.toLowerCase()) || 
          c.name.toLowerCase().includes(adminName.toLowerCase())
        );

        layerObj.on({
          mouseover: (e: any) => {
            const path = e.target as any;
            path.setStyle({
              fillColor: '#C9A84C',
              fillOpacity: 0.25,
              weight: 2
            });
            if (matched) {
              setHoveredCountry(matched);
            }
          },
          mouseout: (e: any) => {
            if (polygonLayerRef.current) {
              polygonLayerRef.current.resetStyle(e.target);
            }
            setHoveredCountry(null);
          },
          click: (e: any) => {
            if (matched) {
              setSelectedCountryState(matched);
              map.flyTo(getCoords(matched), 5);
            }
          }
        });
      }
    }).addTo(map);

    polygonLayerRef.current = layer;

  }, [geoJsonData, selectedCountry, hoveredCountry, countriesList, leafletReady]);

  // Update Active Markers & Circular buffer representation
  useEffect(() => {
    if (!leafletReady || !leafletRef.current) return;
    const L = leafletRef.current;
    const map = mapInstanceRef.current;
    if (!map) return;

    circleOverlaysRef.current.forEach(c => map.removeLayer(c));
    circleOverlaysRef.current = [];

    Object.values(markersRef.current).forEach(m => map.removeLayer(m));
    markersRef.current = {};

    // 1. Density Buffers (qgis2web standard analysis representation)
    if (activeOverlay !== 'none') {
      countriesList.forEach(c => {
        const coords = getCoords(c);
        const { schools, healthCenters } = getCountryDensityData(c.id);
        const intensity = activeOverlay === 'schools' ? schools : healthCenters;
        const colorVal = activeOverlay === 'schools' ? '#E0A929' : '#14B8A6';
        const meters = 65000 + intensity * 9000;

        const circle = L.circle(coords, {
          radius: meters,
          fillColor: colorVal,
          fillOpacity: 0.2,
          color: colorVal,
          weight: 1.2,
          dashArray: '3, 4'
        }).addTo(map);

        circle.on('mouseover', () => setHoveredCountry(c));
        circle.on('mouseout', () => setHoveredCountry(null));
        circle.on('click', () => {
          setSelectedCountryState(c);
          map.flyTo(coords, 5);
        });

        circleOverlaysRef.current.push(circle);
      });
    }

    // 2. Main Hub Intersections
    if (showHubs) {
      countriesList.forEach(c => {
        const coords = getCoords(c);
        const isSel = selectedCountry?.id === c.id;

        let pinBg = 'bg-[#FAF9F5]';
        if (c.region === "Afrique de l'Ouest") pinBg = 'bg-[#C9A84C]';
        else if (c.region === "Afrique du Nord") pinBg = 'bg-[#E8D5A3]';
        else if (c.region === "Afrique Centrale") pinBg = 'bg-[#D97736]';
        else if (c.region === "Afrique de l'Est") pinBg = 'bg-[#529985]';
        else if (c.region === "Afrique Australe") pinBg = 'bg-[#B25068]';

        const customIcon = L.divIcon({
          html: `
            <div class="flex flex-col items-center justify-center cursor-pointer select-none">
              <div class="relative w-6 h-6 flex items-center justify-center">
                <span class="absolute inline-flex h-full w-full rounded-full ${isSel ? 'bg-[#C9A84C]/60 scale-150 animate-ping' : 'bg-[#C9A84C]/10'}"></span>
                <span class="relative inline-flex rounded-full h-3 w-3 ${pinBg} border border-white shadow-xl ${isSel ? 'scale-110' : ''}"></span>
              </div>
              <span class="px-1 py-0.5 bg-[#0D2B45] border border-[#C9A84C]/25 rounded text-[7.5px] font-mono font-semibold text-white uppercase shadow mt-0.5 transform whitespace-nowrap">
                ${c.name.substring(0, 3)}
              </span>
            </div>
          `,
          className: 'landing-map-pin',
          iconSize: [40, 40],
          iconAnchor: [20, 20]
        });

        const milestone = getCountryMilestone(c.id);

        const marker = L.marker(coords, { icon: customIcon }).addTo(map);

        marker.bindPopup(`
          <div class="p-2.5 font-sans text-neutral-800 text-xs min-w-[190px] block leading-relaxed space-y-1.5">
            <h4 class="font-bold text-[#0D2B45] border-b pb-1 text-xs uppercase flex justify-between items-center bg-[#FAF9F5] p-1 rounded">
              <span>📍 ${c.name}</span>
              <span class="text-[7.5px] px-1 bg-amber-100 text-[#C9A84C] font-mono rounded font-bold uppercase">${c.region.split(' ').pop()}</span>
            </h4>
            <p class="text-[10px] text-gray-400 font-mono">${c.marinefName}</p>
            <p><strong>Président :</strong> ${c.president}</p>
            <p><strong>Financement :</strong> <span class="text-[#C9A84C] font-semibold">${milestone.budget}</span></p>
            <div class="pt-1 border-t border-dashed mt-1 italic text-[9.5px] text-gray-500">
              « ${milestone.milestone.substring(0, 70)}... »
            </div>
          </div>
        `, { closeButton: false, offset: [0, -6] });

        marker.on('popupopen', () => {
          setSelectedCountryState(c);
        });

        marker.on('mouseover', () => setHoveredCountry(c));
        marker.on('mouseout', () => setHoveredCountry(null));

        markersRef.current[c.id] = marker;
      });
    }

  }, [countriesList, showHubs, activeOverlay, selectedCountry, leafletReady]);

  // Handle selectedCountry update side events
  useEffect(() => {
    if (!leafletReady) return;
    const map = mapInstanceRef.current;
    if (!map || !selectedCountry) return;

    try {
      map.flyTo(getCoords(selectedCountry), 5, { animate: true, duration: 1 });
    } catch (e) {
      logger.warn("FlyTo failed:", e);
    }

    const marker = markersRef.current[selectedCountry.id];
    let timerId: NodeJS.Timeout | null = null;
    if (marker && map.hasLayer(marker)) {
      timerId = setTimeout(() => {
        if (mapInstanceRef.current && markersRef.current[selectedCountry.id]) {
          try {
            const currentMarker = markersRef.current[selectedCountry.id];
            if (currentMarker && mapInstanceRef.current.hasLayer(currentMarker)) {
              currentMarker.openPopup();
            }
          } catch (e) {
            logger.warn("openPopup failed:", e);
          }
        }
      }, 350);
    }

    return () => {
      if (timerId) {
        clearTimeout(timerId);
      }
    };
  }, [selectedCountry, leafletReady]);

  if (!countriesList.length) {
    return (
      <div className="bg-[#091E30] border-2 border-[#C9A84C]/35 rounded-2xl overflow-hidden shadow-2xl relative p-12" id="qgis-interactive-wrapper">
        <div className="flex flex-col items-center justify-center text-center gap-4 py-20">
          {dataError ? (
            <>
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-2">
                <RefreshCw className="w-8 h-8 text-red-400" />
              </div>
              <p className="text-gray-200 text-sm font-semibold">Connexion au serveur impossible</p>
              <p className="text-gray-500 text-xs max-w-sm">
                Impossible de charger les données depuis Supabase. Vérifiez que le serveur API Express (port 5000) est démarré.
              </p>
              <button onClick={handleRetry}
                className="mt-4 px-5 py-2.5 bg-[#C9A84C] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded hover:shadow-lg transition-shadow cursor-pointer flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> Réessayer
              </button>
            </>
          ) : (
            <>
              <Loader2 className="w-10 h-10 text-[#C9A84C] animate-spin" />
              <p className="text-gray-300 text-sm">Chargement des données de la carte interactive...</p>
              <p className="text-gray-500 text-xs">Synchronisation avec Supabase en cours</p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#091E30] border-2 border-[#C9A84C]/35 rounded-2xl overflow-hidden shadow-2xl relative" id="qgis-interactive-wrapper">
      
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:24px_24px]"></div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 lg:p-8 relative z-10">
        
        {/* Left Aspect: The Real Leaflet Map Viewport */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          
          {/* Controls Bar */}
          <div className="mb-4 bg-[#0c243b] p-3.5 rounded-xl border border-[#C9A84C]/20 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#C9A84C]" />
                <span className="text-white text-[11px] font-mono uppercase tracking-wider font-bold">Sélectionneurs de couches</span>
              </div>
              <span className="text-gray-400 font-mono text-[9px]">SIG WGS 84 • qgis2web Compliant</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              
              {/* Base map selector */}
              <div className="space-y-1 block">
                <span className="text-gray-400 text-[8px] uppercase font-mono tracking-widest font-extrabold block">Fonds géographiques</span>
                <div className="flex gap-1">
                  <button 
                    type="button"
                    onClick={() => setActiveBaseMap('dark')}
                    className={`flex-1 text-center py-1 text-[8.5px] font-mono rounded transition-all ${activeBaseMap === 'dark' ? 'bg-[#C9A84C] text-[#0D2B45] font-extrabold' : 'bg-[#081b2d] text-[#FAF8F5]/80 hover:bg-[#0d2a45]'}`}
                  >
                    Sombre
                  </button>
                  <button 
                    type="button"
                    onClick={() => setActiveBaseMap('osm')}
                    className={`flex-1 text-center py-1 text-[8.5px] font-mono rounded transition-all ${activeBaseMap === 'osm' ? 'bg-[#C9A84C] text-[#0D2B45] font-extrabold' : 'bg-[#081b2d] text-[#FAF8F5]/80 hover:bg-[#0d2a45]'}`}
                  >
                    OSM
                  </button>
                  <button 
                    type="button"
                    onClick={() => setActiveBaseMap('satellite')}
                    className={`flex-1 text-center py-1 text-[8.5px] font-mono rounded transition-all ${activeBaseMap === 'satellite' ? 'bg-[#C9A84C] text-[#0D2B45] font-extrabold' : 'bg-[#081b2d] text-[#FAF8F5]/80 hover:bg-[#0d2a45]'}`}
                  >
                    Satellite
                  </button>
                </div>
              </div>

              {/* Theme Overlay layers selector */}
              <div className="space-y-1 block">
                <span className="text-gray-400 text-[8px] uppercase font-mono tracking-widest font-extrabold block">Mesures Thématiques</span>
                <div className="flex gap-1">
                  <button 
                    type="button"
                    onClick={() => setActiveOverlay('none')}
                    className={`flex-1 text-center py-1 text-[8.5px] font-mono rounded transition-all ${activeOverlay === 'none' ? 'bg-amber-600/30 text-amber-300 border border-amber-500/30' : 'bg-[#081b2d] text-gray-400 hover:bg-[#0d2a45]'}`}
                  >
                    Standard
                  </button>
                  <button 
                    type="button"
                    onClick={() => setActiveOverlay('schools')}
                    className={`flex-1 text-center py-1 text-[8.5px] font-mono rounded transition-all ${activeOverlay === 'schools' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 font-bold' : 'bg-[#081b2d] text-gray-400 hover:bg-[#0d2a45]'}`}
                  >
                    Écoles MFC
                  </button>
                  <button 
                    type="button"
                    onClick={() => setActiveOverlay('health')}
                    className={`flex-1 text-center py-1 text-[8.5px] font-mono rounded transition-all ${activeOverlay === 'health' ? 'bg-[#14B8A6]/20 text-teal-300 border border-[#14B8A6]/40 font-bold' : 'bg-[#081b2d] text-gray-400 hover:bg-[#0d2a45]'}`}
                  >
                    Cliniques HDA
                  </button>
                </div>
              </div>

              {/* Pin Visibility toggle */}
              <div className="space-y-1 block">
                <span className="text-gray-400 text-[8px] uppercase font-mono tracking-widest font-extrabold block">Bureaux Nationaux</span>
                <div className="flex gap-1 justify-between">
                  <button 
                    type="button"
                    onClick={() => setShowHubs(!showHubs)}
                    className={`flex-1 py-1 text-[8.5px] font-mono rounded text-center transition-colors ${showHubs ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-bold' : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'}`}
                  >
                    {showHubs ? '✅ Visibles (54)' : '❌ Masqués'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      const m = mapInstanceRef.current;
                      if (m) m.setView([2.5, 17.0], 3);
                    }}
                    className="px-2 py-1 bg-[#081b2d] text-[8.5px] font-mono text-[#C9A84C] hover:text-white rounded border border-[#C9A84C]/20 flex items-center gap-1"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                    Reset
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Leaflet Frame Window Wrapper */}
          <div ref={observerRef} className="relative w-full aspect-[1/1.1] sm:aspect-[1.2/0.95] bg-[#071728] border border-[#C9A84C]/30 rounded-xl overflow-hidden shadow-inner">
            {!leafletReady ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3" style={{ minHeight: '380px' }}>
                <div className="relative">
                  <Globe className="w-16 h-16 text-[#C9A84C]/20 animate-pulse" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-[#C9A84C]/40 animate-spin" />
                  </div>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-36 h-1.5 bg-gradient-to-r from-[#C9A84C]/5 via-[#C9A84C]/20 to-[#C9A84C]/5 rounded-full animate-pulse" />
                  <div className="w-24 h-1.5 bg-gradient-to-r from-[#C9A84C]/5 via-[#C9A84C]/15 to-[#C9A84C]/5 rounded-full animate-pulse" />
                </div>
                <p className="text-gray-600 text-[10px] font-mono tracking-wider">CARTE INTERACTIVE • CHARGEMENT...</p>
                {/* Decorative Africa silhouette */}
                <svg className="absolute inset-0 w-full h-full opacity-[0.02] pointer-events-none" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet">
                  <path d="M180,40 L210,35 L240,50 L260,65 L250,90 L270,100 L290,110 L300,130 L310,150 L295,170 L280,180 L270,200 L260,220 L250,240 L230,250 L210,255 L190,250 L175,260 L160,280 L145,290 L130,285 L120,270 L110,250 L115,230 L120,210 L130,190 L140,170 L150,150 L160,130 L165,110 L170,90 L175,70 Z" fill="currentColor" className="text-[#C9A84C]" />
                </svg>
              </div>
            ) : (
              <>
                <div ref={mapContainerRef} className="w-full h-full" style={{ minHeight: '380px' }} />

                {/* In-Map Info Vector overlays loader status */}
                {loadingGeoJson && (
                  <div className="absolute top-2 left-2 bg-[#0c243b]/95 border border-[#C9A84C]/30 p-2 rounded text-[9px] font-mono text-gray-300 z-[1000] flex items-center gap-2">
                    <RefreshCw className="w-3 h-3 text-[#C9A84C] animate-spin" />
                    <span>Tracé des contours vectoriels de l'Afrique...</span>
                  </div>
                )}

                {/* Dynamic Map Mini Legend */}
                <div className="absolute bottom-2 left-2 bg-[#0c243b]/95 backdrop-blur-md p-2.5 rounded-lg border border-[#C9A84C]/20 z-[1000] text-[8px] text-gray-300 font-mono space-y-1 pointer-events-none">
                  <span className="text-[#C9A84C] font-bold uppercase tracking-wide block border-b border-[#C9A84C]/20 pb-0.5 mb-1 text-[7.5px]">Légende Régions</span>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#C9A84C]"></span>
                    <span>Afrique Ouest (Gold)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#E8D5A3]"></span>
                    <span>Afrique Nord (Sable)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#D97736]"></span>
                    <span>Afrique Centrale (Terre)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#529985]"></span>
                    <span>Afrique Est (Sauge)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#B25068]"></span>
                    <span>Afrique Australe (Rose)</span>
                  </div>
                </div>

                {/* Quick search input overlay */}
                <div className="absolute top-2 right-2 bg-[#0c243b]/90 border border-[#C9A84C]/35 rounded-lg p-1 z-[1000] flex items-center gap-1.5 shadow max-w-[150px] sm:max-w-[210px]">
                  <Search className="w-3 h-3 text-[#C9A84C] shrink-0 ml-1" />
                  <input 
                    type="text" 
                    placeholder="Chercher pays..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent text-white border-none focus:outline-none focus:ring-0 text-[9px] font-mono placeholder-gray-500 w-full"
                  />
                </div>
              </>
            )}
          </div>

          {/* Quick regional filter tabs */}
          <div className="flex flex-wrap gap-1 mt-3 justify-center">
            {regions.map(r => (
              <button
                key={r.id}
                onClick={() => {
                  setSelectedRegion(r.id);
                  if (r.id !== 'all') {
                    const first = countriesList.find(c => c.region === r.id);
                    if (first) setSelectedCountryState(first);
                  }
                }}
                className={`px-2 py-1 text-[8.5px] font-mono tracking-wider rounded uppercase transition-colors ${selectedRegion === r.id ? 'bg-[#C9A84C] text-[#0D2B45] font-bold' : 'bg-[#0c243b] text-gray-400 hover:text-white'}`}
              >
                {r.label}
              </button>
            ))}
          </div>

        </div>

        {/* Right Aspect: Data Detail Panel */}
        <div className="lg:col-span-4 flex flex-col justify-between">
          
          {/* Header Card Area */}
          <div className="bg-gradient-to-br from-[#0C243B] to-[#12314f] p-4 rounded-xl border border-[#C9A84C]/25 text-white relative">
            <span className="text-[#C9A84C] font-mono text-[9px] uppercase tracking-widest block font-bold">Fiche d'Impact National</span>
            <h4 className="font-heading text-lg font-bold uppercase tracking-wider mt-1 flex items-center gap-1.5">
              <span>📍 {selectedCountry.name}</span>
            </h4>
            <p className="text-gray-300 text-[10.5px] italic mt-1 font-serif">
              « {getCountryMilestone(selectedCountry.id).milestone} »
            </p>
          </div>

          {/* Fact Sheet stats parameters */}
          <div className="space-y-3 my-4">
            
            <div className="bg-[#0c243b]/50 p-3 rounded-lg border border-[#C9A84C]/10 flex items-start gap-3">
              <Building className="w-5 h-5 text-[#C9A84C] shrink-0 mt-0.5" />
              <div>
                <span className="text-gray-400 font-mono text-[8.5px] uppercase block">Bureaux & Coordination</span>
                <p className="text-white text-xs font-semibold leading-relaxed">{selectedCountry.hq}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              
              <div className="bg-[#0c243b]/40 p-3 rounded-lg border border-[#C9A84C]/10">
                <User className="w-4 h-4 text-[#C9A84C] mb-1" />
                <span className="text-gray-400 font-mono text-[8.5px] uppercase block">Déléguée / Prés.</span>
                <p className="text-white text-xs font-bold truncate">{selectedCountry.president}</p>
              </div>

              <div className="bg-[#0c243b]/40 p-3 rounded-lg border border-[#C9A84C]/10">
                <Clock className="w-4 h-4 text-[#C9A84C] mb-1" />
                <span className="text-gray-400 font-mono text-[8.5px] uppercase block">Actif depuis</span>
                <p className="text-white text-xs font-bold font-mono">{selectedCountry.creationDate}</p>
              </div>

            </div>

            <div className="bg-[#0c243b]/40 p-3 rounded-lg border border-yellow-500/25">
              <div className="flex justify-between items-center text-[10.5px]">
                <span className="text-gray-400 font-mono uppercase">Financement alloué</span>
                <span className="font-semibold text-yellow-300 font-mono">{getCountryMilestone(selectedCountry.id).budget}</span>
              </div>
              <div className="flex justify-between items-center text-[10.5px] mt-1.5 border-t border-white/5 pt-1.5">
                <span className="text-gray-400 font-mono uppercase">Familles impactées</span>
                <span className="font-semibold text-white font-mono">{getCountryMilestone(selectedCountry.id).beneficiaries}</span>
              </div>
            </div>

            <div className="bg-[#0c243b]/50 p-3 rounded-lg border border-[#C9A84C]/10">
              <span className="text-gray-400 font-mono text-[8.5px] uppercase block mb-1">Infrastructures MFC active</span>
              <div className="flex justify-between text-[11px] text-[#C9A84C] font-mono">
                <span>🏫 {getCountryDensityData(selectedCountry.id).schools} Écoles & Bourses</span>
                <span>🏥 {getCountryDensityData(selectedCountry.id).healthCenters} Caravanes HDA</span>
              </div>
            </div>

          </div>

          {/* Platform digital link footer block */}
          <div className="bg-[#081726] p-3.5 rounded-xl border border-[#C9A84C]/15 block">
            <span className="text-gray-400 font-mono text-[8.5px] uppercase block">Site Web Local</span>
            <div className="flex items-center justify-between mt-1">
              <div className="flex items-center gap-1.5 text-xs text-white">
                <Globe className="w-4 h-4 text-[#C9A84C] animate-pulse" />
                <a 
                  href={selectedCountry.website} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:underline text-[11px] truncate"
                >
                  {selectedCountry.website.replace('https://', '')}
                </a>
              </div>
              <a 
                href={selectedCountry.website} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-7 h-7 bg-[#C9A84C] text-[#0D2B45] hover:bg-[#FAF8F5] transition-colors rounded-full flex items-center justify-center shrink-0 shadow"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

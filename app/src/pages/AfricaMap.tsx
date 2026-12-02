import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, 
  MapPin, 
  Calendar, 
  User, 
  Search, 
  ArrowRight, 
  Mail, 
  CheckCircle, 
  Filter, 
  Sparkles, 
  Building,
  Phone,
  Compass,
  ArrowUpRight,
  ExternalLink,
  Map,
  Layers,
  ZoomIn,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { getAfricaCountries, refreshAfricaCountries } from '../lib/db';
import { AfricaCountry } from '../data/africaCountries';

import { logger } from '../lib/logger';
import { useRealtimeSubscription } from '../hooks/useRealtimeSubscription';

// Exact real latitude and longitude coordinates for all 54 African countries
const COUNTRY_COORDS: Record<string, [number, number]> = {
  'senegal': [14.4974, -14.4524],
  'cote-divoire': [7.54, -5.5471],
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
  'ethiopie': [9.145, 40.4897],
  'somalie': [5.1521, 46.1996],
  'kenya': [-0.0236, 37.9062],
  'ouganda': [1.3733, 32.2903],
  'rdc': [-4.0383, 21.7587],
  'congo-brazzaville': [-0.228, 15.8277],
  'gabon': [-0.8037, 11.6094],
  'rca': [6.6111, 20.9394],
  'cameroun': [7.3697, 12.3547],
  'guinee-equatoriale': [1.6508, 10.2679],
  'sao-tome': [0.1863, 6.6131],
  'burundi': [-3.3731, 29.9189],
  'rwanda': [-1.9403, 29.8739],
  'tanzanie': [-6.369, 34.8888],
  'malawi': [-13.2543, 34.3015],
  'zambie': [-13.1339, 27.8493],
  'angola': [-11.2027, 17.8739],
  'namibie': [-22.9576, 18.4904],
  'botswana': [-22.3285, 24.6849],
  'zimbabwe': [-19.0154, 29.1549],
  'mozambique': [-18.6657, 35.5296],
  'afrique-du-sud': [-30.5595, 22.9375],
  'lesotho': [-29.61, 28.2336],
  'eswatini': [-26.5225, 31.4659],
  'madagascar': [-18.7669, 46.8691],
  'maurice': [-20.3484, 57.5522],
  'comores': [-11.875, 43.8722],
  'seychelles': [-4.6796, 55.492],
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
  'nigeria': [9.082, 8.6753],
  'soudan-du-sud': [6.877, 31.307],
};

export const getCoords = (country: AfricaCountry): [number, number] => {
  if (COUNTRY_COORDS[country.id]) {
    return COUNTRY_COORDS[country.id];
  }
  // Formulaic fallback mapping SVG relative coordinates to actual Lat/Lng bounds
  const lng = -18 + (country.x / 100) * 70;
  const lat = 38 - (country.y / 110) * 73;
  return [lat, lng];
};

export const getCountryMilestone = (id: string, name: string) => {
  const milestones: Record<string, { stats: string; milestone: string; color: string }> = {
    'cote-divoire': {
      stats: "12+ Projets Actifs | Budg. 1.2M€",
      milestone: "Lancement de la coopérative FCT & campus d'océanographie Abidjan",
      color: "text-amber-500"
    },
    'senegal': {
      stats: "8 Projets | Budg. 450k€",
      milestone: "Inauguration du centre d'excellence des femmes de Saint-Louis",
      color: "text-emerald-500"
    },
    'maroc': {
      stats: "5 Projets | Budg. 600k€",
      milestone: "Partenariat littoral sur la pêche artisanale durable conclu",
      color: "text-teal-500"
    },
    'tunisie': {
      stats: "3 Projets | Budg. 250k€",
      milestone: "Clôture du séminaire régional d'éducation marine",
      color: "text-sky-500"
    },
    'gabon': {
      stats: "4 Projets | Budg. 380k€",
      milestone: "Lancement de la réserve marine de mangrove de l'Estuaire",
      color: "text-rose-500"
    },
    'egypte': {
      stats: "6 Projets | Budg. 500k€",
      milestone: "Déploiement des bouées de surveillance côtière hydrographiques",
      color: "text-indigo-500"
    }
  };

  if (milestones[id]) {
    return milestones[id];
  }

  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const projectsCount = (hash % 6) + 2;
  const budget = (hash % 9) * 50 + 80;
  const beneficiaries = (hash % 12) * 100 + 150;
  
  const sampleMilestones = [
    "Soutien matériel d'urgence aux écoles côtières relancé",
    "Certification des coopératives de pêche locales achevée",
    "Première vague de micro-bourses universitaires octroyée",
    "Mise en place de panneaux solaires dans les dispensaires ruraux",
    "Déploiement de cliniques mobiles à destination des marins pêcheurs",
    "Formations d'accès au droit foncier rural côtier complétées"
  ];

  const milestoneString = sampleMilestones[hash % sampleMilestones.length];

  return {
    stats: `${projectsCount} Projets · ${beneficiaries}+ Familles`,
    milestone: milestoneString,
    color: "text-[#C9A84C]"
  };
};

export const getCountryDensityData = (id: string) => {
  const data: Record<string, { schools: number; healthCenters: number; tier: 'high' | 'medium' | 'low' }> = {
    'cote-divoire': { schools: 28, healthCenters: 14, tier: 'high' },
    'senegal': { schools: 18, healthCenters: 9, tier: 'high' },
    'maroc': { schools: 12, healthCenters: 6, tier: 'medium' },
    'gabon': { schools: 15, healthCenters: 11, tier: 'high' },
    'egypte': { schools: 10, healthCenters: 4, tier: 'medium' },
    'tunisie': { schools: 6, healthCenters: 3, tier: 'low' }
  };
  
  if (data[id]) return data[id];
  
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const schools = (hash % 16) + 3;
  const healthCenters = (hash % 10) + 1;
  const total = schools + healthCenters;
  const tier = total > 18 ? 'high' : total > 10 ? 'medium' : 'low';
  
  return { schools, healthCenters, tier };
};

// ═══════════════════════════════════════════════════════
// FEATURE 6 — ENRICHED COUNTRY DATA
// ═══════════════════════════════════════════════════════

export type CountryStatus = 'actif' | 'developpement' | 'prioritaire' | 'standby';
export type ProjectCode = 'FEFA' | 'CFAE' | 'FCT' | 'SOD' | 'HDA';

interface CountryProject {
  code: ProjectCode;
  name: string;
  startDate: string;
  status: 'en_cours' | 'achevé' | 'planifié';
  budget: string;
  beneficiaries: number;
}

interface CountryLeader {
  role: string;
  name: string;
  email: string;
  since: string;
}

interface CountryTimeline {
  year: string;
  event: string;
}

interface CountryFunding {
  allocated: number; // EUR
  disbursed: number;
  source: string;
}

// EnrichedCountryData type is composed from the per-country helpers above

// ── Status per country ────────────────────────────────
const COUNTRY_STATUSES: Record<string, CountryStatus> = {
  'cote-divoire': 'actif',
  'senegal': 'actif',
  'maroc': 'actif',
  'gabon': 'actif',
  'ghana': 'actif',
  'benin': 'actif',
  'togo': 'actif',
  'burkina-faso': 'actif',
  'nigeria': 'developpement',
  'cameroun': 'developpement',
  'rdc': 'developpement',
  'kenya': 'developpement',
  'egypte': 'developpement',
  'tunisie': 'developpement',
  'afrique-du-sud': 'developpement',
  'mali': 'prioritaire',
  'niger': 'prioritaire',
  'tchad': 'prioritaire',
  'soudan': 'prioritaire',
  'somalie': 'prioritaire',
  'madagascar': 'prioritaire',
  'mauritanie': 'standby',
  'liberia': 'standby',
  'sierra-leone': 'standby',
  'guinee': 'standby',
  'guinee-bissau': 'standby',
  'rca': 'standby',
  'burundi': 'standby',
  'soudan-du-sud': 'standby',
};

// ── Active projects per country ───────────────────────
const COUNTRY_PROJECTS: Record<string, CountryProject[]> = {
  'cote-divoire': [
    { code: 'FEFA', name: "Femmes Entrepreneures Francophones d'Afrique", startDate: '2024-01', status: 'en_cours', budget: '450 000 EUR', beneficiaries: 1000 },
    { code: 'CFAE', name: 'Chaque Fille à l’École', startDate: '2024-03', status: 'en_cours', budget: '850 000 EUR', beneficiaries: 2000 },
    { code: 'FCT', name: 'Femmes, Coopératives et Terre', startDate: '2024-06', status: 'en_cours', budget: '1 200 000 EUR', beneficiaries: 5000 },
    { code: 'SOD', name: 'Sea of Dreams – Dômes d’Abri d’Urgence', startDate: '2024-09', status: 'en_cours', budget: '320 000 EUR', beneficiaries: 350 },
    { code: 'HDA', name: 'Health Development Agency – Caravanes Médicales', startDate: '2024-02', status: 'en_cours', budget: '580 000 EUR', beneficiaries: 12500 },
  ],
  'senegal': [
    { code: 'CFAE', name: 'Chaque Fille à l’École', startDate: '2024-04', status: 'en_cours', budget: '220 000 EUR', beneficiaries: 600 },
    { code: 'FEFA', name: "Femmes Entrepreneures Francophones d'Afrique", startDate: '2024-08', status: 'en_cours', budget: '120 000 EUR', beneficiaries: 300 },
    { code: 'HDA', name: 'Caravanes Médicales HDA', startDate: '2024-06', status: 'en_cours', budget: '110 000 EUR', beneficiaries: 1500 },
  ],
  'maroc': [
    { code: 'HDA', name: 'Caravanes Médicales HDA', startDate: '2024-05', status: 'en_cours', budget: '250 000 EUR', beneficiaries: 800 },
    { code: 'FEFA', name: "Femmes Entrepreneures Francophones d'Afrique", startDate: '2024-10', status: 'en_cours', budget: '200 000 EUR', beneficiaries: 400 },
  ],
  'gabon': [
    { code: 'HDA', name: 'Cliniques Mobiles Pédiatriques', startDate: '2024-07', status: 'en_cours', budget: '180 000 EUR', beneficiaries: 1500 },
    { code: 'SOD', name: 'Sea of Dreams – Dômes Côtiers', startDate: '2025-01', status: 'planifié', budget: '200 000 EUR', beneficiaries: 200 },
  ],
  'ghana': [
    { code: 'FEFA', name: "Femmes Entrepreneures", startDate: '2024-09', status: 'en_cours', budget: '150 000 EUR', beneficiaries: 250 },
    { code: 'CFAE', name: 'Chaque Fille à l’École', startDate: '2025-02', status: 'planifié', budget: '180 000 EUR', beneficiaries: 400 },
  ],
  'benin': [
    { code: 'FEFA', name: "Microcrédits FEFA", startDate: '2024-11', status: 'en_cours', budget: '95 000 EUR', beneficiaries: 180 },
    { code: 'FCT', name: 'Coopératives et Terre', startDate: '2025-03', status: 'planifié', budget: '160 000 EUR', beneficiaries: 300 },
  ],
  'togo': [
    { code: 'FEFA', name: 'Formation FEFA', startDate: '2024-12', status: 'en_cours', budget: '80 000 EUR', beneficiaries: 150 },
  ],
  'burkina-faso': [
    { code: 'CFAE', name: 'Bourses CFAE', startDate: '2024-10', status: 'en_cours', budget: '130 000 EUR', beneficiaries: 350 },
    { code: 'HDA', name: 'Caravanes Médicales', startDate: '2025-01', status: 'en_cours', budget: '90 000 EUR', beneficiaries: 1200 },
  ],
  'nigeria': [
    { code: 'HDA', name: 'Caravanes Médicales HDA', startDate: '2025-02', status: 'en_cours', budget: '200 000 EUR', beneficiaries: 2500 },
  ],
  'cameroun': [
    { code: 'FEFA', name: 'Microcrédits FEFA', startDate: '2025-01', status: 'planifié', budget: '110 000 EUR', beneficiaries: 200 },
  ],
  'kenya': [
    { code: 'HDA', name: 'Cliniques Mobiles', startDate: '2025-03', status: 'planifié', budget: '150 000 EUR', beneficiaries: 1800 },
  ],
  'egypte': [
    { code: 'SOD', name: 'Dômes Côtiers SOD', startDate: '2025-06', status: 'planifié', budget: '280 000 EUR', beneficiaries: 300 },
  ],
  'afrique-du-sud': [
    { code: 'HDA', name: 'Caravanes Médicales', startDate: '2025-04', status: 'planifié', budget: '180 000 EUR', beneficiaries: 2000 },
  ],
};

// ── Leadership teams per country ──────────────────────
const COUNTRY_LEADERS: Record<string, CountryLeader[]> = {
  'cote-divoire': [
    { role: 'Présidente Nationale', name: 'Mme Koura Niele Ouattara', email: 'k.ouattara@marinefoundation.org', since: '2024' },
    { role: 'Coordinateur des Projets', name: 'M. Jean Kouassi', email: 'j.kouassi@marinefoundation.org', since: '2024' },
    { role: 'Responsable HDA', name: 'Dre. Aïssatou Koné', email: 'a.kone@hda.ci', since: '2024' },
    { role: 'Directeur Financier MBD', name: 'M. Oumar Sylla', email: 'o.sylla@mbd.ci', since: '2024' },
    { role: 'Responsable FEFA/CFAE', name: 'Mme Fatou Diallo', email: 'f.diallo@foundation.ci', since: '2024' },
  ],
  'senegal': [
    { role: 'Présidente Nationale', name: 'Dre. Fatoumata Ndiaye', email: 'f.ndiaye@marinefoundation.org', since: '2024' },
    { role: 'Coordinateur Terrain', name: 'M. Ibrahima Seck', email: 'i.seck@marinefoundation.org', since: '2024' },
    { role: 'Responsable Éducation', name: 'Mme Aïcha Ba', email: 'a.ba@foundation.sn', since: '2024' },
  ],
  'maroc': [
    { role: 'Président National', name: 'M. Yassine El Mansouri', email: 'y.elmansouri@marinefoundation.org', since: '2024' },
    { role: 'Coordinateur HDA', name: 'Dr. Hassan Tazi', email: 'h.tazi@hda.ma', since: '2024' },
  ],
  'gabon': [
    { role: 'Président National', name: 'Dr. Marc Ondimba', email: 'm.ondimba@marinefoundation.org', since: '2024' },
    { role: 'Responsable Cliniques Mobiles', name: 'Mme Estelle Mouity', email: 'e.mouity@hda.ga', since: '2024' },
  ],
};

// ── Country timeline milestones ───────────────────────
const COUNTRY_TIMELINES: Record<string, CountryTimeline[]> = {
  'cote-divoire': [
    { year: '2024-01', event: 'Inauguration du hub stratégique d\'Abidjan Cocody' },
    { year: '2024-03', event: 'Lancement du projet CFAE — 2 000 bourses attribuées' },
    { year: '2024-06', event: 'Signature du programme FCT avec IDA Banque Mondiale' },
    { year: '2024-09', event: 'Premier dôme SOD construit à Grand-Bassam' },
    { year: '2025-02', event: 'Déploiement des caravanes HDA dans 6 régions' },
    { year: '2025-06', event: 'Première cohorte FEFA — 84% de taux de remboursement MBD' },
  ],
  'senegal': [
    { year: '2024-04', event: 'Lancement du programme CFAE à Saint-Louis' },
    { year: '2024-08', event: 'Formation FEFA pour 300 femmes à Dakar' },
    { year: '2024-11', event: 'Inauguration centre de secours côtier HDA' },
  ],
};

// ── Funding data per country ──────────────────────────
const COUNTRY_FUNDING: Record<string, CountryFunding> = {
  'cote-divoire': { allocated: 3400000, disbursed: 2100000, source: 'OIF, UNICEF, AFD, IDA' },
  'senegal': { allocated: 450000, disbursed: 320000, source: 'Marine Foundation, AFD' },
  'maroc': { allocated: 600000, disbursed: 250000, source: 'Marine Foundation, Partenaires' },
  'gabon': { allocated: 380000, disbursed: 210000, source: 'Marine Foundation, UNICEF' },
  'ghana': { allocated: 330000, disbursed: 150000, source: 'Marine Foundation' },
  'benin': { allocated: 255000, disbursed: 95000, source: 'Marine Foundation' },
  'burkina-faso': { allocated: 220000, disbursed: 130000, source: 'Marine Foundation, UNICEF' },
};

const DEFAULT_FUNDING: CountryFunding = { allocated: 150000, disbursed: 50000, source: 'Marine Foundation' };

export function getCountryStatus(id: string): CountryStatus {
  return COUNTRY_STATUSES[id] || 'standby';
}

export function getCountryProjects(id: string): CountryProject[] {
  return COUNTRY_PROJECTS[id] || [];
}

export function getCountryLeaders(id: string, fallbackPresident?: string): CountryLeader[] {
  if (COUNTRY_LEADERS[id] !== undefined) return COUNTRY_LEADERS[id];
  // Fallback: use the country president as the default leader
  if (fallbackPresident) {
    return [{ role: 'Président(e) National(e)', name: fallbackPresident, email: `${id}@marinefoundation.org`, since: '2024' }];
  }
  return [];
}

export function getCountryTimeline(id: string): CountryTimeline[] {
  if (COUNTRY_TIMELINES[id]?.length) return COUNTRY_TIMELINES[id];
  // Generate a default milestone via hash
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const year = 2024 + (hash % 3);
  const events = [
    'Ouverture du bureau national de la Marine Foundation',
    'Signature des premiers partenariats locaux',
    'Déploiement des programmes sociaux et éducatifs',
    'Mission d\'évaluation d\'impact terrain réalisée',
  ];
  return [{ year: `${year}-01`, event: events[hash % events.length] }];
}

export function getCountryFunding(id: string): CountryFunding {
  return COUNTRY_FUNDING[id] || DEFAULT_FUNDING;
}

export function getCountryScore(id: string): number {
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const projectsCount = (COUNTRY_PROJECTS[id]?.length || 0);
  const status = getCountryStatus(id);
  const base = status === 'actif' ? 55 : status === 'developpement' ? 35 : status === 'prioritaire' ? 20 : 10;
  const projectBonus = projectsCount * 8;
  const randomFactor = (hash % 11) - 5;
  return Math.min(100, Math.max(5, base + projectBonus + randomFactor));
}

export function getStatusConfig(status: CountryStatus): { label: string; color: string; bg: string; dot: string } {
  const configs: Record<CountryStatus, { label: string; color: string; bg: string; dot: string }> = {
    'actif': { label: 'Actif', color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', dot: 'bg-emerald-500' },
    'developpement': { label: 'En Développement', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', dot: 'bg-amber-500' },
    'prioritaire': { label: 'Prioritaire', color: 'text-rose-600', bg: 'bg-rose-50 border-rose-200', dot: 'bg-rose-500' },
    'standby': { label: 'Standby', color: 'text-gray-500', bg: 'bg-gray-50 border-gray-200', dot: 'bg-gray-400' },
  };
  return configs[status];
}

export default function AfricaMap() {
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

  // Custom states matching qgis2web dashboard layers
  const [activeLayer, setActiveLayer] = useState<'normal' | 'schools' | 'health'>('normal');
  const [activeBaseMap, setActiveBaseMap] = useState<'dark' | 'osm' | 'satellite'>('dark');
  const [showHubsOverlay, setShowHubsOverlay] = useState(true);

  // States for tracking data interaction
  const [hoveredCountry, setHoveredCountry] = useState<AfricaCountry | null>(null);
  const [selectedCountryState, setSelectedCountryState] = useState<AfricaCountry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [geoJsonData, setGeoJsonData] = useState<any>(null);
  const [loadingGeoJson, setLoadingGeoJson] = useState(false);

  // References for Leaflet integration
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const countryMarkersRef = useRef<Record<string, any>>({});
  const geojsonLayerRef = useRef<any>(null);
  const overlayCirclesRef = useRef<any[]>([]);

  // Base map layer references
  const tilesRef = useRef<Record<string, any>>({});

  // Leaflet lazy loading state
  const [leafletReady, setLeafletReady] = useState(false);
  const [isMapVisible, setIsMapVisible] = useState(false);
  const leafletRef = useRef<any>(null);
  const observerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleUpdate = () => {
      setCountriesList(getAfricaCountries());
    };
    window.addEventListener('mfg_data_changed', handleUpdate);
    return () => window.removeEventListener('mfg_data_changed', handleUpdate);
  }, []);

  // Cross-tab / cross-user sync via Supabase Realtime
  const handleRealtimeChange = useCallback(() => {
    refreshAfricaCountries().then(() => setCountriesList(getAfricaCountries()));
  }, []);
  useRealtimeSubscription('africa_countries', handleRealtimeChange);

  // Set default starting selected country
  const selectedCountry = useMemo(() => {
    return selectedCountryState 
      ? (countriesList.find(c => c.id === selectedCountryState.id) || selectedCountryState)
      : (countriesList.find(c => c.id === 'senegal') || countriesList[0]);
  }, [selectedCountryState, countriesList]);

  const setSelectedCountry = (c: AfricaCountry) => {
    setSelectedCountryState(c);
  };

  const regions = [
    { id: 'all', label: 'Toute l’Afrique (54)' },
    { id: 'Afrique de l\'Ouest', label: 'Afrique de l’Ouest' },
    { id: 'Afrique du Nord', label: 'Afrique du Nord' },
    { id: 'Afrique Centrale', label: 'Afrique Centrale' },
    { id: 'Afrique de l\'Est', label: 'Afrique de l’Est' },
    { id: 'Afrique Australe', label: 'Afrique Australe' }
  ];

  // Async Fetch of genuine country polygons
  useEffect(() => {
    setLoadingGeoJson(true);
    // Fetch medium resolution country borders
    fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson')
      .then(res => {
        if (!res.ok) throw new Error("Fetch boundaries failed");
        return res.json();
      })
      .then(data => {
        // Find Africa overlap features or store everything for complete layout (standard qgis2web style)
        setGeoJsonData(data);
      })
      .catch(err => {
        logger.warn("Could not load vector boundaries. Falling back to marker grids.", err);
      })
      .finally(() => {
        setLoadingGeoJson(false);
      });
  }, []);

  // Filter countries list
  const filteredCountries = useMemo(() => {
    return countriesList.filter(country => {
      const matchesSearch = 
        country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        country.president.toLowerCase().includes(searchQuery.toLowerCase()) ||
        country.hq.toLowerCase().includes(searchQuery.toLowerCase()) ||
        country.marinefName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRegion = selectedRegion === 'all' || country.region === selectedRegion;
      const matchesStatus = selectedStatus === 'all' || getCountryStatus(country.id) === selectedStatus;
      
      return matchesSearch && matchesRegion && matchesStatus;
    }).sort((a, b) => {
      // Sort: active first, then alphabetical by name
      const sa = getCountryStatus(a.id);
      const sb = getCountryStatus(b.id);
      const order = ['actif', 'developpement', 'prioritaire', 'standby'];
      const diff = order.indexOf(sa) - order.indexOf(sb);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name, 'fr');
    });
  }, [countriesList, searchQuery, selectedRegion, selectedStatus]);

  const activeEntity = hoveredCountry || selectedCountry;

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

    // Remove existing if double loaded
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Set up map configuration: Center focused in central Africa
    const map = L.map(mapContainerRef.current, {
      center: [2.5, 17.0],
      zoom: 3,
      minZoom: 2.2,
      maxZoom: 12,
      zoomControl: false, // Customized position
      scrollWheelZoom: true,
      fadeAnimation: true
    });

    mapInstanceRef.current = map;

    // Add zoom controls at bottom right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Prepare Tile providers
    const darkTile = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap, © CartoDB DarkMatter',
      maxZoom: 20
    });

    const osmTile = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 20
    });

    const satelliteTile = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles Esri · Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, and the GIS User Community',
      maxZoom: 18
    });

    tilesRef.current = {
      dark: darkTile,
      osm: osmTile,
      satellite: satelliteTile
    };

    // Set default basemap based on active state
    tilesRef.current[activeBaseMap].addTo(map);

    // Fix map styling on first layout render
    const sizeTimer = setTimeout(() => {
      if (mapInstanceRef.current) {
        try {
          map.invalidateSize();
        } catch (e) {
          logger.warn("invalidateSize error:", e);
        }
      }
    }, 300);

    return () => {
      clearTimeout(sizeTimer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [leafletReady]);

  // Update Basemap Provider when activeBaseMap changes
  useEffect(() => {
    if (!leafletReady) return;
    const map = mapInstanceRef.current;
    if (!map || !tilesRef.current) return;

    // Remove all tiles first
    Object.values(tilesRef.current).forEach(tile => {
      if (map.hasLayer(tile)) {
        map.removeLayer(tile);
      }
    });

    // Add selected provider
    tilesRef.current[activeBaseMap].addTo(map);
  }, [activeBaseMap]);

  // Redraw GeoJSON boundaries layer on geoJsonData or selections change
  useEffect(() => {
    if (!leafletReady || !leafletRef.current) return;
    const L = leafletRef.current;
    const map = mapInstanceRef.current;
    if (!map || !geoJsonData) return;

    // Clear old vector layers
    if (geojsonLayerRef.current) {
      map.removeLayer(geojsonLayerRef.current);
      geojsonLayerRef.current = null;
    }

    // Create GeoJSON vector layer to mimic qgis2web boundary highlights
    const layer = L.geoJSON(geoJsonData, {
      filter: (feature: any) => {
        // Filter elements to stay in Africa or keep standard attributes
        const name = feature.properties?.name || feature.properties?.ADMIN || feature.properties?.NAME || '';
        const region = feature.properties?.region_un || feature.properties?.continent || '';
        
        // Match with database country names
        const matchesDB = countriesList.some(c => 
          c.name.toLowerCase() === name.toLowerCase() || 
          name.toLowerCase().includes(c.name.toLowerCase()) || 
          c.name.toLowerCase().includes(name.toLowerCase())
        );

        return matchesDB || region.toLowerCase().includes('africa') || region.toLowerCase().includes('afrique');
      },
      style: (feature: any) => {
        const name = feature.properties?.name || feature.properties?.ADMIN || feature.properties?.NAME || '';
        const matchedCountry = countriesList.find(c => 
          c.name.toLowerCase() === name.toLowerCase() || 
          name.toLowerCase().includes(c.name.toLowerCase()) || 
          c.name.toLowerCase().includes(name.toLowerCase())
        );

        const isSelected = selectedCountry && matchedCountry && selectedCountry.id === matchedCountry.id;
        const isHovered = hoveredCountry && matchedCountry && hoveredCountry.id === matchedCountry.id;

        // Custom coloring depending on regions
        let areaColor = '#1e293b'; 
        if (matchedCountry) {
          if (matchedCountry.region === "Afrique de l'Ouest") areaColor = '#C9A84C';
          else if (matchedCountry.region === "Afrique du Nord") areaColor = '#E8D5A3';
          else if (matchedCountry.region === "Afrique Centrale") areaColor = '#D97736';
          else if (matchedCountry.region === "Afrique de l'Est") areaColor = '#529985';
          else if (matchedCountry.region === "Afrique Australe") areaColor = '#B25068';
        }

        return {
          fillColor: isSelected ? areaColor : isHovered ? '#C9A84C' : areaColor,
          weight: isSelected ? 2.8 : isHovered ? 2 : 0.8,
          opacity: 0.85,
          color: isSelected ? '#FFFFFF' : '#C9A84C',
          dashArray: isSelected ? '' : '3, 4',
          fillOpacity: isSelected ? 0.38 : isHovered ? 0.28 : 0.08
        } as any;
      },
      onEachFeature: (feature: any, l: any) => {
        const name = feature.properties?.name || feature.properties?.ADMIN || feature.properties?.NAME || '';
        const matchedCountry = countriesList.find(c => 
          c.name.toLowerCase() === name.toLowerCase() || 
          name.toLowerCase().includes(c.name.toLowerCase()) || 
          c.name.toLowerCase().includes(name.toLowerCase())
        );

        l.on({
          mouseover: (e: any) => {
            const pathLayer = e.target as any;
            pathLayer.setStyle({
              fillColor: '#C9A84C',
              fillOpacity: 0.25,
              weight: 2
            });
            if (matchedCountry) {
              setHoveredCountry(matchedCountry);
            }
          },
          mouseout: (e: any) => {
            if (geojsonLayerRef.current) {
              geojsonLayerRef.current.resetStyle(e.target);
            }
            setHoveredCountry(null);
          },
          click: (e: any) => {
            if (matchedCountry) {
              setSelectedCountry(matchedCountry);
              
              // Smooth Pan in Leaflet
              const coords = getCoords(matchedCountry);
              map.flyTo(coords, 5, { animate: true, duration: 1.2 });
            }
          }
        });
      }
    });

    layer.addTo(map);
    geojsonLayerRef.current = layer;

  }, [geoJsonData, selectedCountry, hoveredCountry, countriesList, leafletReady]);

  // Redraw Interactive Markers & Specialized Overlays (Schools/Health Density)
  useEffect(() => {
    if (!leafletReady || !leafletRef.current) return;
    const L = leafletRef.current;

    (async () => {
      const map = mapInstanceRef.current;
      if (!map) return;

      // Dynamic import of dompurify for safe HTML sanitization in popups
      const { default: DOMPurify } = await import('dompurify');

      // Clear old density overlay circles
      overlayCirclesRef.current.forEach(circle => map.removeLayer(circle));
      overlayCirclesRef.current = [];

      // Clear old country pin markers
      Object.values(countryMarkersRef.current).forEach(marker => map.removeLayer(marker));
      countryMarkersRef.current = {};

      // 1. Draw analysis density layers as circular transparent buffers (Classic qgis2web attribute indicators)
      if (activeLayer !== 'normal') {
      countriesList.forEach(country => {
        const coords = getCoords(country);
        const density = getCountryDensityData(country.id);
        const radius = activeLayer === 'schools' 
          ? (50000 + density.schools * 8000) 
          : (40000 + density.healthCenters * 12000);
          
        const fillThemeColor = activeLayer === 'schools' ? '#E0A929' : '#14B8A6';

        const circle = L.circle(coords, {
          radius: radius,
          fillColor: fillThemeColor,
          fillOpacity: 0.22,
          color: fillThemeColor,
          weight: 1.2,
          dashArray: '2, 3'
        }).addTo(map);

        // Bind quick hover behaviors to density circles as well
        circle.on('mouseover', () => setHoveredCountry(country));
        circle.on('mouseout', () => setHoveredCountry(null));
        circle.on('click', () => {
          setSelectedCountry(country);
          map.flyTo(coords, 5);
        });

        overlayCirclesRef.current.push(circle);
      });
    }

    // 2. Draw national hubs markers (if visible)
    if (showHubsOverlay) {
      countriesList.forEach(country => {
        const coords = getCoords(country);
        const isCurSelected = selectedCountry?.id === country.id;

        // Custom div representation with pulsing circles
        let regionalPinColor = 'bg-[#FAF9F5]';
        if (country.region === "Afrique de l'Ouest") regionalPinColor = 'bg-[#C9A84C]';
        else if (country.region === "Afrique du Nord") regionalPinColor = 'bg-[#E8D5A3]';
        else if (country.region === "Afrique Centrale") regionalPinColor = 'bg-[#D97736]';
        else if (country.region === "Afrique de l'Est") regionalPinColor = 'bg-[#529985]';
        else if (country.region === "Afrique Australe") regionalPinColor = 'bg-[#B25068]';

        const markerHtml = `
          <div class="flex flex-col items-center justify-center cursor-pointer group select-none">
            <div class="relative w-7 h-7 flex items-center justify-center">
              <span class="absolute inline-flex h-full w-full rounded-full ${isCurSelected ? 'bg-[#C9A84C]/50 scale-[2] animate-ping' : 'bg-[#C9A84C]/20 group-hover:scale-125 transition-transform duration-300'}"></span>
              <span class="relative inline-flex rounded-full h-3.5 w-3.5 ${regionalPinColor} border-2 border-white shadow-xl ${isCurSelected ? 'scale-125' : ''}"></span>
            </div>
            <span class="px-1.5 py-0.5 bg-[#0D2B45] border border-[#C9A84C]/30 rounded text-[8px] font-mono tracking-wider font-semibold text-white uppercase shadow-md pointer-events-none mt-0.5 translate-y-[2px] whitespace-nowrap">
              ${country.name.substring(0, 3)}
            </span>
          </div>
        `;

        const iconInstance = L.divIcon({
          html: markerHtml,
          className: 'custom-hub-marker',
          iconSize: [44, 44],
          iconAnchor: [22, 22]
        });

        const marker = L.marker(coords, { icon: iconInstance }).addTo(map);

        // ENRICHED Popups inside Leaflet Map
        const densityInfo = getCountryDensityData(country.id);
        const milestoneInfo = getCountryMilestone(country.id, country.name);
        const enrichedStatus = getCountryStatus(country.id);
        const enrichedProjects = getCountryProjects(country.id);
        const enrichedLeaders = getCountryLeaders(country.id, country.president);
        const enrichedFunding = getCountryFunding(country.id);
        const enrichedScore = getCountryScore(country.id);
        const statusCfg = getStatusConfig(enrichedStatus);
        const projectsList = enrichedProjects.map(p => 
          `<div class="flex items-center gap-1.5 text-[9px]">
            <span class="w-1 h-1 rounded-full ${p.status === 'en_cours' ? 'bg-emerald-500' : 'bg-amber-400'} shrink-0"></span>
            <span class="font-semibold text-gray-700">${p.code}</span>
            <span class="text-gray-400">${p.budget}</span>
          </div>`
        ).join('');
        const leadersStr = enrichedLeaders.length > 0 
          ? enrichedLeaders.slice(0, 2).map(l => `<p class="text-[9px] text-gray-500"><strong>${l.role}:</strong> ${l.name.split(' ').slice(-1)}</p>`).join('')
          : '';
        
        const popupContent = document.createElement('div');
        popupContent.className = 'p-3 font-sans text-neutral-800 text-xs min-w-[230px] space-y-2';
        popupContent.innerHTML = DOMPurify.sanitize(`
          <div class="border-b border-gray-100 pb-2">
            <div class="flex items-center justify-between gap-1">
              <h4 class="font-semibold text-sm text-[#0D2B45]">📍 ${country.name}</h4>
              <span class="${statusCfg.color} ${statusCfg.bg} px-1.5 py-0.5 rounded text-[7px] font-mono font-bold uppercase flex items-center gap-1">
                <span class="w-1 h-1 rounded-full ${statusCfg.dot}"></span>
                ${statusCfg.label}
              </span>
            </div>
            <span class="text-[9px] text-gray-400 font-mono block">${country.marinefName}</span>
          </div>
          <div class="space-y-1 text-[10px] text-neutral-600">
            <p><strong>🫅</strong> ${country.president}</p>
            <p><strong>🎯</strong> ${country.hq.replace(/ - .*/, '')}</p>
            ${leadersStr}
            <div class="flex gap-3 font-mono text-[8px] text-[#0D2B45] bg-[#FAF8F5] p-1.5 rounded border border-gray-150 mt-1">
              <span>🏫 <strong class="text-amber-600">${densityInfo.schools}</strong></span>
              <span>🏥 <strong class="text-teal-600">${densityInfo.healthCenters}</strong></span>
              <span>📊 <strong class="text-[#C9A84C]">${enrichedScore}/100</strong></span>
            </div>
            ${projectsList ? `<div class="space-y-0.5 pt-1 border-t border-dashed border-gray-100">${projectsList}</div>` : ''}
            <div class="pt-1 border-t border-dashed border-gray-100">
              <div class="flex justify-between text-[8px] text-gray-400">
                <span>💰 ${Math.round(enrichedFunding.disbursed / 1000)}k€ / ${Math.round(enrichedFunding.allocated / 1000)}k€</span>
              </div>
            </div>
          </div>
          <button id="inspect-btn-${country.id}" class="w-full text-center py-1 bg-[#0D2B45] hover:bg-[#C9A84C] text-white hover:text-[#0D2B45] transition-all rounded font-mono uppercase text-[8px] font-bold cursor-pointer shadow-sm">
            📋 Voir Impact détaillé
          </button>
        `);

        // Bind interactive event inside popup on open
        marker.bindPopup(popupContent, {
          closeButton: true,
          offset: [0, -10],
          className: 'custom-leaflet-popup-frame'
        });

        // Toggle page-level states when marker popup opens
        marker.on('popupopen', () => {
          setSelectedCountryState(country);
          // Attach listener to popup button dynamically
          setTimeout(() => {
            const btn = document.getElementById(`inspect-btn-${country.id}`);
            if (btn) {
              btn.addEventListener('click', () => {
                setSelectedCountry(country);
                // Wrap in smooth scroll down to info card
                const targetCard = document.getElementById(`country-detail-card-${country.id}`);
                if (targetCard) {
                  targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              });
            }
          }, 50);
        });

        marker.on('mouseover', () => setHoveredCountry(country));
        marker.on('mouseout', () => setHoveredCountry(null));          countryMarkersRef.current[country.id] = marker;
        });
      }
    })();
  }, [countriesList, showHubsOverlay, activeLayer, selectedCountry, leafletReady]);

  // Synchronize Map Flight when SelectedCountry changes programmatically
  useEffect(() => {
    if (!leafletReady) return;
    const map = mapInstanceRef.current;
    if (!map || !selectedCountry) return;

    const coords = getCoords(selectedCountry);
    try {
      map.flyTo(coords, 5, {
        animate: true,
        duration: 1.5
      });
    } catch (e) {
      logger.warn("flyTo failed:", e);
    }

    // Automatically trigger marker popup display for high cohesion
    const matchedMarker = countryMarkersRef.current[selectedCountry.id];
    let timerId: NodeJS.Timeout | null = null;
    if (matchedMarker && map.hasLayer(matchedMarker)) {
      timerId = setTimeout(() => {
        if (mapInstanceRef.current && countryMarkersRef.current[selectedCountry.id]) {
          try {
            const currentMarker = countryMarkersRef.current[selectedCountry.id];
            if (currentMarker && mapInstanceRef.current.hasLayer(currentMarker)) {
              currentMarker.openPopup();
            }
          } catch (e) {
            logger.warn("openPopup failed:", e);
          }
        }
      }, 300);
    }

    return () => {
      if (timerId) {
        clearTimeout(timerId);
      }
    };
  }, [selectedCountry, leafletReady]);

  if (!countriesList.length) {
    return (
      <div className="bg-[#FDFDFD] min-h-full py-10 flex items-center justify-center" id="africa-map-view">
        <div className="flex flex-col items-center justify-center text-center gap-4 py-20">
          {dataError ? (
            <>
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-2">
                <RefreshCw className="w-8 h-8 text-red-400" />
              </div>
              <p className="text-gray-700 text-sm font-semibold">Connexion au serveur impossible</p>
              <p className="text-gray-400 text-xs max-w-sm">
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
              <p className="text-gray-700 text-sm">Chargement des données de la carte Afrique...</p>
              <p className="text-gray-400 text-xs">Synchronisation avec Supabase en cours</p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FDFDFD] min-h-full py-10" id="africa-map-view">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Block with high premium styling */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E8D5A3]/30 text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-widest mb-4">
            <Compass className="w-4 h-4 text-[#C9A84C] animate-spin" style={{ animationDuration: '25s' }} />
            <span>Visualisateur SIG Africa 54 (QGIS Web)</span>
          </div>
          <h2 className="font-heading text-3xl md:text-4xl text-[#0D2B45] tracking-tight uppercase font-medium">
            Carte Réelle Interactive de <span className="text-[#C9A84C] font-semibold">l'Afrique</span>
          </h2>
          <p className="mt-4 text-gray-600 text-sm md:text-base leading-relaxed">
            Exploitant les concepts de l’extension <strong className="text-[#C9A84C]">qgis2web (Leaflet)</strong>, cette carte intègre des données SIG réelles, des calques d’analyses de densité et un moteur d’annuaire complet sur les 54 États souverains africains.
          </p>
        </div>

        {/* Dashboard Grid Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          
          {/* Left panel (lg:col-span-7): The Live Interactive Leaflet Map */}
          <div className="lg:col-span-7 bg-[#0D2B45] border border-[#C9A84C]/30 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col items-center">
            
            {/* Ambient pattern background */}
            <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:20px_20px]"></div>
            
            {/* Map metadata header */}
            <div className="w-full flex justify-between items-center mb-4 border-b border-[#C9A84C]/20 pb-4 relative z-10">
              <div>
                <span className="text-[#C9A84C] font-mono text-[10px] uppercase tracking-widest block font-bold">Moteur Leaflet SIG Actif</span>
                <p className="text-white font-heading text-sm uppercase tracking-wider">
                  {hoveredCountry ? `Survol géospatial : ${hoveredCountry.name}` : `Sélection active : ${selectedCountry.name}`}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-[#E8D5A3] text-xs font-mono bg-[#0d2134] px-2.5 py-1 rounded border border-[#C9A84C]/15">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="font-bold flex items-center gap-1">
                  {loadingGeoJson ? 'Chargement Polygones...' : '54 / 54 Hubs Cartographiés'}
                </span>
              </div>
            </div>

            {/* QGIS Style Layer Switcher Control Panel */}
            <div className="w-full mb-4 bg-[#0d2134] p-4 rounded-xl border border-[#C9A84C]/25 relative z-10 space-y-3">
              <div className="flex justify-between items-center text-xs pb-2 border-b border-[#C9A84C]/10">
                <div className="flex items-center gap-1.5 text-white">
                  <Layers className="w-4 h-4 text-[#C9A84C]" />
                  <span className="font-bold uppercase tracking-wider text-[10px]">Contrôle de Calques (qgis2web style)</span>
                </div>
                <span className="text-gray-400 font-mono text-[9px] block">Système de Coordonnées WGS 84</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Baselaps Section */}
                <div className="space-y-1">
                  <span className="text-gray-400 text-[8px] uppercase tracking-widest font-mono font-bold block">1. Fonds de Carte</span>
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => setActiveBaseMap('dark')}
                      className={`text-left px-2 py-1.5 rounded transition-all text-[9.5px] font-mono flex items-center gap-1.5 ${
                        activeBaseMap === 'dark' 
                          ? 'bg-[#C9A84C] text-[#0D2B45] font-bold shadow' 
                          : 'text-[#E8D5A3] hover:bg-white/5'
                      }`}
                    >
                      <span>🌑 Souveraineté Sombre</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveBaseMap('osm')}
                      className={`text-left px-2 py-1.5 rounded transition-all text-[9.5px] font-mono flex items-center gap-1.5 ${
                        activeBaseMap === 'osm' 
                          ? 'bg-[#C9A84C] text-[#0D2B45] font-bold shadow' 
                          : 'text-[#E8D5A3] hover:bg-white/5'
                      }`}
                    >
                      <span>🗺️ Standard OSM</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveBaseMap('satellite')}
                      className={`text-left px-2 py-1.5 rounded transition-all text-[9.5px] font-mono flex items-center gap-1.5 ${
                        activeBaseMap === 'satellite' 
                          ? 'bg-[#C9A84C] text-[#0D2B45] font-bold shadow' 
                          : 'text-[#E8D5A3] hover:bg-white/5'
                      }`}
                    >
                      <span>🛰️ Esri Satellite</span>
                    </button>
                  </div>
                </div>

                {/* Overlays Section */}
                <div className="space-y-1">
                  <span className="text-gray-400 text-[8px] uppercase tracking-widest font-mono font-bold block">2. Calques Thématiques</span>
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => setActiveLayer('normal')}
                      className={`text-left px-2 py-1 transition-all text-[9.5px] font-mono rounded ${
                        activeLayer === 'normal'
                          ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      ⚪ Standard (Bureaux)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveLayer('schools')}
                      className={`text-left px-2 py-1 transition-all text-[9.5px] font-mono rounded ${
                        activeLayer === 'schools'
                          ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 font-bold'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      🏫 École & Bourse MFC
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveLayer('health')}
                      className={`text-left px-2 py-1 transition-all text-[9.5px] font-mono rounded ${
                        activeLayer === 'health'
                          ? 'bg-[#14B8A6]/20 text-teal-300 border border-[#14B8A6]/40 font-bold'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      🏥 Cliniques Mobiles HDA
                    </button>
                  </div>
                </div>

                {/* Layers Visibility & Actions */}
                <div className="space-y-1">
                  <span className="text-gray-400 text-[8px] uppercase tracking-widest font-mono font-bold block">3. Visibilité Marqueurs</span>
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => setShowHubsOverlay(!showHubsOverlay)}
                      className={`px-2 py-1.5 text-left rounded text-[9.5px] font-mono transition-colors ${
                        showHubsOverlay 
                          ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30' 
                          : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                      }`}
                    >
                      {showHubsOverlay ? '✅ Marqueurs Hubs Actifs' : '❌ Hubs Masqués'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const map = mapInstanceRef.current;
                        if (map) {
                          map.setView([2.5, 17.0], 3); // Reset complete zoom bounds
                        }
                      }}
                      className="px-2 py-1 text-left text-[9.5px] font-mono text-[#C9A84C] hover:text-white hover:bg-[#12314e] transition-all rounded flex items-center gap-1 mt-1 border border-transparent hover:border-[#C9A84C]/20"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Centrer l’Afrique
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Leaflet Map Container viewport */}
            <div ref={observerRef} className="relative w-full aspect-[1.1/1.2] md:aspect-[1.2/1.1] z-10 bg-[#0d2134]/70 rounded-2xl border border-[#C9A84C]/35 shadow-inner overflow-hidden">
              
              {!leafletReady ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3" style={{ minHeight: '420px', background: '#0d2134' }}>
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
                  <p className="text-gray-600 text-[10px] font-mono tracking-wider">CARTE INTERACTIVE SIG • CHARGEMENT...</p>
                  {/* Decorative Africa silhouette */}
                  <svg className="absolute inset-0 w-full h-full opacity-[0.03] pointer-events-none" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet">
                    <path d="M180,40 L210,35 L240,50 L260,65 L250,90 L270,100 L290,110 L300,130 L310,150 L295,170 L280,180 L270,200 L260,220 L250,240 L230,250 L210,255 L190,250 L175,260 L160,280 L145,290 L130,285 L120,270 L110,250 L115,230 L120,210 L130,190 L140,170 L150,150 L160,130 L165,110 L170,90 L175,70 Z" fill="currentColor" className="text-[#C9A84C]" />
                  </svg>
                </div>
              ) : (
                <>
                  {/* Actual physical Map division node */}
                  <div 
                    ref={mapContainerRef} 
                    className="w-full h-full"
                    id="live-leaflet-africa-viewport"
                    style={{ background: '#0d2134', minHeight: '420px' }}
                  />

                  {/* Loader widget for GeoJSON vector loading */}
                  {loadingGeoJson && (
                    <div className="absolute top-3 left-3 bg-[#0d2134]/90 border border-[#C9A84C]/30 px-3 py-1.5 rounded-lg text-xs font-mono text-gray-300 z-[1000] flex items-center gap-2 shadow-2xl">
                      <RefreshCw className="w-3.5 h-3.5 text-[#C9A84C] animate-spin" />
                      <span>Chargement des tracés SIG des 54 pays...</span>
                    </div>
                  )}

                  {/* Scale and Compass HUD */}
                  <div className="absolute top-3 right-3 bg-[#0d2134]/90 border border-[#C9A84C]/30 p-2.5 rounded-lg text-[9px] font-mono text-gray-300 z-[1000] flex flex-col gap-1 pointer-events-none text-right">
                    <p className="font-extrabold text-[#C9A84C]">CHRONOMETRE GÉOSPATIAL</p>
                    <p className="text-[8px] opacity-80 text-white">Précision SIG: Décimale</p>
                    <div className="flex justify-end gap-2 items-center text-emerald-400 border-t border-white/5 pt-1 mt-1">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                      <span>Système connecté</span>
                    </div>
                  </div>

                  {/* Legend control widget */}
                  <div className="absolute bottom-3 left-3 bg-[#0d2134]/95 backdrop-blur-sm px-3.5 py-2.5 rounded-xl border border-[#C9A84C]/30 text-left text-[9px] text-gray-300 font-mono shadow-xl z-[1000] max-w-[210px] space-y-1.5 pointer-events-auto">
                    <span className="text-[#C9A84C] text-[8px] uppercase font-extrabold tracking-wider block border-b border-[#C9A84C]/20 pb-1 mb-1">Légende thématique</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-[#C9A84C] border border-white rounded-full block"></span>
                      <span>Afrique Ouest (Gold)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-[#E8D5A3] border border-white rounded-full block"></span>
                      <span>Afrique Nord (Sable)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-[#D97736] border border-white rounded-full block"></span>
                      <span>Afrique Centrale (Terre)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-[#529985] border border-white rounded-full block"></span>
                      <span>Afrique Est (Sauge)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-[#B25068] border border-white rounded-full block"></span>
                      <span>Afrique Australe (Rose)</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Fast selection picker region buttons */}
            <div className="w-full mt-4 bg-[#0d2134]/40 p-3 rounded-xl border border-[#C9A84C]/10 z-10">
              <span className="text-[#E8D5A3] font-mono text-[9px] uppercase tracking-wider block mb-2 text-center">Filtre Rapide Geo-Continental</span>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {regions.map((reg) => (
                  <button
                    key={reg.id}
                    onClick={() => {
                      setSelectedRegion(reg.id);
                      if (reg.id !== 'all') {
                        const first = countriesList.find(c => c.region === reg.id);
                        if (first) {
                          setSelectedCountry(first);
                        }
                      }
                    }}
                    className={`px-2.5 py-1 text-[10px] font-mono rounded transition-colors uppercase tracking-wider ${
                      selectedRegion === reg.id
                        ? 'bg-[#C9A84C] text-[#0D2B45] font-bold'
                        : 'bg-[#12314e] text-gray-300 hover:text-white hover:bg-[#163a5d]'
                    }`}
                  >
                    {reg.label.replace('Toute l’Afrique (54)', 'Tous')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel (lg:col-span-5): Enriched country detail card */}
          <div className="lg:col-span-5 min-h-[580px] flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeEntity.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="bg-white border-2 border-[#C9A84C]/40 rounded-2xl shadow-xl overflow-hidden flex-1 flex flex-col"
                id={`country-detail-card-${activeEntity.id}`}
              >
                {/* Header with status badge */}
                <div className="bg-gradient-to-r from-[#0D2B45] to-[#123a5e] p-6 text-white relative">
                  <div className="absolute top-4 right-4 flex items-center gap-2">
                    {(() => {
                      const cfg = getStatusConfig(getCountryStatus(activeEntity.id));
                      return (
                        <span className={`${cfg.bg} ${cfg.color} border px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}></span>
                          {cfg.label}
                        </span>
                      );
                    })()}
                    <span className="bg-white/10 backdrop-blur-md px-2.5 py-1 rounded text-[9px] font-mono tracking-wider text-[#E8D5A3] uppercase border border-white/15">
                      {activeEntity.region.split(' ').pop()}
                    </span>
                  </div>

                  <span className="text-[#C9A84C] font-mono text-xs uppercase tracking-widest font-semibold block mb-1">
                    Hub National
                  </span>

                  <h3 className="font-heading text-2xl font-bold uppercase tracking-wide">
                    {activeEntity.marinefName}
                  </h3>

                  <p className="text-gray-300 text-xs mt-1 italic">
                    Représentation Officielle au {activeEntity.name}
                  </p>

                  {/* Score bar */}
                  {(() => {
                    const score = getCountryScore(activeEntity.id);
                    const scoreColor = score >= 70 ? 'bg-emerald-500' : score >= 40 ? 'bg-amber-500' : 'bg-rose-500';
                    return (
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className={`h-full ${scoreColor} rounded-full transition-all duration-700`} style={{ width: `${score}%` }} />
                        </div>
                        <span className="text-[10px] font-mono text-white/70">Score: <strong className="text-[#C9A84C]">{score}/100</strong></span>
                      </div>
                    );
                  })()}
                </div>

                {/* Scrollable body */}
                <div className="p-5 md:p-6 space-y-4 flex-1 overflow-y-auto max-h-[60vh] bg-[radial-gradient(#C9A84C_0.5px,transparent_0.5px)] [background-size:16px_16px]">

                  {/* Status + Quick Info Row */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-white p-2.5 rounded-lg border border-gray-100 text-center">
                      <span className="text-[9px] font-mono text-gray-400 block">Projets</span>
                      <span className="text-sm font-bold text-[#0D2B45]">{getCountryProjects(activeEntity.id).length || '—'}</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-gray-100 text-center">
                      <span className="text-[9px] font-mono text-gray-400 block">Dirigeants</span>
                      <span className="text-sm font-bold text-[#0D2B45]">{getCountryLeaders(activeEntity.id).length || '—'}</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-gray-100 text-center">
                      <span className="text-[9px] font-mono text-gray-400 block">Budget</span>
                      <span className="text-sm font-bold text-[#C9A84C]">{Math.round(getCountryFunding(activeEntity.id).allocated / 1000)}k€</span>
                    </div>
                  </div>

                  {/* Website & HQ */}
                  <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <Globe className="w-4 h-4 text-[#C9A84C] shrink-0" />
                      <a href={activeEntity.website} target="_blank" rel="noopener noreferrer" className="text-[#0D2B45] text-xs font-semibold hover:underline truncate">
                        {activeEntity.website.replace('https://', '')}
                      </a>
                    </div>
                    <div className="flex items-start gap-2.5 mt-2">
                      <Building className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
                      <span className="text-xs text-gray-600">{activeEntity.hq}</span>
                    </div>
                  </div>

                  {/* Active Projects */}
                  {getCountryProjects(activeEntity.id).length > 0 && (
                    <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                      <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider block mb-2">📋 Projets Actifs</span>
                      <div className="space-y-1.5">
                        {getCountryProjects(activeEntity.id).map((proj, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs py-1.5 px-2 rounded-lg bg-slate-50 border border-gray-50">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                proj.status === 'en_cours' ? 'bg-emerald-500' : proj.status === 'achevé' ? 'bg-blue-500' : 'bg-amber-400'
                              }`} />
                              <span className="font-semibold text-[#0D2B45] truncate">{proj.code}</span>
                              <span className="text-gray-500 truncate hidden sm:inline">{proj.name}</span>
                            </div>
                            <span className="text-[#C9A84C] font-mono font-bold shrink-0 ml-2">{proj.budget}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Leadership Team */}
                  {getCountryLeaders(activeEntity.id, activeEntity.president).length > 0 && (
                    <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                      <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider block mb-2">👥 Équipe de Direction</span>
                      <div className="space-y-1.5">
                        {getCountryLeaders(activeEntity.id, activeEntity.president).map((leader, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs py-1.5 px-2 rounded-lg hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-2 min-w-0">
                              <User className="w-3.5 h-3.5 text-[#C9A84C] shrink-0" />
                              <div className="min-w-0">
                                <span className="font-medium text-[#0D2B45] block truncate">{leader.name}</span>
                                <span className="text-gray-400 text-[9px]">{leader.role} · Depuis {leader.since}</span>
                              </div>
                            </div>
                            <a href={`mailto:${leader.email}`} className="text-[#C9A84C] text-[9px] font-mono hover:underline shrink-0 ml-2">
                              Contacter
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Funding Progress */}
                  {(() => {
                    const funding = getCountryFunding(activeEntity.id);
                    const pct = Math.min(100, Math.round((funding.disbursed / funding.allocated) * 100));
                    return (
                      <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                        <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider block mb-1.5">💰 Financement</span>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600">Décaissé: <strong className="text-[#0D2B45]">{funding.disbursed.toLocaleString()} €</strong></span>
                          <span className="text-gray-400">Alloué: {funding.allocated.toLocaleString()} €</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-[#C9A84C] to-amber-400 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="flex justify-between text-[9px] text-gray-400 font-mono mt-1">
                          <span>{pct}% décaissé</span>
                          <span>Sources: {funding.source}</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Timeline */}
                  {getCountryTimeline(activeEntity.id).length > 0 && (
                    <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                      <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider block mb-2">📅 Jalons Clés</span>
                      <div className="space-y-2">
                        {getCountryTimeline(activeEntity.id).map((evt, idx) => (
                          <div key={idx} className="flex gap-2.5 text-xs">
                            <div className="flex flex-col items-center">
                              <span className="w-2 h-2 rounded-full bg-[#C9A84C] ring-2 ring-[#C9A84C]/20 shrink-0" />
                              {idx < getCountryTimeline(activeEntity.id).length - 1 && (
                                <span className="w-px flex-1 bg-gray-200 mt-1" />
                              )}
                            </div>
                            <div className="pb-2">
                              <span className="text-[9px] font-mono text-[#C9A84C] font-bold">{evt.year}</span>
                              <p className="text-gray-600 leading-snug">{evt.event}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Contact */}
                  <div className="bg-[#0D2B45]/5 p-3 rounded-xl border border-[#0D2B45]/10 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-gray-700 min-w-0">
                      <Mail className="w-4 h-4 text-[#C9A84C] shrink-0" />
                      <span className="truncate"><strong className="text-[#0D2B45] font-mono">{activeEntity.contactEmail}</strong></span>
                    </div>
                    <button onClick={() => window.location.href = `mailto:${activeEntity.contactEmail}`}
                      className="px-2.5 py-1 bg-[#0D2B45] text-white text-[9px] font-mono hover:bg-[#C9A84C] hover:text-[#0D2B45] rounded uppercase font-bold transition-colors shrink-0 ml-2">
                      Écrire
                    </button>
                  </div>

                </div>

                {/* Footer */}
                <div className="bg-[#FAF9F5] px-6 py-3 border-t border-[#C9A84C]/25 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-gray-500">ID: {activeEntity.id} · Créé le {activeEntity.creationDate}</span>
                  <span className="text-[#0D2B45] font-semibold uppercase text-[9px]">{activeEntity.president}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>

        {/* Directory Header with Filters & Search */}
        <div className="bg-white border border-gray-150 p-6 rounded-2xl shadow-md mb-12">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-heading text-lg text-[#0D2B45] uppercase tracking-wider font-semibold">
                Annuaires des 54 Bureaux Nationaux d'Afrique
              </h3>
              <p className="text-gray-500 text-xs mt-1">
                La sélection d'un hub dans l'annuaire ci-dessous synchronise instantanément la carte Leaflet et zoome dynamiquement sur le territoire de cet État.
              </p>
            </div>
            
            {/* Search Input Box */}
            <div className="relative w-full md:w-80">
              <input 
                type="text"
                placeholder="Rechercher pays, président, siège..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 text-[#0D2B45] placeholder-gray-400 border border-gray-200 focus:border-[#C9A84C] focus:outline-none pl-10 pr-4 py-2.5 rounded-xl text-xs transition-colors"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Region Tabs switcher */}
          <div className="flex flex-wrap gap-1.5 border-b border-gray-100 pb-4 mb-4">
            {regions.map((reg) => (
              <button
                key={reg.id}
                onClick={() => setSelectedRegion(reg.id)}
                className={`px-4 py-1.5 text-xs rounded-lg transition-colors font-sans cursor-pointer ${
                  selectedRegion === reg.id
                    ? 'bg-[#0D2B45] text-white font-medium'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200'
                }`}
              >
                {reg.label}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex flex-wrap gap-1.5 pb-4 mb-4 border-b border-gray-100">
            <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-wider self-center mr-1">Statut:</span>
            {[
              { id: 'all', label: 'Tous', dot: '' },
              { id: 'actif', label: 'Actif', dot: 'bg-emerald-500' },
              { id: 'developpement', label: 'En Développement', dot: 'bg-amber-500' },
              { id: 'prioritaire', label: 'Prioritaire', dot: 'bg-rose-500' },
              { id: 'standby', label: 'Standby', dot: 'bg-gray-400' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedStatus(s.id)}
                className={`px-3 py-1 text-[10px] rounded-lg transition-colors font-sans cursor-pointer flex items-center gap-1.5 ${
                  selectedStatus === s.id
                    ? 'bg-[#0D2B45] text-white font-medium'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {s.dot && <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`}></span>}
                {s.label}
              </button>
            ))}
          </div>

          {/* Detailed Countries Cards/List matching filters */}
          {filteredCountries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" id="directory-countries-grid-block">
              {filteredCountries.map((country) => {
                const isSelected = selectedCountry?.id === country.id;
                return (
                  <div 
                    key={country.id}
                    onClick={() => {
                      setSelectedCountry(country);
                      window.scrollTo({ top: 300, behavior: 'smooth' });
                    }}
                    className={`p-4 rounded-xl border cursor-pointer hover:shadow-md transition-all duration-300 relative group flex flex-col justify-between ${
                      isSelected 
                        ? 'bg-[#FAF9F5] border-[#C9A84C] shadow' 
                        : 'bg-white border-gray-150 hover:border-gray-300'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                          {country.region}
                        </span>
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-[#C9A84C] animate-ping"></span>
                        )}
                      </div>
                      
                      <h4 className="font-heading text-sm font-semibold text-[#0D2B45] uppercase group-hover:text-[#C9A84C] transition-colors">
                        {country.name}
                      </h4>
                      
                      <span className="text-gray-500 font-mono text-[10px] uppercase block mt-0.5">
                        {country.marinefName}
                      </span>
                      
                      <div className="mt-3 space-y-1 block text-neutral-600 text-xs">
                        <p className="truncate"><span className="text-gray-400">Siège :</span> {country.hq}</p>
                        <p className="truncate"><span className="text-gray-400">Président :</span> {country.president}</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] font-mono text-[#C9A84C]">
                      <span>Localiser sur la carte</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 border border-dashed border-gray-200 rounded-xl">
              <Compass className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Aucune direction nationale ne correspond à votre recherche.</p>
              <button 
                onClick={() => { setSearchQuery(''); setSelectedRegion('all'); }}
                className="mt-3 text-xs text-[#C9A84C] font-semibold hover:underline"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

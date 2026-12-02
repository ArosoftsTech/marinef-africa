import { useState } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie
} from 'recharts';
import type { AppLanguageUpper } from '../lib/i18n';

interface ImpactVisualizerProps {
  language: AppLanguageUpper;
}

export function ImpactVisualizer({ language }: ImpactVisualizerProps) {
  const [activeTab, setActiveTab] = useState<'trends' | 'regions' | 'allocations'>('trends');

  const translations = {
    FR: {
      title: "Tableau d'Honneur & Impacts Réels",
      subtitle: "Ingénierie statistique de nos dômes d'impact en Afrique de l'Ouest",
      desc: "Suivi en temps réel des bénéficiaires et de la répartition par pôle d'excellence.",
      tabTrends: "Évolution Annuelle",
      tabRegions: "Impact par Région",
      tabAllocations: "Secteurs de Financement",
      chartTitleTrends: "Progression du Nombre de Bénéficiaires (Familles)",
      chartTitleRegions: "Infrastructures et Coopératrices par Antenne Régionale",
      chartTitleAllocations: "Orientation des Flux Directs de la Marine Bank (MBD)",
      fefa: "Projet FEFA (Microcrédit)",
      cfae: "Projet CFAE (Scolarisation)",
      fct: "Projet FCT (Sécurisation Foncière)",
      hda: "Caravanes HDA (Urgences Médicales)",
      beneficiaries: "Familles Accompagnées",
      legendTitle: "Répartition",
      totalImpact: "Impact Global Certifié",
      metricBens: "12,450+ Bénéficiaires",
      metricBensSub: "Missions de décentralisation",
      metricSponsors: "450 Bourses CFAE",
      metricSponsorsSub: "Scolarité d'excellence",
      metricTracts: "1,200 Hectares",
      metricTractsSub: "Sécurisés via FCT"
    },
    EN: {
      title: "Impact & Statistical Engine",
      subtitle: "West African decentralized metrics and real-world outcomes",
      desc: "Live tracking of direct beneficiaries and ecosystem allocation.",
      tabTrends: "Annual Growth",
      tabRegions: "Impact by Region",
      tabAllocations: "Funding Segments",
      chartTitleTrends: "Direct Beneficiary Growth (Families)",
      chartTitleRegions: "Supported Co-ops & Facilities by Regional Hub",
      chartTitleAllocations: "Marine Bank of Development (MBD) Budget Allocation",
      fefa: "FEFA Project (Microcredits)",
      cfae: "CFAE Project (Academic Protection)",
      fct: "FCT Project (Land Security)",
      hda: "HDA Caravans (Emergency Health)",
      beneficiaries: "Assisted Families",
      legendTitle: "Distribution",
      totalImpact: "Certified Global Impact",
      metricBens: "12,450+ Beneficiaries",
      metricBensSub: "Decentralized operations",
      metricSponsors: "450 CFAE Scholarships",
      metricSponsorsSub: "Academic safety net",
      metricTracts: "1,200 Hectares",
      metricTractsSub: "FCT land secured"
    },
    PT: {
      title: "Painel de Impacto Estatístico",
      subtitle: "Métricas consolidadas de impacto real na África Ocidental",
      desc: "Visualização direta do número de beneficiárias e distribuição financeira.",
      tabTrends: "Crescimento Anual",
      tabRegions: "Impacto por Região",
      tabAllocations: "Sectores de Financiamento",
      chartTitleTrends: "Evolução das Famílias Beneficiadas",
      chartTitleRegions: "Cooperativas por Departamento Regional",
      chartTitleAllocations: "Distribuição Orçamental - Marine Bank (MBD)",
      fefa: "Projeto FEFA (Microcréditos)",
      cfae: "Projeto CFAE (Educação)",
      fct: "Projeto FCT (Terras Protegidas)",
      hda: "Caravanas HDA (Saúde de Emergência)",
      beneficiaries: "Famílias Apoiadas",
      legendTitle: "Distribuição",
      totalImpact: "Impacto Global Certificado",
      metricBens: "12.450+ Beneficiárias",
      metricBensSub: "Ações descentralizadas",
      metricSponsors: "450 Bolsas CFAE",
      metricSponsorsSub: "Apoio escolar e ecológico",
      metricTracts: "1.200 Hectares",
      metricTractsSub: "De terras seguras"
    }
  };

  const t = (translations as Record<string, typeof translations.FR>)[language] || translations.FR;

  // Yearly data trends (Area chart)
  const trendsData = [
    { year: '2021', fefa: 1200, cfae: 150, fct: 200, total: 1550 },
    { year: '2022', fefa: 2400, cfae: 220, fct: 410, total: 3030 },
    { year: '2023', fefa: 4800, cfae: 310, fct: 650, total: 5760 },
    { year: '2024', fefa: 7800, cfae: 390, fct: 920, total: 9110 },
    { year: '2025', fefa: 10800, cfae: 450, fct: 1200, total: 12450 }
  ];

  // Region data breakdown (Bar chart)
  const regionData = [
    { name: 'Abidjan Central', cooperatrices: 4200, centres: 8, budget: 140 },
    { name: 'San Pédro Coastal', cooperatrices: 3100, centres: 5, budget: 110 },
    { name: 'Yamoussoukro', cooperatrices: 2900, centres: 6, budget: 95 },
    { name: 'Bouaké Inland', cooperatrices: 2250, centres: 4, budget: 75 }
  ];

  // Program budget slice (Pie chart)
  const allocationsData = [
    { name: t.fefa, value: 45, color: '#C9A84C' },
    { name: t.cfae, value: 25, color: '#1ABB9C' },
    { name: t.fct, value: 20, color: '#1A4A6B' },
    { name: t.hda, value: 10, color: '#E25B5B' }
  ];

  const colors = ['#C9A84C', '#1ABB9C', '#1A4A6B', '#E8D5A3'];

  // Tooltip custom components
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0D2B45] border border-[#C9A84C] p-3 text-white rounded-lg shadow-xl font-mono text-[10px] space-y-1">
          <p className="font-bold border-b border-white/10 pb-1 mb-1 text-[#C9A84C]">{label}</p>
          {payload.map((entry: any, i: number) => (
            <p key={i} className="flex justify-between gap-4">
              <span className="opacity-80">{entry.name}:</span>
              <span className="font-bold text-white">{entry.value.toLocaleString()}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl border border-[#C9A84C]/20 shadow-xl p-6 md:p-8 space-y-8" id="impact-analytics-wrapper">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-gray-100 pb-5">
        <div className="text-left space-y-1">
          <span className="text-[#C9A84C] font-mono text-xs font-black uppercase tracking-[0.25em] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            {t.totalImpact}
          </span>
          <h4 className="font-heading text-xl sm:text-2xl text-[#0D2B45] font-extrabold uppercase tracking-wide">
            {t.title}
          </h4>
          <p className="text-gray-500 text-xs font-sans max-w-xl">
            {t.subtitle}. {t.desc}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl self-start md:self-end shrink-0" id="impact-tabs-toggle">
          <button
            onClick={() => setActiveTab('trends')}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all tracking-wider cursor-pointer ${
              activeTab === 'trends'
                ? 'bg-[#0D2B45] text-white shadow'
                : 'text-gray-600 hover:text-[#0D2B45]'
            }`}
          >
            {t.tabTrends}
          </button>
          <button
            onClick={() => setActiveTab('regions')}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all tracking-wider cursor-pointer ${
              activeTab === 'regions'
                ? 'bg-[#0D2B45] text-white shadow'
                : 'text-gray-600 hover:text-[#0D2B45]'
            }`}
          >
            {t.tabRegions}
          </button>
          <button
            onClick={() => setActiveTab('allocations')}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all tracking-wider cursor-pointer ${
              activeTab === 'allocations'
                ? 'bg-[#0D2B45] text-white shadow'
                : 'text-gray-600 hover:text-[#0D2B45]'
            }`}
          >
            {t.tabAllocations}
          </button>
        </div>
      </div>

      {/* Numerical Bento Grid Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="impact-numerical-bento-grid">
        <div className="bg-[#fdfbf7] border border-[#C9A84C]/20 p-5 rounded-xl text-left space-y-1 relative overflow-hidden group hover:border-[#C9A84C] transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-5 translate-x-3 -translate-y-2 text-6xl group-hover:scale-110 transition-transform">👥</div>
          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Inclusion Solidaire</span>
          <h5 className="text-xl font-bold font-heading text-[#0D2B45]">{t.metricBens}</h5>
          <p className="text-gray-400 text-[10px] leading-tight font-sans">{t.metricBensSub}</p>
        </div>

        <div className="bg-[#fcfcfd] border border-gray-100 p-5 rounded-xl text-left space-y-1 relative overflow-hidden group hover:border-emerald-500/35 transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-5 translate-x-3 -translate-y-2 text-6xl group-hover:scale-110 transition-transform">🎓</div>
          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Protection Académique</span>
          <h5 className="text-xl font-bold font-heading text-[#1ABB9C]">{t.metricSponsors}</h5>
          <p className="text-gray-400 text-[10px] leading-tight font-sans">{t.metricSponsorsSub}</p>
        </div>

        <div className="bg-[#fcfdfc] border border-gray-100 p-5 rounded-xl text-left space-y-1 relative overflow-hidden group hover:border-blue-500/35 transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-5 translate-x-3 -translate-y-2 text-6xl group-hover:scale-110 transition-transform">🌾</div>
          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Souveraineté Foncière</span>
          <h5 className="text-xl font-bold font-heading text-[#1A4A6B]">{t.metricTracts}</h5>
          <p className="text-gray-400 text-[10px] leading-tight font-sans">{t.metricTractsSub}</p>
        </div>
      </div>

      {/* Render Chart Based on Active Tab */}
      <div className="bg-slate-50 border border-gray-100 p-4 sm:p-6 rounded-2xl min-h-[340px] flex flex-col justify-between" id="active-impact-chart-container">
        
        {/* Chart Title Label */}
        <div className="text-left mb-4">
          <h5 className="text-xs uppercase font-mono tracking-widest text-gray-600 font-bold">
            {activeTab === 'trends' && t.chartTitleTrends}
            {activeTab === 'regions' && t.chartTitleRegions}
            {activeTab === 'allocations' && t.chartTitleAllocations}
          </h5>
        </div>

        <div className="w-full h-[280px]">
          {activeTab === 'trends' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFefa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#C9A84C" stopOpacity={0.05}/>
                  </linearGradient>
                  <linearGradient id="colorCfae" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1ABB9C" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#1ABB9C" stopOpacity={0.05}/>
                  </linearGradient>
                  <linearGradient id="colorFct" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1A4A6B" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#1A4A6B" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                <XAxis dataKey="year" stroke="#71717a" fontSize={10} className="font-mono" />
                <YAxis stroke="#71717a" fontSize={10} className="font-mono" />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 10, fontFamily: 'monospace' }} />
                <Area type="monotone" name={t.fefa} dataKey="fefa" stroke="#C9A84C" strokeWidth={2.5} fillOpacity={1} fill="url(#colorFefa)" />
                <Area type="monotone" name={t.cfae} dataKey="cfae" stroke="#1ABB9C" strokeWidth={2} fillOpacity={1} fill="url(#colorCfae)" />
                <Area type="monotone" name={t.fct} dataKey="fct" stroke="#1A4A6B" strokeWidth={2} fillOpacity={1} fill="url(#colorFct)" />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'regions' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                <XAxis dataKey="name" stroke="#71717a" fontSize={10} className="font-mono" />
                <YAxis stroke="#71717a" fontSize={10} className="font-mono" />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="square" wrapperStyle={{ fontSize: 10, fontFamily: 'monospace' }} />
                <Bar name={t.beneficiaries} dataKey="cooperatrices" radius={[6, 6, 0, 0]}>
                  {regionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}

          {activeTab === 'allocations' && (
            <div className="grid grid-cols-1 md:grid-cols-12 h-full items-center">
              <div className="md:col-span-7 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocationsData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {allocationsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${value}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Custom descriptive side legend */}
              <div className="md:col-span-5 text-left pl-0 md:pl-4 space-y-3 font-sans">
                <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-[#C9A84C] font-extrabold">
                  {t.legendTitle}
                </span>
                
                <div className="space-y-2">
                  {allocationsData.map((slice, i) => (
                    <div key={i} className="flex items-center justify-between text-xs border-b border-gray-150 pb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: slice.color }}></span>
                        <span className="font-medium text-gray-700">{slice.name}</span>
                      </div>
                      <span className="font-mono font-bold text-gray-900">{slice.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

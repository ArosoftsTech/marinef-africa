// ============================================================
// NGO Operations Portal — Extracted Utility Functions
// ============================================================

import { esc } from '../../lib/escape';
import { NgoActivityReport, FieldSurveyOpinion } from '../../types';


/** Human-readable label for a survey subject */
export function getSubjectLabel(subject: string): string {
  switch (subject) {
    case 'water_access': return '🚰 Accès Eau Salubre';
    case 'solar_energy': return '☀️ Énergie Solaire';
    case 'female_microfinance': return '🌱 Microfinance Agricole';
    case 'school_bikes': return '🚲 Vélos Éducation';
    default: return subject;
  }
}

/** Human-readable label for an NGO member role */
export function getRoleLabel(role: string): string {
  switch (role) {
    case 'investigator': return '🔍 Enquêteur Terrain';
    case 'agent': return '🛰️ Agent de Liaison';
    case 'leadership': return '🛡️ Membre de Direction';
    case 'moderator': return '📝 Secrétariat / Gestion';
    case 'president': return '👑 Présidence / Hub';
    default: return role;
  }
}

/** GPS coordinates lookup by region name */
export function getCoordsForRegion(region: string): string {
  const r = region.toLowerCase();
  if (r.includes('bassam')) return '5.2104, -3.7383';
  if (r.includes('bondoukou')) return '7.4819, -3.2504';
  if (r.includes('bouaké') || r.includes('bouake')) return '7.6894, -5.0311';
  if (r.includes('yako') || r.includes('yamoussoukro')) return '6.8188, -5.2760';
  if (r.includes('gagnoa')) return '6.1319, -5.9472';
  if (r.includes('pedro') || r.includes('san pedro')) return '4.7485, -6.6363';
  if (r.includes('abidjan') || r.includes('riviera') || r.includes('cocody')) return '5.3600, -3.9900';
  return '6.5000, -5.0000';
}

/** Map GPS coords to SVG percentage positions within Côte d'Ivoire bounds */
export function mapCoordsToSvg(coords: string): { x: number; y: number } {
  if (!coords) return { x: 50, y: 50 };
  const parts = coords.split(',');
  const lat = parseFloat(parts[0]);
  const lng = parseFloat(parts[1]);
  if (isNaN(lat) || isNaN(lng)) return { x: 50, y: 50 };

  const minLng = -8.6;
  const maxLng = -2.5;
  const minLat = 4.3;
  const maxLat = 10.5;

  const x = ((lng - minLng) / (maxLng - minLng)) * 100;
  const y = (1 - ((lat - minLat) / (maxLat - minLat))) * 100;

  return {
    x: Math.min(Math.max(x, 10), 90),
    y: Math.min(Math.max(y, 10), 90),
  };
}

/** Play a system chime using the Web Audio API */
export function playSystemSound(): void {
  try {
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(587.33, now); // D5
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  } catch (_) {}
}

// ============================================================
// EXPORT FUNCTIONS
// ============================================================

/**
 * Sanitise une cellule CSV avant export (CSV formula injection + casse de cellule).
 * 1. Injection de formule : Excel/Sheets interprètent les cellules commençant par
 *    =, +, -, @, tab, CR comme des formules → on les préfixe d'une apostrophe.
 * 2. Casse de cellule : un guillemet non doublé dans une cellule entre guillemets
 *    peut sortir de la chaîne et injecter du contenu → on double les guillemets.
 * La valeur originale est préservée (pas de trim destructif).
 */
function csvSafe(val: string): string {
  if (!val) return val;
  // Test sur la valeur trimée, mais on retourne la valeur originale (non mutée)
  const isFormulaPrefix = /^[=+\-@\t\r]/.test(val.trim());
  const prefixed = isFormulaPrefix ? `'${val}` : val;
  return prefixed.replace(/"/g, '""');
}

/** Export reports or surveys as a CSV file */
export function handleExportCSV(
  type: 'reports' | 'surveys',
  reports: NgoActivityReport[],
  surveys: FieldSurveyOpinion[],
  triggerToast: (msg: string) => void,
  playSound: () => void,
): void {
  let headers: string[] = [];
  let rows: string[][] = [];
  let fileName = '';

  if (type === 'reports') {
    headers = ['ID Fiche', 'Auteur ID', 'Auteur Nom', 'Role', 'Intitule de Mission', 'Details Terrain', "Date d'Effet", 'District', 'Statut'];
    rows = reports.map((r: NgoActivityReport) => [
      r.id,
      r.memberId,
      csvSafe(r.memberName),
      csvSafe(r.memberRole),
      csvSafe(r.title),
      csvSafe(r.content),
      csvSafe(r.date),
      csvSafe(r.region),
      csvSafe(r.status),
    ]);
    fileName = `activites_terrain_fondation_${new Date().toISOString().split('T')[0]}.csv`;
  } else {
    headers = ['ID Enquete', 'Enqueteur ID', 'Enqueteur Nom', 'Cible de Population', 'District', "Theme d'Impact", 'Avis Collectes', 'Note de Satisfaction', "Date d'Enregistrement", 'GPS Coords'];
    rows = surveys.map((s: FieldSurveyOpinion) => [
      s.id,
      s.investigatorId,
      csvSafe(s.investigatorName),
      csvSafe(s.respondentGroup),
      csvSafe(s.region),
      csvSafe(s.subject),
      csvSafe(s.opinionText),
      String(s.satisfactionLevel),
      csvSafe(s.date),
      csvSafe(s.locationCoords || 'Non specifie'),
    ]);
    fileName = `enquetes_populations_fondation_${new Date().toISOString().split('T')[0]}.csv`;
  }

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((val) => `"${val}"`).join(',')),
  ].join('\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  triggerToast(`✓ Le fichier CSV d'export pour les ${type === 'reports' ? 'activité' : 'enquêtes'} a été téléchargé.`);
  playSound();
}

/** Generate and open a print-friendly PDF of all reports and surveys */
export function handleExportPDF(
  reports: NgoActivityReport[],
  surveys: FieldSurveyOpinion[],
): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Veuillez autoriser les fenêtres surgissantes pour exporter en PDF.');
    return;
  }

  const reportsHtml = reports
    .map(
      (r) => `
      <div style="border-bottom:1px solid #e2e8f0;padding:12px 0;page-break-inside:avoid;">
        <h3 style="margin:0;color:#0D2B45;font-size:14px;text-transform:uppercase;">${esc(r.title)}</h3>
        <div style="font-size:11px;color:#64748b;margin:4px 0;">📍 District: ${esc(r.region)} | 📅 Date: ${esc(r.date)} | 👤 Membre: ${esc(r.memberName)} (${esc(r.memberRole)})</div>
        <p style="font-size:12px;line-height:1.6;color:#334155;font-style:italic;background:#f8fafc;padding:10px;border-radius:6px;border-left:3px solid #C9A84C;margin:6px 0;">"${esc(r.content)}"</p>
      </div>`,
    )
    .join('');

  const surveysHtml = surveys
    .map(
      (s) => `
      <div style="border-bottom:1px solid #e2e8f0;padding:12px 0;page-break-inside:avoid;">
        <h3 style="margin:0;color:#0f766e;font-size:13px;">Sondage de population : ${esc(s.respondentGroup)}</h3>
        <div style="font-size:11px;color:#64748b;margin:4px 0;">📍 District: ${esc(s.region)} | 📅 Date: ${esc(s.date)} | 👤 Enquêteur: ${esc(s.investigatorName)} | 📚 Thème: ${esc(getSubjectLabel(s.subject))}</div>
        <p style="font-size:12px;line-height:1.6;color:#334155;margin:6px 0;">"${esc(s.opinionText)}"</p>
        <div style="display:flex;gap:15px;font-size:11px;font-weight:bold;margin-top:5px;">
          <span style="color:#b45309;">⭐ Évaluation : ${s.satisfactionLevel}/5 Étoiles</span>
          <span style="color:#475569;">🗺️ Coordonnées GPS : ${esc(s.locationCoords || 'Non renseigné')}</span>
        </div>
      </div>`,
    )
    .join('');

  const avgSatisfaction = surveys.length
    ? (surveys.reduce((acc, cr) => acc + cr.satisfactionLevel, 0) / surveys.length).toFixed(2)
    : '0.00';

  printWindow.document.write(`
    <html>
      <head>
        <title>Rapport d'Impact Opérationnel - Marine Foundation Africa</title>
        <style>
          body { font-family: 'Inter', system-ui, sans-serif; color: #1e293b; margin: 50px; line-height: 1.5; }
          .header { text-align: center; border-bottom: 4px double #0D2B45; padding-bottom: 15px; margin-bottom: 25px; }
          .logo { font-size: 22px; font-weight: 800; color: #0D2B45; text-transform: uppercase; letter-spacing: 1.5px; }
          .subtitle { font-size: 10px; text-transform: uppercase; color: #C9A84C; letter-spacing: 4px; font-weight: bold; margin-top: 6px; }
          .meta-row { display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-bottom: 30px; background: #fdfaf2; padding: 12px 16px; border-radius: 8px; border: 1px solid #fef3c7; }
          .section-title { font-size: 13px; text-transform: uppercase; color: #0D2B45; border-bottom: 2px solid #C9A84C; padding-bottom: 6px; margin: 35px 0 15px 0; font-weight: bold; letter-spacing: 1px; }
          .footer { text-align: center; margin-top: 60px; font-size: 9px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">DÔME OPÉRATIONNEL · COOPÉRATIONS AFRIQUE</div>
          <div class="subtitle">ARCHIVES CERTIFIÉES D'IMPACT SUR LE TERRAIN</div>
        </div>
        <div class="meta-row">
          <div>Dossier édité le: <strong>${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</strong></div>
          <div>District central: <strong>Abidjan Cocody / Gagnoa / Bouaké</strong></div>
          <div>Statut: <strong>Officiel - Conforme d'audit</strong></div>
        </div>
        <div style="display:flex;gap:15px;margin-bottom:30px;">
          <div style="flex:1;border:1px solid #e2e8f0;padding:12px;border-radius:8px;text-align:center;background:#fff;">
            <div style="font-size:24px;font-weight:800;color:#0D2B45;">${reports.length}</div>
            <div style="font-size:9px;color:#64748b;text-transform:uppercase;font-weight:bold;margin-top:3px;">Fiches de terrain</div>
          </div>
          <div style="flex:1;border:1px solid #e2e8f0;padding:12px;border-radius:8px;text-align:center;background:#fff;">
            <div style="font-size:24px;font-weight:800;color:#0f766e;">${surveys.length}</div>
            <div style="font-size:9px;color:#64748b;text-transform:uppercase;font-weight:bold;margin-top:3px;">Enquêtes d'opinion</div>
          </div>
          <div style="flex:1;border:1px solid #e2e8f0;padding:12px;border-radius:8px;text-align:center;background:#fff;">
            <div style="font-size:24px;font-weight:800;color:#b45309;">${avgSatisfaction}/5</div>
            <div style="font-size:9px;color:#64748b;text-transform:uppercase;font-weight:bold;margin-top:3px;">Indice d'opinion global</div>
          </div>
        </div>
        <div class="section-title">I. Rapports d'Activité de Terrain et d'Intervention (${reports.length})</div>
        ${reportsHtml}
        <div class="section-title" style="page-break-before:always;">II. Opinions de Populations et Enquêtes (${surveys.length})</div>
        ${surveysHtml}
        <div class="footer">
          Marine Foundation Africa · Abidjan Cocody, Côte d'Ivoire.<br/>
          <em>Cordon d'impression direct - Exporté par l'Administrateur du Dôme de données.</em>
        </div>
        <script>setTimeout(() => { window.print(); }, 350);</script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

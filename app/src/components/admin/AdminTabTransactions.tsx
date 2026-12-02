import { useMemo } from 'react';
import {
  AlertCircle,
  CheckCircle,
  CreditCard,
  Download,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { AdminState } from './useAdminState';
import type { AdminDonation, AdminDonationTotal } from '../../lib/adminDonations';

const STATUS_STYLES: Record<string, string> = {
  completed: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30',
  pending: 'bg-amber-500/10 text-amber-700 border-amber-500/30',
  processing: 'bg-sky-500/10 text-sky-700 border-sky-500/30',
  failed: 'bg-rose-500/10 text-rose-600 border-rose-500/30',
  cancelled: 'bg-slate-500/10 text-slate-600 border-slate-500/30',
  refunded: 'bg-violet-500/10 text-violet-600 border-violet-500/30',
  disputed: 'bg-orange-500/10 text-orange-700 border-orange-500/30',
};

function formatDate(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

function formatAmount(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

function sumByCurrency(totals: AdminDonationTotal[] | undefined, predicate: (row: AdminDonationTotal) => boolean) {
  const map = new Map<string, { count: number; total: number }>();
  for (const row of totals || []) {
    if (!predicate(row)) continue;
    const current = map.get(row.currency) || { count: 0, total: 0 };
    current.count += Number(row.donation_count) || 0;
    current.total += Number(row.total_amount) || 0;
    map.set(row.currency, current);
  }
  return Array.from(map.entries()).map(([currency, value]) => ({ currency, ...value }));
}

export default function AdminTabTransactions({ s }: { s: AdminState }) {
  const isLight = s.themeMode === 'light';
  const cardBg = isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/5';
  const textMuted = isLight ? 'text-gray-500' : 'text-gray-400';
  const textMain = isLight ? 'text-slate-900' : 'text-white';
  const inputClass = isLight
    ? 'bg-slate-50 text-slate-900 border-gray-300 focus:border-[#1ABB9C]'
    : 'bg-[#0D2B45] text-white border-white/10 focus:border-[#C9A84C]';

  const confirmedProduction = useMemo(
    () => sumByCurrency(s.trxSummary?.totals, (row) => row.status === 'completed' && !row.is_test),
    [s.trxSummary],
  );
  const confirmedTest = useMemo(
    () => sumByCurrency(s.trxSummary?.totals, (row) => row.status === 'completed' && row.is_test),
    [s.trxSummary],
  );
  const pendingRows = useMemo(
    () => (s.trxSummary?.totals || []).filter((row) => ['pending', 'processing'].includes(row.status)),
    [s.trxSummary],
  );

  const confirmedCount = confirmedProduction.reduce((sum, row) => sum + row.count, 0);
  const testCount = confirmedTest.reduce((sum, row) => sum + row.count, 0);
  const pendingCount = pendingRows.reduce((sum, row) => sum + Number(row.donation_count || 0), 0);

  const kpis = [
    {
      icon: CheckCircle,
      label: 'Dons confirmés (hors test)',
      value: String(confirmedCount),
      color: 'text-[#1ABB9C]',
    },
    {
      icon: ShieldCheck,
      label: 'Dons de test confirmés',
      value: String(testCount),
      color: 'text-[#C9A84C]',
    },
    {
      icon: Loader2,
      label: 'En attente ou en cours',
      value: String(pendingCount),
      color: 'text-amber-500',
    },
    {
      icon: CreditCard,
      label: 'Dons affichés',
      value: `${s.filteredTrx.length}${s.trxTotal > s.filteredTrx.length ? ` / ${s.trxTotal}` : ''}`,
      color: 'text-[#1A4A6B]',
    },
  ];

  return (
    <div className="space-y-6 animate-in duration-300" id="transactions-ledger">
      <div className={`rounded-xl border p-5 space-y-4 ${cardBg}`}>
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold tracking-wider ${textMain}`}>
              Journal réel des dons
            </h4>
            <p className={`text-xs mt-1 ${textMuted}`}>
              Lecture seule. Les statuts sont modifiés uniquement par les webhooks
              signés et les captures serveur. Les anciens dons Mobile Money restent
              visibles pour l’historique.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={s.refreshTransactions}
              disabled={s.trxLoading}
              className={`flex items-center gap-1.5 py-2 px-3 rounded text-[10px] font-mono font-bold uppercase tracking-wider border transition-all ${inputClass} disabled:opacity-50`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${s.trxLoading ? 'animate-spin' : ''}`} />
              Actualiser
            </button>
            <button
              type="button"
              onClick={s.exportTransactions}
              disabled={s.filteredTrx.length === 0 || s.trxExporting}
              className="flex items-center gap-1.5 py-2 px-3 rounded text-[10px] font-mono font-bold uppercase tracking-wider border transition-all bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {s.trxExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpis.map((kpi, index) => (
            <div key={index} className="text-center py-1">
              <kpi.icon className={`w-4 h-4 mx-auto mb-1 ${kpi.color}`} />
              <span className={`font-mono text-[10px] uppercase font-bold block mb-0.5 ${textMuted}`}>
                {kpi.label}
              </span>
              <span className={`text-lg md:text-xl font-mono font-extrabold block ${kpi.color}`}>
                {kpi.value}
              </span>
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className={`rounded-lg border p-3 ${isLight ? 'border-gray-200 bg-slate-50' : 'border-white/10 bg-[#0D2B45]/60'}`}>
            <p className={`text-[10px] uppercase font-bold ${textMuted}`}>Confirmé hors test</p>
            {confirmedProduction.length === 0 ? (
              <p className={`text-xs mt-1 ${textMuted}`}>Aucun don confirmé hors test.</p>
            ) : (
              <ul className="mt-1 space-y-1">
                {confirmedProduction.map((row) => (
                  <li key={row.currency} className={`text-xs font-mono ${textMain}`}>
                    {formatAmount(row.total, row.currency)} — {row.count} don{row.count > 1 ? 's' : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className={`rounded-lg border p-3 ${isLight ? 'border-gray-200 bg-slate-50' : 'border-white/10 bg-[#0D2B45]/60'}`}>
            <p className={`text-[10px] uppercase font-bold ${textMuted}`}>Confirmé en test (non publié)</p>
            {confirmedTest.length === 0 ? (
              <p className={`text-xs mt-1 ${textMuted}`}>Aucun don de test confirmé.</p>
            ) : (
              <ul className="mt-1 space-y-1">
                {confirmedTest.map((row) => (
                  <li key={row.currency} className={`text-xs font-mono ${textMain}`}>
                    {formatAmount(row.total, row.currency)} — {row.count} don{row.count > 1 ? 's' : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {s.trxError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-600" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{s.trxError}</span>
        </div>
      )}

      <div className={`p-6 rounded-xl border space-y-4 ${cardBg}`}>
        <div className={`flex flex-col lg:flex-row justify-between lg:items-center gap-4 border-b pb-4 ${isLight ? 'border-gray-200' : 'border-white/5'}`}>
          <h4 className={`font-heading text-sm uppercase font-semibold tracking-wider ${textMain}`}>
            Dons ({s.filteredTrx.length}{s.trxTotal > s.filteredTrx.length ? ` sur ${s.trxTotal}` : ''})
          </h4>
          <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
            <div className="relative flex-1 sm:min-w-[220px]">
              <Search className={`absolute left-3 top-2.5 w-4 h-4 ${textMuted}`} />
              <input
                id="trxSearch"
                type="search"
                name="trxSearch"
                placeholder="Nom, e-mail ou référence…"
                value={s.trxQuery}
                onChange={(event) => s.setTrxQuery(event.target.value)}
                className={`w-full text-xs py-2 pl-9 pr-4 rounded outline-none border ${inputClass}`}
              />
            </div>
            <select
              aria-label="Filtrer par statut"
              value={s.trxStatus}
              onChange={(event) => s.setTrxStatus(event.target.value)}
              className={`text-xs py-2 px-3 rounded border outline-none ${inputClass}`}
            >
              <option value="">Tous les statuts</option>
              <option value="completed">Confirmé</option>
              <option value="pending">En attente</option>
              <option value="processing">En cours</option>
              <option value="failed">Échec</option>
              <option value="cancelled">Annulé</option>
              <option value="refunded">Remboursé</option>
              <option value="disputed">Litige</option>
            </select>
            <select
              aria-label="Filtrer les dons de test"
              value={s.trxTest}
              onChange={(event) => s.setTrxTest(event.target.value as 'all' | 'only' | 'exclude')}
              className={`text-xs py-2 px-3 rounded border outline-none ${inputClass}`}
            >
              <option value="all">Test et production</option>
              <option value="exclude">Production uniquement</option>
              <option value="only">Test uniquement</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono text-left min-w-[900px]">
            <thead>
              <tr className={`border-b uppercase text-[10px] ${isLight ? 'border-gray-200 text-slate-500' : 'border-white/5 text-gray-400'}`}>
                <th className="py-2.5 px-2">Date</th>
                <th>Référence</th>
                <th>Donateur</th>
                <th>Montant</th>
                <th>Projet</th>
                <th>Moyen</th>
                <th>Statut</th>
                <th>Mode</th>
              </tr>
            </thead>
            <tbody>
              {s.trxLoading && s.filteredTrx.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center">
                    <Loader2 className="w-5 h-5 mx-auto animate-spin text-[#C9A84C]" />
                    <span className={`block mt-2 ${textMuted}`}>Chargement des dons…</span>
                  </td>
                </tr>
              )}

              {!s.trxLoading && s.filteredTrx.length === 0 && (
                <tr>
                  <td colSpan={8} className={`py-8 text-center ${textMuted}`}>
                    Aucun don ne correspond à ces critères. Les dons apparaîtront ici
                    après le premier paiement confirmé.
                  </td>
                </tr>
              )}

              {s.filteredTrx.map((donation: AdminDonation) => (
                <tr
                  key={donation.id}
                  className={`border-b last:border-0 transition-colors ${isLight ? 'border-gray-200/60 text-slate-700 hover:bg-slate-50' : 'border-white/5 text-gray-300 hover:bg-[#1A4A6B]/20'}`}
                >
                  <td className="py-2.5 px-2 whitespace-nowrap">{formatDate(donation.created_at)}</td>
                  <td className={`py-2.5 px-2 font-bold ${isLight ? 'text-[#1A4A6B]' : 'text-[#C9A84C]'}`}>
                    {donation.reference || '—'}
                  </td>
                  <td className={`font-sans ${textMain}`}>
                    {donation.donor_name || (donation.is_anonymous ? 'Donateur anonyme' : '—')}
                    {donation.email && (
                      <span className={`block text-[10px] ${textMuted}`}>{donation.email}</span>
                    )}
                  </td>
                  <td className={`font-bold whitespace-nowrap ${textMain}`}>
                    {formatAmount(donation.amount, donation.currency)}
                  </td>
                  <td>{donation.project || 'Fonds général'}</td>
                  <td className="text-[10px]">
                    <span className={`px-2 py-0.5 rounded border font-bold uppercase ${
                      donation.is_legacy_mobile_money
                        ? 'bg-slate-500/10 text-slate-500 border-slate-500/30'
                        : 'bg-[#1A4A6B]/10 text-[#1A4A6B] border-[#1A4A6B]/20'
                    }`}>
                      {donation.method_label}
                    </span>
                  </td>
                  <td>
                    <span className={`px-2 py-0.5 rounded border font-bold uppercase ${STATUS_STYLES[donation.status] || STATUS_STYLES.pending}`}>
                      {donation.status_label}
                    </span>
                  </td>
                  <td>
                    <span className={`px-2 py-0.5 rounded border font-bold uppercase ${
                      donation.is_test
                        ? 'bg-[#C9A84C]/10 text-[#A88636] border-[#C9A84C]/30'
                        : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                    }`}>
                      {donation.is_test ? 'Test' : 'Production'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {s.trxLastUpdated && (
          <p className={`text-[10px] ${textMuted}`}>
            Dernière actualisation : {formatDate(s.trxLastUpdated)}.
          </p>
        )}
      </div>
    </div>
  );
}

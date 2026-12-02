import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AdminDonation,
  AdminDonationSummary,
} from '../../../lib/adminDonations';
import {
  downloadAdminDonationsCsv,
  fetchAdminDonationSummary,
  fetchAdminDonations,
} from '../../../lib/adminDonations';
import { logger } from '../../../lib/logger';

export interface UseAdminTransactionsReturn {
  trxQuery: string;
  setTrxQuery: (v: string) => void;
  trxStatus: string;
  setTrxStatus: (v: string) => void;
  trxTest: 'all' | 'only' | 'exclude';
  setTrxTest: (v: 'all' | 'only' | 'exclude') => void;
  transactions: AdminDonation[];
  filteredTrx: AdminDonation[];
  total: number;
  trxLoading: boolean;
  trxError: string;
  trxSummary: AdminDonationSummary | null;
  trxLastUpdated: string | null;
  trxExporting: boolean;
  refreshTransactions: () => void;
  exportTransactions: () => Promise<void>;
}

/**
 * Journal des dons réel, en lecture seule.
 *
 * Les données proviennent de `/api/admin/donations` (service_role côté
 * serveur). Aucun don n'est créé, modifié ou supprimé depuis cette console :
 * seuls les webhooks vérifiés et les captures serveur changent un statut.
 */
export function useAdminTransactions(): UseAdminTransactionsReturn {
  const [transactions, setTransactions] = useState<AdminDonation[]>([]);
  const [total, setTotal] = useState(0);
  const [trxQuery, setTrxQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [trxStatus, setTrxStatus] = useState('');
  const [trxTest, setTrxTest] = useState<'all' | 'only' | 'exclude'>('all');
  const [trxLoading, setTrxLoading] = useState(true);
  const [trxError, setTrxError] = useState('');
  const [trxSummary, setTrxSummary] = useState<AdminDonationSummary | null>(null);
  const [trxLastUpdated, setTrxLastUpdated] = useState<string | null>(null);
  const [trxExporting, setTrxExporting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const requestId = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(trxQuery.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [trxQuery]);

  useEffect(() => {
    let active = true;
    const currentRequest = requestId.current + 1;
    requestId.current = currentRequest;

    setTrxLoading(true);
    setTrxError('');

    fetchAdminDonations({
      q: debouncedQuery,
      status: trxStatus,
      test: trxTest,
      limit: 500,
    })
      .then((response) => {
        if (!active || requestId.current !== currentRequest) return;
        setTransactions(response.donations);
        setTotal(response.total);
        setTrxLastUpdated(new Date().toISOString());
      })
      .catch((error: Error) => {
        if (!active || requestId.current !== currentRequest) return;
        logger.error('[AdminDonations] Chargement impossible:', error);
        setTransactions([]);
        setTotal(0);
        setTrxError(error.message || 'Impossible de charger les dons.');
      })
      .finally(() => {
        if (active && requestId.current === currentRequest) setTrxLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery, trxStatus, trxTest, refreshKey]);

  useEffect(() => {
    let active = true;
    fetchAdminDonationSummary()
      .then((summary) => {
        if (active) setTrxSummary(summary);
      })
      .catch((error: Error) => {
        if (active) logger.error('[AdminDonations] Résumé indisponible:', error);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const refreshTransactions = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  const exportTransactions = useCallback(async () => {
    setTrxExporting(true);
    setTrxError('');
    try {
      await downloadAdminDonationsCsv({
        q: debouncedQuery,
        status: trxStatus,
        test: trxTest,
      });
    } catch (error) {
      logger.error('[AdminDonations] Export impossible:', error);
      setTrxError(error instanceof Error ? error.message : 'Export impossible.');
    } finally {
      setTrxExporting(false);
    }
  }, [debouncedQuery, trxStatus, trxTest]);

  return useMemo(
    () => ({
      trxQuery,
      setTrxQuery,
      trxStatus,
      setTrxStatus,
      trxTest,
      setTrxTest,
      transactions,
      filteredTrx: transactions,
      total,
      trxLoading,
      trxError,
      trxSummary,
      trxLastUpdated,
      trxExporting,
      refreshTransactions,
      exportTransactions,
    }),
    [
      trxQuery,
      trxStatus,
      trxTest,
      transactions,
      total,
      trxLoading,
      trxError,
      trxSummary,
      trxLastUpdated,
      trxExporting,
      refreshTransactions,
      exportTransactions,
    ],
  );
}

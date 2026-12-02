import { useState, useEffect, useCallback } from 'react';
import { apiGet } from '../../../lib/api';
import { logger } from '../../../lib/logger';

export interface AuditEntry {
  id: string;
  table_name: string;
  record_id: string;
  action: string;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  edited_by: string | null;
  edited_at: string;
  ip_address: string | null;
  user_agent: string | null;
}

const AUDIT_PAGE_SIZE = 50;

export function useAdminAudit() {
  const [auditList, setAuditList] = useState<AuditEntry[]>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditPage, setAuditPage] = useState(0);
  const [auditTableFilter, setAuditTableFilter] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [auditLoading, setAuditLoading] = useState(false);

  const fetchAudit = useCallback(async (page = 0, table = '', action = '') => {
    setAuditLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(AUDIT_PAGE_SIZE),
        offset: String(page * AUDIT_PAGE_SIZE),
      });
      if (table) params.set('table', table);
      if (action) params.set('action', action);
      const data = await apiGet(`/api/audit-log?${params.toString()}`);
      if (data && Array.isArray(data.items)) {
        setAuditList(data.items);
        setAuditTotal(data.total ?? data.items.length);
      }
    } catch (err) {
      logger.error('[useAdminAudit] Failed to fetch audit log:', err);
    } finally {
      setAuditLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAudit();
  }, [fetchAudit]);

  const applyAuditFilters = () => {
    setAuditPage(0);
    fetchAudit(0, auditTableFilter, auditActionFilter);
  };

  const goToAuditPage = (page: number) => {
    setAuditPage(page);
    fetchAudit(page, auditTableFilter, auditActionFilter);
  };

  return {
    auditList,
    auditTotal,
    auditPage,
    auditPageSize: AUDIT_PAGE_SIZE,
    auditTableFilter, setAuditTableFilter,
    auditActionFilter, setAuditActionFilter,
    auditLoading,
    fetchAudit,
    applyAuditFilters,
    goToAuditPage,
  };
}

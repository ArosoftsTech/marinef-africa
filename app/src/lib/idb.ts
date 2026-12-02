/**
 * IndexedDB storage layer for Marine Foundation Global offline reports caching.
 * Ensures field reports submitted offline are safely saved to durable browser storage.
 */

import { logger } from './logger';

const DB_NAME = 'NgoFieldReportsDB';
const STORE_NAME = 'fieldReports';
const DB_VERSION = 1;

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('IndexedDB is only available in the browser.'));
      return;
    }
    
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = (e) => {
      logger.error('IndexedDB open error:', e);
      reject(request.error);
    };
    
    request.onsuccess = () => {
      resolve(request.result);
    };
    
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

/**
 * Caches a field report in IndexedDB.
 */
export async function cacheFieldReport(report: {
  id: string;
  memberId: string;
  memberName: string;
  memberRole: string;
  title: string;
  content: string;
  date: string;
  region: string;
  status: 'pending' | 'reviewed';
  evidencePhoto?: string;
  evidenceCoords?: string;
  isSynced?: boolean;
}): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    const request = store.put({
      ...report,
      isSynced: report.isSynced || false,
      timestamp: new Date().toISOString()
    });
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

/**
 * Retrieves all cached field reports from IndexedDB.
 */
export async function getCachedFieldReports(): Promise<any[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    
    request.onsuccess = () => {
      resolve(request.result || []);
    };
    request.onerror = () => reject(request.error);
  });
}

/**
 * Deletes a cached field report from IndexedDB by ID.
 */
export async function deleteCachedFieldReport(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

/**
 * Clears the entire cached field reports store.
 */
export async function clearCachedFieldReports(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

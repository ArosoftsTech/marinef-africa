import { useState, useCallback, useEffect } from 'react';
import { isSupabaseAvailable, supabase } from '../../lib/supabase';
import { getMediasStorageUrl } from '../../lib/upload';

type Status = 'checking' | 'connected' | 'disconnected';

export default function SupabaseStorageBadge({
  themeMode,
}: {
  themeMode: 'dark' | 'light';
}) {
  const [status, setStatus] = useState<Status>('checking');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'idle' | 'success' | 'fail'>('idle');
  const [showTooltip, setShowTooltip] = useState(false);
  const t = themeMode;

  // Check connection on mount
  useEffect(() => {
    const ok = isSupabaseAvailable() && !!getMediasStorageUrl();
    setStatus(ok ? 'connected' : 'disconnected');
  }, []);

  const testConnection = useCallback(async () => {
    if (!isSupabaseAvailable()) {
      setTestResult('fail');
      setTimeout(() => setTestResult('idle'), 2000);
      return;
    }

    setTesting(true);
    setTestResult('idle');

    try {
      // Tenter de lister le bucket pour vérifier la connexion
      // (méthode fiable qui ne crée pas de fichiers)
      const { data, error } = await supabase.storage
        .from('medias')
        .list('', { limit: 1 });

      if (error) {
        // Si l'erreur est liée à l'authentification, vérifier la config
        setTestResult('fail');
        setStatus('disconnected');
      } else {
        setTestResult('success');
        setStatus('connected');
      }
    } catch {
      setTestResult('fail');
      setStatus('disconnected');
    } finally {
      setTesting(false);
      setTimeout(() => setTestResult('idle'), 3000);
    }
  }, []);

  const statusColor = status === 'connected' ? 'bg-emerald-500' : 'bg-red-500';
  const statusLabel = status === 'connected' ? 'Connecté' : 'Déconnecté';

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={testConnection}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        disabled={testing}
        className={`flex items-center gap-1.5 px-2 py-1 rounded text-[9px] font-mono font-bold cursor-pointer transition-all border ${
          t === 'light'
            ? 'bg-slate-100 border-slate-300 text-slate-700'
            : 'bg-white/5 border-white/10 text-gray-300'
        } hover:border-[#C9A84C]/50 ${testing ? 'opacity-60 pointer-events-none' : ''}`}
        title="Tester la connexion Supabase"
      >
        {/* Status dot */}
        <span
          className={`w-2 h-2 rounded-full ${statusColor} ${
            status === 'checking' ? 'animate-pulse' : ''
          } ${status === 'connected' ? 'animate-pulse' : ''}`}
        />

        {/* Bucket name */}
        <span>medias</span>

        {/* Upload test result */}
        {testing && <span className="text-[#C9A84C] animate-pulse">↻</span>}
        {testResult === 'success' && <span className="text-emerald-400">✓</span>}
        {testResult === 'fail' && <span className="text-red-400">✗</span>}
      </button>

      {/* Tooltip */}
      {showTooltip && !testing && (
        <div
          className={`absolute top-full left-0 mt-1.5 px-2.5 py-1.5 rounded-lg shadow-xl border text-[9px] font-mono whitespace-nowrap z-50 ${
            t === 'light'
              ? 'bg-white border-gray-200 text-slate-700'
              : 'bg-[#1e2f3f] border-[#3E5367] text-gray-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`w-1.5 h-1.5 rounded-full ${statusColor}`}
            />
            <span className="font-bold uppercase tracking-wider">
              {statusLabel}
            </span>
            <span className="text-gray-400">·</span>
            <span className="text-gray-400">5MB max</span>
            <span className="text-gray-400">·</span>
            <span className="text-[#C9A84C]">Cliquer pour tester</span>
          </div>
        </div>
      )}
    </div>
  );
}

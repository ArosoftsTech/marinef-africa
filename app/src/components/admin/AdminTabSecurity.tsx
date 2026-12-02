import { KeyRound, ShieldCheck, ShieldOff, QrCode, Check, X } from 'lucide-react';
import type { AdminState } from './useAdminState';

export default function AdminTabSecurity({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;
  const cardCls = `${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;
  const sectionTitleCls = `flex items-center gap-2 font-heading text-xs uppercase font-semibold pb-2 border-b ${t === 'light' ? 'text-indigo-900 border-gray-150' : 'text-[#C9A84C] border-white/5'}`;

  const verifiedFactor = s.mfaFactors.find(f => f.status === 'verified');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start animate-in duration-300" id="security-editor">
      {/* ─── Changement de mot de passe ─── */}
      <div className={`p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={sectionTitleCls}><KeyRound className="w-4 h-4" /> Mot de passe</div>
        <form onSubmit={s.handleChangePassword} className="space-y-3 text-xs font-sans">
          <div>
            <label className={labelCls}>Nouveau mot de passe</label>
            <input type="password" value={s.newPassword} onChange={e => s.setNewPassword(e.target.value)}
              className={inputCls} placeholder="Minimum 8 caractères" required minLength={8} autoComplete="new-password" />
          </div>
          <div>
            <label className={labelCls}>Confirmer le nouveau mot de passe</label>
            <input type="password" value={s.confirmPassword} onChange={e => s.setConfirmPassword(e.target.value)}
              className={inputCls} placeholder="Ressaisissez le mot de passe" required autoComplete="new-password" />
          </div>
          <button type="submit"
            className="w-full py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">
            Mettre à jour le mot de passe
          </button>
        </form>
      </div>

      {/* ─── Authentification à deux facteurs ─── */}
      <div className={`p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={sectionTitleCls}><ShieldCheck className="w-4 h-4" /> Authentification à deux facteurs (2FA)</div>

        {/* État actuel */}
        <div className={`p-3 rounded-lg text-xs font-sans flex items-center justify-between ${t === 'light' ? 'bg-slate-50' : 'bg-[#0d2134]'}`}>
          <span className={t === 'light' ? 'text-slate-700' : 'text-gray-300'}>
            {verifiedFactor ? '2FA active sur ce compte' : '2FA non activée'}
          </span>
          {verifiedFactor
            ? <Check className="w-4 h-4 text-emerald-500" />
            : <X className="w-4 h-4 text-gray-500" />}
        </div>

        {/* Flux d'enrôlement */}
        {s.mfaQrCode ? (
          <div className="space-y-3 text-xs font-sans">
            <p className={t === 'light' ? 'text-slate-600' : 'text-gray-400'}>
              1. Scannez ce QR code avec une application d'authentification (Google Authenticator, Authy…).
            </p>
            <div className="flex justify-center p-4 bg-white rounded-xl">
              {s.mfaQrCode.startsWith('data:') ? (
                <img src={s.mfaQrCode} alt="QR code 2FA" className="w-44 h-44" />
              ) : (
                <QrCode className="w-16 h-16 text-[#C9A84C]" />
              )}
            </div>
            {s.mfaSecret && (
              <p className={`text-[9px] font-mono break-all ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
                Clé manuelle : {s.mfaSecret}
              </p>
            )}
            <p className={t === 'light' ? 'text-slate-600' : 'text-gray-400'}>
              2. Saisissez le code à 6 chiffres généré par l'application :
            </p>
            <form onSubmit={s.confirmMfaEnroll} className="space-y-3">
              <input type="text" inputMode="numeric" maxLength={6} value={s.mfaVerifyCode}
                onChange={e => s.setMfaVerifyCode(e.target.value.replace(/\D/g, ''))}
                className={`${inputCls} text-center text-xl tracking-[0.4em] font-mono`} placeholder="000000" required />
              <div className="flex gap-2">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">
                  Activer la 2FA
                </button>
                <button type="button" onClick={s.cancelMfaEnroll}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>
                  Annuler
                </button>
              </div>
            </form>
          </div>
        ) : verifiedFactor ? (
          /* Facteur actif → proposer la désactivation */
          <div className="space-y-3 text-xs font-sans">
            {s.mfaFactors.filter(f => f.status === 'verified').map(f => (
              <div key={f.id} className={`p-3 rounded-lg flex items-center justify-between ${t === 'light' ? 'bg-slate-50' : 'bg-[#0d2134]'}`}>
                <div>
                  <p className={`font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>
                    {f.friendly_name || 'Application d\'authentification'}
                  </p>
                  <p className="text-[9px] font-mono text-gray-500">TOTP · activée</p>
                </div>
                <button onClick={() => s.handleUnenrollMfa(f)}
                  className="px-3 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-[10px] font-mono uppercase font-bold cursor-pointer hover:bg-red-500/20 flex items-center gap-1.5">
                  <ShieldOff className="w-3.5 h-3.5" /> Désactiver
                </button>
              </div>
            ))}
          </div>
        ) : (
          /* Pas de facteur → bouton d'activation */
          <div className="text-xs font-sans space-y-3">
            <p className={t === 'light' ? 'text-slate-600' : 'text-gray-400'}>
              Renforcez la sécurité de votre compte admin avec une seconde étape de vérification (TOTP).
            </p>
            <button onClick={s.startMfaEnroll} disabled={s.mfaEnrolling}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg disabled:opacity-50 disabled:cursor-wait">
              {s.mfaEnrolling ? 'Génération du QR code…' : 'Activer la 2FA'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

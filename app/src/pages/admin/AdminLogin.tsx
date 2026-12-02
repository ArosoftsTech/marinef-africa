import React, { useState } from 'react';
import { ShieldAlert, XCircle, Lock, Mail, KeyRound, ArrowLeft } from 'lucide-react';

interface AdminLoginProps {
  onLogin: (e: React.FormEvent) => void;
  adminUsername: string;
  setAdminUsername: (v: string) => void;
  adminPassword: string;
  setAdminPassword: (v: string) => void;
  loginError: string;
  /** MFA : défi en cours */
  pendingMfaChallengeId?: string | null;
  mfaCode?: string;
  setMfaCode?: (v: string) => void;
  onMfaVerify?: (e: React.FormEvent) => void;
  onCancelMfa?: () => void;
  /** Réinitialisation de mot de passe — retourne un message d'erreur ou null */
  onPasswordReset?: (email: string) => Promise<string | null>;
}

export default function AdminLogin({
  onLogin,
  adminUsername,
  setAdminUsername,
  adminPassword,
  setAdminPassword,
  loginError,
  pendingMfaChallengeId,
  mfaCode,
  setMfaCode,
  onMfaVerify,
  onCancelMfa,
  onPasswordReset,
}: AdminLoginProps) {
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState(adminUsername);
  const [forgotMessage, setForgotMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [forgotSending, setForgotSending] = useState(false);

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onPasswordReset) return;
    setForgotSending(true);
    setForgotMessage(null);
    const error = await onPasswordReset(forgotEmail);
    setForgotSending(false);
    if (error) {
      setForgotMessage({ type: 'error', text: error });
    } else {
      setForgotMessage({
        type: 'success',
        text: 'Email de réinitialisation envoyé. Vérifiez votre boîte de réception et suivez le lien pour définir un nouveau mot de passe.',
      });
    }
  };

  return (
    <div
      className="min-h-screen text-white flex items-center justify-center p-4 font-sans relative overflow-hidden"
      id="admin-login-screen"
    >
      {/* Full-screen background image */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'url(/admin-login-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />

      {/* Dark overlay with gradient */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-br from-[#0D2B45]/75 via-[#0D2B45]/55 to-[#1A4A6B]/65" />

      {/* Subtle dot pattern */}
      <div className="absolute inset-0 z-[2] opacity-[0.04] pointer-events-none bg-[radial-gradient(#C9A84C_1px,transparent_1px)] [background-size:20px_20px]" />

      {/* Login card — glassmorphism */}
      <div className="w-full max-w-md relative z-10 backdrop-blur-md bg-[#0D2B45]/35 border border-[#C9A84C]/35 rounded-2xl shadow-[0_8px_60px_rgba(0,0,0,0.4)] p-8 md:p-10">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3.5 bg-gradient-to-br from-[#C9A84C]/20 to-[#C9A84C]/5 rounded-full text-[#C9A84C] mb-4 border border-[#C9A84C]/30 shadow-lg shadow-[#C9A84C]/10">
            {pendingMfaChallengeId ? <KeyRound className="w-9 h-9" /> : <ShieldAlert className="w-9 h-9" />}
          </div>
          <h2 className="font-heading text-xl uppercase tracking-[0.15em] text-white font-bold">
            {pendingMfaChallengeId ? 'Vérification 2FA' : isForgotMode ? 'Mot de passe oublié' : 'Administration Centrale'}
          </h2>
          <p className="text-gray-300/80 text-xs mt-1.5 tracking-wide">
            {pendingMfaChallengeId
              ? 'Saisissez le code de votre application d\'authentification'
              : isForgotMode
                ? 'Recevez un lien de réinitialisation par email'
                : 'Secrétariat Global de la Marine Foundation · Abidjan'}
          </p>
          <div className="mt-3 mx-auto w-16 h-0.5 bg-gradient-to-r from-transparent via-[#C9A84C] to-transparent rounded-full" />
        </div>

        {/* ─── MFA challenge ─── */}
        {pendingMfaChallengeId ? (
          <form onSubmit={onMfaVerify} className="space-y-5">
            {loginError && (
              <div className="p-3.5 bg-amber-500/10 border border-amber-500/25 rounded-xl text-amber-300 text-xs flex items-center gap-2.5 backdrop-blur-sm">
                <KeyRound className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-300/90 mb-2 font-bold">
                Code à 6 chiffres
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                value={mfaCode || ''}
                onChange={(e) => setMfaCode?.(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 px-4 text-center text-2xl tracking-[0.5em] font-mono outline-none focus:border-[#C9A84C] focus:bg-white/10 focus:ring-1 focus:ring-[#C9A84C]/30 transition-all duration-300"
              />
            </div>
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-[0.2em] rounded-xl cursor-pointer hover:shadow-[0_4px_25px_rgba(201,168,76,0.4)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
              >
                Valider le code 🔐
              </button>
              <button
                type="button"
                onClick={onCancelMfa}
                className="w-full mt-3 py-2 text-gray-400 hover:text-white text-[10px] font-mono uppercase tracking-widest cursor-pointer transition-colors"
              >
                Annuler et revenir à la connexion
              </button>
            </div>
          </form>
        ) : isForgotMode ? (
          /* ─── Mot de passe oublié ─── */
          <form onSubmit={handleForgotSubmit} className="space-y-5">
            {forgotMessage && (
              <div className={`p-3.5 rounded-xl text-xs flex items-start gap-2.5 backdrop-blur-sm border ${
                forgotMessage.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                  : 'bg-red-500/10 border-red-500/25 text-red-400'
              }`}>
                {forgotMessage.type === 'success' ? <Mail className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{forgotMessage.text}</span>
              </div>
            )}
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-300/90 mb-2 font-bold">
                Adresse email admin
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C9A84C]/60" />
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="admin@marinefoundation.org"
                  className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#C9A84C] focus:bg-white/10 focus:ring-1 focus:ring-[#C9A84C]/30 transition-all duration-300 font-sans placeholder-gray-500"
                />
              </div>
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={forgotSending}
                className="w-full py-3.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-[0.2em] rounded-xl cursor-pointer hover:shadow-[0_4px_25px_rgba(201,168,76,0.4)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-wait"
              >
                {forgotSending ? 'Envoi en cours…' : 'Envoyer le lien de réinitialisation'}
              </button>
              <button
                type="button"
                onClick={() => { setIsForgotMode(false); setForgotMessage(null); }}
                className="w-full mt-3 py-2 text-gray-400 hover:text-white text-[10px] font-mono uppercase tracking-widest cursor-pointer transition-colors flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3 h-3" /> Retour à la connexion
              </button>
            </div>
          </form>
        ) : (
          /* ─── Connexion classique ─── */
          <>
            <form onSubmit={onLogin} className="space-y-5">
              {loginError && (
                <div className="p-3.5 bg-red-500/10 border border-red-500/25 rounded-xl text-red-400 text-xs flex items-center gap-2.5 backdrop-blur-sm">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-300/90 mb-2 font-bold">
                  Adresse email admin
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C9A84C]/60" />
                  <input
                    type="email"
                    required
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    placeholder="admin@marinefoundation.org"
                    className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#C9A84C] focus:bg-white/10 focus:ring-1 focus:ring-[#C9A84C]/30 transition-all duration-300 font-sans placeholder-gray-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-300/90 font-bold">
                    Mot de passe de sécurité
                  </label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C9A84C]/60" />
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#C9A84C] focus:bg-white/10 focus:ring-1 focus:ring-[#C9A84C]/30 transition-all duration-300 font-sans placeholder-gray-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-[0.2em] rounded-xl cursor-pointer hover:shadow-[0_4px_25px_rgba(201,168,76,0.4)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
                >
                  S'authentifier sur le HUB 🔒
                </button>
              </div>
            </form>

            {onPasswordReset && (
              <button
                type="button"
                onClick={() => { setIsForgotMode(true); setForgotMessage(null); }}
                className="w-full mt-4 text-center text-[10px] font-mono uppercase tracking-widest text-gray-400/80 hover:text-[#C9A84C] cursor-pointer transition-colors"
              >
                Mot de passe oublié ?
              </button>
            )}
          </>
        )}

        {/* Footer note */}
        <p className="text-center text-[9px] font-mono text-gray-400/60 mt-6 tracking-wide">
          Connexion sécurisée · Données chiffrées de bout en bout
        </p>
      </div>
    </div>
  );
}

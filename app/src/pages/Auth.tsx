import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';
import MaterialIcon from '../icons/MaterialIcon';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { Logo } from '../components/Logo';

interface AuthProps {
  setActiveView?: (view: string) => void;
}

export default function Auth({ setActiveView }: AuthProps) {
  const { login, signup, resetPassword } = useAuth();
  const { addToast } = useToast();

  // ─── Tabs ───────────────────────────────────────────
  const [tab, setTab] = useState<'login' | 'signup'>('login');

  // ─── Login form ─────────────────────────────────────
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // ─── Signup form ────────────────────────────────────
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // ─── Password reset ─────────────────────────────────
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  // ─── Handlers ───────────────────────────────────────
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return;
    setLoginLoading(true);
    const { error } = await login(loginEmail, loginPassword);
    setLoginLoading(false);
    if (error) {
      addToast('error', 'Connexion échouée', error);
    } else {
      addToast('success', 'Bienvenue !', 'Connexion réussie.');
      setActiveView?.('profile');
    }
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    if (!signupName || !signupEmail || !signupPassword) {
      addToast('error', 'Champs requis', 'Veuillez remplir tous les champs obligatoires.');
      return;
    }
    if (signupPassword !== signupConfirm) {
      addToast('error', 'Mots de passe différents', 'Les mots de passe ne correspondent pas.');
      return;
    }
    if (signupPassword.length < 6) {
      addToast('error', 'Mot de passe trop court', 'Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    setSignupLoading(true);
    const { error } = await signup(signupEmail, signupPassword, signupName);
    setSignupLoading(false);
    if (error) {
      addToast('error', 'Inscription échouée', error);
    } else {
      addToast('success', 'Compte créé !', 'Bienvenue dans la communauté Marine Foundation Africa.');
      if (setActiveView) {
        setTimeout(() => setActiveView('profile'), 500);
      }
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetLoading(true);
    const { error } = await resetPassword(resetEmail);
    setResetLoading(false);
    if (error) {
      addToast('error', 'Erreur', error);
    } else {
      setResetSent(true);
      addToast('success', 'Email envoyé', 'Consultez votre boîte de réception pour réinitialiser votre mot de passe.');
    }
  };

  return (
    <div className="min-h-full bg-gradient-to-br from-[#0D2B45] via-[#0b243b] to-[#1A4A6B] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]" />
      <div className="absolute top-0 left-0 w-64 h-64 bg-[#C9A84C]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#C9A84C]/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10"
      >
        {/* Back button */}
        {setActiveView && (
          <button
            onClick={() => setActiveView('home')}
            className="mb-4 flex items-center gap-2 text-gray-300 hover:text-[#C9A84C] transition-colors text-xs font-mono uppercase tracking-wider cursor-pointer"
          >
            <MaterialIcon icon="arrow_back" />
            <span>Accueil</span>
          </button>
        )}

        {/* Card */}
        <div className="backdrop-blur-md bg-[#0D2B45]/40 border border-[#C9A84C]/30 rounded-2xl shadow-[0_8px_60px_rgba(0,0,0,0.4)] overflow-hidden">
          {/* Header */}
          <div className="text-center pt-8 pb-4 px-8">
            <div className="flex justify-center mb-3">
              <div className="text-white">
                <Logo variant="symbol" className="h-12 w-auto" />
              </div>
            </div>
            <h2 className="font-heading text-lg uppercase tracking-[0.15em] text-white font-bold">
              {tab === 'login' ? 'Connexion Membre' : 'Créer un Compte'}
            </h2>
            <p className="text-gray-300/70 text-xs mt-1.5 font-sans">
              {tab === 'login'
                ? 'Accédez à votre espace personnel Marine Foundation'
                : 'Rejoignez la communauté pour suivre votre impact'}
            </p>
            <div className="mt-3 mx-auto w-16 h-0.5 bg-gradient-to-r from-transparent via-[#C9A84C] to-transparent rounded-full" />
          </div>

          {/* Tabs */}
          <div className="flex mx-8 mb-6 bg-[#0b1d2e]/60 rounded-xl p-1 border border-[#C9A84C]/15">
            <button
              onClick={() => { setTab('login'); setShowReset(false); setResetSent(false); }}
              className={`flex-1 py-2.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                tab === 'login'
                  ? 'bg-[#C9A84C] text-[#0D2B45] shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Connexion
            </button>
            <button
              onClick={() => { setTab('signup'); setShowReset(false); setResetSent(false); }}
              className={`flex-1 py-2.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                tab === 'signup'
                  ? 'bg-[#C9A84C] text-[#0D2B45] shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Inscription
            </button>
          </div>

          <div className="px-8 pb-8">
            <AnimatePresence mode="wait">
              {showReset ? (
                /* ── Password Reset ── */
                <motion.div
                  key="reset"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                >
                  {resetSent ? (
                    <div className="text-center py-8 space-y-4">
                      <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                        <MaterialIcon icon="check_circle" className="text-3xl" />
                      </div>
                      <h3 className="text-white font-heading text-sm uppercase tracking-wider">Email envoyé</h3>
                      <p className="text-gray-300 text-xs font-sans leading-relaxed">
                        Si un compte existe pour <strong className="text-[#C9A84C]">{resetEmail}</strong>, vous recevrez un lien de réinitialisation.
                      </p>
                      <button
                        onClick={() => { setShowReset(false); setResetSent(false); }}
                        className="text-[#C9A84C] text-xs font-mono hover:underline cursor-pointer"
                      >
                        Retour à la connexion
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleResetPassword} className="space-y-4">
                      <div className="text-center mb-4">
                        <p className="text-gray-300 text-xs font-sans">Entrez votre email pour recevoir un lien de réinitialisation.</p>
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-300/80 mb-2 font-bold">
                          Adresse email
                        </label>
                        <div className="relative">
                          <MaterialIcon icon="mail" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C9A84C]/60" />
                          <input
                            type="email"
                            required
                            value={resetEmail}
                            onChange={(e) => setResetEmail(e.target.value)}
                            placeholder="vous@email.com"
                            className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#C9A84C] focus:bg-white/10 transition-all font-sans placeholder-gray-500"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={resetLoading}
                        className="w-full py-3 bg-[#C9A84C] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-widest rounded-xl hover:shadow-[0_4px_25px_rgba(201,168,76,0.4)] transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                      >
                        {resetLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                        <span>Envoyer le lien</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowReset(false)}
                        className="w-full text-gray-400 text-[10px] font-mono hover:text-white transition-colors cursor-pointer"
                      >
                        Retour à la connexion
                      </button>
                    </form>
                  )}
                </motion.div>
              ) : tab === 'login' ? (
                /* ── Login Form ── */
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleLogin}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-300/80 mb-2 font-bold">
                      Adresse email
                    </label>
                    <div className="relative">
                      <MaterialIcon icon="mail" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C9A84C]/60" />
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="vous@email.com"
                        className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#C9A84C] focus:bg-white/10 transition-all font-sans placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-300/80 font-bold">
                        Mot de passe
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowReset(true)}
                        className="text-[#C9A84C]/70 hover:text-[#C9A84C] text-[9px] font-mono transition-colors cursor-pointer"
                      >
                        Mot de passe oublié ?
                      </button>
                    </div>
                    <div className="relative">
                      <MaterialIcon icon="lock" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C9A84C]/60" />
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 pl-11 pr-11 text-sm outline-none focus:border-[#C9A84C] focus:bg-white/10 transition-all font-sans placeholder-gray-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {showLoginPassword ? <MaterialIcon icon="visibility_off" /> : <MaterialIcon icon="visibility" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-3.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-widest rounded-xl hover:shadow-[0_4px_25px_rgba(201,168,76,0.4)] transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {loginLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <MaterialIcon icon="verified" />
                    )}
                    <span>Se connecter</span>
                  </button>
                </motion.form>
              ) : (
                /* ── Signup Form ── */
                <motion.form
                  key="signup"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSignup}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-300/80 mb-2 font-bold">
                      Nom complet *
                    </label>
                    <div className="relative">
                      <MaterialIcon icon="person" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C9A84C]/60" />
                      <input
                        type="text"
                        required
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        placeholder="Ex: Kouamé Affoué"
                        className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#C9A84C] focus:bg-white/10 transition-all font-sans placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-300/80 mb-2 font-bold">
                      Adresse email *
                    </label>
                    <div className="relative">
                      <MaterialIcon icon="mail" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C9A84C]/60" />
                      <input
                        type="email"
                        required
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="vous@email.com"
                        className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#C9A84C] focus:bg-white/10 transition-all font-sans placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-300/80 mb-2 font-bold">
                        Mot de passe *
                      </label>
                      <div className="relative">
                        <MaterialIcon icon="lock" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C9A84C]/60" />
                        <input
                          type={showSignupPassword ? 'text' : 'password'}
                          required
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          placeholder="Min. 6 car."
                          className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 pl-10 pr-3 text-xs outline-none focus:border-[#C9A84C] focus:bg-white/10 transition-all font-sans placeholder-gray-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-300/80 mb-2 font-bold">
                        Confirmer *
                      </label>
                      <div className="relative">
                        <MaterialIcon icon="lock" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C9A84C]/60" />
                        <input
                          type={showSignupPassword ? 'text' : 'password'}
                          required
                          value={signupConfirm}
                          onChange={(e) => setSignupConfirm(e.target.value)}
                          placeholder="Répéter"
                          className="w-full bg-white/5 text-white border border-white/15 rounded-xl py-3 pl-10 pr-3 text-xs outline-none focus:border-[#C9A84C] focus:bg-white/10 transition-all font-sans placeholder-gray-500"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowSignupPassword(!showSignupPassword)}
                    className="flex items-center gap-1.5 text-gray-400 text-[9px] font-mono hover:text-white transition-colors cursor-pointer"
                  >
                    {showSignupPassword ? <MaterialIcon icon="visibility_off" /> : <MaterialIcon icon="visibility" />}
                    <span>{showSignupPassword ? 'Masquer' : 'Afficher'} les mots de passe</span>
                  </button>

                  <div className="bg-[#C9A84C]/10 p-3 rounded-xl border border-[#C9A84C]/20 text-[10px] text-gray-300 font-sans leading-relaxed flex items-start gap-2">
                    <MaterialIcon icon="warning" className="text-[#C9A84C] shrink-0 mt-0.5" />
                    <span>
                      En créant un compte, vous rejoignez la communauté Marine Foundation Africa.
                      Vous pourrez suivre vos dons, commenter les articles et accéder à votre historique d'engagement.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={signupLoading}
                    className="w-full py-3.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-widest rounded-xl hover:shadow-[0_4px_25px_rgba(201,168,76,0.4)] transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {signupLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <MaterialIcon icon="favorite" />
                    )}
                    <span>Rejoindre la communauté</span>
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-[9px] font-mono text-gray-500 mt-6 tracking-wide">
          Connexion sécurisée · Données chiffrées · Marine Foundation Africa
        </p>
      </motion.div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Shield, ExternalLink, ArrowLeft, Loader2, AlertTriangle, SearchX, QrCode, Ban, Clock } from 'lucide-react';
import { apiGet } from '../lib/api';
import { supabase, isSupabaseAvailable, MEMBER_ROLE_LABELS, type MemberRole } from '../lib/supabase';
import MemberPublicCard, { type PublicMemberData } from '../components/MemberPublicCard';
import { logQrEvent } from '../lib/qrUtils';

interface PublicProfileProps {
  cardId: string;
  setActiveView?: (view: string) => void;
}

type ProfileState =
  | { type: 'loading' }
  | { type: 'found'; data: PublicMemberData }
  | { type: 'not_found' }
  | { type: 'inactive'; memberName?: string }
  | { type: 'suspended'; memberName?: string }
  | { type: 'pending' }
  | { type: 'error'; message: string };

/**
 * Messages d'état pour chaque cas d'erreur / restriction d'accès.
 * Couvre les anciens états (revoked, expired) et les nouveaux
 * états issus de la table `members` (inactif, suspendu, en_attente).
 */
const STATUS_MESSAGES: Record<string, { title: string; description: string; icon: typeof Shield }> = {
  revoked: {
    title: 'Carte Désactivée',
    description: "Cette carte d'identification a été désactivée. Veuillez contacter l'administration pour plus d'informations.",
    icon: AlertTriangle,
  },
  expired: {
    title: 'Carte Expirée',
    description: "Cette carte d'identification a expiré. Le titulaire doit renouveler son adhésion auprès de l'administration.",
    icon: AlertTriangle,
  },
  suspendu: {
    title: 'Compte Suspendu',
    description: 'Ce profil membre est temporairement suspendu. Veuillez contacter l\'administration de Marine Foundation Africa.',
    icon: Ban,
  },
  inactif: {
    title: 'Membre Inactif',
    description: 'Ce profil membre n\'est plus actif. Pour toute information, contactez l\'administration centrale.',
    icon: Clock,
  },
  en_attente: {
    title: 'Profil en Attente de Validation',
    description: 'Ce profil n\'a pas encore été validé par l\'administration. Revenez ultérieurement.',
    icon: Clock,
  },
};

export default function PublicProfile({ cardId, setActiveView }: PublicProfileProps) {
  const [state, setState] = useState<ProfileState>({ type: 'loading' });

  useEffect(() => {
    if (!cardId) {
      setState({ type: 'error', message: 'Identifiant de carte manquant' });
      return;
    }

    let cancelled = false;

    async function fetchProfile() {
      // ── Stratégie 1 : QR token de la nouvelle table `members` (via RPC) ──
      if (isSupabaseAvailable()) {
        try {
          const { data: memberRows, error: rpcError } = await supabase.rpc(
            'verify_member_by_qr_token',
            { p_token: cardId }
          );

          if (!rpcError && memberRows && memberRows.length > 0) {
            if (cancelled) return;
            const m = memberRows[0];

            // Gérer les états restrictifs
            if (m.status === 'inactif') {
              setState({ type: 'inactive', memberName: `${m.first_name} ${m.last_name}` });
              return;
            }
            if (m.status === 'suspendu') {
              setState({ type: 'suspended', memberName: `${m.first_name} ${m.last_name}` });
              return;
            }
            if (m.status === 'en_attente') {
              setState({ type: 'pending' });
              return;
            }

            // Carte expirée — on l'affiche quand même avec le statut expired
            const isCardExpired = m.is_card_expired === true;
            const profileStatus: 'active' | 'expired' | 'revoked' = isCardExpired ? 'expired' : 'active';

            setState({
              type: 'found',
              data: {
                id: m.id,
                cardNumber: m.member_card_number || '—',
                memberName: `${m.first_name} ${m.last_name}`,
                memberRole: m.role,
                roleLabel: MEMBER_ROLE_LABELS[m.role as MemberRole] || m.role,
                photoUrl: m.photo_url || '',
                validFrom: m.card_issued_at || '',
                validUntil: m.card_expires_at || '',
                status: profileStatus,
                isExpired: isCardExpired,
                notes: '',
                // Métadonnées de rôle publiques (sans email/téléphone)
                roleMetadata: m.public_role_metadata || {},
                country: m.country || '',
                city: m.city || '',
              },
            });
            return;
          }
        } catch (rpcErr) {
          // RPC non disponible ou token non trouvé dans `members` → continuer avec les fallbacks
          console.debug('[PublicProfile] RPC verify_member_by_qr_token non résolu, essai des fallbacks...', rpcErr);
        }
      }

      // ── Stratégie 2 : API REST (anciens cards) ────────────────────────
      try {
        const data = await apiGet(`/api/public/profile/${encodeURIComponent(cardId)}`);
        if (cancelled) return;

        if (data && !data.error) {
          logQrEvent(cardId, 'scan');
          setState({ type: 'found', data: data as PublicMemberData });
          return;
        }
      } catch {
        // Silencieux — on continue vers le fallback local
      }

      if (cancelled) return;
      logQrEvent(cardId, 'scan');

      // ── Stratégie 3 : Fallback localStorage (mode hors-ligne) ─────────
      try {
        const cards = JSON.parse(localStorage.getItem('mfg_member_cards') || '[]');
        const card = cards.find((c: any) => c.id === cardId);
        if (card) {
          const isExpired = card.validUntil && new Date(card.validUntil) < new Date();
          const profileStatus = isExpired ? 'expired' : card.status;
          setState({
            type: 'found',
            data: {
              id: card.id,
              cardNumber: card.cardNumber,
              memberName: card.memberName,
              memberRole: card.memberRole,
              roleLabel: getRoleLabel(card.memberRole),
              photoUrl: card.photoUrl || '',
              validFrom: card.validFrom || '',
              validUntil: card.validUntil || '',
              status: profileStatus,
              isExpired: !!isExpired,
              notes: card.notes || '',
            },
          });
          return;
        }
      } catch {}

      setState({ type: 'not_found' });
    }

    fetchProfile();
    return () => { cancelled = true; };
  }, [cardId]);

  // ─── Rendu de l'état loading ───
  if (state.type === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] flex items-center justify-center p-4">
        <div className="text-center text-white">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-[#C9A84C]" />
          <p className="text-sm font-mono text-gray-300">Vérification de la carte...</p>
        </div>
      </div>
    );
  }

  // ─── Rendu de l'état "non trouvé" ───
  if (state.type === 'not_found') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-6 border border-amber-500/20">
            <SearchX className="w-10 h-10 text-amber-400" />
          </div>
          <h2 className="font-heading text-2xl text-white font-bold uppercase tracking-wider mb-3">
            Profil Introuvable
          </h2>
          <p className="text-gray-300 text-sm leading-relaxed mb-6">
            Aucun profil associé à cette carte. Vérifiez que le QR code est valide ou contactez
            l'administration de Marine Foundation Africa.
          </p>
          <button
            onClick={() => setActiveView?.('home')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A84C] text-[#0D2B45] rounded-xl font-mono text-xs font-bold uppercase tracking-wider hover:shadow-lg transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l'accueil
          </button>
        </motion.div>
      </div>
    );
  }

  // ─── Rendu des états suspendus / inactifs ───
  if (state.type === 'suspended' || state.type === 'inactive' || state.type === 'pending') {
    const statusKey = state.type === 'suspended' ? 'suspendu' : state.type === 'inactive' ? 'inactif' : 'en_attente';
    const info = STATUS_MESSAGES[statusKey];
    const InfoIcon = info.icon;
    const isSuspended = state.type === 'suspended';

    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-8"
        >
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border ${
            isSuspended ? 'bg-rose-500/10 border-rose-500/20' : 'bg-amber-500/10 border-amber-500/20'
          }`}>
            <InfoIcon className={`w-10 h-10 ${
              isSuspended ? 'text-rose-400' : 'text-amber-400'
            }`} />
          </div>
          {'memberName' in state && state.memberName && (
            <p className="text-[#C9A84C] text-xs font-mono uppercase tracking-widest mb-2">
              {state.memberName}
            </p>
          )}
          <h2 className="font-heading text-2xl text-white font-bold uppercase tracking-wider mb-3">
            {info.title}
          </h2>
          <p className="text-gray-300 text-sm leading-relaxed mb-6">
            {info.description}
          </p>
          <button
            onClick={() => setActiveView?.('home')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A84C] text-[#0D2B45] rounded-xl font-mono text-xs font-bold uppercase tracking-wider hover:shadow-lg transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l'accueil
          </button>
        </motion.div>
      </div>
    );
  }

  // ─── Carte trouvée — si le type n'est pas 'found', on ne rend rien
  // (les cas loading / not_found / error / suspended / inactive / pending sont déjà gérés ci-dessus)
  if (state.type !== 'found') return null;

  const member = state.data;
  const statusInfo = STATUS_MESSAGES[member.status];
  const isUnavailable = member.status === 'revoked';

  return (
    <div className="min-h-full bg-[#FAF9F5]">
      {/* Hero band */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-10 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]" />
        <div className="max-w-2xl mx-auto relative z-10">
          <div className="w-12 h-12 rounded-full bg-[#C9A84C]/15 border border-[#C9A84C]/30 flex items-center justify-center mx-auto mb-4">
            <QrCode className="w-6 h-6 text-[#C9A84C]" />
          </div>
          <h1 className="font-heading text-2xl md:text-3xl text-white uppercase tracking-wider font-bold">
            Profil Public
          </h1>
          <p className="text-gray-400 text-xs mt-2 font-mono">
            Identité vérifiée · Marine Foundation Africa
          </p>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4" />
        </div>
      </section>

      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Carte désactivée / expirée — message d'avertissement */}
        {statusInfo && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-xl border flex items-start gap-3 ${
              member.status === 'revoked'
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-700'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-700'
            }`}
          >
            <statusInfo.icon className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm">{statusInfo.title}</h3>
              <p className="text-xs mt-1 opacity-80">{statusInfo.description}</p>
            </div>
          </motion.div>
        )}

        {/* Carte expirée — on affiche quand même le profil */}
        {member.status === 'expired' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <MemberPublicCard
              member={member}
              compact
              showRoleMetadata={!!(member.roleMetadata && Object.keys(member.roleMetadata).length > 0)}
            />
          </motion.div>
        )}

        {/* Carte active — affichage complet */}
        {member.status === 'active' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <MemberPublicCard
              member={member}
              showRoleMetadata={!!(member.roleMetadata && Object.keys(member.roleMetadata).length > 0)}
            />

            {/* Légitimité */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#0D2B45] uppercase tracking-wider">
                    Identité Vérifiée
                  </h3>
                  <p className="text-[10px] text-gray-400 font-mono">
                    Membre en règle de Marine Foundation Africa
                  </p>
                </div>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                Ce profil a été généré à partir du scan d'une carte d'identification officielle
                délivrée par Marine Foundation Africa. Les informations ci-dessus sont vérifiées
                et certifiées par l'administration centrale.
              </p>
            </motion.div>
          </motion.div>
        )}

        {/* Carte révoquée — on n'affiche PAS le profil */}
        {isUnavailable && (
          <div className="text-center mt-8">
            <button
              onClick={() => setActiveView?.('home')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A84C] text-[#0D2B45] rounded-xl font-mono text-xs font-bold uppercase tracking-wider hover:shadow-lg transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour à l'accueil
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center">
          <a
            href="https://marinef-africa.org"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[10px] font-mono text-gray-400 hover:text-[#C9A84C] transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            Marine Foundation Africa
          </a>
        </div>
      </div>
    </div>
  );
}

function getRoleLabel(role: string): string {
  switch (role) {
    case 'moderator': return 'Modérateur';
    case 'agent': return 'Agent de Terrain';
    case 'member': return 'Membre ONG';
    case 'cooperative': return 'Coopérative';
    case 'president': return 'Président';
    case 'leadership': return 'Direction';
    case 'investigator': return 'Enquêteur Certifié';
    case 'diplomate': return 'Diplomate';
    case 'representant_region': return 'Représentant Régional';
    default: return role;
  }
}

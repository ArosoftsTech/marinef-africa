import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bitcoin,
  CheckCircle,
  Clock,
  Copy,
  ExternalLink,
  Home,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useSEO } from '../hooks/useSEO';
import { logger } from '../lib/logger';
import {
  DonationStatus,
  DonationStatusResponse,
  formatMoney,
  getDonationStatus,
} from '../lib/payments';
import '../styles/donate.css';

interface DonateThankYouProps {
  cancelled?: boolean;
}

interface DonationLink {
  donationId: string;
  provider: string;
  sessionId: string;
}

const POLL_INTERVAL_MS = 6000;
const TERMINAL_STATUSES: DonationStatus[] = [
  'succeeded',
  'failed',
  'cancelled',
  'refunded',
  'disputed',
  'expired',
];

const STATUS_TEXT: Record<DonationStatus, string> = {
  pending: 'En attente',
  processing: 'En cours',
  succeeded: 'Confirmé',
  failed: 'Échec',
  cancelled: 'Annulé',
  refunded: 'Remboursé',
  disputed: 'Litige',
  expired: 'Expiré',
};

function readDonationLink(): DonationLink {
  const hash = window.location.hash.replace(/^#/, '');
  const queryIndex = hash.indexOf('?');
  const hashQuery = queryIndex >= 0 ? hash.slice(queryIndex + 1) : '';
  const params = new URLSearchParams(hashQuery || window.location.search);
  return {
    donationId: params.get('donation_id')?.trim() || '',
    provider: params.get('provider')?.trim().toLowerCase() || '',
    sessionId: params.get('session_id')?.trim() || '',
  };
}

function goToDonate() {
  window.location.hash = 'donate';
}

function goToHome() {
  window.location.hash = 'home';
}

function useNoIndex() {
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    const previous = meta.getAttribute('content');
    meta.setAttribute('content', 'noindex, nofollow');
    return () => {
      if (previous) meta?.setAttribute('content', previous);
      else meta?.remove();
    };
  }, []);
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button type="button" className="donate-copy" onClick={handleCopy}>
      <Copy size={16} aria-hidden="true" />
      {copied ? 'Copié' : `Copier ${label}`}
    </button>
  );
}

function statusIcon(status: DonationStatus) {
  if (status === 'succeeded') {
    return (
      <div className="donate-status-icon donate-status-icon--success">
        <CheckCircle size={36} aria-hidden="true" />
      </div>
    );
  }
  if (status === 'failed' || status === 'cancelled' || status === 'refunded' || status === 'disputed' || status === 'expired') {
    return (
      <div className="donate-status-icon donate-status-icon--danger">
        <AlertCircle size={36} aria-hidden="true" />
      </div>
    );
  }
  return (
    <div className="donate-status-icon donate-status-icon--pending">
      <Loader2 className="donate-spinner" size={36} aria-hidden="true" />
    </div>
  );
}

export default function DonateThankYou({ cancelled = false }: DonateThankYouProps) {
  useSEO({
    title: cancelled ? 'Paiement annulé' : 'Suivi de votre contribution',
    description: 'Suivi et confirmation de votre contribution à Marine Foundation Africa.',
  });
  useNoIndex();

  const link = useMemo(readDonationLink, []);
  const [donation, setDonation] = useState<DonationStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [qrCode, setQrCode] = useState('');
  const [now, setNow] = useState(Date.now());

  const activeRef = useRef(true);

  const loadStatus = useCallback(async (): Promise<DonationStatusResponse | null> => {
    if (!link.donationId) return null;
    try {
      const data = await getDonationStatus(link.donationId);
      if (!activeRef.current) return null;
      setDonation(data);
      setError('');
      return data;
    } catch (err) {
      if (!activeRef.current) return null;
      logger.error('[DonateThankYou] Consultation du don impossible:', err);
      setError(err instanceof Error ? err.message : 'Le statut du don est indisponible.');
      return null;
    } finally {
      if (activeRef.current) setLoading(false);
    }
  }, [link.donationId]);

  // Interrogation du statut tant qu'il n'est pas terminal (uniquement nowpayments/crypto).
  useEffect(() => {
    activeRef.current = true;
    if (!link.donationId) {
      setLoading(false);
      return undefined;
    }

    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelledEffect = false;

    const tick = async () => {
      const data = await loadStatus();
      if (cancelledEffect || !data) return;

      const terminal = TERMINAL_STATUSES.includes(data.status);
      if (!terminal && !cancelled) {
        timer = setTimeout(tick, POLL_INTERVAL_MS);
      }
    };

    tick();

    return () => {
      cancelledEffect = true;
      activeRef.current = false;
      if (timer) clearTimeout(timer);
    };
  }, [link.donationId, loadStatus, refreshKey, cancelled]);

  // Compte à rebours crypto.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // QR code de l'adresse de dépôt crypto.
  useEffect(() => {
    const address = donation?.crypto_address;
    if (!address) {
      setQrCode('');
      return undefined;
    }

    let active = true;
    QRCode.toDataURL(address, { margin: 1, width: 240, errorCorrectionLevel: 'M' })
      .then((url) => {
        if (active) setQrCode(url);
      })
      .catch((err) => {
        logger.error('[DonateThankYou] QR code impossible:', err);
      });
    return () => {
      active = false;
    };
  }, [donation?.crypto_address]);

  const displayStatus: DonationStatus = useMemo(() => {
    if (donation?.status === 'succeeded') return 'succeeded';
    if (cancelled) {
      return donation && ['failed', 'refunded', 'disputed'].includes(donation.status)
        ? donation.status
        : 'cancelled';
    }
    return donation?.status || 'pending';
  }, [donation, cancelled]);

  const reference = donation?.receipt_number || '';
  const isTest = Boolean(donation?.is_test);

  const timeLeft = useMemo(() => {
    if (!donation?.expires_at) return null;
    const diff = new Date(donation.expires_at).getTime() - now;
    if (!Number.isFinite(diff)) return null;
    return Math.max(0, diff);
  }, [donation?.expires_at, now]);

  const countdownLabel = useMemo(() => {
    if (timeLeft === null) return '';
    if (timeLeft <= 0) return 'Délai dépassé';
    const totalSeconds = Math.floor(timeLeft / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }, [timeLeft]);

  const refresh = () => {
    setError('');
    setRefreshKey((key) => key + 1);
  };

  if (!link.donationId) {
    return (
      <div className="donate-page">
        <div className="donate-shell">
          <div className="donate-card donate-status">
            {statusIcon('failed')}
            <h1 className="donate-status-title">Lien de suivi incomplet</h1>
            <p className="donate-status-text">
              Aucun identifiant de don n'est présent dans cette adresse. Si vous
              venez d'effectuer un paiement, utilisez le lien reçu ou recommencez
              depuis la page de don.
            </p>
            <div className="donate-status-actions">
              <button type="button" className="donate-btn donate-btn--primary" onClick={goToDonate}>
                <ArrowLeft size={18} aria-hidden="true" />
                Revenir au formulaire
              </button>
              <button type="button" className="donate-btn donate-btn--ghost" onClick={goToHome}>
                <Home size={18} aria-hidden="true" />
                Accueil
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading || confirming) {
    return (
      <div className="donate-page">
        <div className="donate-shell">
          <div className="donate-card donate-status" aria-live="polite">
            {statusIcon('pending')}
            <h1 className="donate-status-title">
              {confirming ? 'Confirmation du paiement…' : 'Vérification du don…'}
            </h1>
            <p className="donate-status-text">
              Nous interrogeons NOWPayments. Ne fermez pas cette page
              tant que le statut n'est pas affiché.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (displayStatus === 'succeeded') {
    return (
      <div className="donate-page">
        <div className="donate-shell">
          <div className="donate-card donate-status">
            {statusIcon('succeeded')}
            <h1 className="donate-status-title">Merci</h1>
            <p className="donate-status-text">
              Votre paiement en cryptomonnaies a été confirmé par NOWPayments. Le don est
              enregistré{isTest ? ' comme don de test et ne sera pas publié dans les statistiques' : ''}.
            </p>

            {donation && (
              <dl className="donate-summary" style={{ width: '100%', maxWidth: 520, textAlign: 'left' }}>
                <div className="donate-summary-row">
                  <dt>Montant confirmé</dt>
                  <dd className="notranslate">{formatMoney(donation.amount, donation.currency)}</dd>
                </div>
                {reference && (
                  <div className="donate-summary-row">
                    <dt>Référence</dt>
                    <dd className="donate-technical notranslate">{reference}</dd>
                  </div>
                )}
                <div className="donate-summary-row">
                  <dt>Cryptomonnaie</dt>
                  <dd>{donation.crypto_currency || donation.currency}</dd>
                </div>
                {donation.crypto_network && (
                  <div className="donate-summary-row">
                    <dt>Réseau</dt>
                    <dd>{donation.crypto_network}</dd>
                  </div>
                )}
                {donation.crypto_address && (
                  <div className="donate-summary-row">
                    <dt>Adresse de dépôt</dt>
                    <dd className="donate-technical notranslate">{donation.crypto_address}</dd>
                  </div>
                )}
                <div className="donate-summary-row">
                  <dt>Statut</dt>
                  <dd>{'Confirmé'}</dd>
                </div>
              </dl>
            )}

            <p className="donate-help">
              Conservez la référence de votre don. Pour toute question, utilisez la
              page Contact.
            </p>

            <div className="donate-status-actions">
              <button type="button" className="donate-btn donate-btn--primary" onClick={goToDonate}>
                Faire un autre don
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button type="button" className="donate-btn donate-btn--ghost" onClick={goToHome}>
                <Home size={18} aria-hidden="true" />
                Accueil
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (displayStatus === 'failed' || displayStatus === 'cancelled') {
    return (
      <div className="donate-page">
        <div className="donate-shell">
          <div className="donate-card donate-status">
            {statusIcon(displayStatus)}
            <h1 className="donate-status-title">
              {displayStatus === 'cancelled' ? 'Paiement annulé' : 'Paiement non confirmé'}
            </h1>
            <p className="donate-status-text">
              {displayStatus === 'cancelled'
                ? "Cette tentative a été annulée ou a expiré. Aucun paiement n'a été confirmé pour ce don."
                : "NOWPayments n'a pas confirmé le paiement. Aucun statut de réussite n'a été reçu par la fondation."}
            </p>
            {donation && (
              <dl className="donate-summary" style={{ width: '100%', maxWidth: 520, textAlign: 'left' }}>
                <div className="donate-summary-row">
                  <dt>Montant</dt>
                  <dd className="notranslate">{formatMoney(donation.amount, donation.currency)}</dd>
                </div>
                {reference && (
                  <div className="donate-summary-row">
                    <dt>Référence</dt>
                    <dd className="donate-technical notranslate">{reference}</dd>
                  </div>
                )}
              </dl>
            )}
            {error && (
              <div className="donate-alert donate-alert--error" role="alert">
                <AlertCircle size={20} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            <div className="donate-status-actions">
              <button type="button" className="donate-btn donate-btn--primary" onClick={goToDonate}>
                Réessayer
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button type="button" className="donate-btn donate-btn--ghost" onClick={refresh}>
                <RefreshCw size={18} aria-hidden="true" />
                Actualiser le statut
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (displayStatus === 'refunded' || displayStatus === 'disputed') {
    return (
      <div className="donate-page">
        <div className="donate-shell">
          <div className="donate-card donate-status">
            {statusIcon(displayStatus)}
            <h1 className="donate-status-title">
              {displayStatus === 'refunded' ? 'Don remboursé' : 'Litige en cours'}
            </h1>
            <p className="donate-status-text">
              {displayStatus === 'refunded'
                ? "Ce don a été remboursé par NOWPayments. Il n'est plus compté comme contribution confirmée."
                : "Un litige a été ouvert sur ce paiement. La fondation doit le traiter avec NOWPayments avant toute conclusion."}
            </p>
            <div className="donate-status-actions">
              <button type="button" className="donate-btn donate-btn--ghost" onClick={refresh}>
                <RefreshCw size={18} aria-hidden="true" />
                Actualiser
              </button>
              <a className="donate-btn donate-btn--primary" href="#contact">
                Contacter la fondation
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // En attente : crypto (nowpayments)
  const isCrypto = donation?.payment_method === 'nowpayments' || donation?.payment_method === 'crypto';

  return (
    <div className="donate-page">
      <div className="donate-shell">
        <div className="donate-card donate-status" style={{ maxWidth: 860 }} aria-live="polite">
          {statusIcon(displayStatus)}
          <h1 className="donate-status-title">
            {isCrypto
              ? 'Paiement en attente de réception'
              : 'Paiement en cours de confirmation'}
          </h1>
          <p className="donate-status-text">
            {isCrypto
              ? "Envoyez le montant exact à l'adresse indiquée. La fondation ne confirme le don qu'après réception effective sur la blockchain."
              : "Le prestataire n'a pas encore renvoyé de confirmation définitive. Cette page s'actualise automatiquement."}
          </p>

          {error && (
            <div className="donate-alert donate-alert--error" role="alert" style={{ width: '100%', textAlign: 'left' }}>
              <AlertCircle size={20} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {donation && (
            <dl className="donate-summary" style={{ width: '100%', maxWidth: 620, textAlign: 'left' }}>
              <div className="donate-summary-row">
                <dt>Montant</dt>
                <dd className="notranslate">{formatMoney(donation.amount, donation.currency)}</dd>
              </div>
              <div className="donate-summary-row">
                <dt>Moyen</dt>
                <dd>Cryptomonnaies (NOWPayments)</dd>
              </div>
              <div className="donate-summary-row">
                <dt>Statut</dt>
                <dd>{STATUS_TEXT[donation.status]}</dd>
              </div>
              {reference && (
                <div className="donate-summary-row">
                  <dt>Référence à indiquer</dt>
                  <dd className="donate-technical notranslate">{reference}</dd>
                </div>
              )}
              {isTest && (
                <div className="donate-summary-row">
                  <dt>Mode</dt>
                  <dd>Don de test — non publié</dd>
                </div>
              )}
            </dl>
          )}

          {isCrypto && donation?.crypto_address && (
            <section
              className="donate-card donate-card--soft"
              style={{ width: '100%', maxWidth: 620, textAlign: 'left', boxShadow: 'none' }}
              aria-labelledby="donate-crypto-title"
            >
              <h2 className="donate-card-title" id="donate-crypto-title">
                <Bitcoin size={20} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginRight: 8 }} />
                Paiement en {donation.crypto_currency || donation.currency}
              </h2>

              <div className="donate-qr">
                {qrCode ? (
                  <img src={qrCode} alt={`QR code de l'adresse de dépôt ${donation.crypto_currency || ''}`} width={240} height={240} />
                ) : (
                  <div className="donate-skeleton" style={{ width: 220, height: 220 }} aria-label="Génération du QR code" />
                )}
                <p className="donate-help" style={{ textAlign: 'center' }}>
                  Scannez ou copiez l'adresse ci-dessous.
                </p>
              </div>

              <dl className="donate-bank" style={{ marginTop: 16 }}>
                {donation.amount_crypto != null && (
                  <div className="donate-bank-row">
                    <dt>Montant exact à envoyer</dt>
                    <dd className="notranslate">
                      {donation.amount_crypto} {donation.crypto_currency || ''}
                    </dd>
                  </div>
                )}
                <div className="donate-bank-row">
                  <dt>Adresse de dépôt</dt>
                  <dd className="notranslate">
                    {donation.crypto_address}
                    <br />
                    <CopyButton value={donation.crypto_address} label="l'adresse" />
                  </dd>
                </div>
                {donation.crypto_network && (
                  <div className="donate-bank-row">
                    <dt>Réseau</dt>
                    <dd className="notranslate">{donation.crypto_network}</dd>
                  </div>
                )}
                {donation.expires_at && (
                  <div className="donate-bank-row">
                    <dt>Délai restant</dt>
                    <dd>
                      <Clock size={16} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
                      <span className="donate-countdown notranslate">{countdownLabel}</span>
                    </dd>
                  </div>
                )}
              </dl>

              {donation.payment_url && (
                <a
                  className="donate-btn donate-btn--ghost"
                  href={donation.payment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ marginTop: 12 }}
                >
                  Ouvrir la page de paiement NOWPayments
                  <ExternalLink size={18} aria-hidden="true" />
                </a>
              )}
            </section>
          )}

          <p className="donate-help">
            {isCrypto
              ? 'La confirmation dépend du nombre de confirmations du réseau. Le délai peut varier.'
              : 'Actualisation automatique toutes les 6 secondes. Vous pouvez aussi actualiser manuellement.'}
          </p>

          <div className="donate-status-actions">
            <button type="button" className="donate-btn donate-btn--primary" onClick={refresh}>
              <RefreshCw size={18} aria-hidden="true" />
              Actualiser le statut
            </button>
            <button type="button" className="donate-btn donate-btn--ghost" onClick={goToDonate}>
              Revenir au formulaire
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bitcoin,
  Check,
  CheckCircle,
  Heart,
  Info,
  Loader2,
  Lock,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import { logger } from '../lib/logger';
import {
  PaymentMethodId,
  PaymentMethodsResponse,
  PublicStatsResponse,
  formatMoney,
  getPaymentMethods,
  getProjects,
  getPublicStats,
  initCryptoPayment,
  type ProjectOption,
} from '../lib/payments';
import '../styles/donate.css';
import { PageHeroImage } from '../components/layout/PageHeroImage';

type ContributionType = 'don' | 'participation' | 'investissement';

const CONTRIBUTION_OPTIONS: Array<{
  id: ContributionType;
  title: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'don',
    title: 'Don',
    description: 'Soutenir librement les projets de la fondation.',
    icon: <Heart size={20} aria-hidden="true" />,
  },
  {
    id: 'participation',
    title: 'Participation',
    description: 'Affecter votre contribution à un programme précis.',
    icon: <Users size={20} aria-hidden="true" />,
  },
  {
    id: 'investissement',
    title: 'Investissement',
    description: 'Étude préalable et contrat, en dehors du paiement en ligne.',
    icon: <TrendingUp size={20} aria-hidden="true" />,
  },
];

const STEP_LABELS = ['Type', 'Projet et montant', 'Coordonnées', 'Paiement'];

const CRYPTO_OPTIONS = [
  { value: 'usdt-trc20', label: 'USDT — réseau TRC20' },
  { value: 'usdc-erc20', label: 'USDC — réseau ERC20' },
  { value: 'btc', label: 'Bitcoin (BTC)' },
  { value: 'eth', label: 'Ethereum (ETH)' },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const METHOD_ICON: React.ReactNode = <Bitcoin size={20} aria-hidden="true" />;

function parseAmount(value: string): number {
  const parsed = Number.parseFloat(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function projectLabel(projects: ProjectOption[], projectId: string): string {
  if (!projectId || projectId === 'general') return 'Fonds général';
  const project = projects.find((item) => item.id === projectId);
  return project?.title || project?.name || 'Projet sélectionné';
}

function contributionLabel(type: ContributionType): string {
  if (type === 'participation') return 'Participation';
  if (type === 'investissement') return 'Investissement';
  return 'Don';
}

export default function Donate() {
  useSEO({
    title: 'Soutenir la fondation — don, participation, investissement',
    description:
      'Contribuez aux projets de Marine Foundation Africa par cryptomonnaies via NOWPayments. Les paiements sont confirmés côté serveur et les dons de test sont exclus des statistiques publiques.',
  });

  const [step, setStep] = useState(1);
  const [contributionType, setContributionType] = useState<ContributionType>('don');
  const [projectId, setProjectId] = useState('general');
  const [amount, setAmount] = useState('50');
  const [email, setEmail] = useState('');
  const [donorName, setDonorName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [message, setMessage] = useState('');
  const [cryptoOption, setCryptoOption] = useState(CRYPTO_OPTIONS[0].value);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [methods, setMethods] = useState<PaymentMethodsResponse | null>(null);
  const [stats, setStats] = useState<PublicStatsResponse | null>(null);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [loadingInfo, setLoadingInfo] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [methodId, setMethodId] = useState<PaymentMethodId | ''>('');

  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoadingInfo(true);
    setLoadError('');

    Promise.allSettled([
      getPaymentMethods(controller.signal),
      getPublicStats(controller.signal),
      getProjects(controller.signal),
    ]).then(([methodsResult, statsResult, projectsResult]) => {
      if (!active) return;

      if (methodsResult.status === 'fulfilled') {
        setMethods(methodsResult.value);
        const firstAvailable = methodsResult.value.methods.find((method) => method.available);
        setMethodId((current) => current || (firstAvailable?.id ?? ''));
      } else {
        setMethods(null);
        setLoadError(
          'Le paiement en cryptomonnaies ne peut pas être chargé pour le moment. Réessayez dans quelques instants.',
        );
        logger.error('[Donate] Méthode indisponible:', methodsResult.reason);
      }

      setStats(statsResult.status === 'fulfilled' ? statsResult.value : null);
      setProjects(projectsResult.status === 'fulfilled' ? projectsResult.value : []);
      setLoadingInfo(false);
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadKey]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    stepHeadingRef.current?.focus();
  }, [step]);

  const method = useMemo(
    () => methods?.methods.find((method) => method.id === 'nowpayments') || null,
    [methods],
  );

  const currency = useMemo(() => methods?.currency || 'USD', [methods]);

  const numericAmount = parseAmount(amount);
  const minAmount = methods?.min_amount ?? 1;
  const maxAmount = methods?.max_amount ?? 1_000_000;
  const amountIsValid = numericAmount >= minAmount && numericAmount <= maxAmount;
  const emailIsValid = EMAIL_PATTERN.test(email.trim());
  const methodAvailable = Boolean(method?.available);
  const hasAvailableMethod = methodAvailable;

  const amountError = amount.trim() === ''
    ? 'Saisissez un montant.'
    : !amountIsValid
      ? `Le montant doit être compris entre ${formatMoney(minAmount, currency)} et ${formatMoney(maxAmount, currency)}.`
      : '';

  const emailError = email.trim() === ''
    ? 'Saisissez votre adresse e-mail.'
    : !emailIsValid
      ? 'Saisissez une adresse e-mail valide.'
      : '';

  const canContinue = step === 1
    ? contributionType !== 'investissement'
    : step === 2
      ? Boolean(amountIsValid)
      : step === 3
        ? Boolean(emailIsValid)
        : Boolean(methodAvailable && termsAccepted && amountIsValid && emailIsValid);

  const amountChoices = useMemo(() => {
    const base = [25, 50, 100, 250];
    return base;
  }, [currency]);

  const goToStep = useCallback((next: number) => {
    setSubmitError('');
    setStep(Math.min(4, Math.max(1, next)));
  }, []);

  const handleNext = () => {
    if (!canContinue) {
      if (step === 2) document.getElementById('donate-amount')?.focus();
      if (step === 3) document.getElementById('donate-email')?.focus();
      return;
    }
    goToStep(step + 1);
  };

  const copyValue = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(''), 2000);
    } catch {
      setCopied('');
    }
  };

  const scrollToError = () => {
    errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError('');

    if (!methodAvailable) {
      setSubmitError('Le paiement en cryptomonnaies n\'est pas disponible pour le moment.');
      scrollToError();
      return;
    }
    if (!amountIsValid) {
      setSubmitError(amountError);
      scrollToError();
      return;
    }
    if (!emailIsValid) {
      setSubmitError(emailError);
      scrollToError();
      return;
    }
    if (!termsAccepted) {
      setSubmitError('Vous devez accepter les conditions du don pour continuer.');
      scrollToError();
      return;
    }

    const payload = {
      donor_email: email.trim(),
      donor_name: isAnonymous ? '' : donorName.trim(),
      is_anonymous: isAnonymous,
      message: message.trim(),
      contribution_type: contributionType,
      amount: numericAmount,
      project: projectId === 'general' ? null : projectId,
      terms_accepted: true,
    };

    setSubmitting(true);

    try {
      const [payCurrency, network = ''] = cryptoOption.split('-');
      const result = await initCryptoPayment({
        ...payload,
        pay_currency: payCurrency,
        network,
      });
      sessionStorage.setItem(`mfg-donation-${result.donation_id}`, JSON.stringify(result));
      window.location.hash = `don/merci?donation_id=${encodeURIComponent(result.donation_id)}&provider=nowpayments`;
    } catch (error) {
      logger.error('[Donate] Initialisation du paiement impossible:', error);
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Le paiement ne peut pas être préparé. Réessayez dans quelques instants.',
      );
      setSubmitting(false);
      scrollToError();
    }
  };

  const statsContent = () => {
    if (loadingInfo) {
      return (
        <div className="donate-stats" aria-hidden="true">
          <div className="donate-skeleton donate-skeleton--stat" />
          <div className="donate-skeleton donate-skeleton--line" />
        </div>
      );
    }
    if (!stats?.available) {
      return <p className="donate-empty">Statistiques momentanément indisponibles.</p>;
    }
    if (stats.currencies.length === 0) {
      return (
        <p className="donate-empty">
          Aucun don public confirmé n’est publié pour le moment. Les statistiques
          apparaîtront après le premier don confirmé hors test.
        </p>
      );
    }
    return (
      <div className="donate-stats">
        {stats.currencies.map((row) => (
          <div className="donate-stat" key={row.currency}>
            <span className="donate-stat-value notranslate">
              {formatMoney(row.total_amount, row.currency)}
            </span>
            <span className="donate-stat-label">
              {row.donation_count} don{row.donation_count > 1 ? 's' : ''} confirmé
              {row.donation_count > 1 ? 's' : ''} — {row.currency}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="donate-page" id="donate-panel">
      <div className="donate-shell">
        <header className="donate-hero">
          <div className="donate-hero-grid">
            <div className="donate-hero-text">
              <p className="donate-eyebrow">Soutenir la fondation</p>
              <h1 className="donate-title">Votre contribution, tracée et confirmée</h1>
              <p className="donate-lead">
                Choisissez le type de contribution, le projet et le montant.
                Le paiement s'effectue en cryptomonnaies via la page sécurisée NOWPayments,
                où vous choisirez votre cryptomonnaie. Le statut du don est confirmé par
                le prestataire, jamais par le navigateur. Les dons de test ne sont jamais
                publiés dans les statistiques.
              </p>
            </div>
            <PageHeroImage
              src="/images/donation-hero.jpg"
              alt="Personnes soutenues par la fondation, geste de solidarité et d'entraide"
              caption="Soutenir la fondation, c'est agir concrètement pour les communautés."
              credit="Marine Foundation Africa"
              focalPoint="center"
              priority={true}
              className="donate-hero-image"
            />
          </div>
        </header>

        {methods?.test_mode && (
          <div className="donate-test-banner" role="status">
            <Info size={20} aria-hidden="true" />
            <span>
              <strong>Mode test.</strong> Les paiements utilisent l'environnement
              sandbox de NOWPayments. Aucun débit réel n’est effectué.
            </span>
          </div>
        )}

        {loadError && (
          <div className="donate-alert donate-alert--error" role="alert">
            <AlertCircle size={20} aria-hidden="true" />
            <span>
              {loadError}{' '}
              <button
                type="button"
                className="donate-link"
                style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }}
                onClick={() => setReloadKey((key) => key + 1)}
              >
                Réessayer
              </button>
            </span>
          </div>
        )}

        <div className="donate-layout">
          <main className="donate-main">
            <section className="donate-card" aria-labelledby="donate-step-title">
              <ol className="donate-stepper" aria-label="Étapes du formulaire">
                {STEP_LABELS.map((label, index) => {
                  const number = index + 1;
                  const state = number === step ? 'is-active' : number < step ? 'is-done' : '';
                  return (
                    <li
                      key={label}
                      className={`donate-step ${state}`.trim()}
                      aria-current={number === step ? 'step' : undefined}
                    >
                      <span className="donate-step-index" aria-hidden="true">
                        {number < step ? <Check size={14} /> : number}
                      </span>
                      <span>{label}</span>
                    </li>
                  );
                })}
              </ol>

              <h2
                className="donate-card-title"
                id="donate-step-title"
                tabIndex={-1}
                ref={stepHeadingRef}
              >
                {step === 1 && 'Quel type de contribution souhaitez-vous ?'}
                {step === 2 && 'Choisissez le projet et le montant'}
                {step === 3 && 'Vos coordonnées'}
                {step === 4 && 'Paiement en cryptomonnaies et récapitulatif'}
              </h2>

              {step === 1 && (
                <>
                  <p className="donate-card-hint">
                    Le don et la participation sont réglés en ligne. L'investissement
                    fait l'objet d'un examen préalable et d'un contrat.
                  </p>
                  <div className="donate-choice-grid" role="group" aria-label="Type de contribution">
                    {CONTRIBUTION_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className="donate-choice"
                        aria-pressed={contributionType === option.id}
                        onClick={() => setContributionType(option.id)}
                      >
                        <span className="donate-choice-title">
                          <span className="donate-choice-icon">{option.icon}</span>
                          {option.title}
                        </span>
                        <span className="donate-choice-desc">{option.description}</span>
                      </button>
                    ))}
                  </div>

                  {contributionType === 'investissement' && (
                    <div className="donate-alert donate-alert--info" style={{ marginTop: 20, marginBottom: 0 }}>
                      <Info size={20} aria-hidden="true" />
                      <span>
                        Les investissements ne sont pas collectés en ligne. Ils sont
                        étudiés au cas par cas, puis formalisés par un contrat.{' '}
                        <a className="donate-link" href="#contact">
                          Contacter la fondation
                        </a>
                        .
                      </span>
                    </div>
                  )}

                  <div className="donate-actions donate-actions--end">
                    <button
                      type="button"
                      className="donate-btn donate-btn--primary"
                      onClick={handleNext}
                      disabled={contributionType === 'investissement'}
                    >
                      Continuer
                      <ArrowRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <p className="donate-card-hint">
                    Le fonds général soutient l'ensemble des actions. Vous pouvez
                    affecter votre contribution à un projet publié.
                  </p>

                  <div className="donate-field">
                    <label className="donate-label" htmlFor="donate-project">
                      Projet à soutenir
                    </label>
                    <select
                      id="donate-project"
                      className="donate-select"
                      value={projectId}
                      onChange={(event) => setProjectId(event.target.value)}
                    >
                      <option value="general">Fonds général</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.title || project.name || project.id}
                        </option>
                      ))}
                    </select>
                    {projects.length === 0 && !loadingInfo && (
                      <p className="donate-help">
                        Aucun projet n'est publié pour le moment. Le fonds général reste
                        disponible.
                      </p>
                    )}
                  </div>

                  <div className="donate-amount-grid" role="group" aria-label="Montants proposés">
                    {amountChoices.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        className="donate-chip notranslate"
                        data-selected={numericAmount === choice}
                        aria-pressed={numericAmount === choice}
                        onClick={() => setAmount(String(choice))}
                      >
                        {formatMoney(choice, currency)}
                      </button>
                    ))}
                  </div>

                  <div className="donate-field">
                    <label className="donate-label" htmlFor="donate-amount">
                      Montant personnalisé ({currency})
                    </label>
                    <input
                      id="donate-amount"
                      className="donate-input"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      aria-invalid={Boolean(amountError)}
                      aria-describedby="donate-amount-help donate-amount-error"
                    />
                    <p className="donate-help" id="donate-amount-help">
                      Montant minimum&nbsp;: <span className="notranslate">{formatMoney(minAmount, currency)}</span>.
                      Montant maximum&nbsp;: <span className="notranslate">{formatMoney(maxAmount, currency)}</span>.
                    </p>
                    {amountError && (
                      <p className="donate-error" id="donate-amount-error">
                        {amountError}
                      </p>
                    )}
                  </div>

                  <div className="donate-actions">
                    <button type="button" className="donate-btn donate-btn--ghost" onClick={() => goToStep(1)}>
                      <ArrowLeft size={18} aria-hidden="true" />
                      Précédent
                    </button>
                    <button
                      type="button"
                      className="donate-btn donate-btn--primary"
                      onClick={handleNext}
                      disabled={!amountIsValid}
                    >
                      Continuer
                      <ArrowRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <p className="donate-card-hint">
                    Votre adresse e-mail permet d'identifier le don et de vous
                    répondre. Le nom et le message sont facultatifs.
                  </p>

                  <div className="donate-field">
                    <label className="donate-label" htmlFor="donate-email">
                      Adresse e-mail <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="donate-email"
                      className="donate-input"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      aria-invalid={email.trim().length > 0 && !emailIsValid}
                      aria-describedby="donate-email-help donate-email-error"
                    />
                    <p className="donate-help" id="donate-email-help">
                      Utilisée uniquement pour le suivi de votre don.
                    </p>
                    {email.trim().length > 0 && emailError && (
                      <p className="donate-error" id="donate-email-error">
                        {emailError}
                      </p>
                    )}
                  </div>

                  <label className="donate-check">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(event) => setIsAnonymous(event.target.checked)}
                    />
                    <span className="donate-check-text">
                      Je souhaite que mon nom ne soit pas conservé sur le don.
                      L'adresse e-mail reste nécessaire au suivi.
                    </span>
                  </label>

                  <div className="donate-field">
                    <label className="donate-label" htmlFor="donate-name">
                      Nom ou organisation <span className="donate-optional">(facultatif)</span>
                    </label>
                    <input
                      id="donate-name"
                      className="donate-input"
                      type="text"
                      autoComplete="name"
                      maxLength={120}
                      value={donorName}
                      disabled={isAnonymous}
                      onChange={(event) => setDonorName(event.target.value)}
                    />
                  </div>

                  <div className="donate-field">
                    <label className="donate-label" htmlFor="donate-message">
                      Message <span className="donate-optional">(facultatif)</span>
                    </label>
                    <textarea
                      id="donate-message"
                      className="donate-textarea"
                      maxLength={500}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      aria-describedby="donate-message-help"
                    />
                    <p className="donate-help" id="donate-message-help">
                      {message.length}/500 caractères.
                    </p>
                  </div>

                  <div className="donate-actions">
                    <button type="button" className="donate-btn donate-btn--ghost" onClick={() => goToStep(2)}>
                      <ArrowLeft size={18} aria-hidden="true" />
                      Précédent
                    </button>
                    <button
                      type="button"
                      className="donate-btn donate-btn--primary"
                      onClick={handleNext}
                      disabled={!emailIsValid}
                    >
                      Continuer
                      <ArrowRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}

              {step === 4 && (
                <form onSubmit={handleSubmit} noValidate>
                  <p className="donate-card-hint">
                    Le paiement s'effectue sur la page sécurisée NOWPayments où vous
                    choisirez votre cryptomonnaie. Aucun paiement ne peut être lancé
                    si NOWPayments n'est pas configuré côté serveur.
                  </p>

                  {!methodAvailable && (
                    <div className="donate-alert donate-alert--info">
                      <Info size={20} aria-hidden="true" />
                      <span>
                        Le paiement en cryptomonnaies n'est pas disponible pour le
                        moment. NOWPayments doit être configuré par la fondation.
                      </span>
                    </div>
                  )}

                  <div className="donate-methods" role="radiogroup" aria-label="Moyen de paiement">
                    <label
                      className="donate-method"
                      data-selected={true}
                    >
                      <span className="donate-method-head">
                        <span className="donate-method-name">
                          <input
                            type="radio"
                            name="payment-method"
                            value="nowpayments"
                            checked={true}
                            disabled={!methodAvailable}
                            aria-describedby={method?.reason ? 'donate-method-nowpayments-reason' : undefined}
                            style={{ width: 20, height: 20, accentColor: '#C9A84C' }}
                          />
                          {METHOD_ICON}
                          Cryptomonnaies (NOWPayments)
                        </span>
                        {!methodAvailable ? (
                          <span className="donate-badge donate-badge--off">Indisponible</span>
                        ) : method?.test_mode ? (
                          <span className="donate-badge donate-badge--test">Test (sandbox)</span>
                        ) : (
                          <span className="donate-badge donate-badge--ok">Actif</span>
                        )}
                      </span>
                      {method?.reason && (
                        <span className="donate-method-reason" id="donate-method-nowpayments-reason">
                          {method.reason}
                        </span>
                      )}
                    </label>
                  </div>

                  <div className="donate-field">
                    <label className="donate-label" htmlFor="donate-crypto">
                      Cryptomonnaie et réseau (choisis sur la page NOWPayments)
                    </label>
                    <select
                      id="donate-crypto"
                      className="donate-select"
                      value={cryptoOption}
                      onChange={(event) => setCryptoOption(event.target.value)}
                    >
                      {CRYPTO_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <p className="donate-help">
                      Vous choisirez votre cryptomonnaie et son réseau sur la page de paiement
                      NOWPayments. Les options ci-dessus sont données à titre indicatif.
                    </p>
                    <div className="donate-alert donate-alert--info" style={{ marginTop: 12 }}>
                      <Info size={18} aria-hidden="true" />
                      <span>
                        <strong>Attention :</strong> Les transactions en cryptomonnaies sont
                        irréversibles. Vérifiez l'adresse de dépôt et le réseau avant d'envoyer
                        vos fonds. Aucun remboursement n'est possible en cas d'erreur.
                      </span>
                    </div>
                  </div>

                  <div className="donate-summary" aria-label="Récapitulatif de la contribution" style={{ marginBottom: 20 }}>
                    <div className="donate-summary-row">
                      <dt>Type</dt>
                      <dd>{contributionLabel(contributionType)}</dd>
                    </div>
                    <div className="donate-summary-row">
                      <dt>Projet</dt>
                      <dd>{projectLabel(projects, projectId)}</dd>
                    </div>
                    <div className="donate-summary-row">
                      <dt>Montant</dt>
                      <dd className="notranslate">{formatMoney(numericAmount, currency)}</dd>
                    </div>
                    <div className="donate-summary-row">
                      <dt>E-mail</dt>
                      <dd className="donate-technical">{email.trim() || 'Non renseigné'}</dd>
                    </div>
                    <div className="donate-summary-row">
                      <dt>Moyen de paiement</dt>
                      <dd>Cryptomonnaies (NOWPayments)</dd>
                    </div>
                  </div>

                  <label className="donate-check">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(event) => setTermsAccepted(event.target.checked)}
                      aria-describedby="donate-terms-help"
                    />
                    <span className="donate-check-text" id="donate-terms-help">
                      J'accepte les <a className="donate-link" href="#donate-legal">conditions du don</a>{' '}
                      et je confirme que les informations fournies sont exactes.
                    </span>
                  </label>

                  {submitError && (
                    <div className="donate-alert donate-alert--error" role="alert" ref={errorRef} style={{ marginTop: 16 }}>
                      <AlertCircle size={20} aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="donate-actions">
                    <button
                      type="button"
                      className="donate-btn donate-btn--ghost"
                      onClick={() => goToStep(3)}
                      disabled={submitting}
                    >
                      <ArrowLeft size={18} aria-hidden="true" />
                      Précédent
                    </button>
                    <button
                      type="submit"
                      className="donate-btn donate-btn--gold"
                      disabled={!canContinue || submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="donate-spinner" size={20} aria-hidden="true" />
                          Préparation…
                        </>
                      ) : (
                        <>
                          <Bitcoin size={18} aria-hidden="true" />
                          Payer en cryptomonnaie
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </section>

            <section className="donate-card" id="donate-legal">
              <h2 className="donate-card-title">Conditions, données et informations légales</h2>
              <details className="donate-legal" style={{ borderTop: 0, marginTop: 0, paddingTop: 0 }}>
                <summary>Conditions du don</summary>
                <div className="donate-legal-body">
                  <p>
                    Le don est unique. Le montant et la devise sont affichés avant
                    validation. Pour les cryptomonnaies, le don n'est confirmé qu'après
                    réception effective sur la blockchain.
                  </p>
                  <p>
                    Une contribution de type « investissement » n'est pas collectée en
                    ligne : elle nécessite un examen préalable et un contrat.
                  </p>
                </div>
              </details>
              <details className="donate-legal">
                <summary>Données personnelles</summary>
                <div className="donate-legal-body">
                  <p>
                    L'adresse e-mail sert à identifier le don et à vous répondre. Le nom
                    et le message sont facultatifs. Les données de paiement sont saisies
                    sur la page NOWPayments et ne transitent pas par la fondation. Les
                    dons de test sont exclus des statistiques publiques.
                  </p>
                  <p>
                    Pour exercer un droit d'accès, de rectification ou de suppression,
                    utilisez la page <a className="donate-link" href="#contact">Contact</a>.
                  </p>
                </div>
              </details>
              <details className="donate-legal">
                <summary>Mentions légales</summary>
                <div className="donate-legal-body">
                  <p>
                    Les informations officielles relatives à la fondation sont
                    accessibles depuis la page <a className="donate-link" href="#contact">Contact</a>.
                    Les textes légaux complets doivent être publiés par la fondation
                    avant la mise en production.
                  </p>
                </div>
              </details>
            </section>
          </main>

          <aside className="donate-aside" aria-label="Récapitulatif et garanties">
            <section className="donate-card donate-card--soft">
              <h2 className="donate-card-title">Votre contribution</h2>
              <dl className="donate-summary">
                <div className="donate-summary-row">
                  <dt>Montant</dt>
                  <dd className="donate-summary-total notranslate">
                    {amountIsValid ? formatMoney(numericAmount, currency) : '—'}
                  </dd>
                </div>
                <div className="donate-summary-row">
                  <dt>Type</dt>
                  <dd>{contributionLabel(contributionType)}</dd>
                </div>
                <div className="donate-summary-row">
                  <dt>Projet</dt>
                  <dd>{projectLabel(projects, projectId)}</dd>
                </div>
                <div className="donate-summary-row">
                  <dt>Paiement</dt>
                  <dd>Cryptomonnaies (NOWPayments)</dd>
                </div>
              </dl>
            </section>

            <section className="donate-card">
              <h2 className="donate-card-title">Dons confirmés</h2>
              <p className="donate-card-hint">
                Statistiques publiques, hors dons de test.
              </p>
              {statsContent()}
            </section>

            <section className="donate-card">
              <h2 className="donate-card-title">Ce que nous pouvons garantir</h2>
              <ul className="donate-assurance">
                <li>
                  <ShieldCheck size={18} aria-hidden="true" />
                  <span>Le statut du don est confirmé côté serveur.</span>
                </li>
                <li>
                  <Lock size={18} aria-hidden="true" />
                  <span>
                    Les données de paiement sont saisies sur la page NOWPayments et ne sont
                    pas stockées par la fondation.
                  </span>
                </li>
                <li>
                  <CheckCircle size={18} aria-hidden="true" />
                  <span>
                    Les dons de test sont identifiés et exclus des statistiques publiques.
                  </span>
                </li>
                <li>
                  <Info size={18} aria-hidden="true" />
                  <span>
                    Un moyen de paiement non configuré est affiché comme indisponible,
                    jamais simulé.
                  </span>
                </li>
              </ul>
            </section>

            <section className="donate-card">
              <h2 className="donate-card-title">Une question ?</h2>
              <p className="donate-empty" style={{ marginBottom: 12 }}>
                Pour un don important, une demande juridique ou un paiement spécifique,
                contactez la fondation.
              </p>
              <a className="donate-btn donate-btn--ghost" href="#contact">
                Page Contact
                <ArrowRight size={18} aria-hidden="true" />
              </a>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
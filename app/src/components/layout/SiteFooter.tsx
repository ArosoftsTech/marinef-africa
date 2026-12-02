import { useState, useEffect } from 'react';
import { ArrowUp, MessageCircle, MapPin, Phone, Mail, Award, ShieldCheck, Heart } from 'lucide-react';
import { Logo } from '../Logo';
import { SocialLinks } from '../SocialLinks';
import { NewsletterForm } from '../NewsletterForm';
import InfoModal from './InfoModal';
import { useTranslation } from '../../hooks/useTranslation';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { usePagesLibres } from '../../hooks/usePagesLibres';
import { APP_VERSION, APP_COMMIT, formatBuiltAt } from '../../lib/version';
import type { AppLanguageUpper } from '../../lib/i18n';
import type { Project, BlogPost } from '../../types';

/* Convertit le contenu HTML des pages_libres en texte brut pour InfoModal
   (rendu en whitespace-pre-line). Remplace </p> et <br> par des retours
   à la ligne, puis retire toutes les balises restantes. */
const htmlToText = (html: string): string => {
  return html
    .replace(/<\/p\s*\/?>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/\n{2,}/g, '\n\n')
    .trim();
};

interface SiteFooterProps {
  activeView: string;
  setActiveView: (view: string) => void;
  onSubscribeSuccess: (email: string, message: string) => void;
}

export default function SiteFooter({ activeView, setActiveView, onSubscribeSuccess }: SiteFooterProps) {
  const { t, i18n } = useTranslation();
  const settings = useSiteSettings();
  const pagesLibres = usePagesLibres();
  const [modalInfo, setModalInfo] = useState<{ title: string; content: string; icon: 'shield' | 'scale' } | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 450);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Newsletter Section - Refined Oceanic Glassmorphism */}
      <section className="bg-gradient-to-r from-[#07192A] via-[#0D2B45] to-[#07192A] py-16 px-6 border-t border-b border-[#C9A84C]/25 text-white relative overflow-hidden" id="newsletter-subscription-box">
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#C9A84C_1px,transparent_1px)] [background-size:24px_24px]"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <span className="text-[#C9A84C] font-sans text-xs font-semibold tracking-[0.04em] uppercase">{t('nav:footerNewsletter')}</span>
          <h3 className="font-heading text-2xl md:text-3xl font-bold text-white tracking-normal mt-2">
            {t('nav:newsletterTitle')}
          </h3>
          <div className="w-12 h-0.5 bg-[#C9A84C] mx-auto mt-3 mb-4" />
          <p className="text-slate-200 text-sm md:text-base max-w-xl mx-auto leading-relaxed mb-6 font-sans">
            {t('nav:newsletterDesc')}
          </p>
          <div className="max-w-md mx-auto">
            <NewsletterForm language={i18n.language as AppLanguageUpper} onSubscribeSuccess={onSubscribeSuccess} />
          </div>
        </div>
      </section>

      {/* Main Footer */}
      <footer className="bg-[#071524] text-slate-300 pt-16 pb-24 px-4 sm:px-6 lg:px-8 border-t border-[#C9A84C]/20" id="global-application-footer">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="relative w-14 h-14 rounded-xl flex items-center justify-center bg-[#0D2B45] p-2.5 border border-[#C9A84C]/30 shadow-md">
                <Logo variant="symbol" className="w-full h-full text-white" />
              </div>
              <div>
                <h4 className="font-heading text-xl text-white font-bold">{t('nav:footerTitle')}</h4>
                <p className="text-[#C9A84C] font-sans text-xs font-semibold tracking-[0.035em] uppercase">{settings?.nom || 'Marine Foundation Africa'}</p>
              </div>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed max-w-sm font-sans">
              Première fondation d'excellence maritime universelle basée en Côte d'Ivoire. Nous intégrons l'action humanitaire directe, le microcrédit agricole et l'éducation de premier rang pour émanciper l'Afrique côtière.
            </p>
            <div className="flex flex-col gap-2 my-1">
              <span className="text-xs font-sans uppercase text-[#E8D5A3] font-semibold tracking-[0.04em]">{t('nav:socialTitle')}</span>
              <SocialLinks variant="footer" />
            </div>
            <div className="mt-2 text-xs font-sans text-[#E8D5A3] border-l-2 border-[#C9A84C] pl-3 py-1.5 bg-[#1A4A6B]/20 rounded-r">
              <span className="block font-semibold">{t('nav:footerSubtitleLabel')} :</span>
              <span className="text-slate-200">« {settings?.slogan || 'United Five Oceans, Corporate Kingdom'} »</span>
            </div>
          </div>

          <div className="md:col-span-2">
            <h5 className="font-heading text-base text-white border-b border-[#C9A84C]/20 pb-2 mb-4 font-bold">
              {t('nav:footerAcademicNetwork')}
            </h5>
            <ul className="space-y-2.5 text-sm font-sans">
              <li><button onClick={() => setActiveView('about')} className="hover:text-[#C9A84C] transition-colors text-left text-slate-300 hover:text-white cursor-pointer">{t('nav:footerOrg')}</button></li>
              <li><button onClick={() => setActiveView('entities')} className="hover:text-[#C9A84C] transition-colors text-left text-slate-300 hover:text-white cursor-pointer">{t('nav:footerEntities')}</button></li>
              <li><button onClick={() => setActiveView('projects')} className="hover:text-[#C9A84C] transition-colors text-left text-slate-300 hover:text-white cursor-pointer">{t('nav:footerProjects')}</button></li>
              <li><button onClick={() => setActiveView('portal')} className="hover:text-[#C9A84C] transition-colors text-left text-slate-300 hover:text-white cursor-pointer">{t('nav:footerPortal')}</button></li>
              <li><button onClick={() => setActiveView('partners')} className="hover:text-[#C9A84C] transition-colors text-left text-slate-300 hover:text-white cursor-pointer">{t('nav:footerPartners')}</button></li>
            </ul>
          </div>

          <div className="md:col-span-3 flex flex-col gap-3">
            <h5 className="font-heading text-base text-white border-b border-[#C9A84C]/20 pb-2 mb-4 font-bold">
              {t('nav:footerHeadquarters')}
            </h5>
            <div className="text-sm space-y-3 font-sans">
              <p className="flex items-start gap-2.5 text-slate-200">
                <MapPin className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
                <span>{settings?.adresse || 'Cocody Angré les Oscar, Abidjan, CI'}</span>
              </p>
              <p className="flex items-center gap-2.5 text-slate-200">
                <Phone className="w-4 h-4 text-[#C9A84C] shrink-0" />
                <span>{settings?.telephone || '+225 07 10 02 0800'}</span>
              </p>
              <p className="flex items-center gap-2.5 text-slate-200">
                <Mail className="w-4 h-4 text-[#C9A84C] shrink-0" />
                <span className="truncate">{settings?.email || 'africa@marinef.org'} · {t('nav:footerSecretariat')}</span>
              </p>
              <div className="flex items-center gap-2 text-[#E8D5A3] font-sans text-xs font-semibold pt-1">
                <Award className="w-4 h-4 text-[#C9A84C] shrink-0" />
                <span className="truncate">{settings?.nom || 'Marinef'}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col gap-3">
            <h5 className="font-heading text-base text-white border-b border-[#C9A84C]/20 pb-2 mb-4 font-bold">
              {t('nav:footerCompliance')}
            </h5>
            <p className="text-slate-300 text-sm leading-relaxed font-sans">
              {t('nav:footerComplianceDesc')}
            </p>
            <div className="p-4 rounded-xl bg-[#0D2B45]/80 border border-[#C9A84C]/25 space-y-2 mt-1">
              <div className="flex items-center gap-2 text-white text-sm font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#C9A84C]" />
                <span>{t('nav:footerAudits')}</span>
              </div>
              <p className="text-xs text-slate-300">{t('nav:footerReceipt')}</p>
              <button onClick={() => { setActiveView('reports'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="text-xs font-sans text-[#C9A84C] font-semibold hover:text-[#E8D5A3] hover:underline cursor-pointer block pt-1">
                {t('nav:footerReportsLink')}
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-[#C9A84C]/15 text-center flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400 font-sans">
          <div>
            <span>{t('nav:copyright', { year: currentYear })}</span>
            <span className="block sm:inline sm:ml-2 text-slate-400">{t('nav:footerInternational')}</span>
            <span
              className="block mt-1 text-[10px] leading-tight text-slate-500/80 font-mono select-text"
              title={`Build ${formatBuiltAt() || 'inconnu'} — commit ${APP_COMMIT}`}
            >
              v{APP_VERSION}
            </span>
          </div>
          <div className="flex gap-4 items-center">
            <a href="#privacy" onClick={(e) => {
              e.preventDefault();
              const privacy = pagesLibres.get('privacy');
              setModalInfo({
                title: privacy?.title || t('nav:footerPrivacy'),
                content: privacy ? htmlToText(privacy.contenuHtml) :
                  'Les données collectées via nos formulaires d\'adhésion, de don ou d\'inscription font l\'objet d\'un chiffrement hautement sécurisé de bout en bout conforme au Règlement Général sur la Protection des Données (RGPD). Marinef — Marine Foundation Africa respecte la transparence absolue.\n\nAucune information personnelle n\'est cédée à des tiers commerciaux. Vous disposez d\'un droit d\'accès, de rectification et de suppression de vos données auprès de notre délégué à la protection des données à Abidjan, Cocody.',
                icon: 'shield',
              });
            }} className="hover:text-[#C9A84C] transition-colors cursor-pointer">{t('nav:footerPrivacy')}</a>
            <span>•</span>
            <a href="#legal" onClick={(e) => {
              e.preventDefault();
              const legal = pagesLibres.get('legal');
              setModalInfo({
                title: legal?.title || t('nav:footerLegal'),
                content: legal ? htmlToText(legal.contenuHtml) :
                  'Marinef — Marine Foundation Africa est enregistrée sous le récépissé n°0493/MIS/DGAT/DAG/SDVA à Abidjan, Côte d’Ivoire en qualité d’organisation non gouvernementale d’excellence.\n\nPrésidente : Mme Koura Niele Ouattara\nSiège Régional Afrique : Cocody Angré les Oscar, Abidjan, CI\nEmail : africa@marinef.org\nTéléphone : +225 07 10 02 0800\n\nMarinef Ltd. — Siège International. Tous droits réservés.',
                icon: 'scale',
              });
            }} className="hover:text-[#C9A84C] transition-colors cursor-pointer">{t('nav:footerLegal')}</a>
          </div>
        </div>
      </footer>

      {/* Info Modal */}
      <InfoModal
        isOpen={modalInfo !== null}
        onClose={() => setModalInfo(null)}
        title={modalInfo?.title || ''}
        content={modalInfo?.content || ''}
        icon={modalInfo?.icon || 'shield'}
      />

      {/* Floating CTA: Single WhatsApp Chat Button (Bottom-Right) */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-center gap-3">
        {/* Discreet Back-to-Top button (appears only after scroll > 450px) */}
        {showScrollTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="w-10 h-10 rounded-full bg-[#0D2B45]/90 hover:bg-[#1A4A6B] text-[#C9A84C] hover:text-[#E8D5A3] flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 border border-[#C9A84C]/40 cursor-pointer animate-in fade-in zoom-in"
            title={t('common:backToTop')}
            aria-label={t('common:backToTop')}
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}

        <a
          href="https://wa.me/2250710020800"
          target="_blank"
          rel="noopener noreferrer"
          className="w-12 h-12 rounded-full bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] flex items-center justify-center shadow-2xl transition-all duration-200 hover:scale-110 active:scale-95 border border-[#E8D5A3] group cursor-pointer focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
          title="Discuter sur WhatsApp"
          aria-label={t('common:whatsApp')}
        >
          <MessageCircle className="w-6 h-6 shrink-0 group-hover:scale-110 transition-transform" />
        </a>
      </div>
    </>
  );
}

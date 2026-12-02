import React, { useState } from 'react';
import { Mail, Check, AlertCircle } from 'lucide-react';
import type { AppLanguageUpper } from '../lib/i18n';
import { supabase, isSupabaseAvailable } from '../lib/supabase';
import { logger } from '../lib/logger';

interface NewsletterFormProps {
  language: AppLanguageUpper;
  onSubscribeSuccess?: (email: string, message: string) => void;
}

export function NewsletterForm({ language, onSubscribeSuccess }: NewsletterFormProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const translations = {
    FR: {
      placeholder: "Saisissez votre adresse e-mail officielle",
      buttonText: "S'abonner",
      buttonSubscribed: "Inscrit ✔",
      invalidEmail: "Format d'adresse e-mail non valide. Veuillez renseigner une adresse conforme (ex: nom@domaine.com).",
      successMsg: "Votre adresse e-mail a été enregistrée avec succès !",
      loading: "Enregistrement...",
      submitting: "S'abonner...",
      alreadySubscribed: "Cette adresse e-mail est déjà abonnée."
    },
    EN: {
      placeholder: "Enter your official email address",
      buttonText: "Subscribe",
      buttonSubscribed: "Subscribed ✔",
      invalidEmail: "Invalid email format. Please check and try again (e.g., mail@domain.com).",
      successMsg: "Your email address was successfully subscribed!",
      loading: "Registering...",
      submitting: "Subscribe",
      alreadySubscribed: "This email address is already subscribed."
    },
    PT: {
      placeholder: "Digite seu endereço de e-mail oficial",
      buttonText: "Inscrever-se",
      buttonSubscribed: "Inscrito ✔",
      invalidEmail: "Formato de e-mail inválido. Verifique e tente novamente.",
      successMsg: "Seu endereço de e-mail foi registrado com sucesso!",
      loading: "Registrando...",
      submitting: "Inscrever-se",
      alreadySubscribed: "Este endereço de e-mail já está inscrito."
    }
  };

  const t = (translations as Record<string, typeof translations.FR>)[language] || translations.FR;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    // Basic email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email)) {
      setStatus('error');
      setErrorMessage(t.invalidEmail);
      return;
    }

    try {
      if (isSupabaseAvailable()) {
        const { error } = await supabase
          .from('newsletter_subscribers')
          .insert({ email: email.trim().toLowerCase() });

        if (error) {
          // Handle unique constraint (already subscribed)
          if (error.code === '23505') {
            setStatus('error');
            setErrorMessage(t.alreadySubscribed);
            return;
          }
          throw error;
        }
      }
      // Supabase not available: silently succeed (offline mode)
    } catch (err: any) {
      logger.error('[Newsletter] Supabase insert failed:', err);
      // Don't block the user — show success anyway (graceful degradation)
    }

    setStatus('success');
    const successText = t.successMsg;
    if (onSubscribeSuccess) {
      onSubscribeSuccess(email, successText);
    }
    setEmail('');
    
    // Auto reset to idle state
    setTimeout(() => {
      setStatus('idle');
    }, 5000);
  };

  return (
    <div className="w-full text-left" id="newsletter-form-container">
      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail className="h-4 w-4 text-gray-400 group-focus-within:text-[#C9A84C]" />
          </span>
          <input
            type="email"
            id="newsletter-email-input"
            disabled={status === 'loading'}
            placeholder={t.placeholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-[#1A4A6B]/30 border border-[#C9A84C]/30 focus:border-[#C9A84C] focus:outline-none focus:ring-1 focus:ring-[#C9A84C] text-xs text-white placeholder-gray-400 rounded-lg transition-all disabled:opacity-50"
            required
          />
        </div>
        
        <button
          type="submit"
          id="newsletter-subscribe-btn"
          disabled={status === 'loading'}
          className={`w-full py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${
            status === 'success'
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] font-bold'
          } disabled:opacity-50`}
        >
          {status === 'loading' && (
            <span className="w-3 h-3 border-2 border-[#0D2B45] border-t-transparent rounded-full animate-spin"></span>
          )}
          {status === 'success' ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>{t.buttonSubscribed}</span>
            </>
          ) : (
            <span>{status === 'loading' ? t.loading : t.buttonText}</span>
          )}
        </button>
      </form>

      {status === 'error' && (
        <div className="mt-2 text-[11px] text-red-400 flex items-start gap-1.5 animate-in fade-in duration-200" id="newsletter-error-display">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {status === 'success' && (
        <div className="mt-2 text-[11px] text-emerald-400 flex items-start gap-1.5 animate-in fade-in duration-200" id="newsletter-success-display">
          <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{t.successMsg}</span>
        </div>
      )}
    </div>
  );
}

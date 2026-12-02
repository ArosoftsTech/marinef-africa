import React, { useState } from 'react';
import { Sparkles, Check, ArrowRight, ArrowLeft, Heart, User, Award, CheckCircle, Mail, MapPin } from 'lucide-react';
import { getNgoMembers, saveNgoMembers } from '../lib/db';
import { NgoMember } from '../types';
import { supabase, isSupabaseAvailable } from '../lib/supabase';
import { useToast } from './ui/Toast';
import { logger } from '../lib/logger';

interface VolunteerRegistration {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  skills: string[];
  skillsDetail: string;
  preferredArea: string;
  availability: string;
}

const SKILL_OPTIONS = [
  { id: 'edu', label: 'Enseignement / Éducation aux jeunes filles', desc: 'Soutien académique, mentorat direct' },
  { id: 'agro', label: 'Agronomie / Permaculture & Maraîchage', desc: 'Accompagnement de coopératives paysannes' },
  { id: 'law', label: 'Droit foncier / Gestion juridique', desc: 'Aide à la délimitation foncière rurale' },
  { id: 'health', label: 'Santé publique / Soins côtiers', desc: 'Hygiène menstruelle, dispensaires mobiles' },
  { id: 'digital', label: 'Digital / Communication & Réseaux', desc: 'Formation en outils web et promotion' },
  { id: 'logo', label: 'Logistique / Conduite & Transport', desc: 'Distribution de bicyclettes et matériel' }
];

const IMPACT_AREAS = [
  { id: 'cfae', title: 'Chaque Fille à l’École (CFAE)', desc: 'Brise l’isolement et la déscolarisation des adolescentes.' },
  { id: 'fct', title: 'Femmes, Coopératives et Terre (FCT)', desc: 'Sécurise le cadastre et l’agro-transformation maraîchère.' },
  { id: 'fefa', title: 'Femmes Entrepreneures Francophones (FEFA)', desc: 'Boost de micro-entreprises avec microcrédit MBD.' },
  { id: 'all', title: 'Soutien Général & Urgences Côtières', desc: 'Aide polyvalente selon les besoins immédiats de terrain.' }
];

export default function JoinMovementForm() {
  const { addToast } = useToast();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<VolunteerRegistration>({
    fullName: '',
    email: '',
    phone: '',
    country: 'Côte d’Ivoire',
    skills: [],
    skillsDetail: '',
    preferredArea: 'cfae',
    availability: 'partiel'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [regCode, setRegCode] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSkillToggle = (skillLabel: string) => {
    setFormData(prev => {
      const isSelected = prev.skills.includes(skillLabel);
      return {
        ...prev,
        skills: isSelected 
          ? prev.skills.filter(s => s !== skillLabel) 
          : [...prev.skills, skillLabel]
      };
    });
  };

  const validateStep = () => {
    if (step === 1) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return (
        formData.fullName.trim() !== '' &&
        formData.email.trim() !== '' &&
        emailRegex.test(formData.email)
      );
    }
    if (step === 2) {
      return formData.skills.length > 0;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep(prev => prev + 1);
    } else {
      if (step === 1 && formData.fullName.trim() === '') {
        addToast('error', "Champs obligatoires", "Le nom complet est requis.");
      } else if (step === 1 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        addToast('error', "Email invalide", "Veuillez entrer une adresse email valide.");
      } else {
        addToast('error', "Champs obligatoires", "Veuillez renseigner les champs obligatoires avant de continuer.");
      }
    }
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const uniqueCode = "MVT-VOL-" + Math.floor(100000 + Math.random() * 900000);

    // 1. Persist to Supabase join_requests
    try {
      if (isSupabaseAvailable()) {
        await supabase.from('join_requests').insert({
          registration_code: uniqueCode,
          full_name: formData.fullName,
          email: formData.email,
          phone: formData.phone || null,
          country: formData.country,
          skills: formData.skills,
          skills_detail: formData.skillsDetail || null,
          preferred_area: formData.preferredArea,
          availability: formData.availability,
          status: 'pending',
        });
      }
    } catch (err) {
      logger.error('[JoinMovement] Supabase insert failed:', err);
    }

    // 2. Fallback: also save as NgoMember in localStorage for offline continuity
    try {
      const currentMembers = getNgoMembers();
      const newVol: NgoMember = {
        id: uniqueCode,
        name: formData.fullName,
        role: 'member',
        email: formData.email,
        phone: formData.phone || undefined,
        organization: `Antenne locale ${formData.country}`,
        status: 'active',
        registeredDate: new Date().toISOString().split('T')[0]
      };
      saveNgoMembers([...currentMembers, newVol]);
    } catch (err) {
      logger.error("Failed to persist new volunteer in local DB", err);
    }

    setRegCode(uniqueCode);
    setIsRegistered(true);
    setIsSubmitting(false);
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      country: 'Côte d’Ivoire',
      skills: [],
      skillsDetail: '',
      preferredArea: 'cfae',
      availability: 'partiel'
    });
    setStep(1);
    setIsRegistered(false);
  };

  return (
    <section className="bg-white p-6 md:p-10 rounded-2xl border border-gray-150 shadow-xl max-w-2xl mx-auto my-12 text-left" id="join-movement-section">
      <div className="border-b border-gray-100 pb-5 mb-6">
        <div className="flex items-center gap-2 text-[#C9A84C] mb-1">
          <Heart className="w-5 h-5 fill-current" />
          <span className="font-mono text-xs font-bold uppercase tracking-[0.2em]">Engagement Civique</span>
        </div>
        <h3 className="font-heading text-xl md:text-2xl text-[#0D2B45] font-bold uppercase tracking-wide">
          Rejoindre le Mouvement des Volontaires
        </h3>
        <p className="text-gray-500 text-xs mt-1.5 leading-relaxed">
          Mettez vos compétences professionnelles et académiques au service du développement durable côtier et de l'autonomisation des femmes africaines.
        </p>
      </div>

      {isRegistered ? (
        <div className="text-center py-8 space-y-6" id="volunteer-success-screen">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-200 shadow-inner">
            <CheckCircle className="w-10 h-10" />
          </div>
          
          <div className="space-y-2">
            <span className="text-emerald-600 font-mono text-[10px] font-bold uppercase tracking-widest block">Inscription Enregistrée !</span>
            <h4 className="font-heading text-lg text-[#0D2B45] font-black uppercase">Bienvenue à bord de l’Impact durable</h4>
            <p className="text-gray-500 text-xs max-w-md mx-auto leading-normal font-sans">
              Merci infiniment, <strong className="text-gray-800">{formData.fullName}</strong>. Votre dossier a été transmis avec succès à nos équipes régionales d’Abidjan et de Dakar.
            </p>
          </div>

          <div className="bg-[#FAF8F2] p-4 rounded-xl border border-[#C9A84C]/25 max-w-sm mx-auto space-y-2">
            <span className="text-[9px] font-mono uppercase text-gray-400 font-bold tracking-wider block">ID Unique de Suivi Temporel</span>
            <span className="font-mono text-[#0D2B45] font-bold text-lg block tracking-widest bg-white py-1 text-center rounded border shadow-inner">
              {regCode}
            </span>
            <p className="text-[10px] text-gray-500 italic">
              Veuillez conserver ce code. Notre secrétariat régional vous recontactera sous 48 heures pour organiser un entretien d’évaluation en ligne.
            </p>
          </div>

          <button
            onClick={resetForm}
            className="px-6 py-2.5 bg-[#0D2B45] hover:bg-[#C9A84C] hover:text-[#0D2B45] text-[#E8D5A3] font-mono text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer shadow mt-4"
          >
            S'inscrire à nouveau
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Progress Multi-step indicators */}
          <div className="flex items-center justify-between mb-8">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex-1 flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all ${
                  step === s 
                    ? 'bg-[#0D2B45] text-[#E8D5A3] ring-4 ring-[#C9A84C]/20 border border-[#C9A84C]' 
                    : step > s 
                      ? 'bg-emerald-500 text-white' 
                      : 'bg-slate-100 text-gray-400 border border-gray-200'
                }`}>
                  {step > s ? <Check className="w-4.5 h-4.5" /> : s}
                </div>
                {s < 4 && (
                  <div className={`flex-grow h-1 mx-2 rounded ${
                    step > s ? 'bg-emerald-500' : 'bg-gray-150'
                  }`} />
                )}
              </div>
            ))}
          </div>

          {/* STEP 1: Personal Details */}
          {step === 1 && (
            <div className="space-y-4" id="volunteer-step-1">
              <span className="text-xs text-[#C9A84C] font-mono uppercase tracking-widest font-black block mb-4">Étape 1 : Identité & Contact</span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-gray-500 font-bold mb-1.5">Nom Complet *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="fullName"
                      required
                      maxLength={100}
                      placeholder="Ex: Fatoumata Diop"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 text-gray-800 border-2 border-gray-150 rounded text-xs outline-none focus:border-[#C9A84C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-gray-500 font-bold mb-1.5">Adresse Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      required
                      maxLength={255}
                      placeholder="Ex: fatoumata@diop.org"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 text-gray-800 border-2 border-gray-150 rounded text-xs outline-none focus:border-[#C9A84C]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-gray-500 font-bold mb-1.5">Numéro de Téléphone</label>
                  <input
                    type="tel"
                    name="phone"
                    maxLength={20}
                    placeholder="Ex: +225 07 48 59 10 20"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 bg-slate-50 text-gray-800 border-2 border-gray-150 rounded text-xs outline-none focus:border-[#C9A84C] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-gray-500 font-bold mb-1.5">Pays & Région d'Impact</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <select
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 text-gray-800 border-2 border-gray-150 rounded text-xs outline-none focus:border-[#C9A84C]"
                    >
                      <option value="Côte d’Ivoire">Côte d’Ivoire (Abidjan, Yamoussoukro, Man)</option>
                      <option value="Sénégal">Sénégal (Saint-Louis, Dakar)</option>
                      <option value="Maroc">Maroc (Rabat, Littoral)</option>
                      <option value="Gabon">Gabon (Mangroves de l'Estuaire)</option>
                      <option value="Égypte">Égypte (Alexandrie, Hydrographie)</option>
                      <option value="Tunisie">Tunisie (Éducation Marine)</option>
                      <option value="Autre">Autre Région Francophone d’Afrique</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Skills Selection */}
          {step === 2 && (
            <div className="space-y-4" id="volunteer-step-2">
              <span className="text-xs text-[#C9A84C] font-mono uppercase tracking-widest font-black block mb-4">Étape 2 : Compétences & Spécialités</span>
              
              <p className="text-[11px] text-gray-500 mb-3">Sélectionnez au moins une compétence clé (plusieurs choix possibles) :</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {SKILL_OPTIONS.map((option) => {
                  const isSelected = formData.skills.includes(option.label);
                  return (
                    <button
                      type="button"
                      key={option.id}
                      onClick={() => handleSkillToggle(option.label)}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex gap-3 ${
                        isSelected 
                          ? 'border-[#C9A84C] bg-[#FAF8F2] shadow-sm ring-1 ring-[#C9A84C]/30' 
                          : 'border-gray-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected ? 'bg-[#0D2B45] text-[#E8D5A3] border-[#C9A84C]' : 'border-gray-300'
                      }`}>
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#0D2B45]">{option.label}</h4>
                        <p className="text-[10px] text-gray-500 font-sans mt-0.5">{option.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-500 font-bold mb-1.5">Précisions sur vos compétences spécifiques</label>
                <textarea
                  name="skillsDetail"
                  rows={2}
                  maxLength={500}
                  placeholder="Ex : 5 ans d’expérience dans l’accompagnement de coopératives de femmes en milieu rural / Ingénieur agronome stagiaire, familier de l’irrigation goutte-à-goutte..."
                  value={formData.skillsDetail}
                  onChange={handleInputChange}
                  className="w-full p-3 bg-slate-50 text-gray-800 border-2 border-gray-150 rounded text-xs outline-none focus:border-[#C9A84C]"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Field & Area Preferences */}
          {step === 3 && (
            <div className="space-y-4" id="volunteer-step-3">
              <span className="text-xs text-[#C9A84C] font-mono uppercase tracking-widest font-black block mb-4">Étape 3 : Domaines d'Impact Préférés</span>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-500 font-bold mb-2">Quel programme de la fondation souhaitez-vous appuyer ?</label>
                <div className="space-y-2">
                  {IMPACT_AREAS.map((area) => (
                    <label 
                      key={area.id}
                      className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                        formData.preferredArea === area.id 
                          ? 'border-[#C9A84C] bg-[#FAF8F2] shadow-sm' 
                          : 'border-gray-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="preferredArea"
                        value={area.id}
                        checked={formData.preferredArea === area.id}
                        onChange={handleInputChange}
                        className="mt-1 outline-none accent-[#0D2B45]"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-[#0D2B45]">{area.title}</h4>
                        <p className="text-[10px] text-gray-500 font-sans mt-0.5">{area.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-500 font-bold mb-1.5">Quelle est votre disponibilité ?</label>
                <select
                  name="availability"
                  value={formData.availability}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2.5 bg-slate-50 text-gray-800 border-2 border-gray-150 rounded text-xs outline-none focus:border-[#C9A84C]"
                >
                  <option value="partiel">Temps partiel (Soirs et week-ends - Mentorat à distance)</option>
                  <option value="plein">Temps plein (Implication directe de terrain en Afrique)</option>
                  <option value="ponctuel">Mission ponctuelle ciblée (1 à 2 mois sur place)</option>
                  <option value="mensuel">Quelques heures par mois (Appui consultatif)</option>
                </select>
              </div>
            </div>
          )}

          {/* STEP 4: Review and Submit */}
          {step === 4 && (
            <div className="space-y-4" id="volunteer-step-4">
              <span className="text-xs text-[#C9A84C] font-mono uppercase tracking-widest font-black block mb-4">Étape 4 : Validation du Dossier anonyme</span>

              <div className="bg-slate-50 p-4 rounded-xl border border-gray-150 space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-400 block text-[9px] font-mono uppercase font-bold tracking-wider mb-0.5">Volontaire</span>
                    <span className="font-bold text-[#0D2B45]">{formData.fullName}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[9px] font-mono uppercase font-bold tracking-wider mb-0.5">Email</span>
                    <span className="font-sans font-medium">{formData.email}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-400 block text-[9px] font-mono uppercase font-bold tracking-wider mb-0.5">Zone d'intervention</span>
                    <span className="font-semibold text-gray-700">{formData.country}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[9px] font-mono uppercase font-bold tracking-wider mb-0.5">Disponibilité</span>
                    <span className="font-semibold text-[#C9A84C] uppercase tracking-wide text-[10px]">{formData.availability}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200/65 pt-3">
                  <span className="text-gray-400 block text-[9px] font-mono uppercase font-bold tracking-wider mb-0.5">Compétences validées</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {formData.skills.map(s => (
                      <span key={s} className="bg-[#0D2B45] text-white border border-[#C9A84C]/35 font-mono text-[9px] font-bold uppercase rounded px-2 py-0.5">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-200/65 pt-3">
                  <span className="text-gray-400 block text-[9px] font-mono uppercase font-bold tracking-wider mb-0.5">Projet de Rattachement</span>
                  <span className="font-bold text-[#0D2B45] uppercase">
                    {IMPACT_AREAS.find(a => a.id === formData.preferredArea)?.title}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded bg-violet-50 text-violet-950 font-sans text-[11px] leading-relaxed border border-violet-200">
                <span>🔒 <strong>Engagement mutuel :</strong> Vos données sont collectées conformément à la déontologie multilatérale des Nations Unies, et ne seront divulguées à aucun tiers commercial.</span>
              </div>
            </div>
          )}

          {/* Form Actions footer */}
          <div className="flex justify-between items-center pt-5 border-t border-gray-150">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2.5 rounded-lg border border-gray-300 hover:bg-slate-50 text-gray-600 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all bg-white"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Précédent</span>
              </button>
            )}
            <div className="flex-grow" />

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 bg-[#0D2B45] hover:bg-[#1A4A6B] text-white font-mono text-xs font-bold uppercase tracking-widest rounded-lg flex items-center gap-1.5 cursor-pointer shadow transition-transform"
              >
                <span>Suivant</span>
                <ArrowRight className="w-4 h-4 text-[#C9A84C]" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-heading text-xs font-black uppercase tracking-widest rounded-lg flex items-center gap-1.5 cursor-pointer shadow-md disabled:bg-slate-300 transition-all text-center"
              >
                {isSubmitting ? (
                  <span>Transmission...</span>
                ) : (
                  <>
                    <span>Soumettre ma Candidature</span>
                    <Sparkles className="w-4 h-4 text-[#E8D5A3]" />
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}

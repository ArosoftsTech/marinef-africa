import React from 'react';
import { MapPin, Star, Send, Radio } from 'lucide-react';

interface NgoSurveyPhoneProps {
  surveyRespondent: string;
  setRespondent: (v: string) => void;
  surveyRegion: string;
  setSurveyRegion: (v: string) => void;
  surveySubject: string;
  setSurveySubject: (v: any) => void;
  surveyOpinionText: string;
  setSurveyOpinionText: (v: string) => void;
  surveyRating: number;
  setSurveyRating: (v: number) => void;
  surveyCoords: string;
  setSurveyCoords: (v: string) => void;
  isGpsActive: boolean;
  setIsGpsActive: (v: boolean) => void;
  handleSubmitSurvey: (e: React.FormEvent) => void;
  setIsScannerOpen: (v: boolean) => void;
  setScannerTargetField: (v: any) => void;
  playSystemSound: () => void;
  surveys: any[];
  currentUser: any;
  getSubjectLabel: (s: string) => string;
}

export default function NgoSurveyPhone(props: NgoSurveyPhoneProps) {
  const {
    surveyRespondent, setRespondent,
    surveyRegion, setSurveyRegion,
    surveySubject, setSurveySubject,
    surveyOpinionText, setSurveyOpinionText,
    surveyRating, setSurveyRating,
    surveyCoords, isGpsActive, setIsGpsActive,
    handleSubmitSurvey,
    setIsScannerOpen, setScannerTargetField, playSystemSound,
    surveys, currentUser, getSubjectLabel,
  } = props;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-300">
      {/* Left: Phone Mockup */}
      <div className="lg:col-span-6 flex justify-center">
        <div className="relative w-full max-w-[340px] bg-[#07192A] border-[10px] border-[#C9A84C]/40 rounded-[40px] shadow-2xl p-5 overflow-hidden font-sans border-solid ring-8 ring-blue-950/20" id="investigator-phone-mockup">
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-4 bg-black rounded-full z-20 flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-gray-800 rounded-full mr-12"></div>
            <div className="w-8 h-1 bg-gray-900 rounded"></div>
          </div>
          <div className="pt-4 pb-2 text-center border-b border-white/5 mb-4 relative z-10">
            <div className="flex justify-between text-[9px] font-mono text-gray-400 px-2 mt-1">
              <span>07:44 ⌛</span>
              <span>🌍 GPS Actif</span>
            </div>
            <h5 className="text-[#C9A84C] font-mono text-[9px] uppercase font-bold tracking-wider mt-2 block">Dôme Mobile Enquêteur</h5>
            <h4 className="text-white text-xs font-black uppercase tracking-tight mt-0.5">Saisie d'Opinion Locale</h4>
          </div>
          <form onSubmit={handleSubmitSurvey} className="space-y-4 text-left relative z-10">
            <div>
              <label className="block text-[9px] font-mono text-gray-400 uppercase font-bold mb-1">Cible de la population *</label>
              <input type="text" required placeholder="Ex: Mères maraîchères de Géro"
                value={surveyRespondent} onChange={(e) => setRespondent(e.target.value)}
                className="w-full bg-[#0D2338] text-white border border-white/10 rounded-lg py-1.5 px-2.5 text-xs outline-none focus:border-[#C9A84C]" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[9px] font-mono text-gray-400 uppercase font-bold mb-1">Région *</label>
                <select value={surveyRegion} onChange={(e) => setSurveyRegion(e.target.value)}
                  className="w-full bg-[#0D2338] text-white border border-white/10 rounded-lg py-1.5 px-2 text-[11px] outline-none">
                  <option value="Grand-Bassam">Grand-Bassam</option>
                  <option value="Bondoukou">Bondoukou</option>
                  <option value="Bouaké">Bouaké</option>
                  <option value="Yamoussoukro">Yamoussoukro</option>
                  <option value="Abidjan-Riviera">Abidjan Riviera</option>
                  <option value="San Pedro">San Pedro</option>
                  <option value="Gagnoa">Gagnoa</option>
                </select>
              </div>
              <div>
                <label className="block text-[9px] font-mono text-gray-400 uppercase font-bold mb-1">Sujet *</label>
                <select value={surveySubject} onChange={(e) => setSurveySubject(e.target.value)}
                  className="w-full bg-[#0D2338] text-white border border-white/10 rounded-lg py-1.5 px-2 text-[11px] outline-none">
                  <option value="water_access">🚰 Accès Eau</option>
                  <option value="solar_energy">☀️ Solaire rural</option>
                  <option value="female_microfinance">🌱 Microfinance</option>
                  <option value="school_bikes">🚲 Vélos CFAE</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[9px] font-mono text-gray-400 uppercase font-bold mb-1 flex justify-between">
                <span>Évaluation</span>
                <span className="text-[#C9A84C]">{surveyRating} / 5</span>
              </label>
              <div className="flex gap-1.5 justify-center py-2 bg-[#0D2338] rounded-lg border border-white/5">
                {[1, 2, 3, 4, 5].map((stars) => (
                  <button key={stars} type="button" onClick={() => setSurveyRating(stars)}
                    className="focus:outline-none cursor-pointer hover:scale-110 transition-transform">
                    <Star className={`w-5 h-5 ${stars <= surveyRating ? 'text-[#C9A84C] fill-current' : 'text-gray-600'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[9px] font-mono text-gray-400 uppercase font-bold">Avis *</label>
                <button type="button" onClick={() => { setScannerTargetField('survey'); setIsScannerOpen(true); playSystemSound(); }}
                  className="text-[#C9A84C] text-[8px] font-mono font-bold hover:underline uppercase flex items-center gap-0.5 cursor-pointer">
                  📷 Scan QR
                </button>
              </div>
              <textarea required rows={3} placeholder="Retranscription exacte..."
                value={surveyOpinionText} onChange={(e) => setSurveyOpinionText(e.target.value)}
                className="w-full bg-[#0D2338] text-white border border-white/10 rounded-lg py-1.5 px-2.5 text-xs outline-none focus:border-[#C9A84C] resize-none" />
            </div>
            <div className="bg-[#091D2F] px-3 py-2 rounded-lg border border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-[#1ABB9C]" />
                <span className="text-[10px] font-mono text-gray-400">Position : {surveyCoords}</span>
              </div>
              <button type="button" onClick={() => setIsGpsActive(!isGpsActive)}
                className={`py-0.5 px-1.5 rounded font-mono text-[8px] uppercase font-bold ${isGpsActive ? 'bg-[#1ABB9C]/15 text-[#1ABB9C]' : 'bg-red-500/15 text-red-500'}`}>
                {isGpsActive ? 'GPS ON' : 'GPS OFF'}
              </button>
            </div>
            <button type="submit"
              className="w-full py-2.5 bg-[#C9A84C] hover:bg-amber-600 text-[#0D2B45] font-heading font-black text-xs uppercase tracking-widest rounded-xl shadow flex items-center justify-center gap-1.5 cursor-pointer">
              <span>Transmettre Live</span>
              <Send className="w-3.5 h-3.5 fill-current" />
            </button>
          </form>
          <div className="w-20 h-1 bg-gray-500 mx-auto rounded mt-4"></div>
        </div>
      </div>

      {/* Right: Instructions & History */}
      <div className="lg:col-span-6 space-y-6 text-left">
        <div className="bg-[#102D45] p-5 rounded-2xl border border-white/5">
          <h4 className="font-heading uppercase text-xs font-bold text-[#C9A84C] tracking-wide mb-2">Instructions</h4>
          <p className="text-gray-300 text-xs leading-normal">
            Lorsque vous êtes sur le terrain, écoutez attentivement les récits de la population. Transmettez les opinions libres directement depuis votre téléphone.
          </p>
        </div>
        <div className="space-y-3">
          <h4 className="font-heading uppercase text-xs font-bold text-white tracking-wider flex items-center gap-2">
            <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
            Vos Enregistrements ({surveys.filter((s: any) => s.investigatorId === currentUser?.id).length})
          </h4>
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {surveys.filter((s: any) => s.investigatorId === currentUser?.id).map((survey: any) => (
              <div key={survey.id} className="p-4 bg-[#091D2F] rounded-xl border border-white/5 relative">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="font-mono text-[9px] text-[#C9A84C] bg-[#0D2B45] px-1.5 py-0.5 rounded border border-[#C9A84C]/10 uppercase font-bold">
                      {getSubjectLabel(survey.subject)}
                    </span>
                    <h5 className="font-bold text-white text-xs uppercase mt-1.5">Population : {survey.respondentGroup}</h5>
                  </div>
                  <div className="flex gap-0.5 text-[#C9A84C]">
                    {Array.from({ length: survey.satisfactionLevel }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-gray-400 text-xs font-sans mt-2 italic leading-relaxed">« {survey.opinionText} »</p>
                <div className="flex justify-between text-[9px] font-mono text-gray-500 mt-3 pt-2 border-t border-white/5">
                  <span>📍 {survey.region}</span>
                  <span>📅 {survey.date}</span>
                </div>
              </div>
            ))}
            {surveys.filter((s: any) => s.investigatorId === currentUser?.id).length === 0 && (
              <div className="text-center py-6 text-xs text-gray-500 italic">Aucun retour d'enquête.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

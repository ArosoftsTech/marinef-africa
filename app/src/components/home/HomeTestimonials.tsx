import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Quote, Sparkles } from 'lucide-react';
import type { HomeState } from './useHomeState';

export default function HomeTestimonials({ s }: { s: HomeState }) {
  const testimonial = s.testimonials[s.testimonialIndex];
  if (!testimonial) return null;

  return (
    <section className="bg-gradient-to-b from-[#0D2B45] via-[#0A1F33] to-[#07192A] text-white py-24 px-6 relative overflow-hidden border-t border-b border-[#C9A84C]/20" id="testimonies-carousel">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:24px_24px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#C9A84C]/5 blur-3xl rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <span className="text-[#E8D5A3] font-sans text-xs md:text-sm font-semibold uppercase tracking-[0.035em] block">
            Témoignages vivants
          </span>
          <h3 className="font-heading text-2xl md:text-3xl lg:text-4xl text-white font-bold tracking-normal mt-2">
            Échos et impacts directs du terrain
          </h3>
          <div className="w-12 h-0.5 bg-[#C9A84C] mx-auto mt-4" />
        </div>

        <div className="relative bg-white/5 backdrop-blur-xl p-8 md:p-12 rounded-3xl border border-white/10 shadow-2xl min-h-[300px] flex flex-col justify-between overflow-hidden">
          <Quote className="absolute top-6 left-6 w-14 h-14 text-[#C9A84C]/15 pointer-events-none" />

          <AnimatePresence mode="wait">
            <motion.div
              key={s.testimonialIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 pt-4 flex-grow"
            >
              <p className="font-heading italic font-medium text-lg md:text-2xl text-[#E8D5A3] leading-relaxed mb-8 block drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
                « {testimonial.quote} »
              </p>

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-6 border-t border-white/10">
                <div className="flex items-center gap-3.5">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-13 h-13 rounded-full object-cover border-2 border-[#C9A84C] shadow-lg shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-left">
                    <h4 className="font-heading text-base font-bold text-white tracking-normal">{testimonial.name}</h4>
                    <span className="text-sm text-slate-300 font-sans block mt-0.5">{testimonial.role}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="flex gap-2">
                    {s.testimonials.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => s.setTestimonialIndex(idx)}
                        aria-label={`Aller au témoignage ${idx + 1}`}
                        className={`h-2.5 rounded-full transition-all duration-300 focus:outline-none cursor-pointer ${
                          idx === s.testimonialIndex ? 'w-7 bg-[#C9A84C]' : 'w-2.5 bg-white/20 hover:bg-white/50'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={s.handlePrevTestimonial}
                      aria-label="Témoignage précédent"
                      className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-[#C9A84C] text-slate-200 hover:text-[#0D2B45] border border-white/10 transition-all duration-200 active:scale-95 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={s.handleNextTestimonial}
                      aria-label="Témoignage suivant"
                      className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-[#C9A84C] text-slate-200 hover:text-[#0D2B45] border border-white/10 transition-all duration-200 active:scale-95 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/5 rounded-b-3xl overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] animate-[shrink_7000ms_linear_infinite]" style={{ transformOrigin: 'left' }} />
          </div>
        </div>
      </div>
    </section>
  );
}

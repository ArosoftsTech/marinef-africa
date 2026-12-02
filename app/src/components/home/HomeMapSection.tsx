import InteractiveMap from '../InteractiveMap';

export default function HomeMapSection() {
  return (
    <section className="bg-[#0a2033] py-20 px-4 scroll-mt-20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.25em] block">Souveraineté Géographique</span>
          <h3 className="font-heading text-2xl md:text-4xl text-white font-medium uppercase tracking-wider mt-2">Notre Présence en Afrique</h3>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4" />
          <p className="text-gray-400 text-xs max-w-xl mx-auto mt-3 font-sans">
            Cliquez sur les pôles d'intervention lumineux dorés ci-dessous pour inspecter les jalons, les budgets locaux alloués et les équipes en charge.
          </p>
        </div>
        <InteractiveMap />
      </div>
    </section>
  );
}

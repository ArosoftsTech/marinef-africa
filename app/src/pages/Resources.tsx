import MaterialIcon from '../icons/MaterialIcon';

const docs = [
  { icon: 'description', title: '2024 Institutional Charter', desc: 'The primary governance document defining the Marine Foundation Africa\'s objectives and operational protocols.', type: 'PDF', size: '2.4 MB' },
  { icon: 'article', title: 'Membership Guidelines', desc: 'Procedural requirements for institutional and individual membership applications for the fiscal year.', type: 'DOCX', size: '1.1 MB' },
  { icon: 'policy', title: 'Annual Strategic Report', desc: 'Comprehensive review of maritime initiatives across African territorial waters and policy impacts.', type: 'PDF', size: '5.7 MB', featured: true },
];

const laws = [
  { title: 'UNCLOS III: Consolidated Text', sub: 'United Nations Convention on the Law of the Sea', date: 'Oct 2023' },
  { title: 'IMO SOLAS Convention 2024', sub: 'Safety of Life at Sea - Amended Protocol', date: 'Jan 2024' },
  { title: 'Regional Maritime Security Protocol', sub: 'Gulf of Guinea Inter-state Agreement', date: 'Dec 2023' },
];

export default function Resources() {
  return (
    <div>
      {/* Hero */}
      <section className="h-64 md:h-80 bg-[#061A2A] flex items-center px-4 md:px-16">
        <div className="max-w-[1200px] mx-auto w-full">
          <h1 className="font-serif text-[32px] md:text-[40px] font-bold text-[#E8D5A3] max-w-2xl leading-tight">
            Knowledge Repository &amp; Institutional Assets
          </h1>
          <p className="text-lg text-white/80 mt-4 max-w-xl">
            Access authoritative maritime law, institutional charters, and professional foundation resources.
          </p>
        </div>
      </section>

      {/* Filter bar */}
      <section className="bg-[#eeeeee] py-4 px-4 md:px-16">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="relative w-full md:w-96">
            <MaterialIcon icon="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#73777e]" />
            <input className="w-full pl-10 pr-4 py-2 bg-white border border-[#c3c6ce] rounded-sm outline-none text-base" placeholder="Search resources..." type="text" />
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-[#00162a] text-[#E8D5A3] text-[14px] font-semibold rounded-sm">All Documents</button>
            <button className="px-4 py-2 bg-white border border-[#c3c6ce] text-[14px] font-semibold rounded-sm">PDFs Only</button>
            <button className="px-4 py-2 bg-white border border-[#c3c6ce] text-[14px] font-semibold rounded-sm">Foundation Assets</button>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 px-4 md:px-16 max-w-[1200px] mx-auto">
        {/* Docs */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8 border-l-4 border-[#A68936] pl-4">
            <h2 className="text-[28px] font-semibold text-[#00162a]">Institutional Documents</h2>
            <span className="bg-[#A68936] text-[#d0e4ff] px-2 py-0.5 rounded-full text-[12px] font-semibold">4 FILES</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {docs.map((d, i) => (
              <div key={i} className={`p-6 ${d.featured ? 'bg-[#0d2b45] text-white' : 'bg-white border border-[#2e4964]/15'}`}>
                {d.featured && <div className="flex justify-end mb-2"><span className="bg-[#A68936] text-white text-[10px] px-2 py-1 uppercase font-semibold">Essential</span></div>}
                <MaterialIcon icon={d.icon} className={`text-4xl mb-4 ${d.featured ? 'text-[#E8D5A3]' : 'text-[#00162a]'}`} />
                <h3 className={`text-xl font-semibold mb-2 ${d.featured ? 'text-[#E8D5A3]' : 'text-[#00162a]'}`}>{d.title}</h3>
                <p className={`text-base mb-4 ${d.featured ? 'text-white/70' : 'text-[#43474d]'}`}>{d.desc}</p>
                <span className="text-[12px] text-[#c3c6ce]">{d.type} &bull; {d.size}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Laws */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8 border-l-4 border-[#A68936] pl-4">
            <h2 className="text-[28px] font-semibold text-[#00162a]">Maritime Law</h2>
            <span className="bg-[#A68936] text-[#d0e4ff] px-2 py-0.5 rounded-full text-[12px] font-semibold">ARCHIVE</span>
          </div>
          <div className="bg-white border border-[#2e4964]/15">
            <div className="grid grid-cols-12 bg-[#eeeeee] py-3 px-6 text-[12px] font-semibold text-[#43474d] uppercase">
              <div className="col-span-6">Document Name</div>
              <div className="col-span-2 text-center">Type</div>
              <div className="col-span-2 text-center">Date</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>
            {laws.map((law, i) => (
              <div key={i} className={`grid grid-cols-12 items-center py-4 px-6 ${i % 2 === 0 ? 'bg-[rgba(232,213,163,0.05)]' : ''}`}>
                <div className="col-span-6 flex items-center gap-4">
                  <MaterialIcon icon="gavel" className="text-[#00162a]" />
                  <div>
                    <p className="text-[14px] font-semibold text-[#00162a]">{law.title}</p>
                    <p className="text-[12px] text-[#73777e]">{law.sub}</p>
                  </div>
                </div>
                <div className="col-span-2 text-center text-[12px] text-[#43474d]">PDF</div>
                <div className="col-span-2 text-center text-[12px] text-[#43474d]">{law.date}</div>
                <div className="col-span-2 text-right"><MaterialIcon icon="download" className="text-[#A68936]" /></div>
              </div>
            ))}
          </div>
        </div>

        {/* Assets */}
        <div>
          <div className="flex items-center gap-3 mb-8 border-l-4 border-[#A68936] pl-4">
            <h2 className="text-[28px] font-semibold text-[#00162a]">Foundation Assets</h2>
            <span className="bg-[#A68936] text-[#d0e4ff] px-2 py-0.5 rounded-full text-[12px] font-semibold">MEDIA KIT</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="aspect-square bg-[#f3f3f3] border border-[#c3c6ce]/15 flex flex-col items-center justify-center p-4">
              <div className="w-24 h-24 bg-[#0d2b45] rounded-sm flex items-center justify-center mb-4"><span className="text-[#E8D5A3] text-3xl font-bold">M</span></div>
              <p className="text-[14px] font-semibold text-[#00162a]">Primary Logo</p>
              <p className="text-[12px] text-[#73777e]">PNG, SVG</p>
            </div>
            <div className="md:col-span-2 bg-[#f3f3f3] border border-[#c3c6ce]/15 flex flex-col items-center justify-center p-4">
              <div className="w-full h-24 mb-4 bg-gradient-to-r from-[#0d2b45] to-[#1a4a6b] flex items-center justify-center"><span className="text-[#E8D5A3] text-lg font-semibold tracking-widest">MARINE FOUNDATION AFRICA</span></div>
              <p className="text-[14px] font-semibold text-[#00162a]">Corporate Banner v2</p>
              <p className="text-[12px] text-[#73777e]">JPEG High-Res</p>
            </div>
            <div className="aspect-square bg-[#f3f3f3] border border-[#c3c6ce]/15 flex flex-col items-center justify-center p-4">
              <div className="w-24 h-24 bg-[#00162a] rounded-sm flex items-center justify-center mb-4"><MaterialIcon icon="folder_zip" className="text-[#E8D5A3] text-4xl" /></div>
              <p className="text-[14px] font-semibold text-[#00162a]">Identity Elements</p>
              <p className="text-[12px] text-[#73777e]">Vector Pack</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#00162a] py-16 px-4 md:px-16">
        <div className="max-w-[1200px] mx-auto text-center">
          <h2 className="text-[28px] font-semibold text-[#E8D5A3] mb-6">Need Restricted Institutional Access?</h2>
          <p className="text-lg text-white/70 mb-8 max-w-2xl mx-auto">Confidential maritime documents and committee minutes are available to Tier 1 members and state representatives only.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button className="px-8 py-3 bg-[#A68936] text-[#00162a] font-semibold text-[14px]">Request Secure Access</button>
            <button className="px-8 py-3 border border-[#E8D5A3] text-[#E8D5A3] font-semibold text-[14px]">Contact Institutional Office</button>
          </div>
        </div>
      </section>
    </div>
  );
}

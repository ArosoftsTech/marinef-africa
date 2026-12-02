import MaterialIcon from '../icons/MaterialIcon';

const workshops = [
  {
    tag: 'MARITIME LAW', tagClass: 'text-[#A68936]', title: 'Paris International Maritime Legal Summit',
    date: 'DEC 02, 2024', location: 'Paris, FR',
    imgClass: 'bg-[#eeeeee]',
  },
  {
    tag: 'CREDENTIALING', tagClass: 'text-[#A68936]', title: 'Advanced Officer Certification Workshop',
    date: 'JAN 15, 2025', location: 'Online / Cape Town',
    imgClass: 'bg-[#eeeeee]',
  },
  {
    tag: 'NETWORKING', tagClass: 'text-[#A68936]', title: 'Institutional Members Networking Night',
    date: 'FEB 22, 2025', location: 'Lagos, NG',
    imgClass: 'bg-[#eeeeee]',
  },
];

export default function Events() {
  return (
    <div className="min-h-full relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#00162a 0.5px, transparent 0.5px)', backgroundSize: '24px 24px', opacity: 0.03 }} />

      <section className="max-w-[1200px] mx-auto px-4 md:px-16 py-12 relative">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-[1px] w-12 bg-[#A68936]" />
            <span className="text-[14px] font-semibold text-[#A68936] uppercase tracking-widest">Global Maritime Agenda</span>
          </div>
          <h1 className="font-serif text-[32px] md:text-[40px] font-bold text-[#00162a] mb-4">Upcoming Professional Events</h1>
          <p className="text-lg text-[#43474d] max-w-2xl">
            Connect with industry leaders, participate in regulatory forums, and advance your maritime career through our curated global events.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Featured: West African Maritime Summit */}
          <div className="md:col-span-8 group relative overflow-hidden bg-white border border-[#73777e]/15 shadow-sm transition-all hover:shadow-md" style={{ borderLeft: '4px solid #A68936' }}>
            <div className="grid md:grid-cols-2 h-full">
              <div className="relative h-64 md:h-full bg-[#0d2b45]">
                <div className="absolute inset-0 bg-[#00162a]/20 group-hover:bg-transparent transition-colors duration-500 z-10" />
                <div className="absolute top-4 left-4 z-20">
                  <span className="bg-[#A68936] text-white text-[12px] font-semibold px-3 py-1 uppercase tracking-tighter">Featured Summit</span>
                </div>
              </div>
              <div className="p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-[#A68936] mb-4">
                    <MaterialIcon icon="calendar_today" className="text-sm" />
                    <span className="text-[14px] font-semibold">OCTOBER 12-14, 2024</span>
                  </div>
                  <h2 className="text-[28px] font-semibold text-[#00162a] mb-4">West African Maritime Summit 2024</h2>
                  <p className="text-[#43474d] mb-6">
                    The definitive gathering for regional maritime authorities, shipping magnates, and certification bodies to discuss the future of the Atlantic corridor.
                  </p>
                  <div className="flex items-center gap-4 text-[#1a1c1c]/70 text-[14px] font-semibold mb-8">
                    <div className="flex items-center gap-1">
                      <MaterialIcon icon="location_on" className="text-base" />
                      Abidjan, Côte d'Ivoire
                    </div>
                    <div className="flex items-center gap-1">
                      <MaterialIcon icon="groups" className="text-base" />
                      500+ Attendees
                    </div>
                  </div>
                </div>
                <button className="w-full bg-[#00162a] text-white py-4 text-[14px] font-semibold uppercase tracking-widest hover:bg-[#002c46] transition-all border-b border-[#A68936] active:scale-95">
                  Register Attendance
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar: Tokyo Forum */}
          <div className="md:col-span-4 bg-[#00162a] p-8 flex flex-col justify-between border border-[#A68936]/30 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <MaterialIcon icon="anchor" className="text-8xl text-white" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 text-[#E8D5A3] mb-4">
                <MaterialIcon icon="event" className="text-sm" />
                <span className="text-[14px] font-semibold">NOVEMBER 05, 2024</span>
              </div>
              <h2 className="text-[28px] font-semibold text-white mb-4">Tokyo Global Ocean Forum</h2>
              <p className="text-[#7893b2] mb-8">
                High-level dialogue on maritime decarbonization and sustainable naval engineering in cooperation with Asian partners.
              </p>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 text-[#E8D5A3]/80">
                  <MaterialIcon icon="map" />
                  <span className="text-[14px] font-semibold">Minato-ku, Tokyo</span>
                </div>
              </div>
            </div>
            <button className="w-full bg-[#A68936] text-[#00162a] py-4 text-[14px] font-semibold uppercase tracking-widest hover:bg-[#E8D5A3] transition-all active:scale-95">
              Secure Spot
            </button>
          </div>

          {/* Regional Workshops */}
          <div className="md:col-span-12 mt-6">
            <div className="flex justify-between items-end mb-8 border-b border-[#73777e]/10 pb-4">
              <h3 className="text-[28px] font-semibold text-[#00162a]">Regional Workshops &amp; Seminars</h3>
              <div className="flex gap-4">
                <button className="p-2 border border-[#73777e]/20 hover:bg-[#eeeeee] transition-colors">
                  <MaterialIcon icon="grid_view" />
                </button>
                <button className="p-2 border border-[#73777e]/20 hover:bg-[#eeeeee] transition-colors">
                  <MaterialIcon icon="view_list" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {workshops.map((w, i) => (
                <div key={i} className="bg-white border border-[#73777e]/15 p-6 hover:shadow-lg transition-all group">
                  <div className="aspect-video w-full mb-6 overflow-hidden bg-[#eeeeee] flex items-center justify-center">
                    <MaterialIcon icon="image" className="text-4xl text-[#c3c6ce]" />
                  </div>
                  <span className="text-[12px] font-semibold text-[#A68936] mb-2 block">{w.tag}</span>
                  <h4 className="text-xl font-semibold text-[#00162a] mb-3">{w.title}</h4>
                  <div className="flex items-center gap-2 text-[#43474d] text-[14px] font-semibold mb-6">
                    <MaterialIcon icon="schedule" className="text-base" />
                    {w.date}
                    <span className="mx-2 opacity-30">|</span>
                    <MaterialIcon icon="location_on" className="text-base" />
                    {w.location}
                  </div>
                  <button className="w-full py-3 border border-[#00162a] text-[#00162a] text-[14px] font-semibold uppercase hover:bg-[#00162a] hover:text-white transition-all">
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Calendar CTA */}
        <div className="mt-20 bg-[#f3f3f3] p-8 md:p-12 border-l-4 border-[#A68936] flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <h3 className="text-[28px] font-semibold text-[#00162a] mb-2">Sync with Your Professional Calendar</h3>
            <p className="text-[#43474d]">Never miss a critical summit or certification deadline with our iCal and Outlook integration.</p>
          </div>
          <button className="whitespace-nowrap flex items-center gap-3 bg-white border border-[#73777e]/20 px-8 py-4 text-[14px] font-semibold hover:shadow-sm transition-all active:scale-95">
            <MaterialIcon icon="calendar_add_on" />
            ADD TO CALENDAR
          </button>
        </div>
      </section>
    </div>
  );
}

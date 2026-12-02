import { motion } from 'motion/react';
import { ArrowRight, Calendar, Clock, User } from 'lucide-react';
import { BLOG_POSTS } from '../../data/mockData';

export default function HomeBlog({ setActiveView, setSelectedArticle }: {
  setActiveView: (v: string) => void; setSelectedArticle: (post: any) => void;
}) {
  const handleRead = (post: any) => {
    setSelectedArticle(post);
    setActiveView('blog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="bg-[#0b2134] py-24 px-6 text-white border-t border-[#C9A84C]/20" id="actualities-news-home">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div>
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.25em] block">Journal de Bord</span>
            <h3 className="font-heading text-2xl md:text-3xl lg:text-4xl text-white font-medium uppercase tracking-wider mt-2">
              Derniers communiqués et dépêches
            </h3>
            <div className="w-12 h-0.5 bg-[#C9A84C] mt-3" />
          </div>
          <button
            onClick={() => { setActiveView('blog'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="px-5 py-2.5 bg-transparent border border-[#C9A84C] hover:bg-white/5 text-[#C9A84C] hover:text-white font-heading text-xs uppercase tracking-widest rounded-xl transition-all active:scale-[0.98] cursor-pointer inline-flex items-center gap-2"
          >
            <span>Consulter toutes les actualités</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {BLOG_POSTS.slice(0, 3).map((post, idx) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -6, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } }}
              className="bg-[#0D2B45] rounded-2xl overflow-hidden border border-[#C9A84C]/20 hover:border-[#C9A84C] flex flex-col justify-between shadow-lg hover:shadow-2xl transition-all duration-300 group"
            >
              <div className="h-48 overflow-hidden relative bg-slate-900">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-3.5 left-3.5 bg-[#0D2B45]/90 backdrop-blur-md text-[#C9A84C] text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-[#C9A84C]/30 shadow-md">
                  {post.category}
                </span>
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-[11px] text-[#E8D5A3] font-mono mb-2.5">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-[#C9A84C]" /> {post.date}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-[#C9A84C]" /> {post.readTime}</span>
                  </div>
                  <h4
                    onClick={() => handleRead(post)}
                    className="font-heading text-base font-semibold leading-snug tracking-wide uppercase hover:text-[#C9A84C] transition-colors cursor-pointer text-white line-clamp-2"
                  >
                    {post.title}
                  </h4>
                  <p className="text-gray-300 text-xs leading-relaxed mt-2.5 line-clamp-3 font-sans">
                    {post.excerpt}
                  </p>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-white/5 mt-5">
                  <span className="text-[10px] font-mono uppercase text-gray-400 flex items-center gap-1">
                    <User className="w-3 h-3 text-gray-500" /> {post.author}
                  </span>
                  <button
                    onClick={() => handleRead(post)}
                    className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-wider hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Lire</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

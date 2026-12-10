import { useState } from 'react';
import { ArrowRight, Check, ExternalLink, Mail, MapPin } from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '../data/posts';
import { SITE_CONFIG } from '../data/siteConfig';
import { ImageWithFallback } from './ImageWithFallback';
import { PageView } from './Header';

interface AboutViewProps {
  onNavigate: (view: PageView) => void;
  onSelectPost: (post: BlogPost) => void;
}

export function AboutView({ onNavigate, onSelectPost }: AboutViewProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const featuredPost =
    BLOG_POSTS.find((post) => post.featured) ?? BLOG_POSTS[0];

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(SITE_CONFIG.author.email);
      }
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-16 space-y-14">
      {/* Cabeçalho e Biografia da Autora */}
      <section
        aria-labelledby="about-heading"
        className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-start"
      >
        {/* Espaço Reservado para Fotografia da Autora */}
        <figure className="md:col-span-5 space-y-3">
          <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D]">
            <ImageWithFallback
              src={SITE_CONFIG.author.photo}
              alt={SITE_CONFIG.author.photoAlt}
              fallbackTitle={SITE_CONFIG.author.name}
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="flex items-center justify-between gap-2 text-xs text-[#6E6267] dark:text-[#A8999E] px-1">
            <span className="font-serif italic">
              {SITE_CONFIG.author.name}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#9E3B52] dark:text-[#DF7A91]" aria-hidden="true" />
              <span>Uruçuca, BA</span>
            </span>
          </figcaption>
        </figure>

        {/* Biografia + Mensagem "Sejam bem vindos." alinhada à direita */}
        <div className="md:col-span-7 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-[#9E3B52] dark:text-[#DF7A91]">
              Sobre Mim
            </p>
            <h1
              id="about-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B2628] dark:text-[#F4ECEE] leading-tight"
            >
              {SITE_CONFIG.author.name}
            </h1>
            <p className="text-sm text-[#6E6267] dark:text-[#A8999E]">
              {SITE_CONFIG.author.role} · {SITE_CONFIG.author.location}
            </p>
          </div>

          <div className="border-t border-[#EBD4D8] dark:border-[#352B30] pt-6 space-y-5 text-base sm:text-[17px] leading-[1.8] text-[#2B2628] dark:text-[#EDE4E7]">
            {SITE_CONFIG.author.bioParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}

            {/* Mensagem final alinhada à direita conforme solicitado */}
            <p className="text-right font-serif italic text-2xl sm:text-[1.65rem] font-medium text-[#9E3B52] dark:text-[#DF7A91] pt-3">
              {SITE_CONFIG.author.welcomeSignOff}
            </p>
          </div>
        </div>
      </section>

      {/* Redes Sociais + Navegação Rápida */}
      <section
        aria-label="Conexões e navegação rápida"
        className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10 border-t border-[#EBD4D8] dark:border-[#352B30]"
      >
        {/* Links para Redes Sociais */}
        <div className="rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
              Vamos conversar nas redes
            </h2>
            <p className="text-sm text-[#5A5054] dark:text-[#CFC2C6]">
              Acompanhe os bastidores do dia a dia na Bahia e mande sua sugestão
              de tema.
            </p>
          </div>

          <ul className="divide-y divide-[#EBD4D8] dark:divide-[#352B30]">
            {SITE_CONFIG.author.socials.map((social) => (
              <li key={social.label} className="py-3 first:pt-0 last:pb-0">
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 py-1 text-sm group focus-visible:outline-2 focus-visible:outline-[#9E3B52]"
                >
                  <div>
                    <span className="font-semibold text-[#2B2628] dark:text-[#F4ECEE] group-hover:text-[#9E3B52] dark:group-hover:text-[#DF7A91] transition-colors">
                      {social.label}
                    </span>
                    <span className="block text-xs text-[#6E6267] dark:text-[#A8999E]">
                      {social.handle}
                    </span>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 text-[#6E6267] dark:text-[#A8999E] group-hover:text-[#9E3B52] dark:group-hover:text-[#DF7A91] transition-colors"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}

            <li className="pt-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="w-full flex items-center justify-between gap-4 py-1 text-left text-sm group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9E3B52]"
              >
                <div>
                  <span className="font-semibold text-[#2B2628] dark:text-[#F4ECEE] group-hover:text-[#9E3B52] dark:group-hover:text-[#DF7A91] transition-colors">
                    {copiedEmail ? 'E-mail copiado!' : 'E-mail de contato'}
                  </span>
                  <span className="block text-xs text-[#6E6267] dark:text-[#A8999E]">
                    {SITE_CONFIG.author.email}
                  </span>
                </div>
                {copiedEmail ? (
                  <Check
                    className="w-4 h-4 text-[#9E3B52] dark:text-[#DF7A91]"
                    aria-hidden="true"
                  />
                ) : (
                  <Mail
                    className="w-4 h-4 text-[#6E6267] dark:text-[#A8999E] group-hover:text-[#9E3B52] dark:group-hover:text-[#DF7A91] transition-colors"
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          </ul>
        </div>

        {/* Links Rápidos de Navegação */}
        <div className="rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
              Por onde começar no blog
            </h2>
            <p className="text-sm text-[#5A5054] dark:text-[#CFC2C6]">
              Acesse rapidamente nossos textos principais, categorias e o
              artigo em destaque.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onSelectPost(featuredPost)}
              className="w-full flex items-center justify-between gap-4 px-4 py-3 min-h-[44px] rounded-xl bg-[#F7E8EA] dark:bg-[#2B2327] border border-[#EBD4D8] dark:border-[#352B30] text-left hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors cursor-pointer"
            >
              <div>
                <span className="block text-xs font-semibold text-[#9E3B52] dark:text-[#DF7A91]">
                  Artigo em destaque
                </span>
                <span className="font-serif text-base font-medium text-[#2B2628] dark:text-[#F4ECEE]">
                  {featuredPost.title}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#9E3B52] dark:text-[#DF7A91] shrink-0" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="flex items-center justify-between px-4 py-3 min-h-[44px] rounded-xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FDF4F5] dark:bg-[#161214] text-sm font-medium text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors cursor-pointer"
              >
                <span>Página Inicial</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="flex items-center justify-between px-4 py-3 min-h-[44px] rounded-xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FDF4F5] dark:bg-[#161214] text-sm font-medium text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors cursor-pointer"
              >
                <span>Categorias</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('write')}
              className="w-full flex items-center justify-between px-4 py-2.5 min-h-[40px] rounded-xl text-xs font-medium text-[#6E6267] dark:text-[#A8999E] hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors cursor-pointer"
            >
              <span>Área exclusiva da autora (escrever novo artigo)</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

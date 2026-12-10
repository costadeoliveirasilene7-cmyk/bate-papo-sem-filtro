import { BLOG_POSTS, BlogPost } from '../data/posts';
import { SITE_CONFIG } from '../data/siteConfig';
import { PageView } from './Header';

interface FooterProps {
  onNavigate: (view: PageView) => void;
  onSelectPost: (post: BlogPost) => void;
}

export function Footer({ onNavigate, onSelectPost }: FooterProps) {
  const featuredPost =
    BLOG_POSTS.find((post) => post.featured) ?? BLOG_POSTS[0];

  return (
    <footer className="border-t border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA]/70 dark:bg-[#1C1619]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-lg">
            <p className="font-serif text-xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
              {SITE_CONFIG.blogName}
            </p>
            <p className="text-sm leading-relaxed text-[#5A5054] dark:text-[#CFC2C6]">
              {SITE_CONFIG.footer.closingPhrase}
            </p>
          </div>

          <nav
            aria-label="Links rápidos do rodapé"
            className="flex flex-wrap items-center gap-6 text-sm font-medium text-[#5A5054] dark:text-[#CFC2C6]"
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Categorias
            </button>
            <button
              type="button"
              onClick={() => onNavigate('write')}
              className="hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Área da Autora
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sobre Mim
            </button>
            <button
              type="button"
              onClick={() => onSelectPost(featuredPost)}
              className="hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Artigo em Destaque
            </button>
          </nav>
        </div>

        <div className="border-t border-[#EBD4D8] dark:border-[#352B30] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6E6267] dark:text-[#A8999E]">
          <p>{SITE_CONFIG.footer.copyright}</p>
          <p>{SITE_CONFIG.author.location}</p>
        </div>
      </div>
    </footer>
  );
}

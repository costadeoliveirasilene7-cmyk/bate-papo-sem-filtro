import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BLOG_CATEGORIES, BlogCategory, BlogPost } from '../data/posts';
import { SITE_CONFIG } from '../data/siteConfig';
import { ImageWithFallback } from './ImageWithFallback';
import { PageView } from './Header';

interface HomeViewProps {
  posts: BlogPost[];
  onSelectPost: (post: BlogPost) => void;
  onNavigate: (view: PageView) => void;
}

type CategoryFilter = 'Todas' | BlogCategory;

export function HomeView({ posts, onSelectPost, onNavigate }: HomeViewProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('Todas');

  const featuredPost = useMemo(
    () => posts.find((post) => post.featured) ?? posts[0],
    [posts],
  );

  const gridPosts = useMemo(() => {
    if (selectedCategory === 'Todas') {
      return posts.filter((post) => post.id !== featuredPost.id);
    }
    return posts.filter((post) => post.category === selectedCategory);
  }, [posts, selectedCategory, featuredPost.id]);

  const filterOptions: CategoryFilter[] = ['Todas', ...BLOG_CATEGORIES];

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-16 sm:space-y-20">
      {/* Artigo em Destaque no Topo */}
      <section aria-labelledby="featured-article-heading">
        <article className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => onSelectPost(featuredPost)}
              className="block w-full h-full overflow-hidden rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E3B52]"
            >
              <div className="aspect-video lg:aspect-auto lg:h-full w-full overflow-hidden">
                <ImageWithFallback
                  src={featuredPost.coverImage}
                  alt={featuredPost.coverAlt}
                  fallbackTitle={featuredPost.title}
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                />
              </div>
            </button>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center py-2 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-[#6E6267] dark:text-[#A8999E]">
              <span className="text-[#9E3B52] dark:text-[#DF7A91] font-semibold">
                Artigo em destaque
              </span>
              <span aria-hidden="true">·</span>
              <span>{featuredPost.category}</span>
              <span aria-hidden="true">·</span>
              <span>{featuredPost.readTime}</span>
            </div>

            <h1
              id="featured-article-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold leading-[1.15] tracking-tight text-[#2B2628] dark:text-[#F4ECEE]"
            >
              {featuredPost.title}
            </h1>

            <p className="font-serif italic text-base sm:text-lg leading-snug text-[#9E3B52] dark:text-[#DF7A91]">
              {featuredPost.subtitle}
            </p>

            <p className="text-base leading-relaxed text-[#5A5054] dark:text-[#CFC2C6]">
              {featuredPost.excerpt}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onSelectPost(featuredPost)}
                className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] rounded-xl bg-[#9E3B52] hover:bg-[#832D41] dark:bg-[#DF7A91] dark:hover:bg-[#CE677F] text-white dark:text-[#161214] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E3B52]"
              >
                <span>Ler artigo completo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <span className="text-xs text-[#6E6267] dark:text-[#A8999E]">
                {featuredPost.publishedAt}
              </span>
            </div>
          </div>
        </article>
      </section>

      {/* Divisor Editorial */}
      <div className="border-t border-[#EBD4D8] dark:border-[#352B30]" />

      {/* Publicações Recentes + Filtro Interativo por Categorias */}
      <section aria-labelledby="recent-posts-heading" className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <h2
              id="recent-posts-heading"
              className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]"
            >
              Conversas e Textos Recentes
            </h2>
            <p className="text-sm sm:text-base text-[#5A5054] dark:text-[#CFC2C6] max-w-xl">
              Escolha um tema para filtrar os artigos ou leia no seu ritmo, como
              uma boa prosa de fim de tarde.
            </p>
          </div>

          {/* Filtro Interativo por Categorias */}
          <div
            role="tablist"
            aria-label="Filtrar artigos por categoria"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#F7E8EA] dark:bg-[#201A1D] border border-[#EBD4D8] dark:border-[#352B30] self-start md:self-auto"
          >
            {filterOptions.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9E3B52] ${
                    isSelected
                      ? 'bg-[#FDF4F5] dark:bg-[#2C2428] text-[#9E3B52] dark:text-[#DF7A91] shadow-xs'
                      : 'text-[#5A5054] dark:text-[#CFC2C6] hover:text-[#2B2628] dark:hover:text-[#F4ECEE]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grade Responsiva de Artigos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {gridPosts.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] overflow-hidden transition-colors hover:border-[#D7B3BC] dark:hover:border-[#4D3E45]"
            >
              <button
                type="button"
                onClick={() => onSelectPost(post)}
                className="block w-full aspect-[4/3] overflow-hidden bg-[#F7E8EA] dark:bg-[#2B2327] cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#9E3B52]"
              >
                <ImageWithFallback
                  src={post.coverImage}
                  alt={post.coverAlt}
                  fallbackTitle={post.title}
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </button>

              <div className="flex flex-col flex-1 p-6 sm:p-7 space-y-3.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6267] dark:text-[#A8999E]">
                  <span className="font-semibold text-[#9E3B52] dark:text-[#DF7A91]">
                    {post.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{post.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                  {post.authorName && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Por {post.authorName}</span>
                    </>
                  )}
                </div>

                <h3 className="font-serif text-xl sm:text-2xl font-semibold leading-snug text-[#2B2628] dark:text-[#F4ECEE]">
                  <button
                    type="button"
                    onClick={() => onSelectPost(post)}
                    className="text-left hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E3B52]"
                  >
                    {post.title}
                  </button>
                </h3>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[#5A5054] dark:text-[#CFC2C6] flex-1">
                  {post.excerpt}
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectPost(post)}
                    className="inline-flex items-center gap-2 py-2 min-h-[40px] text-sm font-semibold text-[#9E3B52] dark:text-[#DF7A91] hover:underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E3B52]"
                  >
                    <span>Ler artigo</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Convite Editorial para Conhecer a Autora */}
      <section
        aria-labelledby="author-strip-heading"
        className="rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D] p-6 sm:p-10"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-5 sm:gap-6">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-[#EBD4D8] dark:border-[#352B30] shrink-0">
              <ImageWithFallback
                src={SITE_CONFIG.author.photo}
                alt={SITE_CONFIG.author.photoAlt}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-medium tracking-wide text-[#9E3B52] dark:text-[#DF7A91]">
                Quem idealizou este espaço
              </p>
              <h2
                id="author-strip-heading"
                className="font-serif text-xl sm:text-2xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]"
              >
                {SITE_CONFIG.author.name}
              </h2>
              <p className="text-sm text-[#5A5054] dark:text-[#CFC2C6] max-w-xl leading-relaxed">
                {SITE_CONFIG.author.role} · {SITE_CONFIG.author.location}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl border border-[#D7B3BC] dark:border-[#4D3E45] bg-[#FDF4F5] dark:bg-[#161214] text-sm font-semibold text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9E3B52]"
          >
            <span>Sobre Mim</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}

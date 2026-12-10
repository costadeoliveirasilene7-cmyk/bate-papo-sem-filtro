import { useState } from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BlogCategory,
  BlogPost,
  CATEGORY_DESCRIPTIONS,
} from '../data/posts';
import { ImageWithFallback } from './ImageWithFallback';

interface CategoriesViewProps {
  posts: BlogPost[];
  savedIds: string[];
  onSelectPost: (post: BlogPost) => void;
}

export function CategoriesView({
  posts,
  savedIds,
  onSelectPost,
}: CategoriesViewProps) {
  const [activeCategory, setActiveCategory] = useState<
    BlogCategory | 'Salvos'
  >('Reflexões');

  const filteredPosts =
    activeCategory === 'Salvos'
      ? posts.filter((post) => savedIds.includes(post.id))
      : posts.filter((post) => post.category === activeCategory);

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-12">
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold tracking-wide text-[#9E3B52] dark:text-[#DF7A91]">
          Arquivo Editorial
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
          Explore por Categorias
        </h1>
        <p className="text-base text-[#5A5054] dark:text-[#CFC2C6] leading-relaxed">
          Cada conversa deste blog mora em uma estante temática — incluindo os
          textos escritos pela comunidade e os artigos que você salvou.
        </p>
      </header>

      {/* Cards de Seleção de Categoria */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {BLOG_CATEGORIES.map((category) => {
          const count = posts.filter((p) => p.category === category).length;
          const isActive = activeCategory === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`text-left p-5 rounded-2xl border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9E3B52] flex flex-col justify-between gap-4 ${
                isActive
                  ? 'border-[#9E3B52] dark:border-[#DF7A91] bg-[#F7E8EA] dark:bg-[#201A1D]'
                  : 'border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#1B1619] hover:border-[#D7B3BC] dark:hover:border-[#4D3E45]'
              }`}
            >
              <div className="space-y-1.5">
                <h2 className="font-serif text-xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
                  {category}
                </h2>
                <p className="text-xs leading-relaxed text-[#5A5054] dark:text-[#CFC2C6]">
                  {CATEGORY_DESCRIPTIONS[category]}
                </p>
              </div>
              <span className="text-xs font-medium tabular-nums text-[#9E3B52] dark:text-[#DF7A91]">
                {count} {count === 1 ? 'artigo' : 'artigos'}
              </span>
            </button>
          );
        })}

        {/* Estante de Artigos Salvos */}
        <button
          type="button"
          onClick={() => setActiveCategory('Salvos')}
          className={`text-left p-5 rounded-2xl border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9E3B52] flex flex-col justify-between gap-4 ${
            activeCategory === 'Salvos'
              ? 'border-[#9E3B52] dark:border-[#DF7A91] bg-[#F7E8EA] dark:bg-[#201A1D]'
              : 'border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#1B1619] hover:border-[#D7B3BC] dark:hover:border-[#4D3E45]'
          }`}
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Bookmark
                className="w-4 h-4 text-[#9E3B52] dark:text-[#DF7A91]"
                aria-hidden="true"
              />
              <h2 className="font-serif text-xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
                Salvos
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#5A5054] dark:text-[#CFC2C6]">
              Sua lista pessoal de textos favoritos marcados durante a leitura.
            </p>
          </div>
          <span className="text-xs font-medium tabular-nums text-[#9E3B52] dark:text-[#DF7A91]">
            {savedIds.length} {savedIds.length === 1 ? 'salvo' : 'salvos'}
          </span>
        </button>
      </div>

      {/* Lista de Artigos da Categoria Selecionada */}
      <section aria-live="polite" className="space-y-6">
        <div className="border-b border-[#EBD4D8] dark:border-[#352B30] pb-3 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
            {activeCategory === 'Salvos'
              ? 'Sua Lista de Leitura'
              : `Textos em ${activeCategory}`}
          </h2>
          <span className="text-xs tabular-nums text-[#6E6267] dark:text-[#A8999E]">
            {filteredPosts.length}{' '}
            {filteredPosts.length === 1 ? 'publicação' : 'publicações'}
          </span>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-10 text-center space-y-3">
            <p className="font-serif text-xl text-[#2B2628] dark:text-[#F4ECEE]">
              Nenhum artigo salvo ainda
            </p>
            <p className="text-sm text-[#5A5054] dark:text-[#CFC2C6] max-w-md mx-auto">
              Ao ler um artigo, abra a aba de reações e clique em “Salvar para ler
              depois” para guardar seus favoritos aqui.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="group flex flex-col sm:flex-row gap-5 p-5 rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] hover:border-[#D7B3BC] dark:hover:border-[#4D3E45] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectPost(post)}
                  className="sm:w-44 aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden shrink-0 bg-[#F7E8EA] dark:bg-[#2B2327] cursor-pointer"
                >
                  <ImageWithFallback
                    src={post.coverImage}
                    alt={post.coverAlt}
                    fallbackTitle={post.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6267] dark:text-[#A8999E]">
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
                    <h3 className="font-serif text-xl font-semibold leading-snug text-[#2B2628] dark:text-[#F4ECEE]">
                      <button
                        type="button"
                        onClick={() => onSelectPost(post)}
                        className="text-left hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors cursor-pointer"
                      >
                        {post.title}
                      </button>
                    </h3>
                    <p className="text-sm text-[#5A5054] dark:text-[#CFC2C6] line-clamp-2">
                      {post.excerpt}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPost(post)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9E3B52] dark:text-[#DF7A91] hover:underline underline-offset-4 self-start cursor-pointer"
                  >
                    <span>Ler agora</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

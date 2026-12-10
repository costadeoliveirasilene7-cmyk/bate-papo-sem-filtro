import { FormEvent, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Lock,
  LogOut,
  PenLine,
  Send,
  Trash2,
} from 'lucide-react';
import { BLOG_CATEGORIES, BlogCategory, BlogPost } from '../data/posts';
import { SITE_CONFIG } from '../data/siteConfig';
import { auth, googleProvider, OWNER_EMAIL } from '../firebase';
import {
  deletePublishedArticle,
  publishCommunityArticle,
} from '../services/blogService';
import {
  CATEGORY_COVER_PRESETS,
  CHAR_LIMITS,
  countWords,
  validateArticleDraft,
  WORD_LIMITS,
} from '../utils/moderation';
import { ImageWithFallback } from './ImageWithFallback';

interface WriteArticleViewProps {
  publishedPosts: BlogPost[];
  onBack: () => void;
  onPublished: (post: BlogPost) => void;
  onSelectPost: (post: BlogPost) => void;
}

export function WriteArticleView({
  publishedPosts,
  onBack,
  onPublished,
  onSelectPost,
}: WriteArticleViewProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [authorName, setAuthorName] = useState(SITE_CONFIG.author.name);
  const [category, setCategory] = useState<BlogCategory>('Reflexões');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');
  const [authorNote, setAuthorNote] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const isVerifiedOwner =
    Boolean(user) &&
    user?.email?.toLowerCase() === OWNER_EMAIL.toLowerCase() &&
    user?.emailVerified === true;

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? 'Não foi possível concluir o login com o Google. Verifique se os pop-ups estão liberados.'
          : 'Falha ao entrar com o Google.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const titleWords = countWords(title);
  const subtitleWords = countWords(subtitle);
  const excerptWords = countWords(excerpt);
  const bodyWords = countWords(body);
  const noteWords = countWords(authorNote);

  const coverPreset = CATEGORY_COVER_PRESETS[category];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isVerifiedOwner) return;
    setErrorMessage(null);

    const draft = {
      authorName,
      title,
      subtitle,
      excerpt,
      category,
      body,
      authorNote,
    };

    const check = validateArticleDraft(draft);
    if (!check.valid) {
      setErrorMessage(
        check.reason || 'Revise os campos do seu artigo antes de publicar.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const published = await publishCommunityArticle(draft);
      onPublished(published);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível publicar o artigo agora. Tente novamente.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePost = async (articleId: string) => {
    setDeletingId(articleId);
    try {
      await deletePublishedArticle(articleId);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível remover o artigo agora.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 py-2 min-h-[40px] text-sm font-medium text-[#5A5054] dark:text-[#CFC2C6] hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar para o início</span>
        </button>
      </div>

      {!authReady ? (
        <div className="max-w-xl mx-auto rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-8 text-center text-sm text-[#5A5054] dark:text-[#CFC2C6]">
          Verificando acesso da autora...
        </div>
      ) : !user ? (
        <div className="max-w-xl mx-auto rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-8 sm:p-10 space-y-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F7E8EA] dark:bg-[#2B2327] border border-[#EBD4D8] dark:border-[#352B30] flex items-center justify-center mx-auto text-[#9E3B52] dark:text-[#DF7A91]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-[#9E3B52] dark:text-[#DF7A91]">
              Área Exclusiva da Autora
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
              Publicação Restrita a Alessandra
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#5A5054] dark:text-[#CFC2C6]">
              Somente a autora proprietária do blog pode escrever e publicar
              novos artigos. Visitantes não precisam fazer login para ler,
              reagir ou comentar nas postagens.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#DC2626]/40 bg-[#FEE2E2]/70 dark:bg-[#450A0A]/40 px-4 py-3 text-xs text-left text-[#991B1B] dark:text-[#FCA5A5]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleSignIn()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-[#9E3B52] hover:bg-[#832D41] dark:bg-[#DF7A91] dark:hover:bg-[#CE677F] disabled:opacity-60 text-white dark:text-[#161214] text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>
              {signingIn ? 'Conectando...' : 'Entrar com Google (Autora)'}
            </span>
          </button>
        </div>
      ) : !isVerifiedOwner ? (
        <div className="max-w-xl mx-auto rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-8 sm:p-10 space-y-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F7E8EA] dark:bg-[#2B2327] border border-[#EBD4D8] dark:border-[#352B30] flex items-center justify-center mx-auto text-[#9E3B52] dark:text-[#DF7A91]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
              Acesso exclusivo da proprietária
            </h1>
            <p className="text-sm leading-relaxed text-[#5A5054] dark:text-[#CFC2C6]">
              A conta conectada ({user.email}) não possui permissão para
              publicar artigos. Somente <strong>{OWNER_EMAIL}</strong> pode
              escrever novos textos neste blog.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl border border-[#D7B3BC] dark:border-[#4D3E45] bg-[#FDF4F5] dark:bg-[#161214] text-sm font-semibold text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#9E3B52] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Trocar de conta</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#9E3B52] hover:bg-[#832D41] dark:bg-[#DF7A91] dark:hover:bg-[#CE677F] text-white dark:text-[#161214] text-sm font-semibold transition-colors cursor-pointer"
            >
              Voltar à leitura
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Cabeçalho do Editor Exclusivo da Autora */}
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#9E3B52] dark:text-[#DF7A91]">
                Área da Autora · {user.email}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
                Escrever Novo Artigo
              </h1>
              <p className="text-base text-[#5A5054] dark:text-[#CFC2C6] leading-relaxed">
                Publique novos textos diretamente no seu blog com contadores de
                palavras em tempo real e validação alinhada à proposta do Bate
                Papo Sem Filtro.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] text-xs font-semibold text-[#5A5054] dark:text-[#CFC2C6] hover:border-[#9E3B52] hover:text-[#9E3B52] transition-colors self-start md:self-auto cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sair da Área da Autora</span>
            </button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Formulário Editorial */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-8 rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-6 sm:p-8 space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="write-author"
                      className="text-xs font-semibold text-[#2B2628] dark:text-[#F4ECEE]"
                    >
                      Assinatura da autora
                    </label>
                    <span className="text-xs tabular-nums text-[#6E6267] dark:text-[#A8999E]">
                      {authorName.trim().length}/{CHAR_LIMITS.authorName.max}
                    </span>
                  </div>
                  <input
                    id="write-author"
                    type="text"
                    required
                    maxLength={CHAR_LIMITS.authorName.max}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7B3BC] dark:border-[#4D3E45] bg-[#FDF4F5] dark:bg-[#161214] text-sm text-[#2B2628] dark:text-[#F4ECEE] focus:outline-2 focus:outline-[#9E3B52]"
                  />
                </div>

                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
                    Categoria editorial
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Escolha o tema do artigo"
                    className="grid grid-cols-2 gap-2"
                  >
                    {BLOG_CATEGORIES.map((cat) => {
                      const selected = category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setCategory(cat)}
                          className={`px-3 py-2 min-h-[40px] rounded-xl border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            selected
                              ? 'border-[#9E3B52] dark:border-[#DF7A91] bg-[#F7E8EA] dark:bg-[#2B2327] text-[#9E3B52] dark:text-[#DF7A91]'
                              : 'border-[#EBD4D8] dark:border-[#352B30] bg-[#FDF4F5] dark:bg-[#161214] text-[#5A5054] dark:text-[#CFC2C6] hover:border-[#D7B3BC]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="write-title"
                    className="text-xs font-semibold text-[#2B2628] dark:text-[#F4ECEE]"
                  >
                    Título do artigo
                  </label>
                  <span
                    className={`text-xs tabular-nums ${
                      titleWords > WORD_LIMITS.title.max
                        ? 'text-[#B91C1C] dark:text-[#F87171] font-semibold'
                        : 'text-[#6E6267] dark:text-[#A8999E]'
                    }`}
                  >
                    {titleWords} / {WORD_LIMITS.title.max} palavras (mín.{' '}
                    {WORD_LIMITS.title.min})
                  </span>
                </div>
                <input
                  id="write-title"
                  type="text"
                  required
                  maxLength={CHAR_LIMITS.title.max}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Um título direto e acolhedor para a conversa"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7B3BC] dark:border-[#4D3E45] bg-[#FDF4F5] dark:bg-[#161214] font-serif text-lg text-[#2B2628] dark:text-[#F4ECEE] placeholder:text-[#8E7F85] placeholder:font-sans placeholder:text-sm focus:outline-2 focus:outline-[#9E3B52]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="write-subtitle"
                    className="text-xs font-semibold text-[#2B2628] dark:text-[#F4ECEE]"
                  >
                    Subtítulo editorial
                  </label>
                  <span
                    className={`text-xs tabular-nums ${
                      subtitleWords > WORD_LIMITS.subtitle.max
                        ? 'text-[#B91C1C] dark:text-[#F87171] font-semibold'
                        : 'text-[#6E6267] dark:text-[#A8999E]'
                    }`}
                  >
                    {subtitleWords} / {WORD_LIMITS.subtitle.max} palavras (mín.{' '}
                    {WORD_LIMITS.subtitle.min})
                  </span>
                </div>
                <input
                  id="write-subtitle"
                  type="text"
                  required
                  maxLength={CHAR_LIMITS.subtitle.max}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Uma frase que apresente o olhar do seu texto"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7B3BC] dark:border-[#4D3E45] bg-[#FDF4F5] dark:bg-[#161214] text-sm text-[#2B2628] dark:text-[#F4ECEE] placeholder:text-[#8E7F85] focus:outline-2 focus:outline-[#9E3B52]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="write-excerpt"
                    className="text-xs font-semibold text-[#2B2628] dark:text-[#F4ECEE]"
                  >
                    Resumo para o cartão da página inicial
                  </label>
                  <span
                    className={`text-xs tabular-nums ${
                      excerptWords > WORD_LIMITS.excerpt.max
                        ? 'text-[#B91C1C] dark:text-[#F87171] font-semibold'
                        : 'text-[#6E6267] dark:text-[#A8999E]'
                    }`}
                  >
                    {excerptWords} / {WORD_LIMITS.excerpt.max} palavras (mín.{' '}
                    {WORD_LIMITS.excerpt.min})
                  </span>
                </div>
                <textarea
                  id="write-excerpt"
                  required
                  rows={2}
                  maxLength={CHAR_LIMITS.excerpt.max}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Convide suas leitoras e leitores para entrar nessa conversa..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7B3BC] dark:border-[#4D3E45] bg-[#FDF4F5] dark:bg-[#161214] text-sm text-[#2B2628] dark:text-[#F4ECEE] placeholder:text-[#8E7F85] focus:outline-2 focus:outline-[#9E3B52]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="write-body"
                    className="text-xs font-semibold text-[#2B2628] dark:text-[#F4ECEE]"
                  >
                    Texto do artigo
                  </label>
                  <span
                    className={`text-xs tabular-nums ${
                      bodyWords > WORD_LIMITS.body.max
                        ? 'text-[#B91C1C] dark:text-[#F87171] font-semibold'
                        : 'text-[#6E6267] dark:text-[#A8999E]'
                    }`}
                  >
                    {bodyWords} / {WORD_LIMITS.body.max} palavras (mín.{' '}
                    {WORD_LIMITS.body.min})
                  </span>
                </div>
                <textarea
                  id="write-body"
                  required
                  rows={10}
                  maxLength={CHAR_LIMITS.body.max}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Escreva com verdade e fluidez. Dica: pule uma linha entre parágrafos. Use ## no início de uma linha para subtítulos ou > para destacar uma frase."
                  className="w-full px-4 py-3 rounded-xl border border-[#D7B3BC] dark:border-[#4D3E45] bg-[#FDF4F5] dark:bg-[#161214] text-sm sm:text-base leading-relaxed text-[#2B2628] dark:text-[#F4ECEE] placeholder:text-[#8E7F85] focus:outline-2 focus:outline-[#9E3B52]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="write-note"
                    className="text-xs font-semibold text-[#2B2628] dark:text-[#F4ECEE]"
                  >
                    Nota Sem Filtro (opcional)
                  </label>
                  <span
                    className={`text-xs tabular-nums ${
                      noteWords > WORD_LIMITS.authorNote.max
                        ? 'text-[#B91C1C] dark:text-[#F87171] font-semibold'
                        : 'text-[#6E6267] dark:text-[#A8999E]'
                    }`}
                  >
                    {noteWords} / {WORD_LIMITS.authorNote.max} palavras
                  </span>
                </div>
                <input
                  id="write-note"
                  type="text"
                  maxLength={CHAR_LIMITS.authorNote.max}
                  value={authorNote}
                  onChange={(e) => setAuthorNote(e.target.value)}
                  placeholder="Ex.: Escrevi isso tomando um café depois da aula em Uruçuca..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D7B3BC] dark:border-[#4D3E45] bg-[#FDF4F5] dark:bg-[#161214] text-sm text-[#2B2628] dark:text-[#F4ECEE] placeholder:text-[#8E7F85] focus:outline-2 focus:outline-[#9E3B52]"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#DC2626]/40 bg-[#FEE2E2]/70 dark:bg-[#450A0A]/40 px-4 py-3 text-sm text-[#991B1B] dark:text-[#FCA5A5]"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#6E6267] dark:text-[#A8999E]">
                  Publicação imediata e protegida para a autora proprietária.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-[#9E3B52] hover:bg-[#832D41] dark:bg-[#DF7A91] dark:hover:bg-[#CE677F] disabled:opacity-60 text-white dark:text-[#161214] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E3B52]"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isSubmitting ? 'Publicando artigo...' : 'Publicar no blog'}
                  </span>
                </button>
              </div>
            </form>

            {/* Painel Lateral */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-5 space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#9E3B52] dark:text-[#DF7A91]">
                    Capa do tema {category}
                  </p>
                  <p className="text-xs text-[#6E6267] dark:text-[#A8999E]">
                    {coverPreset.label}
                  </p>
                </div>
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#EBD4D8] dark:border-[#352B30]">
                  <ImageWithFallback
                    src={coverPreset.image}
                    alt={coverPreset.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D] p-6 space-y-4">
                <div className="flex items-center gap-2 text-[#9E3B52] dark:text-[#DF7A91]">
                  <PenLine className="w-4 h-4" aria-hidden="true" />
                  <h2 className="font-serif text-lg font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
                    Guia de Palavras
                  </h2>
                </div>

                <ul className="space-y-2.5 text-xs text-[#5A5054] dark:text-[#CFC2C6]">
                  <li className="flex items-start gap-2">
                    <Check
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        titleWords >= WORD_LIMITS.title.min &&
                        titleWords <= WORD_LIMITS.title.max
                          ? 'text-[#9E3B52] dark:text-[#DF7A91]'
                          : 'opacity-40'
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      Título entre {WORD_LIMITS.title.min} e{' '}
                      {WORD_LIMITS.title.max} palavras
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        excerptWords >= WORD_LIMITS.excerpt.min &&
                        excerptWords <= WORD_LIMITS.excerpt.max
                          ? 'text-[#9E3B52] dark:text-[#DF7A91]'
                          : 'opacity-40'
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      Resumo entre {WORD_LIMITS.excerpt.min} e{' '}
                      {WORD_LIMITS.excerpt.max} palavras
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        bodyWords >= WORD_LIMITS.body.min &&
                        bodyWords <= WORD_LIMITS.body.max
                          ? 'text-[#9E3B52] dark:text-[#DF7A91]'
                          : 'opacity-40'
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      Artigo entre {WORD_LIMITS.body.min} e{' '}
                      {WORD_LIMITS.body.max} palavras
                    </span>
                  </li>
                </ul>
              </div>

              {publishedPosts.length > 0 && (
                <div className="rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-5 space-y-3">
                  <h2 className="font-serif text-lg font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
                    Artigos publicados por aqui
                  </h2>
                  <ul className="divide-y divide-[#EBD4D8] dark:divide-[#352B30]">
                    {publishedPosts.map((item) => (
                      <li
                        key={item.id}
                        className="py-2.5 flex items-center justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectPost(item)}
                          className="text-left text-xs font-medium text-[#2B2628] dark:text-[#F4ECEE] hover:text-[#9E3B52] dark:hover:text-[#DF7A91] line-clamp-1 cursor-pointer"
                        >
                          {item.title}
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => void handleDeletePost(item.id)}
                          aria-label={`Excluir artigo ${item.title}`}
                          className="p-1.5 text-[#6E6267] hover:text-[#B91C1C] dark:text-[#A8999E] dark:hover:text-[#F87171] transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

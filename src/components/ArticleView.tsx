import { FormEvent, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Heart,
  Link2,
  MessageCircle,
  Share2,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { BlogPost, InitialComment } from '../data/posts';
import { SITE_CONFIG } from '../data/siteConfig';
import { auth, OWNER_EMAIL } from '../firebase';
import {
  deleteArticleComment,
  fetchReactionCounts,
  publishComment,
  ReactionCounts,
  ReactionKey,
  subscribeToArticleComments,
  toggleArticleReaction,
} from '../services/blogService';
import {
  CHAR_LIMITS,
  countWords,
  validateCommentDraft,
  WORD_LIMITS,
} from '../utils/moderation';
import { ImageWithFallback } from './ImageWithFallback';

interface ArticleViewProps {
  post: BlogPost;
  allPosts: BlogPost[];
  savedIds: string[];
  onToggleSave: (postId: string) => void;
  onBack: () => void;
  onSelectPost: (post: BlogPost) => void;
}

type EngagementTab = 'comentarios' | 'reacoes' | 'nota';

export function ArticleView({
  post,
  allPosts,
  savedIds,
  onToggleSave,
  onBack,
  onSelectPost,
}: ArticleViewProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<EngagementTab>('comentarios');
  const [copiedLink, setCopiedLink] = useState(false);

  // Comentários em tempo real do Firestore
  const [remoteComments, setRemoteComments] = useState<InitialComment[]>([]);
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentSubmitted, setCommentSubmitted] = useState(false);

  // Reações compartilhadas no Firestore + controle local de voto deste navegador
  const reactionStorageKey = `bpsf-my-reactions-${post.id}`;
  const [myReactions, setMyReactions] = useState<ReactionKey[]>(() => {
    try {
      const raw = localStorage.getItem(reactionStorageKey);
      if (raw) return JSON.parse(raw) as ReactionKey[];
    } catch {
      // Silencioso
    }
    return [];
  });
  const [sharedReactions, setSharedReactions] = useState<ReactionCounts>({
    loved: 0,
    relatable: 0,
    inspired: 0,
  });
  const [reactionBusy, setReactionBusy] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setIsOwner(
        Boolean(currentUser) &&
          currentUser?.email?.toLowerCase() === OWNER_EMAIL.toLowerCase() &&
          currentUser?.emailVerified === true,
      );
    });
    return () => unsub();
  }, []);

  // Sincroniza comentários e contadores ao trocar de artigo
  useEffect(() => {
    setActiveTab('comentarios');
    setCopiedLink(false);
    setCommentError(null);
    setCommentSubmitted(false);
    setRemoteComments([]);

    try {
      const raw = localStorage.getItem(`bpsf-my-reactions-${post.id}`);
      setMyReactions(raw ? (JSON.parse(raw) as ReactionKey[]) : []);
    } catch {
      setMyReactions([]);
    }

    const unsubscribe = subscribeToArticleComments(post.id, (comments) => {
      setRemoteComments(comments);
    });

    void fetchReactionCounts(post.id)
      .then((counts) => setSharedReactions(counts))
      .catch(() => {
        // Erros já registrados no helper
      });

    return () => {
      unsubscribe();
    };
  }, [post.id]);

  // Persiste votos locais do leitor
  useEffect(() => {
    try {
      localStorage.setItem(reactionStorageKey, JSON.stringify(myReactions));
    } catch {
      // Silencioso
    }
  }, [myReactions, reactionStorageKey]);

  // Barra discreta de progresso de leitura
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      const ratio = Math.min(1, Math.max(0, scrollTop / docHeight));
      setScrollProgress(ratio);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [post.id]);

  const isSaved = savedIds.includes(post.id);

  const allComments = useMemo(
    () => [...post.initialComments, ...remoteComments],
    [post.initialComments, remoteComments],
  );

  const handleToggleReaction = async (key: ReactionKey) => {
    if (reactionBusy) return;
    const currentlyActive = myReactions.includes(key);
    const shouldIncrement = !currentlyActive;

    setMyReactions((prev) =>
      shouldIncrement ? [...prev, key] : prev.filter((item) => item !== key),
    );
    setSharedReactions((prev) => ({
      ...prev,
      [key]: Math.max(0, prev[key] + (shouldIncrement ? 1 : -1)),
    }));

    setReactionBusy(true);
    try {
      const updated = await toggleArticleReaction(
        post.id,
        key,
        shouldIncrement,
      );
      setSharedReactions(updated);
    } catch {
      // Reverte estado otimista se falhar
      setMyReactions((prev) =>
        currentlyActive ? [...prev, key] : prev.filter((item) => item !== key),
      );
    } finally {
      setReactionBusy(false);
    }
  };

  const handleSubmitComment = async (e: FormEvent) => {
    e.preventDefault();
    setCommentError(null);

    const check = validateCommentDraft(commentAuthor, commentText);
    if (!check.valid) {
      setCommentError(
        check.reason || 'Revise o seu comentário antes de enviar.',
      );
      return;
    }

    setCommentSubmitting(true);
    try {
      await publishComment(post.id, commentAuthor, commentText);
      setCommentAuthor('');
      setCommentText('');
      setCommentSubmitted(true);
      setTimeout(() => setCommentSubmitted(false), 3500);
    } catch (error) {
      setCommentError(
        error instanceof Error
          ? error.message
          : 'Não foi possível enviar o comentário agora.',
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/#${post.slug}`
      : '';
  const shareText = encodeURIComponent(
    `${post.title} — ${SITE_CONFIG.blogName}`,
  );
  const encodedUrl = encodeURIComponent(shareUrl);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const otherPosts = useMemo(
    () => allPosts.filter((item) => item.id !== post.id).slice(0, 2),
    [allPosts, post.id],
  );

  const displayAuthor = post.authorName || SITE_CONFIG.author.name;
  const displaySubtitle = post.isCommunity
    ? 'Texto da comunidade · Sem login'
    : SITE_CONFIG.author.location;
  const commentWords = countWords(commentText);

  let firstParagraphRendered = false;

  return (
    <div className="relative">
      {/* Barra de progresso de leitura no topo */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none bg-transparent"
      >
        <div
          className="h-full bg-[#9E3B52] dark:bg-[#DF7A91] origin-left transition-transform duration-100"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <article className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
        {/* Botão Voltar */}
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 py-2 min-h-[40px] text-sm font-medium text-[#5A5054] dark:text-[#CFC2C6] hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E3B52]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Voltar para os artigos</span>
          </button>
        </div>

        {/* Cabeçalho Editorial do Artigo */}
        <header className="max-w-2xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#6E6267] dark:text-[#A8999E]">
            <span className="font-semibold text-[#9E3B52] dark:text-[#DF7A91]">
              {post.category}
            </span>
            <span aria-hidden="true">·</span>
            <time>{post.publishedAt}</time>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.15] tracking-tight text-[#2B2628] dark:text-[#F4ECEE]">
            {post.title}
          </h1>

          <p className="text-lg sm:text-xl leading-relaxed text-[#5A5054] dark:text-[#CFC2C6]">
            {post.subtitle}
          </p>

          <div className="pt-2 border-t border-[#EBD4D8] dark:border-[#352B30] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {post.isCommunity ? (
                <div
                  aria-hidden="true"
                  className="w-10 h-10 rounded-full border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D] flex items-center justify-center font-serif text-base font-semibold text-[#9E3B52] dark:text-[#DF7A91] shrink-0"
                >
                  {displayAuthor.charAt(0).toUpperCase()}
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full overflow-hidden border border-[#EBD4D8] dark:border-[#352B30] shrink-0">
                  <ImageWithFallback
                    src={SITE_CONFIG.author.photo}
                    alt={SITE_CONFIG.author.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div>
                <p className="text-sm font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
                  {displayAuthor}
                </p>
                <p className="text-xs text-[#6E6267] dark:text-[#A8999E]">
                  {displaySubtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(post.id)}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9E3B52] ${
                isSaved
                  ? 'border-[#9E3B52] dark:border-[#DF7A91] bg-[#F7E8EA] dark:bg-[#201A1D] text-[#9E3B52] dark:text-[#DF7A91]'
                  : 'border-[#EBD4D8] dark:border-[#352B30] text-[#5A5054] dark:text-[#CFC2C6] hover:border-[#9E3B52] dark:hover:border-[#DF7A91]'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{isSaved ? 'Salvo' : 'Salvar'}</span>
            </button>
          </div>
        </header>

        {/* Imagem de Capa com Legenda Editorial */}
        <figure className="space-y-2.5">
          <div className="rounded-2xl overflow-hidden border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D] aspect-[16/10]">
            <ImageWithFallback
              src={post.coverImage}
              alt={post.coverAlt}
              fallbackTitle={post.title}
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="font-serif italic text-xs text-[#6E6267] dark:text-[#A8999E] text-center">
            {post.coverCaption}
          </figcaption>
        </figure>

        {/* Corpo do Artigo em Coluna Única Espaçada */}
        <div className="max-w-2xl mx-auto space-y-6 text-[17px] sm:text-[18px] leading-[1.82] text-[#2B2628] dark:text-[#EDE4E7]">
          {post.content.map((block, index) => {
            if (block.type === 'paragraph') {
              const isOpening = !firstParagraphRendered;
              firstParagraphRendered = true;
              return (
                <p
                  key={index}
                  className={
                    isOpening
                      ? 'first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#9E3B52] dark:first-letter:text-[#DF7A91]'
                      : ''
                  }
                >
                  {block.text}
                </p>
              );
            }

            if (block.type === 'heading') {
              return (
                <h2
                  key={index}
                  className="font-serif text-2xl sm:text-[1.75rem] font-semibold leading-snug text-[#2B2628] dark:text-[#F4ECEE] pt-4"
                >
                  {block.text}
                </h2>
              );
            }

            if (block.type === 'quote') {
              return (
                <blockquote
                  key={index}
                  className="my-8 py-6 border-y border-[#EBD4D8] dark:border-[#352B30] text-center space-y-2"
                >
                  <p className="font-serif italic text-xl sm:text-2xl leading-relaxed text-[#9E3B52] dark:text-[#DF7A91]">
                    “{block.text}”
                  </p>
                  {block.attribution && (
                    <footer className="text-xs font-sans text-[#6E6267] dark:text-[#A8999E]">
                      — {block.attribution}
                    </footer>
                  )}
                </blockquote>
              );
            }

            if (block.type === 'list') {
              return (
                <ul
                  key={index}
                  className="space-y-3 pl-5 list-disc marker:text-[#9E3B52] dark:marker:text-[#DF7A91]"
                >
                  {block.items.map((item, idx) => (
                    <li key={idx} className="pl-1">
                      {item}
                    </li>
                  ))}
                </ul>
              );
            }

            return null;
          })}
        </div>

        {/* Abas de Engajamento */}
        <section
          aria-labelledby="engagement-heading"
          className="max-w-2xl mx-auto pt-8 border-t border-[#EBD4D8] dark:border-[#352B30] space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2
              id="engagement-heading"
              className="font-serif text-2xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]"
            >
              Roda de Conversa
            </h2>

            <div
              role="tablist"
              aria-label="Abas de engajamento do artigo"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F7E8EA] dark:bg-[#201A1D] border border-[#EBD4D8] dark:border-[#352B30] self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'comentarios'}
                onClick={() => setActiveTab('comentarios')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'comentarios'
                    ? 'bg-[#FDF4F5] dark:bg-[#2C2428] text-[#9E3B52] dark:text-[#DF7A91] shadow-xs'
                    : 'text-[#5A5054] dark:text-[#CFC2C6] hover:text-[#2B2628] dark:hover:text-[#F4ECEE]'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Comentários ({allComments.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'reacoes'}
                onClick={() => setActiveTab('reacoes')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'reacoes'
                    ? 'bg-[#FDF4F5] dark:bg-[#2C2428] text-[#9E3B52] dark:text-[#DF7A91] shadow-xs'
                    : 'text-[#5A5054] dark:text-[#CFC2C6] hover:text-[#2B2628] dark:hover:text-[#F4ECEE]'
                }`}
              >
                <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reações</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'nota'}
                onClick={() => setActiveTab('nota')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'nota'
                    ? 'bg-[#FDF4F5] dark:bg-[#2C2428] text-[#9E3B52] dark:text-[#DF7A91] shadow-xs'
                    : 'text-[#5A5054] dark:text-[#CFC2C6] hover:text-[#2B2628] dark:hover:text-[#F4ECEE]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Nota Sem Filtro</span>
              </button>
            </div>
          </div>

          {/* Conteúdo da Aba 1: Comentários Públicos Compartilhados */}
          {activeTab === 'comentarios' && (
            <div className="space-y-6">
              {allComments.length === 0 ? (
                <div className="rounded-xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-5 text-sm text-[#5A5054] dark:text-[#CFC2C6]">
                  Ainda não há comentários neste artigo. Puxe uma cadeira e
                  comece a conversa logo abaixo!
                </div>
              ) : (
                <div className="space-y-4">
                  {allComments.map((comment) => {
                    const isRemote = comment.id.startsWith('cmt_');
                    return (
                      <div
                        key={comment.id}
                        className="rounded-xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
                            {comment.author}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[#6E6267] dark:text-[#A8999E]">
                              {comment.date}
                            </span>
                            {isOwner && isRemote && (
                              <button
                                type="button"
                                onClick={() => void deleteArticleComment(comment.id)}
                                aria-label="Remover comentário"
                                className="p-1 text-[#6E6267] hover:text-[#B91C1C] dark:text-[#A8999E] dark:hover:text-[#F87171] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-sm leading-relaxed text-[#5A5054] dark:text-[#CFC2C6]">
                          {comment.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              <form
                onSubmit={handleSubmitComment}
                className="rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-lg font-semibold text-[#2B2628] dark:text-[#F4ECEE]">
                    Deixe sua opinião sem filtro
                  </h3>
                  <span className="text-xs text-[#6E6267] dark:text-[#A8999E]">
                    Aberto a todos · Sem login
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="comment-author"
                    className="block text-xs font-medium text-[#5A5054] dark:text-[#CFC2C6]"
                  >
                    Seu nome
                  </label>
                  <input
                    id="comment-author"
                    type="text"
                    required
                    maxLength={CHAR_LIMITS.authorName.max}
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    placeholder="Como prefere ser chamada(o)?"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7B3BC] dark:border-[#4D3E45] bg-[#FDF4F5] dark:bg-[#161214] text-sm text-[#2B2628] dark:text-[#F4ECEE] placeholder:text-[#8E7F85] focus:outline-2 focus:outline-[#9E3B52]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="comment-text"
                      className="block text-xs font-medium text-[#5A5054] dark:text-[#CFC2C6]"
                    >
                      O que achou deste texto?
                    </label>
                    <span
                      className={`text-xs tabular-nums ${
                        commentWords > WORD_LIMITS.comment.max
                          ? 'text-[#B91C1C] dark:text-[#F87171] font-semibold'
                          : 'text-[#6E6267] dark:text-[#A8999E]'
                      }`}
                    >
                      {commentWords} / {WORD_LIMITS.comment.max} palavras
                    </span>
                  </div>
                  <textarea
                    id="comment-text"
                    required
                    rows={3}
                    maxLength={CHAR_LIMITS.comment.max}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Compartilhe sua vivência ou reflexão dentro da proposta do blog (sem ofensas ou spam)..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D7B3BC] dark:border-[#4D3E45] bg-[#FDF4F5] dark:bg-[#161214] text-sm text-[#2B2628] dark:text-[#F4ECEE] placeholder:text-[#8E7F85] focus:outline-2 focus:outline-[#9E3B52]"
                  />
                </div>

                {commentError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-[#DC2626]/40 bg-[#FEE2E2]/70 dark:bg-[#450A0A]/40 px-3.5 py-2.5 text-xs text-[#991B1B] dark:text-[#FCA5A5]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{commentError}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={commentSubmitting}
                    className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#9E3B52] hover:bg-[#832D41] dark:bg-[#DF7A91] dark:hover:bg-[#CE677F] disabled:opacity-60 text-white dark:text-[#161214] text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E3B52]"
                  >
                    {commentSubmitting
                      ? 'Publicando...'
                      : 'Publicar comentário'}
                  </button>

                  {commentSubmitted && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9E3B52] dark:text-[#DF7A91]">
                      <Check className="w-4 h-4" aria-hidden="true" />
                      Comentário publicado para todos os leitores!
                    </span>
                  )}
                </div>
              </form>
            </div>
          )}

          {/* Conteúdo da Aba 2: Reações & Salvar */}
          {activeTab === 'reacoes' && (
            <div className="rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-6 space-y-5">
              <p className="text-sm text-[#5A5054] dark:text-[#CFC2C6]">
                Como esse bate-papo reverberou por aí? Escolha suas reações ou
                salve o texto na sua lista de leitura.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      key: 'loved' as const,
                      label: 'Amei o texto',
                      base: post.initialReactions.loved + sharedReactions.loved,
                      icon: Heart,
                    },
                    {
                      key: 'relatable' as const,
                      label: 'Me identifiquei',
                      base:
                        post.initialReactions.relatable +
                        sharedReactions.relatable,
                      icon: UserCheck,
                    },
                    {
                      key: 'inspired' as const,
                      label: 'Me inspirou',
                      base:
                        post.initialReactions.inspired +
                        sharedReactions.inspired,
                      icon: Sparkles,
                    },
                  ] as const
                ).map((item) => {
                  const active = myReactions.includes(item.key);
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      disabled={reactionBusy}
                      aria-pressed={active}
                      onClick={() => void handleToggleReaction(item.key)}
                      className={`flex items-center justify-between gap-3 px-4 py-3 min-h-[44px] rounded-xl border text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9E3B52] ${
                        active
                          ? 'border-[#9E3B52] dark:border-[#DF7A91] bg-[#F7E8EA] dark:bg-[#2B2327] text-[#9E3B52] dark:text-[#DF7A91]'
                          : 'border-[#EBD4D8] dark:border-[#352B30] bg-[#FDF4F5] dark:bg-[#161214] text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#D7B3BC]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon
                          className={`w-4 h-4 ${active ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </span>
                      <span className="tabular-nums text-xs font-semibold">
                        {item.base}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[#EBD4D8] dark:border-[#352B30] flex items-center justify-between gap-4">
                <span className="text-xs text-[#6E6267] dark:text-[#A8999E]">
                  Quer reler em outro momento?
                </span>
                <button
                  type="button"
                  onClick={() => onToggleSave(post.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[#D7B3BC] dark:border-[#4D3E45] text-xs font-semibold text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors cursor-pointer"
                >
                  <Bookmark
                    className={`w-4 h-4 ${isSaved ? 'fill-current text-[#9E3B52] dark:text-[#DF7A91]' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {isSaved ? 'Salvo na sua lista' : 'Salvar para ler depois'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Conteúdo da Aba 3: Nota Sem Filtro */}
          {activeTab === 'nota' && (
            <div className="rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D] p-6 space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#9E3B52] dark:text-[#DF7A91]">
                Bastidores de {displayAuthor}
              </p>
              <p className="font-serif italic text-lg leading-relaxed text-[#2B2628] dark:text-[#F4ECEE]">
                “{post.authorNote}”
              </p>
            </div>
          )}
        </section>

        {/* Botões Simples de Compartilhamento ao Final */}
        <section
          aria-label="Compartilhar artigo"
          className="max-w-2xl mx-auto pt-6 border-t border-[#EBD4D8] dark:border-[#352B30] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="inline-flex items-center gap-2 text-sm font-medium text-[#5A5054] dark:text-[#CFC2C6]">
            <Share2 className="w-4 h-4 text-[#9E3B52] dark:text-[#DF7A91]" aria-hidden="true" />
            <span>Compartilhar este texto:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] text-xs font-medium text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#9E3B52] dark:text-[#DF7A91]" aria-hidden="true" />
                  <span>Link copiado!</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copiar link</span>
                </>
              )}
            </button>

            <a
              href={`https://api.whatsapp.com/send?text=${shareText}%20${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3.5 py-2 min-h-[40px] rounded-lg border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] text-xs font-medium text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors whitespace-nowrap shrink-0"
            >
              WhatsApp
            </a>

            <a
              href={`https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3.5 py-2 min-h-[40px] rounded-lg border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] text-xs font-medium text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors whitespace-nowrap shrink-0"
            >
              X (Twitter)
            </a>

            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3.5 py-2 min-h-[40px] rounded-lg border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] text-xs font-medium text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors whitespace-nowrap shrink-0"
            >
              LinkedIn
            </a>
          </div>
        </section>

        {/* Continue Lendo */}
        <section
          aria-labelledby="continue-reading-heading"
          className="pt-8 border-t border-[#EBD4D8] dark:border-[#352B30] space-y-6"
        >
          <h2
            id="continue-reading-heading"
            className="font-serif text-2xl font-semibold text-[#2B2628] dark:text-[#F4ECEE]"
          >
            Outras conversas para continuar
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {otherPosts.map((other) => (
              <button
                key={other.id}
                type="button"
                onClick={() => onSelectPost(other)}
                className="group text-left p-5 rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors space-y-2.5 cursor-pointer"
              >
                <div className="text-xs text-[#6E6267] dark:text-[#A8999E]">
                  <span className="font-semibold text-[#9E3B52] dark:text-[#DF7A91]">
                    {other.category}
                  </span>{' '}
                  · {other.readTime}
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#2B2628] dark:text-[#F4ECEE] group-hover:text-[#9E3B52] dark:group-hover:text-[#DF7A91] transition-colors">
                  {other.title}
                </h3>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E3B52] dark:text-[#DF7A91]">
                  <span>Ler artigo</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}

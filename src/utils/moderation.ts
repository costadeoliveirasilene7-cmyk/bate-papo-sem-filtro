import { BlogCategory } from '../data/posts';

export const WORD_LIMITS = {
  authorName: { min: 1, max: 6 },
  title: { min: 3, max: 16 },
  subtitle: { min: 4, max: 30 },
  excerpt: { min: 8, max: 45 },
  body: { min: 30, max: 800 },
  authorNote: { min: 0, max: 40 },
  comment: { min: 2, max: 150 },
} as const;

export const CHAR_LIMITS = {
  authorName: { min: 2, max: 60 },
  title: { min: 8, max: 140 },
  subtitle: { min: 10, max: 200 },
  excerpt: { min: 20, max: 320 },
  body: { min: 120, max: 6000 },
  authorNote: { min: 0, max: 400 },
  comment: { min: 4, max: 1000 },
} as const;

export interface CoverPreset {
  category: BlogCategory;
  image: string;
  alt: string;
  caption: string;
  label: string;
}

export const CATEGORY_COVER_PRESETS: Record<BlogCategory, CoverPreset> = {
  Reflexões: {
    category: 'Reflexões',
    image: '/src/assets/images/post_mulheres_negras_1796777296934.jpg',
    alt: 'Mulheres negras sorrindo e conversando à mesa de café iluminada pelo sol',
    caption: 'Fig. — Bate-papo aberto e reflexões sobre vida, identidade e coragem.',
    label: 'Roda de conversa e café',
  },
  Cotidiano: {
    category: 'Cotidiano',
    image: '/src/assets/images/post_mulheres_criatividade_1796777297678.jpg',
    alt: 'Caderno aberto, caneta e xícara de café em mesa iluminada pela luz da manhã',
    caption: 'Fig. — Palavras que nascem entre o café e as histórias do cotidiano.',
    label: 'Caderno e manhã tranquila',
  },
  Livros: {
    category: 'Livros',
    image: '/src/assets/images/post_mulheres_leitura_1796777297952.jpg',
    alt: 'Mulher lendo livro em poltrona aconchegante junto à janela',
    caption: 'Fig. — Páginas e ideias que acompanham nossas descobertas.',
    label: 'Cantinho de leitura',
  },
  Estudos: {
    category: 'Estudos',
    image: '/src/assets/images/post_mulheres_estudos_1796777298327.jpg',
    alt: 'Estudante fazendo anotações em caderno com livros e paisagem verde ao fundo',
    caption: 'Fig. — Aprendizado, persistência e sonhos construídos no dia a dia.',
    label: 'Caderno de estudos',
  },
};

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function normalizeForCheck(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Termos de ofensa grave, discurso de ódio ou ataques que fogem à proposta acolhedora do blog
const BLOCKED_HATE_OR_ABUSE_TERMS = [
  'macaco',
  'macaca',
  'crioulo',
  'crioula',
  'preto imundo',
  'vagabunda',
  'vagabundo',
  'piranha',
  'prostituta',
  'puta',
  'arrombado',
  'arrombada',
  'filho da puta',
  'desgracado',
  'desgracada',
  'lixo humano',
  'morra',
  'se mata',
  'suicidio',
  'nazista',
  'racista de merda',
];

// Termos de spam comercial / golpes / assuntos fora da proposta editorial
const BLOCKED_SPAM_TERMS = [
  'tigrinho',
  'fortune tiger',
  'casa de aposta',
  'cassino',
  'pix premiado',
  'renda extra garantida',
  'ganhe dinheiro facil',
  'criptomoeda',
  'forex',
  'compre seguidores',
  'emagreca rapido',
  'viagra',
  'apostas esportivas',
];

const URL_PATTERN = /(https?:\/\/|www\.|bit\.ly|t\.me\/|wa\.me\/)/i;
const REPEATED_CHAR_PATTERN = /(.)\1{6,}/;

export interface ModerationResult {
  valid: boolean;
  reason?: string;
}

/**
 * Valida texto contra palavras ofensivas, spam/links comerciais
 * e garante alinhamento com a proposta acolhedora e respeitosa do blog.
 */
export function validateBlogProposalText(
  text: string,
  fieldLabel: string,
): ModerationResult {
  const normalized = normalizeForCheck(text);

  if (URL_PATTERN.test(text)) {
    return {
      valid: false,
      reason: `${fieldLabel}: não é permitido inserir links externos ou endereços promocionais (spam).`,
    };
  }

  if (REPEATED_CHAR_PATTERN.test(normalized)) {
    return {
      valid: false,
      reason: `${fieldLabel}: evite sequências repetitivas de caracteres para manter a qualidade editorial.`,
    };
  }

  for (const term of BLOCKED_SPAM_TERMS) {
    if (normalized.includes(term)) {
      return {
        valid: false,
        reason: `${fieldLabel}: o conteúdo contém termos comerciais ou de divulgação fora da proposta do blog.`,
      };
    }
  }

  for (const term of BLOCKED_HATE_OR_ABUSE_TERMS) {
    const regex = new RegExp(`\\b${term}\\b`, 'i');
    if (regex.test(normalized)) {
      return {
        valid: false,
        reason: `${fieldLabel}: aqui falamos sem filtro com sinceridade e firmeza, mas sem ofensas, ataques pessoais ou discurso de ódio.`,
      };
    }
  }

  return { valid: true };
}

export interface ArticleDraftInput {
  authorName: string;
  title: string;
  subtitle: string;
  excerpt: string;
  category: BlogCategory;
  body: string;
  authorNote: string;
}

export function validateArticleDraft(draft: ArticleDraftInput): ModerationResult {
  const authorName = draft.authorName.trim();
  const title = draft.title.trim();
  const subtitle = draft.subtitle.trim();
  const excerpt = draft.excerpt.trim();
  const body = draft.body.trim();
  const authorNote = draft.authorNote.trim();

  if (
    authorName.length < CHAR_LIMITS.authorName.min ||
    authorName.length > CHAR_LIMITS.authorName.max ||
    countWords(authorName) > WORD_LIMITS.authorName.max
  ) {
    return {
      valid: false,
      reason: `Informe seu nome ou assinatura com 2 a 60 caracteres (máximo ${WORD_LIMITS.authorName.max} palavras).`,
    };
  }

  const titleWords = countWords(title);
  if (
    titleWords < WORD_LIMITS.title.min ||
    titleWords > WORD_LIMITS.title.max ||
    title.length < CHAR_LIMITS.title.min ||
    title.length > CHAR_LIMITS.title.max
  ) {
    return {
      valid: false,
      reason: `O título deve ter entre ${WORD_LIMITS.title.min} e ${WORD_LIMITS.title.max} palavras (até ${CHAR_LIMITS.title.max} caracteres).`,
    };
  }

  const subtitleWords = countWords(subtitle);
  if (
    subtitleWords < WORD_LIMITS.subtitle.min ||
    subtitleWords > WORD_LIMITS.subtitle.max ||
    subtitle.length < CHAR_LIMITS.subtitle.min ||
    subtitle.length > CHAR_LIMITS.subtitle.max
  ) {
    return {
      valid: false,
      reason: `O subtítulo deve ter entre ${WORD_LIMITS.subtitle.min} e ${WORD_LIMITS.subtitle.max} palavras (até ${CHAR_LIMITS.subtitle.max} caracteres).`,
    };
  }

  const excerptWords = countWords(excerpt);
  if (
    excerptWords < WORD_LIMITS.excerpt.min ||
    excerptWords > WORD_LIMITS.excerpt.max ||
    excerpt.length < CHAR_LIMITS.excerpt.min ||
    excerpt.length > CHAR_LIMITS.excerpt.max
  ) {
    return {
      valid: false,
      reason: `O resumo deve ter entre ${WORD_LIMITS.excerpt.min} e ${WORD_LIMITS.excerpt.max} palavras (até ${CHAR_LIMITS.excerpt.max} caracteres).`,
    };
  }

  const bodyWords = countWords(body);
  if (
    bodyWords < WORD_LIMITS.body.min ||
    bodyWords > WORD_LIMITS.body.max ||
    body.length < CHAR_LIMITS.body.min ||
    body.length > CHAR_LIMITS.body.max
  ) {
    return {
      valid: false,
      reason: `O texto do artigo deve ter entre ${WORD_LIMITS.body.min} e ${WORD_LIMITS.body.max} palavras (entre ${CHAR_LIMITS.body.min} e ${CHAR_LIMITS.body.max} caracteres).`,
    };
  }

  const noteWords = countWords(authorNote);
  if (
    noteWords > WORD_LIMITS.authorNote.max ||
    authorNote.length > CHAR_LIMITS.authorNote.max
  ) {
    return {
      valid: false,
      reason: `A Nota Sem Filtro deve ter no máximo ${WORD_LIMITS.authorNote.max} palavras.`,
    };
  }

  const checks = [
    validateBlogProposalText(authorName, 'Nome'),
    validateBlogProposalText(title, 'Título'),
    validateBlogProposalText(subtitle, 'Subtítulo'),
    validateBlogProposalText(excerpt, 'Resumo'),
    validateBlogProposalText(body, 'Texto do artigo'),
    authorNote ? validateBlogProposalText(authorNote, 'Nota Sem Filtro') : { valid: true },
  ];

  for (const check of checks) {
    if (!check.valid) return check;
  }

  return { valid: true };
}

export function validateCommentDraft(
  authorName: string,
  text: string,
): ModerationResult {
  const cleanName = authorName.trim();
  const cleanText = text.trim();

  if (
    cleanName.length < CHAR_LIMITS.authorName.min ||
    cleanName.length > CHAR_LIMITS.authorName.max ||
    countWords(cleanName) > WORD_LIMITS.authorName.max
  ) {
    return {
      valid: false,
      reason: `Informe seu nome com 2 a 60 caracteres (máximo ${WORD_LIMITS.authorName.max} palavras).`,
    };
  }

  const words = countWords(cleanText);
  if (
    words < WORD_LIMITS.comment.min ||
    words > WORD_LIMITS.comment.max ||
    cleanText.length < CHAR_LIMITS.comment.min ||
    cleanText.length > CHAR_LIMITS.comment.max
  ) {
    return {
      valid: false,
      reason: `O comentário deve ter entre ${WORD_LIMITS.comment.min} e ${WORD_LIMITS.comment.max} palavras (até ${CHAR_LIMITS.comment.max} caracteres).`,
    };
  }

  const nameCheck = validateBlogProposalText(cleanName, 'Nome');
  if (!nameCheck.valid) return nameCheck;

  return validateBlogProposalText(cleanText, 'Comentário');
}

export function estimateReadTime(body: string): string {
  const words = countWords(body);
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} min de leitura`;
}

export function formatPortugueseDate(date: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted;
}

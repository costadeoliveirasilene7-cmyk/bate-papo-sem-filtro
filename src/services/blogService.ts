import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { BlogCategory, BlogPost, ContentBlock, InitialComment } from '../data/posts';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ArticleDraftInput,
  CATEGORY_COVER_PRESETS,
  estimateReadTime,
  formatPortugueseDate,
  validateArticleDraft,
  validateCommentDraft,
} from '../utils/moderation';

export type ReactionKey = 'loved' | 'relatable' | 'inspired';

export interface ReactionCounts {
  loved: number;
  relatable: number;
  inspired: number;
}

interface FirestoreArticleDoc {
  authorName: string;
  title: string;
  subtitle: string;
  excerpt: string;
  category: BlogCategory;
  coverImage: string;
  coverAlt: string;
  coverCaption: string;
  body: string;
  authorNote: string;
  readTime: string;
  publishedAt: string;
  createdAt?: Timestamp | null;
}

interface FirestoreCommentDoc {
  articleId: string;
  authorName: string;
  text: string;
  dateLabel: string;
  createdAt?: Timestamp | null;
}

function makeValidDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function parseBodyToBlocks(body: string): ContentBlock[] {
  const rawChunks = body
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  return rawChunks.map((chunk) => {
    if (chunk.startsWith('## ')) {
      return { type: 'heading', text: chunk.slice(3).trim() };
    }
    if (chunk.startsWith('> ')) {
      return { type: 'quote', text: chunk.slice(2).trim() };
    }
    return { type: 'paragraph', text: chunk };
  });
}

export function subscribeToCommunityArticles(
  onUpdate: (posts: BlogPost[]) => void,
): () => void {
  const path = 'articles';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(40),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const posts: BlogPost[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data() as FirestoreArticleDoc;
        return {
          id: docSnap.id,
          slug: docSnap.id,
          title: data.title,
          subtitle: data.subtitle,
          category: data.category,
          publishedAt: data.publishedAt,
          readTime: data.readTime,
          coverImage: data.coverImage,
          coverAlt: data.coverAlt,
          coverCaption: data.coverCaption,
          excerpt: data.excerpt,
          authorName: data.authorName,
          isCommunity: false,
          authorNote:
            data.authorNote ||
            'Texto escrito e publicado diretamente na Área da Autora do Bate Papo Sem Filtro.',
          initialReactions: { loved: 0, relatable: 0, inspired: 0 },
          initialComments: [],
          content: parseBodyToBlocks(data.body),
        };
      });
      onUpdate(posts);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function publishCommunityArticle(
  draft: ArticleDraftInput,
): Promise<BlogPost> {
  const validation = validateArticleDraft(draft);
  if (!validation.valid) {
    throw new Error(validation.reason || 'Revise os campos do artigo.');
  }

  const articleId = makeValidDocId('art');
  const preset = CATEGORY_COVER_PRESETS[draft.category];
  const publishedAt = formatPortugueseDate(new Date());
  const readTime = estimateReadTime(draft.body);
  const cleanNote = draft.authorNote.trim();

  const payload = {
    authorName: draft.authorName.trim(),
    title: draft.title.trim(),
    subtitle: draft.subtitle.trim(),
    excerpt: draft.excerpt.trim(),
    category: draft.category,
    coverImage: preset.image,
    coverAlt: preset.alt,
    coverCaption: preset.caption,
    body: draft.body.trim(),
    authorNote: cleanNote,
    readTime,
    publishedAt,
    createdAt: serverTimestamp(),
  };

  const path = `articles/${articleId}`;
  try {
    await setDoc(doc(db, 'articles', articleId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: articleId,
    slug: articleId,
    title: payload.title,
    subtitle: payload.subtitle,
    category: payload.category,
    publishedAt: payload.publishedAt,
    readTime: payload.readTime,
    coverImage: payload.coverImage,
    coverAlt: payload.coverAlt,
    coverCaption: payload.coverCaption,
    excerpt: payload.excerpt,
    authorName: payload.authorName,
    isCommunity: false,
    authorNote:
      cleanNote ||
      'Texto escrito e publicado diretamente na Área da Autora do Bate Papo Sem Filtro.',
    initialReactions: { loved: 0, relatable: 0, inspired: 0 },
    initialComments: [],
    content: parseBodyToBlocks(payload.body),
  };
}

export async function deletePublishedArticle(articleId: string): Promise<void> {
  const path = `articles/${articleId}`;
  try {
    await deleteDoc(doc(db, 'articles', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteArticleComment(commentId: string): Promise<void> {
  const path = `comments/${commentId}`;
  try {
    await deleteDoc(doc(db, 'comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToArticleComments(
  articleId: string,
  onUpdate: (comments: InitialComment[]) => void,
): () => void {
  const path = 'comments';
  const q = query(
    collection(db, path),
    where('articleId', '==', articleId),
    limit(100),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const rows = snapshot.docs.map((docSnap) => {
        const data = docSnap.data() as FirestoreCommentDoc;
        const createdMs = data.createdAt?.toMillis?.() ?? Date.now();
        return {
          id: docSnap.id,
          author: data.authorName,
          date: data.dateLabel,
          text: data.text,
          createdMs,
        };
      });

      rows.sort((a, b) => a.createdMs - b.createdMs);
      onUpdate(
        rows.map(({ id, author, date, text }) => ({ id, author, date, text })),
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function publishComment(
  articleId: string,
  authorName: string,
  text: string,
): Promise<void> {
  const validation = validateCommentDraft(authorName, text);
  if (!validation.valid) {
    throw new Error(validation.reason || 'Revise os campos do comentário.');
  }

  const commentId = makeValidDocId('cmt');
  const dateLabel = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(new Date())
    .replace('.', '');

  const path = `comments/${commentId}`;
  try {
    await setDoc(doc(db, 'comments', commentId), {
      articleId,
      authorName: authorName.trim(),
      text: text.trim(),
      dateLabel,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchReactionCounts(
  articleId: string,
): Promise<ReactionCounts> {
  const path = `reactions/${articleId}`;
  try {
    const snap = await getDoc(doc(db, 'reactions', articleId));
    if (!snap.exists()) {
      return { loved: 0, relatable: 0, inspired: 0 };
    }
    const data = snap.data() as Partial<ReactionCounts>;
    return {
      loved: typeof data.loved === 'number' ? data.loved : 0,
      relatable: typeof data.relatable === 'number' ? data.relatable : 0,
      inspired: typeof data.inspired === 'number' ? data.inspired : 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function toggleArticleReaction(
  articleId: string,
  key: ReactionKey,
  shouldIncrement: boolean,
): Promise<ReactionCounts> {
  const path = `reactions/${articleId}`;
  const docRef = doc(db, 'reactions', articleId);

  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      const initial: ReactionCounts = {
        loved: key === 'loved' && shouldIncrement ? 1 : 0,
        relatable: key === 'relatable' && shouldIncrement ? 1 : 0,
        inspired: key === 'inspired' && shouldIncrement ? 1 : 0,
      };
      if (initial.loved + initial.relatable + initial.inspired === 1) {
        await setDoc(docRef, {
          ...initial,
          updatedAt: serverTimestamp(),
        });
      }
      return initial;
    }

    const current = snap.data() as Partial<ReactionCounts>;
    const prevLoved = typeof current.loved === 'number' ? current.loved : 0;
    const prevRelatable =
      typeof current.relatable === 'number' ? current.relatable : 0;
    const prevInspired =
      typeof current.inspired === 'number' ? current.inspired : 0;

    const next: ReactionCounts = {
      loved:
        key === 'loved'
          ? Math.max(0, prevLoved + (shouldIncrement ? 1 : -1))
          : prevLoved,
      relatable:
        key === 'relatable'
          ? Math.max(0, prevRelatable + (shouldIncrement ? 1 : -1))
          : prevRelatable,
      inspired:
        key === 'inspired'
          ? Math.max(0, prevInspired + (shouldIncrement ? 1 : -1))
          : prevInspired,
    };

    await updateDoc(docRef, {
      ...next,
      updatedAt: serverTimestamp(),
    });

    return next;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

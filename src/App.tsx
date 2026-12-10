import { useEffect, useMemo, useState } from 'react';
import { BLOG_POSTS, BlogPost } from './data/posts';
import { Header, PageView } from './components/Header';
import { HomeView } from './components/HomeView';
import { CategoriesView } from './components/CategoriesView';
import { WriteArticleView } from './components/WriteArticleView';
import { AboutView } from './components/AboutView';
import { ArticleView } from './components/ArticleView';
import { Footer } from './components/Footer';
import { subscribeToCommunityArticles } from './services/blogService';

export default function App() {
  const [currentView, setCurrentView] = useState<PageView>('home');
  const [communityPosts, setCommunityPosts] = useState<BlogPost[]>([]);
  const [selectedPostId, setSelectedPostId] = useState<string>(BLOG_POSTS[0].id);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('bpsf-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('bpsf-saved-posts');
      if (raw) return JSON.parse(raw) as string[];
    } catch {
      // Ignora erro de leitura
    }
    return [];
  });

  useEffect(() => {
    const unsubscribe = subscribeToCommunityArticles((posts) => {
      setCommunityPosts(posts);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const allPosts = useMemo(
    () => [...communityPosts, ...BLOG_POSTS],
    [communityPosts],
  );

  const selectedPost = useMemo(
    () => allPosts.find((p) => p.id === selectedPostId) ?? BLOG_POSTS[0],
    [allPosts, selectedPostId],
  );

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('bpsf-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignora erro de gravação
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem('bpsf-saved-posts', JSON.stringify(savedIds));
    } catch {
      // Ignora erro de gravação
    }
  }, [savedIds]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: PageView) => {
    setCurrentView(view);
    scrollToTop();
  };

  const handleSelectPost = (post: BlogPost) => {
    setSelectedPostId(post.id);
    setCurrentView('article');
    scrollToTop();
  };

  const handlePublishedArticle = (post: BlogPost) => {
    setCommunityPosts((prev) =>
      prev.some((item) => item.id === post.id) ? prev : [post, ...prev],
    );
    setSelectedPostId(post.id);
    setCurrentView('article');
    scrollToTop();
  };

  const handleToggleSave = (postId: string) => {
    setSavedIds((prev) =>
      prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId],
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF4F5] dark:bg-[#161214] text-[#2B2628] dark:text-[#F4ECEE]">
      <Header
        currentView={currentView}
        onNavigate={handleNavigate}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            posts={allPosts}
            onSelectPost={handleSelectPost}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'categories' && (
          <CategoriesView
            posts={allPosts}
            savedIds={savedIds}
            onSelectPost={handleSelectPost}
          />
        )}

        {currentView === 'write' && (
          <WriteArticleView
            publishedPosts={communityPosts}
            onBack={() => handleNavigate('home')}
            onPublished={handlePublishedArticle}
            onSelectPost={handleSelectPost}
          />
        )}

        {currentView === 'about' && (
          <AboutView
            onNavigate={handleNavigate}
            onSelectPost={handleSelectPost}
          />
        )}

        {currentView === 'article' && (
          <ArticleView
            post={selectedPost}
            allPosts={allPosts}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onBack={() => handleNavigate('home')}
            onSelectPost={handleSelectPost}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectPost={handleSelectPost}
      />
    </div>
  );
}

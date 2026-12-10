import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';

export type PageView = 'home' | 'categories' | 'write' | 'about' | 'article';

interface HeaderProps {
  currentView: PageView;
  onNavigate: (view: PageView) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({
  currentView,
  onNavigate,
  isDark,
  onToggleTheme,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; view: PageView }[] = [
    { label: 'Início', view: 'home' },
    { label: 'Categorias', view: 'categories' },
    { label: 'Sobre Mim', view: 'about' },
  ];

  const handleNavClick = (view: PageView) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EBD4D8] dark:border-[#352B30] bg-[#FDF4F5]/95 dark:bg-[#161214]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-8">
        {/* Zona 1: Nome do blog editável via siteConfig.ts */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#2B2628] dark:text-[#F4ECEE] hover:text-[#9E3B52] dark:hover:text-[#DF7A91] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E3B52]"
        >
          {SITE_CONFIG.blogName}
        </button>

        {/* Zona 2 + Zona 3 Desktop */}
        <div className="hidden md:flex items-center gap-8">
          <nav aria-label="Navegação principal" className="flex items-center gap-7">
            {navItems.map((item) => {
              const isActive =
                currentView === item.view ||
                (item.view === 'home' && currentView === 'article');
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNavClick(item.view)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E3B52] ${
                    isActive
                      ? 'text-[#9E3B52] dark:text-[#DF7A91]'
                      : 'text-[#5A5054] dark:text-[#CFC2C6] hover:text-[#2B2628] dark:hover:text-[#F4ECEE]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#9E3B52] dark:bg-[#DF7A91] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: Alternador de Modo Escuro / Claro */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D] text-xs font-medium text-[#2B2628] dark:text-[#F4ECEE] hover:border-[#9E3B52] dark:hover:border-[#DF7A91] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E3B52]"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-[#DF7A91]" aria-hidden="true" />
                <span>Modo Claro</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#9E3B52]" aria-hidden="true" />
                <span>Modo Escuro</span>
              </>
            )}
          </button>
        </div>

        {/* Controles Mobile */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D] text-[#2B2628] dark:text-[#F4ECEE] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9E3B52]"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[#DF7A91]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-[#9E3B52]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#EBD4D8] dark:border-[#352B30] bg-[#F7E8EA] dark:bg-[#201A1D] text-[#2B2628] dark:text-[#F4ECEE] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9E3B52]"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <nav
          aria-label="Menu móvel"
          className="md:hidden border-t border-[#EBD4D8] dark:border-[#352B30] bg-[#FDF4F5] dark:bg-[#161214] px-5 py-4 flex flex-col gap-2"
        >
          {navItems.map((item) => {
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNavClick(item.view)}
                className={`text-left px-3 py-3 min-h-[44px] rounded-lg text-base font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F7E8EA] dark:bg-[#201A1D] text-[#9E3B52] dark:text-[#DF7A91]'
                    : 'text-[#2B2628] dark:text-[#F4ECEE] hover:bg-[#F7E8EA]/60 dark:hover:bg-[#201A1D]/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}

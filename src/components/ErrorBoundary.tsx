import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Erro inesperado na aplicação.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erro capturado pelo ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FDF4F5] dark:bg-[#161214] text-[#2B2628] dark:text-[#F4ECEE] px-6">
          <div className="max-w-md w-full rounded-2xl border border-[#EBD4D8] dark:border-[#352B30] bg-[#FAF0F2] dark:bg-[#201A1D] p-8 space-y-4 text-center">
            <h1 className="font-serif text-2xl font-semibold">
              Algo interrompeu nossa leitura
            </h1>
            <p className="text-sm text-[#5A5054] dark:text-[#CFC2C6] leading-relaxed">
              Não foi possível concluir esta ação agora. Tente recarregar a
              página para continuar navegando pelo blog.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#9E3B52] hover:bg-[#832D41] dark:bg-[#DF7A91] dark:hover:bg-[#CE677F] text-white dark:text-[#161214] text-sm font-semibold transition-colors cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

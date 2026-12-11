import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7F4] text-[#141517] flex items-center justify-center px-6">
          <div className="max-w-lg w-full border border-[#E5E2DA] bg-white p-8 md:p-10">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
              Bia Luft Imóveis
            </p>
            <h1 className="font-serif text-3xl text-[#141517] mb-3">
              Algo interrompeu esta visualização
            </h1>
            <p className="text-sm text-[#5E6066] leading-relaxed mb-6">
              Recarregue a página para restabelecer a conexão com os dados do catálogo.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#141517] text-white text-xs tracking-widest uppercase hover:bg-[#9A7B4F] transition-colors cursor-pointer"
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

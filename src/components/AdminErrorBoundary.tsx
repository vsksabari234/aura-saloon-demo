import { Component, type ErrorInfo, type ReactNode } from 'react';

interface AdminErrorBoundaryProps {
  children: ReactNode;
}

interface AdminErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class AdminErrorBoundary extends Component<
  AdminErrorBoundaryProps,
  AdminErrorBoundaryState
> {
  state: AdminErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): AdminErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Admin Portal ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#070707] text-[#F2EDE4] flex items-center justify-center px-6">
          <div className="w-full max-w-md border border-[#F2EDE4]/20 bg-[#0F0F0F] p-8 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B8924A]">
              Portal Error
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold uppercase">
              Unable to Load Panel
            </h1>
            <p className="mt-3 text-sm text-[#CFC8BC]">
              Your session may have expired or access permissions changed. Sign in again to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 bg-[#F2EDE4] px-7 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] transition-colors hover:bg-[#B8924A] cursor-pointer"
            >
              Reload Portal
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

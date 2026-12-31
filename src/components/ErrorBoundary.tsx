import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio runtime error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#1C1917] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-white border border-[#1C1917]/10 p-8 text-center shadow-lg">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center font-display text-xl font-bold">
              !
            </div>
            <h1 className="font-display mt-4 text-xl font-bold">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#57534E]">
              Please reload the page to jump back into Hritik&apos;s portfolio.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center justify-center px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

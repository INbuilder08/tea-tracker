import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application error caught by ErrorBoundary:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendlyMessage = 'Something went wrong while loading this screen. Please try reloading.';
    try {
      const parsed = JSON.parse(this.state.errorMessage);
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.includes('Quota exceeded')) {
          friendlyMessage =
            'Daily database quota has been reached. Quota resets automatically at midnight Pacific time.';
        } else if (parsed.error.includes('permission') || parsed.error.includes('Missing or insufficient')) {
          friendlyMessage =
            'Unable to access that record with your current account permissions. Please sign in again.';
        }
      }
    } catch {
      // Not a JSON-formatted Firestore error
    }

    return (
      <div className="min-h-screen bg-[#FAF5E8] text-[#123F29] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white/85 border border-[#123F29]/12 rounded-3xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#E8F0DF] flex items-center justify-center mb-4">
            <AlertTriangle className="w-6 h-6 text-[#1F6844]" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#123F29] mb-2">
            We hit a quiet pause
          </h1>
          <p className="text-sm text-[#123F29]/75 leading-relaxed mb-6">{friendlyMessage}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#123F29] text-[#FAF5E8] text-sm font-medium hover:bg-[#1F6844] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reload app
          </button>
        </div>
      </div>
    );
  }
}

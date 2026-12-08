import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { installGithubPagesRuntime } from './utils/githubPagesRuntime';

// Install transparent static/backend API runtime before rendering
installGithubPagesRuntime();

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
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
      message: error?.message || 'Terjadi kesalahan saat memuat aplikasi.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F5F0] text-[#18181B] p-6">
          <div className="max-w-md w-full rounded-xl border border-[#E5E0D8] bg-white p-6 shadow-sm space-y-4">
            <h1 className="text-lg font-bold">Klausa Studio — Pemulihan Halaman</h1>
            <p className="text-sm text-[#57534E]">
              Terjadi kendala saat merender tampilan: {this.state.message}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold hover:opacity-90"
              >
                Muat Ulang Halaman
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem('klausa_studio_user_drafts_v1');
                  } catch {
                    // ignore
                  }
                  window.location.reload();
                }}
                className="px-4 py-2 rounded-lg border border-[#E5E0D8] text-xs font-semibold hover:bg-[#F7F5F0]"
              >
                Reset Cache Draf &amp; Muat Ulang
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);

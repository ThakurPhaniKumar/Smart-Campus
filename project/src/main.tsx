import { StrictMode, Component, type ReactNode, type ErrorInfo } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global error boundary — prevents white screen on unhandled React errors
class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Smart Campus ERP] Unhandled error:', error, info);
  }

  render() {
    if (this.state.error) {
      const msg = this.state.error.message ?? '';
      const isEnvError =
        msg.includes('supabase') ||
        msg.includes('environment') ||
        msg.includes('VITE_');

      return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-slate-900 border border-slate-700 rounded-2xl p-8 space-y-4">
            <div className="text-3xl">{isEnvError ? '⚙️' : '⚠️'}</div>
            <h1 className="text-white font-bold text-lg">
              {isEnvError ? 'Configuration Error' : 'Something went wrong'}
            </h1>
            <p className="text-slate-400 text-sm">{msg}</p>

            {isEnvError && (
              <div className="bg-slate-800 rounded-xl p-4 text-xs font-mono text-slate-300 space-y-1">
                <div className="text-slate-500"># Fix your .env file:</div>
                <div>VITE_SUPABASE_URL=<span className="text-cyan-400">https://xxxx.supabase.co</span></div>
                <div>VITE_SUPABASE_ANON_KEY=<span className="text-cyan-400">sb_publishable_...</span></div>
                <div>VITE_GEMINI_API_KEY=<span className="text-yellow-400">AIzaSy...</span></div>
              </div>
            )}

            <p className="text-slate-500 text-xs">
              After fixing, restart the dev server with{' '}
              <code className="bg-slate-800 px-1 rounded">npm run dev</code>
            </p>

            <button
              onClick={() => this.setState({ error: null })}
              className="text-xs text-cyan-400 hover:underline"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);

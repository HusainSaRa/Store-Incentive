import { useState, type FormEvent } from 'react';
import { ArrowRight, KeyRound, RotateCcw, ShieldCheck, Store, UserCog } from 'lucide-react';
import { SaraLogo } from './SaraLogo';

interface LoginViewProps {
  shopCount: number;
  onLogin: (username: string, password: string) => void;
  onResetDefaults: () => void;
}

export function LoginView({ shopCount, onLogin, onResetDefaults }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onLogin(username, password);
  };

  const handleQuickRole = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    onLogin(u, p);
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Editorial Brand & Payout Overview Panel */}
        <div className="lg:col-span-6 bg-[#0F172A] text-slate-100 p-8 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-slate-800/90 border border-slate-700 flex items-center justify-center shrink-0">
                <SaraLogo className="w-8 h-8" light />
              </div>
              <div>
                <div className="font-display text-lg font-bold tracking-tight text-white">
                  Sara Incentive Studio
                </div>
                <div className="text-xs text-slate-400">
                  Retail Operations · {shopCount} GCC Locations
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
                Weekly targets, tailor production &amp; staff payouts in one ledger.
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                Manage multi-store sales commissions, mukhawer piece splits, attendance ratios, and monthly consistency bonuses with direct Excel and Google Sheet synchronization.
              </p>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-xs">
            <div>
              <div className="text-slate-400 font-medium">Sales Commission</div>
              <div className="font-mono text-sm font-semibold text-white mt-0.5 tabular-nums">
                1.5% on Target Hit
              </div>
            </div>
            <div>
              <div className="text-slate-400 font-medium">Tailor Production</div>
              <div className="font-mono text-sm font-semibold text-white mt-0.5 tabular-nums">
                1.00 AED / Piece
              </div>
            </div>
            <div>
              <div className="text-slate-400 font-medium">Mukhawer Pool</div>
              <div className="font-mono text-sm font-semibold text-white mt-0.5 tabular-nums">
                5.00 AED / Pc (50/50)
              </div>
            </div>
            <div>
              <div className="text-slate-400 font-medium">Monthly Bonus</div>
              <div className="font-mono text-sm font-semibold text-white mt-0.5 tabular-nums">
                100 AED (3+ Weeks)
              </div>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
          <div className="max-w-sm w-full mx-auto space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 tracking-tight">
                Sign in to your workspace
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Enter your assigned store or administrator credentials.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Username
                </label>
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  autoComplete="username"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-700 focus:ring-3 focus:ring-indigo-100 transition"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-700 focus:ring-3 focus:ring-indigo-100 transition"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 px-4 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition whitespace-nowrap cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="border-t border-slate-200 pt-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Quick Role Sign-In</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setUsername('admin');
                    setPassword('admin123');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Default Login</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickRole('admin', 'admin123')}
                  className="h-10 px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-xs font-semibold text-slate-700 hover:text-indigo-800 inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickRole('dubai_mgr', 'dubai123')}
                  className="h-10 px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-xs font-semibold text-slate-700 hover:text-indigo-800 inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap cursor-pointer"
                >
                  <UserCog className="w-3.5 h-3.5" />
                  <span>Manager</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickRole('shop', 'shop123')}
                  className="h-10 px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-xs font-semibold text-slate-700 hover:text-indigo-800 inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap cursor-pointer"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Shop User</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

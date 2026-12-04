import { useState } from 'react';
import { Plus, Search, Trash2, UserPlus } from 'lucide-react';
import type { UserCredential, UserRole } from '../types/incentive';

interface ShopsViewProps {
  shops: string[];
  onAddShop: (shopName: string) => boolean;
  onRemoveShop: (index: number) => void;
}

export function ShopsView({ shops, onAddShop, onRemoveShop }: ShopsViewProps) {
  const [newShopName, setNewShopName] = useState('');
  const [query, setQuery] = useState('');

  const handleAdd = () => {
    if (onAddShop(newShopName)) {
      setNewShopName('');
    }
  };

  const filtered = shops
    .map((name, index) => ({ name, index }))
    .filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="space-y-6">
      {/* Add New Shop */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">Add New Retail Store</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Register an additional branch to appear in all incentive, entry, and report filters.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newShopName}
            onChange={(e) => setNewShopName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
            }}
            placeholder="e.g. SARA BOUTIQUE - ABU DHABI"
            className="flex-1 h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-700"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="h-10 px-5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Shop</span>
          </button>
        </div>
      </section>

      {/* Managed Shops List */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Managed Shops Directory ({shops.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Active retail locations across UAE &amp; GCC</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search shops..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-700"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6 text-left w-20">S.No</th>
                <th className="py-3 px-4 text-left">Shop Name</th>
                <th className="py-3 px-6 text-right w-36">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 px-6 text-center text-sm text-slate-500">
                    No shops match &ldquo;{query}&rdquo;.
                  </td>
                </tr>
              ) : (
                filtered.map(({ name, index }) => (
                  <tr key={`${name}-${index}`} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-6 font-mono text-xs font-semibold text-slate-500 tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{name}</td>
                    <td className="py-3 px-6 text-right">
                      {shops.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => onRemoveShop(index)}
                          className="h-8 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Default</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

interface CredentialsViewProps {
  credentials: UserCredential[];
  onAddCredential: (cred: UserCredential) => boolean;
  onUpdatePassword: (username: string, newPass: string) => void;
  onRemoveCredential: (username: string) => void;
}

export function CredentialsView({
  credentials,
  onAddCredential,
  onUpdatePassword,
  onRemoveCredential,
}: CredentialsViewProps) {
  const [user, setUser] = useState('');
  const [role, setRole] = useState<UserRole>('Shop User');
  const [pass, setPass] = useState('');

  const handleAdd = () => {
    if (onAddCredential({ user: user.trim(), role, pass: pass.trim() })) {
      setUser('');
      setPass('');
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">Add User Credential</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Create Admin accounts (full access) or Shop User / Manager accounts (Target &amp; Attendance Entry).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            placeholder="Username (e.g. dubai_mgr)"
            className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-700"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
          >
            <option value="Shop User">Shop User</option>
            <option value="Manager">Manager</option>
            <option value="Admin">Admin</option>
          </select>
          <input
            type="text"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
            }}
            placeholder="Password"
            className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-700"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add User</span>
          </button>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-bold text-slate-900">
            Active User Credentials &amp; Roles
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6 text-left w-20">S.No</th>
                <th className="py-3 px-4 text-left">Username</th>
                <th className="py-3 px-4 text-left">Role</th>
                <th className="py-3 px-4 text-left">Password</th>
                <th className="py-3 px-6 text-right w-36">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {credentials.map((cred, idx) => (
                <tr key={cred.user} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-6 font-mono text-xs font-semibold text-slate-500 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{cred.user}</td>
                  <td className="py-3 px-4 text-xs font-semibold text-slate-600">{cred.role}</td>
                  <td className="py-2.5 px-4">
                    <input
                      type="text"
                      defaultValue={cred.pass}
                      onBlur={(e) => {
                        if (e.target.value !== cred.pass) {
                          onUpdatePassword(cred.user, e.target.value);
                        }
                      }}
                      className="w-40 h-9 px-2.5 rounded-lg border border-slate-300 bg-white font-mono text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-700"
                    />
                  </td>
                  <td className="py-3 px-6 text-right">
                    {cred.user !== 'admin' ? (
                      <button
                        type="button"
                        onClick={() => onRemoveCredential(cred.user)}
                        className="h-8 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

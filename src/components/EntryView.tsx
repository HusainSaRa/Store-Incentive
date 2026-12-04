import { CloudUpload, Plus, Sparkles, Trash2 } from 'lucide-react';
import type {
  StaffMasterRecord,
  StaffMember,
  StaffRole,
  WeekEntry,
} from '../types/incentive';
import { MONTH_NAMES, getDaysInMonth } from '../utils/incentiveEngine';

interface EntryViewProps {
  shops: string[];
  selectedShop: string;
  selectedMonth: number;
  selectedYear: number;
  weeks: WeekEntry[];
  staff: StaffMember[];
  staffDirectory: StaffMasterRecord[];
  onSelectShop: (shop: string) => void;
  onSelectMonth: (month: number) => void;
  onSelectYear: (year: number) => void;
  onUpdateWeek: (index: number, field: keyof WeekEntry, value: number) => void;
  onAddStaff: () => void;
  onUpdateStaffId: (index: number, staffId: string) => void;
  onUpdateStaffField: (
    index: number,
    field: 'name' | 'role',
    value: string
  ) => void;
  onUpdateStaffDays: (staffIndex: number, weekIndex: number, value: number) => void;
  onRemoveStaff: (index: number) => void;
  onLoadSampleData: () => void;
  onSubmitEntry: () => void;
}

export function EntryView({
  shops,
  selectedShop,
  selectedMonth,
  selectedYear,
  weeks,
  staff,
  staffDirectory,
  onSelectShop,
  onSelectMonth,
  onSelectYear,
  onUpdateWeek,
  onAddStaff,
  onUpdateStaffId,
  onUpdateStaffField,
  onUpdateStaffDays,
  onRemoveStaff,
  onLoadSampleData,
  onSubmitEntry,
}: EntryViewProps) {
  const totalDaysInMonth = getDaysInMonth(selectedMonth, selectedYear);

  return (
    <div className="space-y-6">
      {/* Staff ID Suggestions from Staff Data Master */}
      <datalist id="entry-staff-id-list">
        {staffDirectory.map((rec) => (
          <option key={rec.id} value={rec.id}>
            {rec.name} ({rec.role})
          </option>
        ))}
      </datalist>

      {/* Context Selector */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-5">
            <label htmlFor="entry-shop" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Retail Store
            </label>
            <select
              id="entry-shop"
              value={selectedShop}
              onChange={(e) => onSelectShop(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              {shops.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="entry-month" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Month
            </label>
            <select
              id="entry-month"
              value={selectedMonth}
              onChange={(e) => onSelectMonth(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="entry-year" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Year
            </label>
            <select
              id="entry-year"
              value={selectedYear}
              onChange={(e) => onSelectYear(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              {[2025, 2026, 2027, 2028].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <div className="text-xs font-semibold text-slate-600 mb-1.5">Month Days</div>
            <div className="h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between text-xs font-mono font-semibold text-slate-700 tabular-nums">
              <span>{totalDaysInMonth} Days</span>
              <span className="text-slate-400">{weeks.map((w) => w.days).join('/')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Sales & Production Entry */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              1. Weekly Sales Targets &amp; Production Entry
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter weekly sales target, achieved sales, tailor pieces, and mukhawer pieces for {selectedShop}
            </p>
          </div>
          <button
            type="button"
            onClick={onLoadSampleData}
            className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Load Sample Month</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 text-left">Week</th>
                <th className="py-3 px-3 text-center">Days in Week</th>
                <th className="py-3 px-4 text-right">Target (AED)</th>
                <th className="py-3 px-4 text-right">Achieved (AED)</th>
                <th className="py-3 px-4 text-right">Tailor Pieces</th>
                <th className="py-3 px-4 text-right">Mukhawer Pieces</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {weeks.map((w, i) => (
                <tr key={w.week} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 px-4 font-semibold text-slate-900">{w.week}</td>
                  <td className="py-2.5 px-3 text-center">
                    <input
                      type="number"
                      min={0}
                      value={w.days}
                      onChange={(e) => onUpdateWeek(i, 'days', parseFloat(e.target.value) || 0)}
                      className="w-20 h-9 px-2 rounded-lg border border-slate-300 bg-white text-center font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <input
                      type="number"
                      min={0}
                      value={w.target}
                      onChange={(e) => onUpdateWeek(i, 'target', parseFloat(e.target.value) || 0)}
                      className="w-32 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-right font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <input
                      type="number"
                      min={0}
                      value={w.achieved}
                      onChange={(e) => onUpdateWeek(i, 'achieved', parseFloat(e.target.value) || 0)}
                      className="w-32 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-right font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <input
                      type="number"
                      min={0}
                      value={w.tailor}
                      onChange={(e) => onUpdateWeek(i, 'tailor', parseFloat(e.target.value) || 0)}
                      className="w-24 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-right font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <input
                      type="number"
                      min={0}
                      value={w.mukhawer}
                      onChange={(e) => onUpdateWeek(i, 'mukhawer', parseFloat(e.target.value) || 0)}
                      className="w-24 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-right font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Staff Attendance Entry */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              2. Staff Attendance Entry
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter Staff ID to automatically fetch Staff Name &amp; Role from Staff Data, then enter working days for Weeks 1–4
            </p>
          </div>
          <button
            type="button"
            onClick={onAddStaff}
            className="h-9 px-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Staff</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 text-left w-32">Staff ID</th>
                <th className="py-3 px-4 text-left min-w-[200px]">Staff Name</th>
                <th className="py-3 px-3 text-left w-44">Role</th>
                <th className="py-3 px-3 text-center">W-1 Days</th>
                <th className="py-3 px-3 text-center">W-2 Days</th>
                <th className="py-3 px-3 text-center">W-3 Days</th>
                <th className="py-3 px-3 text-center">W-4 Days</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staff.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 px-6 text-center text-sm text-slate-500">
                    No staff members added for this shop. Click{' '}
                    <button
                      type="button"
                      onClick={onAddStaff}
                      className="font-semibold text-indigo-700 hover:underline cursor-pointer"
                    >
                      + Add Staff
                    </button>{' '}
                    to begin.
                  </td>
                </tr>
              ) : (
                staff.map((st, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-4">
                      <input
                        type="text"
                        list="entry-staff-id-list"
                        aria-label={`Staff ${idx + 1} ID`}
                        value={st.id}
                        onChange={(e) => onUpdateStaffId(idx, e.target.value)}
                        placeholder="Staff ID"
                        className="w-28 h-9 px-2.5 rounded-lg border border-slate-300 bg-white font-mono text-xs font-semibold focus:outline-none focus:border-indigo-700"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="text"
                        aria-label={`Staff ${idx + 1} Name`}
                        value={st.name}
                        onChange={(e) => onUpdateStaffField(idx, 'name', e.target.value)}
                        className="w-full min-w-[180px] h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        aria-label={`Staff ${idx + 1} Role`}
                        value={st.role}
                        onChange={(e) => onUpdateStaffField(idx, 'role', e.target.value as StaffRole)}
                        className="w-40 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold focus:outline-none focus:border-indigo-700"
                      >
                        <option value="Sales Executive">Sales Executive</option>
                        <option value="Manager">Manager</option>
                        <option value="Tailor">Tailor</option>
                      </select>
                    </td>
                    {[0, 1, 2, 3].map((wIdx) => {
                      const isShort = st.days[wIdx] < weeks[wIdx].days;
                      return (
                        <td key={wIdx} className="py-2.5 px-3 text-center">
                          <input
                            type="number"
                            min={0}
                            value={st.days[wIdx]}
                            onChange={(e) =>
                              onUpdateStaffDays(idx, wIdx, parseFloat(e.target.value) || 0)
                            }
                            className={`w-16 h-9 px-2 rounded-lg border text-center font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700 ${
                              isShort
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}
                          />
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onRemoveStaff(idx)}
                        className="h-8 px-2.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Single Submit Action Strip (Drive Sheet + Sync Drive) */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-end">
        <button
          type="button"
          onClick={onSubmitEntry}
          className="h-11 px-6 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition whitespace-nowrap cursor-pointer"
        >
          <CloudUpload className="w-4 h-4" />
          <span>Submit &amp; Sync Drive Sheet</span>
        </button>
      </section>
    </div>
  );
}

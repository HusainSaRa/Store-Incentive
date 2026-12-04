import { useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  Download,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Plus,
  Printer,
  Save,
  Settings2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  BonusConfig,
  LedgerCalculation,
  StaffMasterRecord,
  StaffMember,
  StaffRole,
  WeekEntry,
} from '../types/incentive';
import { MONTH_NAMES, getDaysInMonth } from '../utils/incentiveEngine';

interface IncentiveViewProps {
  shops: string[];
  selectedShop: string;
  selectedMonth: number;
  selectedYear: number;
  hasSavedEntry: boolean;
  weeks: WeekEntry[];
  staff: StaffMember[];
  staffDirectory: StaffMasterRecord[];
  bonusConfig: BonusConfig;
  ledger: LedgerCalculation;
  onSelectShop: (shop: string) => void;
  onSelectMonth: (month: number) => void;
  onSelectYear: (year: number) => void;
  onUpdateWeek: (index: number, field: keyof WeekEntry, value: number) => void;
  onAddStaff: () => void;
  onUpdateStaffId: (index: number, staffId: string) => void;
  onUpdateStaffField: (
    index: number,
    field: 'id' | 'name' | 'role' | 'customBonus',
    value: string | number | undefined
  ) => void;
  onUpdateStaffDays: (staffIndex: number, weekIndex: number, value: number) => void;
  onRemoveStaff: (index: number) => void;
  onLoadSampleData: () => void;
  onOpenEntryForm: () => void;
  onOpenBonusModal: () => void;
  onSaveRecord: () => void;
  onSyncDrive: () => void;
  onExportFinalLedger: () => void;
  onDownloadPng: (el: HTMLElement | null) => void;
  onDownloadPdf: (el: HTMLElement | null) => void;
  onExportBackup: () => void;
  onTriggerImportBackup: () => void;
  onClearScreen: () => void;
}

export function IncentiveView({
  shops,
  selectedShop,
  selectedMonth,
  selectedYear,
  hasSavedEntry,
  weeks,
  staff,
  staffDirectory,
  bonusConfig,
  ledger,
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
  onOpenEntryForm,
  onOpenBonusModal,
  onSaveRecord,
  onSyncDrive,
  onExportFinalLedger,
  onDownloadPng,
  onDownloadPdf,
  onExportBackup,
  onTriggerImportBackup,
  onClearScreen,
}: IncentiveViewProps) {
  const reportRef = useRef<HTMLDivElement>(null);

  const totalDaysInMonth = getDaysInMonth(selectedMonth, selectedYear);
  const monthNameUpper = MONTH_NAMES[selectedMonth].toUpperCase();
  const todayStr = new Date().toISOString().split('T')[0];

  const attainmentPct =
    ledger.totalTarget > 0 ? Math.min(100, Math.round((ledger.totalAchieved / ledger.totalTarget) * 100)) : 0;

  const tailorCount = staff.filter((s) => s.role.toLowerCase() === 'tailor').length;
  const salesMgrCount = staff.length - tailorCount;

  return (
    <div className="space-y-6">
      {/* Period & Store Context Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 no-print">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-5">
            <label htmlFor="inc-shop" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Retail Store
            </label>
            <select
              id="inc-shop"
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
            <label htmlFor="inc-month" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Month
            </label>
            <select
              id="inc-month"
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
            <label htmlFor="inc-year" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Year
            </label>
            <select
              id="inc-year"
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
            <div className="text-xs font-semibold text-slate-600 mb-1.5">Calendar Span</div>
            <div className="h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between text-xs font-mono font-semibold text-slate-700 tabular-nums">
              <span>{totalDaysInMonth} Days</span>
              <span className="text-slate-400">
                {weeks.map((w) => w.days).join('/')}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Financial KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Sales Achieved</span>
            <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
              {ledger.totalTarget > 0 ? `${attainmentPct}%` : '—'}
            </span>
          </div>
          <div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
              {ledger.totalAchieved.toLocaleString()} <span className="text-sm font-semibold text-slate-500">AED</span>
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">
              Target: {ledger.totalTarget.toLocaleString()} AED
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                attainmentPct >= 100 ? 'bg-emerald-600' : 'bg-indigo-700'
              }`}
              style={{ width: `${attainmentPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Weeks Qualified</span>
            <span
              className={`text-xs font-semibold ${
                ledger.isBonusQualified ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              {ledger.isBonusQualified ? 'Bonus Active' : 'Pending'}
            </span>
          </div>
          <div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
              {ledger.achievedCount} <span className="text-sm font-semibold text-slate-400">/ 4 weeks</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Rule: {bonusConfig.requiredWeeks}+ weeks · {bonusConfig.bonusAmount} AED/staff
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {ledger.weekPools.map((wp, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full ${
                  wp.isAchieved ? 'bg-emerald-600' : 'bg-slate-200'
                }`}
                title={`Week ${idx + 1}: ${wp.isAchieved ? 'Achieved' : 'Not Achieved'}`}
              />
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <span className="text-xs font-semibold text-slate-500">Total Staff Payout</span>
          <div>
            <div className="font-mono text-2xl font-bold text-indigo-700 tabular-nums tracking-tight">
              {ledger.totalPayout.toLocaleString()} <span className="text-sm font-semibold text-indigo-500">AED</span>
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">
              Weekly Pool + {ledger.totalBonusPool.toLocaleString()} AED Bonus
            </div>
          </div>
          <div className="text-xs text-slate-500 border-t border-slate-100 pt-2 tabular-nums">
            {ledger.totalDaysAllStaff} total staff working days
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <span className="text-xs font-semibold text-slate-500">Roster Composition</span>
          <div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
              {staff.length} <span className="text-sm font-semibold text-slate-500">Members</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {salesMgrCount} Sales &amp; Management · {tailorCount} Tailors
            </div>
          </div>
          <div className="text-xs text-slate-500 border-t border-slate-100 pt-2">
            50% Mukhawer split to Tailors
          </div>
        </div>
      </section>

      {/* Missing Entry Notice */}
      {!hasSavedEntry && staff.length === 0 && (
        <section className="bg-amber-50/70 border border-amber-200 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4 no-print">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-amber-950">
                No saved Target &amp; Attendance entry for {selectedShop} ({MONTH_NAMES[selectedMonth]} {selectedYear})
              </div>
              <div className="text-xs text-amber-800 mt-0.5">
                Start by entering weekly targets and adding staff below, open the dedicated Entry Form, or load sample store data to preview calculations.
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLoadSampleData}
              className="h-9 px-3.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100/60 text-amber-900 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load Sample Month</span>
            </button>
            <button
              type="button"
              onClick={onOpenEntryForm}
              className="h-9 px-3.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold transition whitespace-nowrap cursor-pointer"
            >
              Open Entry Form
            </button>
          </div>
        </section>
      )}

      {/* 1. Weekly Sales Targets & Production */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              1. Weekly Sales Targets &amp; Production
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              1.5% sales commission when Achieved ≥ Target · Tailor 1 AED/pc · Mukhawer 5 AED/pc (50% Tailors, 50% Sales &amp; Managers)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 text-left">Week</th>
                <th className="py-3 px-3 text-center">Days</th>
                <th className="py-3 px-3 text-right">Target (AED)</th>
                <th className="py-3 px-3 text-right">Achieved (AED)</th>
                <th className="py-3 px-4 text-left">Qualification</th>
                <th className="py-3 px-4 text-right">Sales Inc. (1.5%)</th>
                <th className="py-3 px-3 text-right">Tailor Pcs</th>
                <th className="py-3 px-4 text-right">Tailor Amt</th>
                <th className="py-3 px-3 text-right">Mukh. Pcs</th>
                <th className="py-3 px-4 text-right">Mukh. Amt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {weeks.map((w, i) => {
                const wp = ledger.weekPools[i];
                return (
                  <tr key={w.week} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-4 font-semibold text-slate-900 whitespace-nowrap">{w.week}</td>
                    <td className="py-2.5 px-3 text-center">
                      <input
                        type="number"
                        min={0}
                        aria-label={`${w.week} Days`}
                        value={w.days}
                        onChange={(e) => onUpdateWeek(i, 'days', parseFloat(e.target.value) || 0)}
                        className="w-16 h-9 px-2 rounded-lg border border-slate-300 bg-white text-center font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        aria-label={`${w.week} Target`}
                        value={w.target}
                        onChange={(e) => onUpdateWeek(i, 'target', parseFloat(e.target.value) || 0)}
                        className="w-28 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-right font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        aria-label={`${w.week} Achieved`}
                        value={w.achieved}
                        onChange={(e) => onUpdateWeek(i, 'achieved', parseFloat(e.target.value) || 0)}
                        className="w-28 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-right font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                      />
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      {wp.isAchieved ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Achieved</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Shortfall</span>
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {wp.salesInc.toFixed(2)} AED
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        aria-label={`${w.week} Tailor Pieces`}
                        value={w.tailor}
                        onChange={(e) => onUpdateWeek(i, 'tailor', parseFloat(e.target.value) || 0)}
                        className="w-20 h-9 px-2 rounded-lg border border-slate-300 bg-white text-right font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                      />
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {wp.tailorAmt.toFixed(2)} AED
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        aria-label={`${w.week} Mukhawer Pieces`}
                        value={w.mukhawer}
                        onChange={(e) => onUpdateWeek(i, 'mukhawer', parseFloat(e.target.value) || 0)}
                        className="w-20 h-9 px-2 rounded-lg border border-slate-300 bg-white text-right font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                      />
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {(w.mukhawer * 5).toFixed(2)} AED
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Staff Attendance & Weekly Working Days */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              2. Staff Attendance &amp; Weekly Working Days
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit staff details inline · Short attendance days are highlighted in rose, full week attendance in emerald
            </p>
          </div>
          <div className="flex items-center gap-2 no-print">
            {staff.length === 0 && (
              <button
                type="button"
                onClick={onLoadSampleData}
                className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Load Sample</span>
              </button>
            )}
            <button
              type="button"
              onClick={onAddStaff}
              className="h-9 px-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Staff</span>
            </button>
          </div>
        </div>

        <datalist id="incentive-staff-id-list">
          {staffDirectory.map((rec) => (
            <option key={rec.id} value={rec.id}>
              {rec.name} ({rec.role})
            </option>
          ))}
        </datalist>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 text-left w-28">Staff ID</th>
                <th className="py-3 px-4 text-left min-w-[200px]">Staff Name</th>
                <th className="py-3 px-3 text-left w-44">Role</th>
                <th className="py-3 px-3 text-center">W-1 Days</th>
                <th className="py-3 px-3 text-center">W-2 Days</th>
                <th className="py-3 px-3 text-center">W-3 Days</th>
                <th className="py-3 px-3 text-center">W-4 Days</th>
                <th className="py-3 px-4 text-right">Total Days</th>
                <th className="py-3 px-4 text-center no-print">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staff.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 px-6 text-center text-sm text-slate-500">
                    No staff members added for <span className="font-semibold text-slate-700">{selectedShop}</span> yet. Click{' '}
                    <button
                      type="button"
                      onClick={onAddStaff}
                      className="font-semibold text-indigo-700 hover:underline cursor-pointer"
                    >
                      + Add Staff
                    </button>{' '}
                    to create the first staff row.
                  </td>
                </tr>
              ) : (
                staff.map((st, idx) => {
                  const totalDays = st.days.reduce((a, b) => a + (Number(b) || 0), 0);
                  return (
                    <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4">
                        <input
                          type="text"
                          list="incentive-staff-id-list"
                          aria-label={`Staff ${idx + 1} ID`}
                          value={st.id}
                          onChange={(e) => onUpdateStaffId(idx, e.target.value)}
                          className="w-24 h-9 px-2.5 rounded-lg border border-slate-300 bg-white font-mono text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-700"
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
                          className="w-40 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-700"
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
                              aria-label={`${st.name} Week ${wIdx + 1} Days`}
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
                      <td className="py-2.5 px-4 text-right font-mono text-xs font-bold text-indigo-700 tabular-nums">
                        {totalDays}
                      </td>
                      <td className="py-2.5 px-4 text-center no-print">
                        <button
                          type="button"
                          onClick={() => onRemoveStaff(idx)}
                          aria-label={`Delete ${st.name}`}
                          className="h-8 px-2.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Monthly Bonus & 21-Column Payout Ledger (Exportable) */}
      <section
        id="exportableReport"
        ref={reportRef}
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              3. Monthly Bonus &amp; Weekly Payout Ledger
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Override individual bonuses in the Monthly Bonus column or configure shop-wide qualification rules
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBonusModal}
            className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap no-print cursor-pointer"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Edit Bonus Rules</span>
          </button>
        </div>

        {/* Bonus Status Strip (Zero-Pill clean metadata) */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-slate-600">
            <span>
              Weeks Achieved:{' '}
              <strong className="font-mono text-slate-900 tabular-nums">{ledger.achievedCount} / 4</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              Status:
              {ledger.isBonusQualified ? (
                <strong className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Qualified ({ledger.achievedCount} weeks)
                </strong>
              ) : (
                <strong className="inline-flex items-center gap-1 text-rose-700">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Not Qualified ({ledger.achievedCount}/{bonusConfig.requiredWeeks} weeks)
                </strong>
              )}
            </span>
          </div>
          <div className="text-slate-600">
            Default Bonus / Staff:{' '}
            <strong className="font-mono text-indigo-700 tabular-nums">
              {ledger.defaultBonusPerStaff.toFixed(2)} AED
            </strong>
          </div>
        </div>

        {/* Dark Report Header Banner */}
        <div className="bg-[#0F172A] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-display text-base font-bold text-white tracking-tight">
              {selectedShop}
            </div>
            <div className="text-xs font-medium text-indigo-300 mt-0.5">
              Incentive Ledger · {monthNameUpper} {selectedYear}
            </div>
          </div>
          <div className="font-mono text-xs text-slate-300 tabular-nums">
            Generated: {todayStr}
          </div>
        </div>

        {/* 21-Column Sticky Ledger */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-max">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th
                  rowSpan={2}
                  className="sticky-col-id sticky left-0 z-20 bg-slate-50 py-3 px-3 text-left border-r border-slate-200 min-w-[80px]"
                >
                  Staff ID
                </th>
                <th
                  rowSpan={2}
                  className="sticky-col-name sticky left-[80px] z-20 bg-slate-50 py-3 px-3 text-left border-r border-slate-200 min-w-[170px] shadow-[2px_0_6px_-2px_rgba(15,23,42,0.08)]"
                >
                  Staff Name
                </th>
                <th rowSpan={2} className="py-3 px-3 text-right border-r border-slate-200">
                  Total Days
                </th>
                <th colSpan={4} className="py-2 px-3 text-center bg-indigo-50/70 text-indigo-900 border-r border-slate-200">
                  Week 1
                </th>
                <th colSpan={4} className="py-2 px-3 text-center bg-emerald-50/70 text-emerald-900 border-r border-slate-200">
                  Week 2
                </th>
                <th colSpan={4} className="py-2 px-3 text-center bg-amber-50/70 text-amber-900 border-r border-slate-200">
                  Week 3
                </th>
                <th colSpan={4} className="py-2 px-3 text-center bg-slate-100 text-slate-800 border-r border-slate-200">
                  Week 4
                </th>
                <th rowSpan={2} className="py-3 px-3 text-center border-r border-slate-200">
                  Monthly Bonus
                </th>
                <th rowSpan={2} className="py-3 px-4 text-right bg-indigo-50 text-indigo-950 font-bold">
                  Total Incentive
                </th>
              </tr>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                <th className="py-2 px-2.5 text-right bg-indigo-50/40">Days</th>
                <th className="py-2 px-2.5 text-right bg-indigo-50/40">Inc.+Tailor</th>
                <th className="py-2 px-2.5 text-right bg-indigo-50/40">Mukh.</th>
                <th className="py-2 px-2.5 text-right bg-indigo-50/70 border-r border-slate-200">Total W1</th>

                <th className="py-2 px-2.5 text-right bg-emerald-50/40">Days</th>
                <th className="py-2 px-2.5 text-right bg-emerald-50/40">Inc.+Tailor</th>
                <th className="py-2 px-2.5 text-right bg-emerald-50/40">Mukh.</th>
                <th className="py-2 px-2.5 text-right bg-emerald-50/70 border-r border-slate-200">Total W2</th>

                <th className="py-2 px-2.5 text-right bg-amber-50/40">Days</th>
                <th className="py-2 px-2.5 text-right bg-amber-50/40">Inc.+Tailor</th>
                <th className="py-2 px-2.5 text-right bg-amber-50/40">Mukh.</th>
                <th className="py-2 px-2.5 text-right bg-amber-50/70 border-r border-slate-200">Total W3</th>

                <th className="py-2 px-2.5 text-right bg-slate-100/60">Days</th>
                <th className="py-2 px-2.5 text-right bg-slate-100/60">Inc.+Tailor</th>
                <th className="py-2 px-2.5 text-right bg-slate-100/60">Mukh.</th>
                <th className="py-2 px-2.5 text-right bg-slate-100 border-r border-slate-200">Total W4</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {ledger.rows.length === 0 ? (
                <tr>
                  <td colSpan={21} className="py-10 px-6 text-center font-sans text-sm text-slate-500">
                    No staff attendance records available for calculation.
                  </td>
                </tr>
              ) : (
                ledger.rows.map((row) => (
                  <tr key={`${row.staff.id}-${row.index}`} className="hover:bg-slate-50 transition-colors">
                    <td className="sticky-col-id sticky left-0 z-10 bg-white py-2.5 px-3 text-left font-semibold text-slate-700 border-r border-slate-100">
                      {row.staff.id}
                    </td>
                    <td className="sticky-col-name sticky left-[80px] z-10 bg-white py-2.5 px-3 text-left font-sans font-semibold text-slate-900 border-r border-slate-200 shadow-[2px_0_6px_-2px_rgba(15,23,42,0.06)]">
                      {row.staff.name}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-800 border-r border-slate-200">
                      {row.totalDays}
                    </td>

                    {row.weeks.map((wk, wIdx) => {
                      const bgBase =
                        wIdx === 0
                          ? 'bg-indigo-50/20'
                          : wIdx === 1
                            ? 'bg-emerald-50/20'
                            : wIdx === 2
                              ? 'bg-amber-50/20'
                              : 'bg-slate-50/50';
                      const totalClass = wk.isActivePayout
                        ? 'bg-indigo-100/80 text-indigo-900 font-bold'
                        : `${bgBase} text-slate-600`;
                      return (
                        <FragmentWeekCells
                          key={wIdx}
                          bgBase={bgBase}
                          totalClass={totalClass}
                          days={wk.days}
                          incTailorShare={wk.incTailorShare}
                          mukhShare={wk.mukhShare}
                          totalShare={wk.totalShare}
                        />
                      );
                    })}

                    <td className="py-2 px-2.5 text-center border-r border-slate-200">
                      <input
                        type="number"
                        aria-label={`Monthly bonus for ${row.staff.name}`}
                        value={row.staffBonus}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          onUpdateStaffField(
                            row.index,
                            'customBonus',
                            Number.isNaN(val) ? 0 : val
                          );
                        }}
                        className="w-20 h-8 px-2 rounded-lg border border-slate-300 bg-white text-right font-mono text-xs font-semibold tabular-nums focus:outline-none focus:border-indigo-700"
                      />
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-indigo-800 bg-indigo-50/60 whitespace-nowrap">
                      {row.totalIncentive.toLocaleString()} AED
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {ledger.rows.length > 0 && (
              <tfoot>
                <tr className="bg-slate-100/90 border-t-2 border-slate-200 font-mono text-xs font-bold text-slate-900 tabular-nums">
                  <td className="sticky-col-id sticky left-0 z-10 bg-slate-100 py-3 px-3 text-left border-r border-slate-200">
                    TOTAL
                  </td>
                  <td className="sticky-col-name sticky left-[80px] z-10 bg-slate-100 py-3 px-3 text-left font-sans border-r border-slate-200 shadow-[2px_0_6px_-2px_rgba(15,23,42,0.06)]">
                    {ledger.rows.length} Staff
                  </td>
                  <td className="py-3 px-3 text-right border-r border-slate-200">
                    {ledger.totalDaysAllStaff}
                  </td>
                  <td colSpan={3} className="py-3 px-2.5 text-right text-slate-400 font-sans font-normal">
                    W1 Total
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-200">
                    {ledger.weeklyTotals[0].toFixed(1)}
                  </td>
                  <td colSpan={3} className="py-3 px-2.5 text-right text-slate-400 font-sans font-normal">
                    W2 Total
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-200">
                    {ledger.weeklyTotals[1].toFixed(1)}
                  </td>
                  <td colSpan={3} className="py-3 px-2.5 text-right text-slate-400 font-sans font-normal">
                    W3 Total
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-200">
                    {ledger.weeklyTotals[2].toFixed(1)}
                  </td>
                  <td colSpan={3} className="py-3 px-2.5 text-right text-slate-400 font-sans font-normal">
                    W4 Total
                  </td>
                  <td className="py-3 px-2.5 text-right border-r border-slate-200">
                    {ledger.weeklyTotals[3].toFixed(1)}
                  </td>
                  <td className="py-3 px-3 text-right border-r border-slate-200">
                    {ledger.totalBonusPool.toFixed(0)}
                  </td>
                  <td className="py-3 px-4 text-right text-indigo-800 bg-indigo-100/80 whitespace-nowrap">
                    {ledger.totalPayout.toLocaleString()} AED
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      {/* Bottom Action Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-2.5 no-print">
        <button
          type="button"
          onClick={onSaveRecord}
          className="h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save Record &amp; Sync Sheet</span>
        </button>

        <button
          type="button"
          onClick={onSyncDrive}
          className="h-10 px-4 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
        >
          <CloudUpload className="w-4 h-4" />
          <span>Sync Drive Sheet</span>
        </button>

        <button
          type="button"
          onClick={onExportFinalLedger}
          className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
          <span>Export Ledger (.xlsx)</span>
        </button>

        <button
          type="button"
          onClick={() => onDownloadPng(reportRef.current)}
          className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
        >
          <ImageIcon className="w-4 h-4 text-slate-600" />
          <span>PNG Image</span>
        </button>

        <button
          type="button"
          onClick={() => onDownloadPdf(reportRef.current)}
          className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
        >
          <FileText className="w-4 h-4 text-rose-700" />
          <span>PDF Backup</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
        >
          <Printer className="w-4 h-4 text-slate-600" />
          <span>Print</span>
        </button>

        <button
          type="button"
          onClick={onExportBackup}
          className="h-10 px-3.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4 text-slate-600" />
          <span>Local Backup (.xlsx)</span>
        </button>

        <button
          type="button"
          onClick={onTriggerImportBackup}
          className="h-10 px-3.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
        >
          <Upload className="w-4 h-4 text-slate-600" />
          <span>Load Backup (.xlsx)</span>
        </button>

        <button
          type="button"
          onClick={onClearScreen}
          className="h-10 px-3.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap ml-auto cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Data</span>
        </button>
      </section>
    </div>
  );
}

function FragmentWeekCells({
  bgBase,
  totalClass,
  days,
  incTailorShare,
  mukhShare,
  totalShare,
}: {
  bgBase: string;
  totalClass: string;
  days: number;
  incTailorShare: number;
  mukhShare: number;
  totalShare: number;
}) {
  return (
    <>
      <td className={`py-2.5 px-2.5 text-right text-slate-700 ${bgBase}`}>{days}</td>
      <td className={`py-2.5 px-2.5 text-right text-slate-700 ${bgBase}`}>
        {incTailorShare.toFixed(1)}
      </td>
      <td className={`py-2.5 px-2.5 text-right text-slate-700 ${bgBase}`}>
        {mukhShare.toFixed(1)}
      </td>
      <td className={`py-2.5 px-2.5 text-right border-r border-slate-200 ${totalClass}`}>
        {totalShare.toFixed(1)}
      </td>
    </>
  );
}

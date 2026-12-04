import { useMemo, useState } from 'react';
import {
  CloudUpload,
  Download,
  FileSpreadsheet,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { SavedReport } from '../types/incentive';
import { MONTH_NAMES } from '../utils/incentiveEngine';

interface SavedReportsViewProps {
  shops: string[];
  reports: SavedReport[];
  onSyncAllDrive: () => void;
  onExportReportXlsx: (report: SavedReport) => void;
  onExportAllBackup: () => void;
  onTriggerImportBackup: () => void;
  onDeleteReport: (storageKey: string) => void;
}

export function SavedReportsView({
  shops,
  reports,
  onSyncAllDrive,
  onExportReportXlsx,
  onExportAllBackup,
  onTriggerImportBackup,
  onDeleteReport,
}: SavedReportsViewProps) {
  const [filterShop, setFilterShop] = useState('ALL');
  const [filterMonth, setFilterMonth] = useState('ALL');
  const [filterYear, setFilterYear] = useState('2026');
  const [selectedKey, setSelectedKey] = useState<string>('');

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (filterShop !== 'ALL' && r.shop !== filterShop) return false;
      if (filterMonth !== 'ALL' && r.month !== filterMonth) return false;
      if (filterYear !== 'ALL' && String(r.year) !== String(filterYear)) return false;
      return true;
    });
  }, [reports, filterShop, filterMonth, filterYear]);

  const activeReport = useMemo(() => {
    if (filteredReports.length === 0) return null;
    return (
      filteredReports.find((r) => r.storageKey === selectedKey) || filteredReports[0]
    );
  }, [filteredReports, selectedKey]);

  const reportTotal = useMemo(() => {
    if (!activeReport) return 0;
    return activeReport.staffData.reduce((acc, s) => acc + (Number(s.totalIncentive) || 0), 0);
  }, [activeReport]);

  return (
    <div className="space-y-6">
      {/* Filters & Toolbar */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="rep-shop" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Filter by Shop
            </label>
            <select
              id="rep-shop"
              value={filterShop}
              onChange={(e) => setFilterShop(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              <option value="ALL">All Shops ({shops.length})</option>
              {shops.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rep-month" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Filter by Month
            </label>
            <select
              id="rep-month"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              <option value="ALL">All Months</option>
              {MONTH_NAMES.map((m) => (
                <option key={m} value={m.toUpperCase()}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rep-year" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Filter by Year
            </label>
            <select
              id="rep-year"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              <option value="ALL">All Years</option>
              {['2025', '2026', '2027', '2028'].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rep-record" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Saved Record ({filteredReports.length})
            </label>
            <select
              id="rep-record"
              value={activeReport?.storageKey || ''}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              {filteredReports.length === 0 ? (
                <option value="">No matching saved reports</option>
              ) : (
                filteredReports.map((r) => (
                  <option key={r.storageKey} value={r.storageKey}>
                    {r.shop} — {r.month} {r.year} ({r.date})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3.5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSyncAllDrive}
            className="h-9 px-3.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
          >
            <CloudUpload className="w-4 h-4" />
            <span>Sync All Reports to Drive Sheet</span>
          </button>

          <button
            type="button"
            disabled={!activeReport}
            onClick={() => activeReport && onExportReportXlsx(activeReport)}
            className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Export Excel (.xlsx)</span>
          </button>

          <button
            type="button"
            onClick={onExportAllBackup}
            className="h-9 px-3.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Local All Backup (.xlsx)</span>
          </button>

          <button
            type="button"
            onClick={onTriggerImportBackup}
            className="h-9 px-3.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-4 h-4 text-slate-600" />
            <span>Load Backup (.xlsx)</span>
          </button>

          {activeReport?.storageKey && (
            <button
              type="button"
              onClick={() => onDeleteReport(activeReport.storageKey!)}
              className="h-9 px-3.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap ml-auto cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Report</span>
            </button>
          )}
        </div>
      </section>

      {/* Archived Report Viewer */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="bg-[#0F172A] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-display text-base font-bold text-white">
              {activeReport ? activeReport.shop : 'No Report Selected'}
            </div>
            <div className="text-xs text-indigo-300 mt-0.5">
              {activeReport
                ? `Archived Incentive Report · ${activeReport.month} ${activeReport.year}`
                : 'Save a monthly ledger from Shop Incentive to archive it here'}
            </div>
          </div>
          <div className="font-mono text-xs text-slate-300 tabular-nums">
            {activeReport ? `Saved: ${activeReport.date}` : ''}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 text-left">Staff ID</th>
                <th className="py-3 px-4 text-left">Staff Name</th>
                <th className="py-3 px-4 text-right">Total Days</th>
                <th className="py-3 px-4 text-right bg-indigo-50/50">Week 1</th>
                <th className="py-3 px-4 text-right bg-emerald-50/50">Week 2</th>
                <th className="py-3 px-4 text-right bg-amber-50/50">Week 3</th>
                <th className="py-3 px-4 text-right bg-slate-100/70">Week 4</th>
                <th className="py-3 px-4 text-right">Monthly Bonus</th>
                <th className="py-3 px-4 text-right bg-indigo-50 text-indigo-950 font-bold">
                  Total Incentive
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs tabular-nums">
              {!activeReport ? (
                <tr>
                  <td colSpan={9} className="py-10 px-6 text-center font-sans text-sm text-slate-500">
                    No saved report matches the current filters.
                  </td>
                </tr>
              ) : (
                activeReport.staffData.map((st, idx) => (
                  <tr key={`${st.id}-${idx}`} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-4 text-left font-semibold text-slate-700">{st.id}</td>
                    <td className="py-2.5 px-4 text-left font-sans text-sm font-semibold text-slate-900">
                      {st.name}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold">{st.totalDays}</td>
                    <td className="py-2.5 px-4 text-right bg-indigo-50/20">
                      {Number(st.w1).toFixed(1)}
                    </td>
                    <td className="py-2.5 px-4 text-right bg-emerald-50/20">
                      {Number(st.w2).toFixed(1)}
                    </td>
                    <td className="py-2.5 px-4 text-right bg-amber-50/20">
                      {Number(st.w3).toFixed(1)}
                    </td>
                    <td className="py-2.5 px-4 text-right bg-slate-50/60">
                      {Number(st.w4).toFixed(1)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold">
                      {Number(st.bonus).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-indigo-800 bg-indigo-50/60">
                      {st.totalIncentive.toLocaleString()} AED
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {activeReport && activeReport.staffData.length > 0 && (
              <tfoot>
                <tr className="bg-slate-100 border-t-2 border-slate-200 font-mono text-xs font-bold text-slate-900 tabular-nums">
                  <td colSpan={8} className="py-3 px-4 text-right font-sans">
                    Total Archived Payout
                  </td>
                  <td className="py-3 px-4 text-right text-indigo-800 bg-indigo-100/80">
                    {reportTotal.toLocaleString()} AED
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>
    </div>
  );
}

interface StaffWiseViewProps {
  reports: SavedReport[];
  onExportStaffWise: (
    rows: Array<{ id: string; name: string; shop: string; month: string; year: string; totalIncentive: number }>
  ) => void;
}

export function StaffWiseView({ reports, onExportStaffWise }: StaffWiseViewProps) {
  const [filterStaff, setFilterStaff] = useState('ALL');
  const [filterMonth, setFilterMonth] = useState('ALL');
  const [filterYear, setFilterYear] = useState('2026');
  const [searchText, setSearchText] = useState('');

  const staffNames = useMemo(() => {
    const set = new Set<string>();
    reports.forEach((rep) => {
      rep.staffData.forEach((s) => {
        if (s.name) set.add(s.name);
      });
    });
    return Array.from(set).sort();
  }, [reports]);

  const rows = useMemo(() => {
    const out: Array<{
      id: string;
      name: string;
      shop: string;
      month: string;
      year: string;
      totalIncentive: number;
    }> = [];
    const q = searchText.trim().toLowerCase();

    reports.forEach((rep) => {
      if (filterMonth !== 'ALL' && rep.month !== filterMonth) return;
      if (filterYear !== 'ALL' && String(rep.year) !== String(filterYear)) return;
      rep.staffData.forEach((st) => {
        if (filterStaff !== 'ALL' && st.name !== filterStaff) return;
        if (
          q &&
          !st.name.toLowerCase().includes(q) &&
          !st.id.toLowerCase().includes(q) &&
          !rep.shop.toLowerCase().includes(q)
        ) {
          return;
        }
        out.push({
          id: st.id,
          name: st.name,
          shop: rep.shop,
          month: rep.month,
          year: String(rep.year),
          totalIncentive: Number(st.totalIncentive) || 0,
        });
      });
    });
    return out;
  }, [reports, filterStaff, filterMonth, filterYear, searchText]);

  const totalAcrossRows = useMemo(
    () => rows.reduce((acc, r) => acc + r.totalIncentive, 0),
    [rows]
  );

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label htmlFor="sw-staff" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Staff Member
            </label>
            <select
              id="sw-staff"
              value={filterStaff}
              onChange={(e) => setFilterStaff(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              <option value="ALL">All Staff Members</option>
              {staffNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sw-month" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Month
            </label>
            <select
              id="sw-month"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              <option value="ALL">All Months</option>
              {MONTH_NAMES.map((m) => (
                <option key={m} value={m.toUpperCase()}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sw-year" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Year
            </label>
            <select
              id="sw-year"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              <option value="ALL">All Years</option>
              {['2025', '2026', '2027', '2028'].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sw-search" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Quick Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="sw-search"
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Name, ID, or shop..."
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-700"
              />
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => onExportStaffWise(rows)}
              className="w-full h-10 px-4 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Staff Report (.xlsx)</span>
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Staff Payout Summary Across All Shops
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Aggregated from saved monthly reports · {rows.length} payout entries
            </p>
          </div>
          <div className="font-mono text-sm font-bold text-indigo-800 tabular-nums">
            Total: {totalAcrossRows.toLocaleString()} AED
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 text-left">Staff ID</th>
                <th className="py-3 px-4 text-left">Staff Name</th>
                <th className="py-3 px-4 text-left">Shop Name</th>
                <th className="py-3 px-4 text-left">Month</th>
                <th className="py-3 px-4 text-center">Year</th>
                <th className="py-3 px-6 text-right bg-indigo-50 text-indigo-950 font-bold">
                  Total Incentive (AED)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-6 text-center text-sm text-slate-500">
                    No saved payout records found. Save a monthly report from Shop Incentive to populate staff payouts.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={`${r.id}-${r.shop}-${idx}`} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-4 font-mono text-xs font-semibold text-slate-700">
                      {r.id}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{r.name}</td>
                    <td className="py-2.5 px-4 text-slate-700">{r.shop}</td>
                    <td className="py-2.5 px-4 text-xs font-medium text-slate-700">{r.month}</td>
                    <td className="py-2.5 px-4 text-center font-mono text-xs tabular-nums text-slate-700">
                      {r.year}
                    </td>
                    <td className="py-2.5 px-6 text-right font-mono text-xs font-bold text-indigo-800 bg-indigo-50/60 tabular-nums">
                      {r.totalIncentive.toLocaleString()} AED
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

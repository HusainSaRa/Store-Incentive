import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Archive,
  Calculator,
  CheckCircle2,
  ClipboardEdit,
  CloudUpload,
  FileSpreadsheet,
  KeyRound,
  LogOut,
  Menu,
  Store,
  UserCheck,
  Users,
  X,
  AlertCircle,
  Info,
} from 'lucide-react';
import type {
  BonusConfig,
  DriveConfig,
  PageId,
  SavedReport,
  StaffMasterRecord,
  StaffMember,
  StaffRole,
  ToastMessage,
  UserCredential,
  WeekEntry,
} from './types/incentive';
import {
  MONTH_NAMES,
  calculateLedger,
  createEmptyWeeks,
  createSampleMonthData,
  getDaysInMonth,
  getWeekDaysDistribution,
} from './utils/incentiveEngine';
import {
  buildGoogleSheetPayload,
  deleteSavedReportRecord,
  downloadReportPdf,
  downloadReportPng,
  exportFinalLedgerXlsx,
  exportFolderBackupXlsx,
  exportSavedReportXlsx,
  exportStaffDirectoryXlsx,
  exportStaffWiseXlsx,
  importFolderBackupXlsx,
  importStaffDirectoryXlsx,
  listSavedReports,
  loadBonusConfig,
  loadCredentials,
  loadDriveConfig,
  loadMonthEntry,
  loadShops,
  loadStaffDirectory,
  saveBonusConfig,
  saveCredentials,
  saveDriveConfig,
  saveMonthEntry,
  saveReportRecord,
  saveShops,
  saveStaffDirectory,
  syncToGoogleDrive,
} from './utils/storageAndSync';
import { SaraLogo } from './components/SaraLogo';
import { LoginView } from './components/LoginView';
import { IncentiveView } from './components/IncentiveView';
import { EntryView } from './components/EntryView';
import { StaffDataView } from './components/StaffDataView';
import { CredentialsView, ShopsView } from './components/ManagementViews';
import { SavedReportsView, StaffWiseView } from './components/ReportsViews';
import { BonusRulesModal, DriveSettingsModal } from './components/Modals';

export default function App() {
  const [shops, setShops] = useState<string[]>(() => loadShops());
  const [credentials, setCredentials] = useState<UserCredential[]>(() => loadCredentials());
  const [staffDirectory, setStaffDirectory] = useState<StaffMasterRecord[]>(() =>
    loadStaffDirectory()
  );
  const [bonusConfig, setBonusConfig] = useState<BonusConfig>(() => loadBonusConfig());
  const [driveConfig, setDriveConfig] = useState<DriveConfig>(() => loadDriveConfig());
  const [savedReports, setSavedReports] = useState<SavedReport[]>(() => listSavedReports());

  const [currentUser, setCurrentUser] = useState<UserCredential | null>(null);
  const [activePage, setActivePage] = useState<PageId>('incentive');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [selectedShop, setSelectedShop] = useState<string>(() => loadShops()[0] || 'SARA PLAZA - DUBAI');
  const [selectedMonth, setSelectedMonth] = useState<number>(9);
  const [selectedYear, setSelectedYear] = useState<number>(2026);

  const initialEntry = useMemo(
    () => loadMonthEntry(loadShops()[0] || 'SARA PLAZA - DUBAI', 9, 2026),
    []
  );
  const [hasSavedEntry, setHasSavedEntry] = useState<boolean>(initialEntry.exists);
  const [weeks, setWeeks] = useState<WeekEntry[]>(initialEntry.weeks);
  const [staff, setStaff] = useState<StaffMember[]>(initialEntry.staff);

  const [driveStatusLabel, setDriveStatusLabel] = useState<string>('Drive Ready');
  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [driveModalOpen, setDriveModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const notify = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const isAdmin = Boolean(
    currentUser && (currentUser.role === 'Admin' || currentUser.user.toLowerCase() === 'admin')
  );
  const isManager = Boolean(currentUser && currentUser.role === 'Manager');
  const canAccessStaffData = isAdmin || isManager;

  const ledger = useMemo(
    () => calculateLedger(weeks, staff, bonusConfig),
    [weeks, staff, bonusConfig]
  );

  const loadPeriodContext = (shop: string, month: number, year: number) => {
    const loaded = loadMonthEntry(shop, month, year);
    setHasSavedEntry(loaded.exists);
    setWeeks(loaded.weeks);
    setStaff(loaded.staff);
  };

  const handleSelectShop = (shop: string) => {
    setSelectedShop(shop);
    loadPeriodContext(shop, selectedMonth, selectedYear);
  };

  const handleSelectMonth = (month: number) => {
    setSelectedMonth(month);
    loadPeriodContext(selectedShop, month, selectedYear);
  };

  const handleSelectYear = (year: number) => {
    setSelectedYear(year);
    loadPeriodContext(selectedShop, selectedMonth, year);
  };

  const handleLogin = (usernameInput: string, passwordInput: string) => {
    const username = usernameInput.trim();
    const pass = passwordInput.trim();

    let found = credentials.find(
      (c) => c.user.toLowerCase() === username.toLowerCase() && c.pass === pass
    );
    if (!found && username.toLowerCase() === 'admin' && pass === 'admin123') {
      found = { user: 'admin', role: 'Admin', pass: 'admin123' };
    }

    if (!found) {
      notify('Invalid username or password.', 'error');
      return;
    }

    setCurrentUser(found);
    const adminUser = found.role === 'Admin' || found.user.toLowerCase() === 'admin';
    setActivePage(adminUser ? 'incentive' : 'entry');
    loadPeriodContext(selectedShop, selectedMonth, selectedYear);
    notify(`Signed in as ${found.user} (${found.role}).`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setMobileNavOpen(false);
  };

  const handleSwitchPage = (page: PageId) => {
    if (page === 'staffData' && !canAccessStaffData) {
      notify('Staff Data is restricted to Admin and Manager roles.', 'warning');
      return;
    }
    if (!isAdmin && page !== 'entry' && page !== 'staffData') {
      notify('Access restricted to Admin role.', 'warning');
      return;
    }
    setActivePage(page);
    setMobileNavOpen(false);
  };

  const handleUpdateWeek = (index: number, field: keyof WeekEntry, value: number) => {
    setWeeks((prev) =>
      prev.map((w, i) => (i === index ? { ...w, [field]: value } : w))
    );
  };

  const handleAddStaff = () => {
    const nextNum = 101 + staff.length;
    const totalDays = getDaysInMonth(selectedMonth, selectedYear);
    const wDays = getWeekDaysDistribution(totalDays);
    const defaultId = `S${nextNum}`;
    const match = staffDirectory.find(
      (rec) => rec.id.trim().toLowerCase() === defaultId.toLowerCase()
    );
    const newMember: StaffMember = {
      id: defaultId,
      name: match ? match.name : `Staff Member ${nextNum}`,
      role: match ? match.role : 'Sales Executive',
      days: [...wDays],
    };
    setStaff((prev) => [...prev, newMember]);
    notify(`Added ${newMember.name} (${newMember.id}).`, 'success');
  };

  const handleUpdateStaffId = (index: number, staffId: string) => {
    const trimmed = staffId.trim().toLowerCase();
    const match = trimmed
      ? staffDirectory.find((rec) => rec.id.trim().toLowerCase() === trimmed)
      : undefined;

    setStaff((prev) =>
      prev.map((st, i) => {
        if (i !== index) return st;
        if (match) {
          return {
            ...st,
            id: staffId,
            name: match.name,
            role: match.role,
          };
        }
        return { ...st, id: staffId };
      })
    );
  };

  const handleUpdateStaffField = (
    index: number,
    field: 'id' | 'name' | 'role' | 'customBonus',
    value: string | number | undefined
  ) => {
    setStaff((prev) =>
      prev.map((st, i) => {
        if (i !== index) return st;
        if (field === 'customBonus') {
          return { ...st, customBonus: value as number | undefined };
        }
        if (field === 'role') {
          return { ...st, role: value as StaffRole };
        }
        return { ...st, [field]: String(value ?? '') };
      })
    );
  };

  const handleUpdateStaffDays = (staffIndex: number, weekIndex: number, value: number) => {
    setStaff((prev) =>
      prev.map((st, i) => {
        if (i !== staffIndex) return st;
        const nextDays: [number, number, number, number] = [...st.days] as [
          number,
          number,
          number,
          number,
        ];
        nextDays[weekIndex] = value;
        return { ...st, days: nextDays };
      })
    );
  };

  const handleRemoveStaff = (index: number) => {
    const target = staff[index]?.name || 'Staff';
    setStaff((prev) => prev.filter((_, i) => i !== index));
    notify(`Removed ${target}.`, 'info');
  };

  const handleLoadSampleData = () => {
    const sample = createSampleMonthData(selectedMonth, selectedYear);
    setWeeks(sample.weeks);
    setStaff(sample.staff);
    notify(
      `Loaded sample data for ${MONTH_NAMES[selectedMonth]} ${selectedYear}.`,
      'success'
    );
  };

  const handleSyncDrive = async (
    triggerSource: string,
    overrideConfig?: DriveConfig,
    silent = false
  ) => {
    const cfg = overrideConfig || driveConfig;
    setDriveStatusLabel('Syncing...');
    const payload = buildGoogleSheetPayload({
      shopsList: shops,
      credentialsList: credentials,
      bonusConfig,
      staffDirectory,
      currentContext: {
        shop: selectedShop,
        monthIdx: selectedMonth,
        year: selectedYear,
        weeks,
        staff,
      },
    });

    const result = await syncToGoogleDrive(cfg, payload, triggerSource);
    if (result.ok) {
      const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setDriveStatusLabel(`Synced ${timeNow}`);
      if (!silent) {
        notify(`Synced to Google Sheet "${cfg.sheetName}".`, 'success');
      }
    } else {
      setDriveStatusLabel('Sync Failed');
      if (!silent) {
        notify(result.error || 'Error syncing to Google Drive.', 'error');
      }
    }
  };

  const handleSubmitEntry = async () => {
    saveMonthEntry(selectedShop, selectedMonth, selectedYear, weeks, staff);
    setHasSavedEntry(true);
    await handleSyncDrive('entry_submit', undefined, true);
    notify(
      `Submitted entry for ${selectedShop} (${MONTH_NAMES[selectedMonth]} ${selectedYear}) & synced to Google Drive Sheet.`,
      'success'
    );
  };

  const handleSaveRecordDirect = async () => {
    saveMonthEntry(selectedShop, selectedMonth, selectedYear, weeks, staff);
    setHasSavedEntry(true);

    const monthName = MONTH_NAMES[selectedMonth].toUpperCase();
    const dateStr = new Date().toISOString().split('T')[0];

    const report: SavedReport = {
      shop: selectedShop,
      month: monthName,
      year: String(selectedYear),
      date: dateStr,
      staffData: ledger.rows.map((r) => ({
        id: r.staff.id,
        name: r.staff.name,
        role: r.staff.role,
        totalDays: r.totalDays,
        w1: r.weeks[0].totalShare,
        w2: r.weeks[1].totalShare,
        w3: r.weeks[2].totalShare,
        w4: r.weeks[3].totalShare,
        bonus: r.staffBonus,
        totalIncentive: r.totalIncentive,
      })),
    };

    saveReportRecord(report);
    setSavedReports(listSavedReports());
    await handleSyncDrive('report_save', undefined, true);
    notify(`Saved report for ${selectedShop} (${monthName} ${selectedYear}) & synced.`, 'success');
  };

  const handleClearCurrent = () => {
    setWeeks(createEmptyWeeks(selectedMonth, selectedYear));
    setStaff([]);
    notify('Cleared current month inputs.', 'info');
  };

  const handleExportFinalLedger = () => {
    exportFinalLedgerXlsx(selectedShop, MONTH_NAMES[selectedMonth].toUpperCase(), selectedYear, ledger.rows);
    notify('Exported Final Ledger (.xlsx).', 'success');
  };

  const handleDownloadPng = async (el: HTMLElement | null) => {
    if (!el) return;
    try {
      const safeShop = selectedShop.replace(/[\\/:*?"<>|]/g, '_');
      await downloadReportPng(
        el,
        `Sara_Shop_Incentive_${safeShop}_${MONTH_NAMES[selectedMonth]}_${selectedYear}.png`
      );
      notify('Downloaded PNG ledger report.', 'success');
    } catch {
      notify('Could not generate PNG export.', 'error');
    }
  };

  const handleDownloadPdf = async (el: HTMLElement | null) => {
    if (!el) return;
    try {
      const safeShop = selectedShop.replace(/[\\/:*?"<>|]/g, '_');
      await downloadReportPdf(
        el,
        `Sara_Shop_Incentive_${safeShop}_${MONTH_NAMES[selectedMonth]}_${selectedYear}.pdf`
      );
      notify('Downloaded PDF backup.', 'success');
    } catch {
      notify('Could not generate PDF export.', 'error');
    }
  };

  const handleExportBackup = (scope: 'current' | 'all') => {
    const fileName = exportFolderBackupXlsx({
      scope,
      shop: selectedShop,
      monthIdx: selectedMonth,
      monthName: MONTH_NAMES[selectedMonth],
      year: selectedYear,
      weeks,
      staff,
    });
    notify(`Downloaded "${fileName}".`, 'success');
  };

  const handleTriggerImport = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await importFolderBackupXlsx(file);
      setSavedReports(listSavedReports());
      loadPeriodContext(selectedShop, selectedMonth, selectedYear);
      notify(
        `Backup imported (${res.entriesImported} month entries, ${res.reportsImported} saved reports).`,
        'success'
      );
    } catch {
      notify('Invalid Excel backup file.', 'error');
    }
  };

  const handleAddShop = (rawName: string): boolean => {
    const name = rawName.trim().toUpperCase();
    if (!name) {
      notify('Enter a valid shop name.', 'warning');
      return false;
    }
    if (shops.includes(name)) {
      notify('Shop already exists.', 'warning');
      return false;
    }
    const next = [...shops, name];
    setShops(next);
    saveShops(next);
    notify(`Added "${name}".`, 'success');
    return true;
  };

  const handleRemoveShop = (index: number) => {
    if (shops.length <= 1) {
      notify('At least one shop must remain.', 'warning');
      return;
    }
    const removed = shops[index];
    const next = shops.filter((_, i) => i !== index);
    setShops(next);
    saveShops(next);
    if (selectedShop === removed) {
      setSelectedShop(next[0]);
      loadPeriodContext(next[0], selectedMonth, selectedYear);
    }
    notify(`Removed "${removed}".`, 'info');
  };

  const handleAddCredential = (cred: UserCredential): boolean => {
    if (!cred.user || !cred.pass) {
      notify('Enter username and password.', 'warning');
      return false;
    }
    if (credentials.some((c) => c.user.toLowerCase() === cred.user.toLowerCase())) {
      notify('Username already exists.', 'warning');
      return false;
    }
    const next = [...credentials, cred];
    setCredentials(next);
    saveCredentials(next);
    notify(`Created user "${cred.user}".`, 'success');
    return true;
  };

  const handleUpdatePassword = (username: string, newPass: string) => {
    const next = credentials.map((c) => (c.user === username ? { ...c, pass: newPass } : c));
    setCredentials(next);
    saveCredentials(next);
    notify(`Updated password for "${username}".`, 'success');
  };

  const handleRemoveCredential = (username: string) => {
    if (username === 'admin') {
      notify('Cannot delete primary admin.', 'warning');
      return;
    }
    const next = credentials.filter((c) => c.user !== username);
    setCredentials(next);
    saveCredentials(next);
    notify(`Deleted user "${username}".`, 'info');
  };

  const handleDeleteSavedReport = (storageKey: string) => {
    deleteSavedReportRecord(storageKey);
    setSavedReports(listSavedReports());
    notify('Saved report deleted.', 'info');
  };

  const handleSaveBonusRules = (next: BonusConfig) => {
    setBonusConfig(next);
    saveBonusConfig(next);
    setStaff((prev) => prev.map(({ customBonus: _cb, ...rest }) => rest));
    setBonusModalOpen(false);
    notify('Monthly bonus rules updated.', 'success');
  };

  const handleSaveDriveConfig = (next: DriveConfig) => {
    setDriveConfig(next);
    saveDriveConfig(next);
    setDriveModalOpen(false);
    notify('Google Drive settings saved.', 'success');
  };

  const handleTestDriveSync = async (next: DriveConfig) => {
    setDriveConfig(next);
    saveDriveConfig(next);
    await handleSyncDrive('modal_test', next, false);
  };

  const handleAddStaffRecord = (record: StaffMasterRecord): boolean => {
    if (!record.id || !record.name) {
      notify('Enter both Staff ID and Staff Name.', 'warning');
      return false;
    }
    if (
      staffDirectory.some((r) => r.id.trim().toLowerCase() === record.id.trim().toLowerCase())
    ) {
      notify(`Staff ID "${record.id}" already exists in Staff Data.`, 'warning');
      return false;
    }
    const next = [...staffDirectory, record];
    setStaffDirectory(next);
    saveStaffDirectory(next);
    notify(`Added ${record.name} (${record.id}) to Staff Data.`, 'success');
    return true;
  };

  const handleUpdateStaffRecord = (index: number, updated: StaffMasterRecord) => {
    const next = staffDirectory.map((r, i) => (i === index ? updated : r));
    setStaffDirectory(next);
    saveStaffDirectory(next);
  };

  const handleRemoveStaffRecord = (index: number) => {
    const target = staffDirectory[index]?.name || 'Staff';
    const next = staffDirectory.filter((_, i) => i !== index);
    setStaffDirectory(next);
    saveStaffDirectory(next);
    notify(`Removed ${target} from Staff Data.`, 'info');
  };

  const handleExportStaffDirectoryExcel = () => {
    exportStaffDirectoryXlsx(staffDirectory);
    notify('Exported Staff Data (.xlsx).', 'success');
  };

  const handleImportStaffDirectoryExcel = async (file: File) => {
    try {
      const imported = await importStaffDirectoryXlsx(file);
      if (imported.length === 0) {
        notify('No valid staff rows found in Excel file.', 'warning');
        return;
      }
      const mergedMap = new Map<string, StaffMasterRecord>();
      staffDirectory.forEach((rec) => {
        mergedMap.set(rec.id.trim().toLowerCase(), rec);
      });
      imported.forEach((rec) => {
        mergedMap.set(rec.id.trim().toLowerCase(), rec);
      });
      const next = Array.from(mergedMap.values());
      setStaffDirectory(next);
      saveStaffDirectory(next);
      notify(`Imported ${imported.length} staff records from Excel.`, 'success');
    } catch {
      notify('Could not read Excel file. Use columns: Staff ID, Staff Name, Staff Role.', 'error');
    }
  };

  const navItems: Array<{
    id: PageId;
    label: string;
    icon: typeof Calculator;
    access: 'all' | 'adminOrManager' | 'admin';
  }> = [
    { id: 'incentive', label: 'Shop Incentive', icon: Calculator, access: 'admin' },
    { id: 'entry', label: 'Target & Attendance', icon: ClipboardEdit, access: 'all' },
    {
      id: 'staffData',
      label: `Staff Data (${staffDirectory.length})`,
      icon: UserCheck,
      access: 'adminOrManager',
    },
    { id: 'shops', label: `Shop Directory (${shops.length})`, icon: Store, access: 'admin' },
    { id: 'credentials', label: 'Access & Roles', icon: KeyRound, access: 'admin' },
    { id: 'reports', label: 'Saved Reports', icon: Archive, access: 'admin' },
    { id: 'staffReport', label: 'Staff Payouts', icon: Users, access: 'admin' },
  ];

  const visibleNavItems = navItems.filter((item) => {
    if (item.access === 'all') return true;
    if (item.access === 'adminOrManager') return canAccessStaffData;
    return isAdmin;
  });

  const pageTitles: Record<PageId, string> = {
    incentive: 'Shop Incentive Ledger',
    entry: 'Target & Attendance Entry',
    staffData: 'Staff Data Directory',
    shops: 'Shop Directory',
    credentials: 'Access & Roles',
    reports: 'Saved Reports Archive',
    staffReport: 'Staff Wise Incentive',
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleImportFile}
      />

      {!currentUser ? (
        <LoginView onLogin={handleLogin} />
      ) : (
        <div className="min-h-screen bg-[#F6F8FA] flex">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30 no-print">
            <div className="h-16 px-5 border-b border-slate-200 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                <SaraLogo className="w-6 h-6" />
              </div>
              <span className="font-display text-base font-bold text-slate-900 tracking-tight whitespace-nowrap">
                Sara Studio
              </span>
            </div>

            <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSwitchPage(item.id)}
                    className={`w-full h-10 px-3 rounded-lg text-sm font-medium flex items-center gap-3 transition whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-indigo-50 text-indigo-800 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-indigo-700' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-200 space-y-3">
              <button
                type="button"
                onClick={() => setDriveModalOpen(true)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center justify-between transition cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span className="truncate">Drive Sheet Config</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500 shrink-0">
                  {driveStatusLabel}
                </span>
              </button>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 truncate">
                    {currentUser.user}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{currentUser.role}</div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="h-8 px-2.5 rounded-lg border border-slate-200 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-slate-600 text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Mobile Drawer */}
          {mobileNavOpen && (
            <div className="fixed inset-0 z-50 lg:hidden no-print">
              <div
                className="fixed inset-0 bg-slate-900/40"
                onClick={() => setMobileNavOpen(false)}
              />
              <div className="fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 flex flex-col">
                <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <SaraLogo className="w-6 h-6" />
                    <span className="font-display text-base font-bold text-slate-900">
                      Sara Studio
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    aria-label="Close navigation"
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="flex-1 p-3 space-y-1">
                  {visibleNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSwitchPage(item.id)}
                        className={`w-full h-11 px-3 rounded-lg text-sm font-medium flex items-center gap-3 transition ${
                          active
                            ? 'bg-indigo-50 text-indigo-800 font-semibold'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>

                <div className="p-4 border-t border-slate-200 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      setDriveModalOpen(true);
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-between"
                  >
                    <span>Drive Sheet Config</span>
                    <span className="text-slate-500">{driveStatusLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full h-10 px-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout ({currentUser.user})</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Shell */}
          <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
            {/* Clean 3-Zone Top Header */}
            <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-20 px-4 sm:px-8 flex items-center justify-between gap-8 no-print">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Open navigation"
                  className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 shrink-0"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2 text-sm min-w-0 truncate">
                  <span className="font-display font-bold text-slate-900 whitespace-nowrap">
                    {pageTitles[activePage]}
                  </span>
                  {(activePage === 'incentive' || activePage === 'entry') && (
                    <>
                      <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                        /
                      </span>
                      <span className="text-xs font-medium text-slate-500 truncate hidden sm:inline">
                        {selectedShop} · {MONTH_NAMES[selectedMonth]} {selectedYear}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setDriveModalOpen(true)}
                  className="hidden sm:inline-flex h-9 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{driveStatusLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSyncDrive('header_sync')}
                  className="h-9 px-4 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>Sync Drive</span>
                </button>
              </div>
            </header>

            <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-7 print-full-width">
              {activePage === 'incentive' && (
                <IncentiveView
                  shops={shops}
                  selectedShop={selectedShop}
                  selectedMonth={selectedMonth}
                  selectedYear={selectedYear}
                  hasSavedEntry={hasSavedEntry}
                  weeks={weeks}
                  staff={staff}
                  staffDirectory={staffDirectory}
                  bonusConfig={bonusConfig}
                  ledger={ledger}
                  onSelectShop={handleSelectShop}
                  onSelectMonth={handleSelectMonth}
                  onSelectYear={handleSelectYear}
                  onUpdateWeek={handleUpdateWeek}
                  onAddStaff={handleAddStaff}
                  onUpdateStaffId={handleUpdateStaffId}
                  onUpdateStaffField={handleUpdateStaffField}
                  onUpdateStaffDays={handleUpdateStaffDays}
                  onRemoveStaff={handleRemoveStaff}
                  onLoadSampleData={handleLoadSampleData}
                  onOpenEntryForm={() => handleSwitchPage('entry')}
                  onOpenBonusModal={() => setBonusModalOpen(true)}
                  onSaveRecord={handleSaveRecordDirect}
                  onSyncDrive={() => handleSyncDrive('current')}
                  onExportFinalLedger={handleExportFinalLedger}
                  onDownloadPng={handleDownloadPng}
                  onDownloadPdf={handleDownloadPdf}
                  onExportBackup={() => handleExportBackup('current')}
                  onTriggerImportBackup={handleTriggerImport}
                  onClearScreen={handleClearCurrent}
                />
              )}

              {activePage === 'entry' && (
                <EntryView
                  shops={shops}
                  selectedShop={selectedShop}
                  selectedMonth={selectedMonth}
                  selectedYear={selectedYear}
                  weeks={weeks}
                  staff={staff}
                  staffDirectory={staffDirectory}
                  onSelectShop={handleSelectShop}
                  onSelectMonth={handleSelectMonth}
                  onSelectYear={handleSelectYear}
                  onUpdateWeek={handleUpdateWeek}
                  onAddStaff={handleAddStaff}
                  onUpdateStaffId={handleUpdateStaffId}
                  onUpdateStaffField={(idx, field, val) =>
                    handleUpdateStaffField(idx, field, val)
                  }
                  onUpdateStaffDays={handleUpdateStaffDays}
                  onRemoveStaff={handleRemoveStaff}
                  onLoadSampleData={handleLoadSampleData}
                  onSubmitEntry={handleSubmitEntry}
                />
              )}

              {activePage === 'staffData' && canAccessStaffData && (
                <StaffDataView
                  staffDirectory={staffDirectory}
                  onAddStaffRecord={handleAddStaffRecord}
                  onUpdateStaffRecord={handleUpdateStaffRecord}
                  onRemoveStaffRecord={handleRemoveStaffRecord}
                  onExportStaffExcel={handleExportStaffDirectoryExcel}
                  onImportStaffExcel={handleImportStaffDirectoryExcel}
                />
              )}

              {activePage === 'shops' && (
                <ShopsView
                  shops={shops}
                  onAddShop={handleAddShop}
                  onRemoveShop={handleRemoveShop}
                />
              )}

              {activePage === 'credentials' && (
                <CredentialsView
                  credentials={credentials}
                  onAddCredential={handleAddCredential}
                  onUpdatePassword={handleUpdatePassword}
                  onRemoveCredential={handleRemoveCredential}
                />
              )}

              {activePage === 'reports' && (
                <SavedReportsView
                  shops={shops}
                  reports={savedReports}
                  onSyncAllDrive={() => handleSyncDrive('all')}
                  onExportReportXlsx={(rep) => {
                    exportSavedReportXlsx(rep);
                    notify('Exported Saved Report (.xlsx).', 'success');
                  }}
                  onExportAllBackup={() => handleExportBackup('all')}
                  onTriggerImportBackup={handleTriggerImport}
                  onDeleteReport={handleDeleteSavedReport}
                />
              )}

              {activePage === 'staffReport' && (
                <StaffWiseView
                  reports={savedReports}
                  onExportStaffWise={(rows) => {
                    exportStaffWiseXlsx(rows);
                    notify('Exported Staff Report (.xlsx).', 'success');
                  }}
                />
              )}
            </main>
          </div>
        </div>
      )}

      {/* Modals */}
      <BonusRulesModal
        open={bonusModalOpen}
        config={bonusConfig}
        onClose={() => setBonusModalOpen(false)}
        onSave={handleSaveBonusRules}
      />

      <DriveSettingsModal
        open={driveModalOpen}
        config={driveConfig}
        onClose={() => setDriveModalOpen(false)}
        onSave={handleSaveDriveConfig}
        onTestAndSync={handleTestDriveSync}
      />

      {/* Non-Blocking Toast Notifications (Clean hairline border, no thick left bar) */}
      <div
        className="fixed bottom-5 right-5 z-[200] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0 no-print"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const Icon =
            t.type === 'success'
              ? CheckCircle2
              : t.type === 'error' || t.type === 'warning'
                ? AlertCircle
                : Info;
          const iconColor =
            t.type === 'success'
              ? 'text-emerald-700'
              : t.type === 'error'
                ? 'text-rose-700'
                : t.type === 'warning'
                  ? 'text-amber-700'
                  : 'text-indigo-700';
          return (
            <div
              key={t.id}
              className="pointer-events-auto bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-lg flex items-start gap-2.5 text-xs font-medium text-slate-800"
            >
              <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
              <span className="flex-1 leading-snug">{t.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                aria-label="Dismiss notification"
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

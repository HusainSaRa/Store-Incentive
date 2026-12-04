import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';
import type {
  BonusConfig,
  CalculatedStaffRow,
  DriveConfig,
  SavedReport,
  StaffMasterRecord,
  StaffMember,
  StaffRole,
  UserCredential,
  WeekEntry,
} from '../types/incentive';
import {
  DEFAULT_BONUS_CONFIG,
  DEFAULT_CREDENTIALS,
  DEFAULT_DRIVE_CONFIG,
  DEFAULT_SHOPS,
  createEmptyWeeks,
} from './incentiveEngine';

const KEYS = {
  SHOPS: 'sara_shops_list',
  CREDS: 'sara_creds_list',
  BONUS: 'sara_bonus_config',
  STAFF_DIR: 'sara_staff_directory',
  DRIVE_URL: 'sara_drive_script_url',
  DRIVE_FOLDER: 'sara_drive_folder_id',
  DRIVE_SHEET: 'sara_drive_sheet_name',
};

export function getEntryKey(shop: string, monthIdx: number | string, year: number | string): string {
  return `sara_entry_${shop}_${monthIdx}_${year}`;
}

export function loadShops(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.SHOPS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  return [...DEFAULT_SHOPS];
}

export function saveShops(shops: string[]): void {
  localStorage.setItem(KEYS.SHOPS, JSON.stringify(shops));
}

export function loadCredentials(): UserCredential[] {
  try {
    const raw = localStorage.getItem(KEYS.CREDS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  return [...DEFAULT_CREDENTIALS];
}

export function saveCredentials(creds: UserCredential[]): void {
  localStorage.setItem(KEYS.CREDS, JSON.stringify(creds));
}

export function resetCredentialsStorage(): UserCredential[] {
  localStorage.removeItem(KEYS.CREDS);
  return [...DEFAULT_CREDENTIALS];
}

export function loadBonusConfig(): BonusConfig {
  try {
    const raw = localStorage.getItem(KEYS.BONUS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.requiredWeeks === 'number') return parsed;
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_BONUS_CONFIG };
}

export function saveBonusConfig(config: BonusConfig): void {
  localStorage.setItem(KEYS.BONUS, JSON.stringify(config));
}

export function loadDriveConfig(): DriveConfig {
  return {
    scriptUrl: localStorage.getItem(KEYS.DRIVE_URL) || DEFAULT_DRIVE_CONFIG.scriptUrl,
    folderId: localStorage.getItem(KEYS.DRIVE_FOLDER) || DEFAULT_DRIVE_CONFIG.folderId,
    sheetName: localStorage.getItem(KEYS.DRIVE_SHEET) || DEFAULT_DRIVE_CONFIG.sheetName,
  };
}

export function saveDriveConfig(config: DriveConfig): void {
  localStorage.setItem(KEYS.DRIVE_URL, config.scriptUrl.trim() || DEFAULT_DRIVE_CONFIG.scriptUrl);
  localStorage.setItem(KEYS.DRIVE_FOLDER, config.folderId.trim() || DEFAULT_DRIVE_CONFIG.folderId);
  localStorage.setItem(KEYS.DRIVE_SHEET, config.sheetName.trim() || DEFAULT_DRIVE_CONFIG.sheetName);
}

export function loadStaffDirectory(): StaffMasterRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.STAFF_DIR);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveStaffDirectory(records: StaffMasterRecord[]): void {
  localStorage.setItem(KEYS.STAFF_DIR, JSON.stringify(records));
}

export function loadMonthEntry(
  shop: string,
  monthIdx: number,
  year: number
): { exists: boolean; weeks: WeekEntry[]; staff: StaffMember[] } {
  const key = getEntryKey(shop, monthIdx, year);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      const weeks = Array.isArray(parsed.weeks) ? parsed.weeks : createEmptyWeeks(monthIdx, year);
      const staff = Array.isArray(parsed.staff) ? parsed.staff : [];
      return { exists: true, weeks, staff };
    }
  } catch {
    // ignore
  }
  return {
    exists: false,
    weeks: createEmptyWeeks(monthIdx, year),
    staff: [],
  };
}

export function saveMonthEntry(
  shop: string,
  monthIdx: number,
  year: number,
  weeks: WeekEntry[],
  staff: StaffMember[]
): void {
  localStorage.setItem(getEntryKey(shop, monthIdx, year), JSON.stringify({ weeks, staff }));
}

export function listSavedReports(): SavedReport[] {
  const reports: SavedReport[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith('sara_saved_report_')) continue;
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '');
      if (parsed && parsed.shop) {
        reports.push({ ...parsed, storageKey: key });
      }
    } catch {
      // ignore
    }
  }
  return reports.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export function saveReportRecord(report: SavedReport): string {
  const key = `sara_saved_report_${report.shop}_${report.month}_${report.year}_${Date.now()}`;
  const { storageKey: _ignored, ...payload } = report;
  localStorage.setItem(key, JSON.stringify(payload));
  return key;
}

export function deleteSavedReportRecord(storageKey: string): void {
  localStorage.removeItem(storageKey);
}

export function buildGoogleSheetPayload(params: {
  shopsList: string[];
  credentialsList: UserCredential[];
  bonusConfig: BonusConfig;
  staffDirectory?: StaffMasterRecord[];
  currentContext?: {
    shop: string;
    monthIdx: number;
    year: number;
    weeks: WeekEntry[];
    staff: StaffMember[];
  };
}) {
  const weeksRows: (string | number)[][] = [
    ['Shop', 'MonthIndex', 'Year', 'Week', 'Days', 'Target', 'Achieved', 'Tailor', 'Mukhawer'],
  ];
  const staffRows: (string | number)[][] = [
    ['Shop', 'MonthIndex', 'Year', 'Staff ID', 'Staff Name', 'Role', 'W1 Days', 'W2 Days', 'W3 Days', 'W4 Days', 'Custom Bonus'],
  ];
  const reportRows: (string | number)[][] = [
    ['Shop', 'Month', 'Year', 'Date', 'Staff ID', 'Staff Name', 'Total Days', 'W1', 'W2', 'W3', 'W4', 'Bonus', 'Total Incentive'],
  ];

  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k) continue;
    if (k.startsWith('sara_entry_')) {
      try {
        const raw = k.replace('sara_entry_', '');
        const match = raw.match(/^(.*?)_(\d+)_(\d{4})$/);
        if (!match) continue;
        const shop = match[1];
        const monthIdx = match[2];
        const year = match[3];
        const entryData = JSON.parse(localStorage.getItem(k) || '{}');

        (entryData.weeks || []).forEach((w: WeekEntry) => {
          weeksRows.push([
            shop,
            String(monthIdx),
            String(year),
            w.week || '',
            Number(w.days) || 0,
            Number(w.target) || 0,
            Number(w.achieved) || 0,
            Number(w.tailor) || 0,
            Number(w.mukhawer) || 0,
          ]);
        });

        (entryData.staff || []).forEach((st: StaffMember) => {
          const d = Array.isArray(st.days) ? st.days : [0, 0, 0, 0];
          staffRows.push([
            shop,
            String(monthIdx),
            String(year),
            st.id || '',
            st.name || '',
            st.role || 'Sales Executive',
            Number(d[0]) || 0,
            Number(d[1]) || 0,
            Number(d[2]) || 0,
            Number(d[3]) || 0,
            st.customBonus !== undefined ? Number(st.customBonus) : '',
          ]);
        });
      } catch {
        // ignore
      }
    } else if (k.startsWith('sara_saved_report_')) {
      try {
        const rep = JSON.parse(localStorage.getItem(k) || '{}') as SavedReport;
        (rep.staffData || []).forEach((s) => {
          reportRows.push([
            rep.shop || '',
            rep.month || '',
            String(rep.year || ''),
            rep.date || '',
            s.id || '',
            s.name || '',
            Number(s.totalDays) || 0,
            Number(s.w1) || 0,
            Number(s.w2) || 0,
            Number(s.w3) || 0,
            Number(s.w4) || 0,
            Number(s.bonus) || 0,
            Number(s.totalIncentive) || 0,
          ]);
        });
      } catch {
        // ignore
      }
    }
  }

  if (
    params.currentContext &&
    params.currentContext.shop &&
    !localStorage.getItem(
      getEntryKey(params.currentContext.shop, params.currentContext.monthIdx, params.currentContext.year)
    )
  ) {
    const { shop, monthIdx, year, weeks, staff } = params.currentContext;
    weeks.forEach((w) => {
      weeksRows.push([
        shop,
        String(monthIdx),
        String(year),
        w.week || '',
        Number(w.days) || 0,
        Number(w.target) || 0,
        Number(w.achieved) || 0,
        Number(w.tailor) || 0,
        Number(w.mukhawer) || 0,
      ]);
    });
    staff.forEach((st) => {
      const d = Array.isArray(st.days) ? st.days : [0, 0, 0, 0];
      staffRows.push([
        shop,
        String(monthIdx),
        String(year),
        st.id || '',
        st.name || '',
        st.role || 'Sales Executive',
        Number(d[0]) || 0,
        Number(d[1]) || 0,
        Number(d[2]) || 0,
        Number(d[3]) || 0,
        st.customBonus !== undefined ? Number(st.customBonus) : '',
      ]);
    });
  }

  const configRows: string[][] = [['Type', 'Name_Or_User', 'Role_Or_Info', 'Password_Or_Value']];
  params.shopsList.forEach((s, i) => configRows.push(['SHOP', s, `Shop #${i + 1}`, 'ACTIVE']));
  params.credentialsList.forEach((c) => configRows.push(['USER', c.user, c.role, c.pass]));
  (params.staffDirectory || []).forEach((s) =>
    configRows.push(['STAFF_MASTER', s.id, s.name, s.role])
  );
  configRows.push([
    'BONUS_RULE',
    'RequiredWeeks',
    String(params.bonusConfig.requiredWeeks),
    String(params.bonusConfig.bonusAmount),
  ]);

  return { weeksRows, staffRows, reportRows, configRows };
}

export async function syncToGoogleDrive(
  driveConfig: DriveConfig,
  payloadObj: ReturnType<typeof buildGoogleSheetPayload>,
  triggerSource: string
): Promise<{ ok: boolean; error?: string }> {
  const scriptUrl = driveConfig.scriptUrl.trim();
  if (!scriptUrl || !scriptUrl.includes('/exec')) {
    return { ok: false, error: 'Please configure a valid Google Apps Script /exec URL.' };
  }

  const formParams = new URLSearchParams();
  formParams.append('action', 'saveIncentiveSheet');
  formParams.append('folderId', driveConfig.folderId.trim());
  formParams.append('sheetName', driveConfig.sheetName.trim());
  formParams.append('triggerSource', triggerSource);
  formParams.append('payload', JSON.stringify(payloadObj));

  try {
    await fetch(scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: formParams.toString(),
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export function exportFinalLedgerXlsx(
  shop: string,
  monthName: string,
  year: number,
  rows: CalculatedStaffRow[]
): void {
  const wb = XLSX.utils.book_new();
  const dateStr = new Date().toISOString().split('T')[0];
  const wsData: (string | number)[][] = [
    ['SARA SHOP INCENTIVE LEDGER'],
    ['Shop:', shop, 'Month:', monthName, 'Year:', String(year), 'Date:', dateStr],
    [],
    ['Staff ID', 'Staff Name', 'Role', 'Total Days', 'Week 1 Share', 'Week 2 Share', 'Week 3 Share', 'Week 4 Share', 'Monthly Bonus', 'Total Incentive (AED)'],
  ];

  rows.forEach((r) => {
    wsData.push([
      r.staff.id,
      r.staff.name,
      r.staff.role,
      r.totalDays,
      Number(r.weeks[0].totalShare.toFixed(1)),
      Number(r.weeks[1].totalShare.toFixed(1)),
      Number(r.weeks[2].totalShare.toFixed(1)),
      Number(r.weeks[3].totalShare.toFixed(1)),
      r.staffBonus,
      r.totalIncentive,
    ]);
  });

  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(wsData), 'Ledger');
  const safeShop = shop.replace(/[\\/:*?"<>|]/g, '_');
  XLSX.writeFile(wb, `Sara_Shop_Incentive_${safeShop}_${monthName}_${year}.xlsx`);
}

export function exportFolderBackupXlsx(params: {
  scope: 'current' | 'all';
  shop: string;
  monthIdx: number;
  monthName: string;
  year: number;
  weeks: WeekEntry[];
  staff: StaffMember[];
}): string {
  const dateStr = new Date().toISOString().split('T')[0];
  const allReports = listSavedReports();
  const filteredReports =
    params.scope === 'all'
      ? allReports
      : allReports.filter(
          (r) =>
            r.shop === params.shop &&
            r.month === params.monthName.toUpperCase() &&
            String(r.year) === String(params.year)
        );

  const wb = XLSX.utils.book_new();
  const metaRows = [
    ['Field', 'Value'],
    ['App', 'SARA_SHOP_INCENTIVE'],
    ['ExportedAt', new Date().toISOString()],
    ['Shop', params.shop],
    ['MonthIndex', String(params.monthIdx)],
    ['MonthName', params.monthName.toUpperCase()],
    ['Year', String(params.year)],
    ['Date', dateStr],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(metaRows), 'Meta');

  const weeksRows: (string | number)[][] = [['Week', 'Days', 'Target', 'Achieved', 'Tailor', 'Mukhawer']];
  params.weeks.forEach((w) => {
    weeksRows.push([
      w.week || '',
      Number(w.days) || 0,
      Number(w.target) || 0,
      Number(w.achieved) || 0,
      Number(w.tailor) || 0,
      Number(w.mukhawer) || 0,
    ]);
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(weeksRows), 'Weeks_Entry');

  const staffRows: (string | number)[][] = [
    ['Staff ID', 'Staff Name', 'Role', 'W1 Days', 'W2 Days', 'W3 Days', 'W4 Days', 'Custom Bonus'],
  ];
  params.staff.forEach((st) => {
    const d = Array.isArray(st.days) ? st.days : [0, 0, 0, 0];
    staffRows.push([
      st.id || '',
      st.name || '',
      st.role || 'Sales Executive',
      Number(d[0]) || 0,
      Number(d[1]) || 0,
      Number(d[2]) || 0,
      Number(d[3]) || 0,
      st.customBonus !== undefined ? Number(st.customBonus) : '',
    ]);
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(staffRows), 'Staff_Entry');

  const repRows: (string | number)[][] = [
    ['Shop', 'Month', 'Year', 'Date', 'Staff ID', 'Staff Name', 'Total Days', 'W1', 'W2', 'W3', 'W4', 'Bonus', 'Total Incentive'],
  ];
  filteredReports.forEach((rep) => {
    (rep.staffData || []).forEach((s) => {
      repRows.push([
        rep.shop || params.shop,
        rep.month || params.monthName.toUpperCase(),
        String(rep.year || params.year),
        rep.date || dateStr,
        s.id || '',
        s.name || '',
        Number(s.totalDays) || 0,
        Number(s.w1) || 0,
        Number(s.w2) || 0,
        Number(s.w3) || 0,
        Number(s.w4) || 0,
        Number(s.bonus) || 0,
        Number(s.totalIncentive) || 0,
      ]);
    });
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(repRows), 'Saved_Reports');

  const safeShop = params.shop.replace(/[\\/:*?"<>|]/g, '_');
  const fileName =
    params.scope === 'all'
      ? `Sara_All_Folder_Backup_${dateStr}.xlsx`
      : `Sara_${safeShop}_${params.monthName.toUpperCase()}_${params.year}_Backup_${dateStr}.xlsx`;
  XLSX.writeFile(wb, fileName);
  return fileName;
}

export async function importFolderBackupXlsx(file: File): Promise<{
  entriesImported: number;
  reportsImported: number;
}> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(new Uint8Array(buffer), { type: 'array' });

  let shop = '';
  let monthIndex = '0';
  let monthName = '';
  let year = '2026';
  let dateStr = new Date().toISOString().split('T')[0];

  if (wb.Sheets['Meta']) {
    const metaRows = XLSX.utils.sheet_to_json<(string | number)[]>(wb.Sheets['Meta'], { header: 1 });
    metaRows.forEach((row) => {
      if (!row || row.length < 2) return;
      const k = String(row[0] || '').trim();
      const v = String(row[1] ?? '').trim();
      if (k === 'Shop') shop = v;
      else if (k === 'MonthIndex') monthIndex = v;
      else if (k === 'MonthName') monthName = v;
      else if (k === 'Year') year = v;
      else if (k === 'Date') dateStr = v;
    });
  }

  const weeks: WeekEntry[] = [];
  if (wb.Sheets['Weeks_Entry']) {
    const wRows = XLSX.utils.sheet_to_json<(string | number)[]>(wb.Sheets['Weeks_Entry'], { header: 1 });
    for (let i = 1; i < wRows.length; i++) {
      const r = wRows[i];
      if (!r || !r[0]) continue;
      weeks.push({
        week: String(r[0]).trim(),
        days: Number(r[1]) || 0,
        target: Number(r[2]) || 0,
        achieved: Number(r[3]) || 0,
        tailor: Number(r[4]) || 0,
        mukhawer: Number(r[5]) || 0,
      });
    }
  }

  const staff: StaffMember[] = [];
  if (wb.Sheets['Staff_Entry']) {
    const sRows = XLSX.utils.sheet_to_json<(string | number)[]>(wb.Sheets['Staff_Entry'], { header: 1 });
    for (let i = 1; i < sRows.length; i++) {
      const r = sRows[i];
      if (!r || (!r[0] && !r[1])) continue;
      const rawRole = String(r[2] ?? 'Sales Executive').trim();
      const role: StaffRole =
        rawRole === 'Manager' || rawRole === 'Tailor' ? rawRole : 'Sales Executive';
      const stObj: StaffMember = {
        id: String(r[0] ?? '').trim(),
        name: String(r[1] ?? '').trim(),
        role,
        days: [Number(r[3]) || 0, Number(r[4]) || 0, Number(r[5]) || 0, Number(r[6]) || 0],
      };
      if (r[7] !== undefined && String(r[7]).trim() !== '') {
        stObj.customBonus = Number(r[7]) || 0;
      }
      staff.push(stObj);
    }
  }

  let entriesImported = 0;
  if ((weeks.length > 0 || staff.length > 0) && shop && year) {
    saveMonthEntry(shop, Number(monthIndex) || 0, Number(year) || 2026, weeks, staff);
    entriesImported = 1;
  }

  let reportsImported = 0;
  if (wb.Sheets['Saved_Reports']) {
    const repRows = XLSX.utils.sheet_to_json<(string | number)[]>(wb.Sheets['Saved_Reports'], { header: 1 });
    const grouped = new Map<string, SavedReport>();
    for (let i = 1; i < repRows.length; i++) {
      const r = repRows[i];
      if (!r || (!r[4] && !r[5])) continue;
      const rShop = String(r[0] || shop).trim();
      const rMonth = String(r[1] || monthName).trim();
      const rYear = String(r[2] || year).trim();
      const rDate = String(r[3] || dateStr).trim();
      const grpKey = `${rShop}__${rMonth}__${rYear}__${rDate}`;
      if (!grouped.has(grpKey)) {
        grouped.set(grpKey, { shop: rShop, month: rMonth, year: rYear, date: rDate, staffData: [] });
      }
      grouped.get(grpKey)!.staffData.push({
        id: String(r[4] ?? '').trim(),
        name: String(r[5] ?? '').trim(),
        totalDays: Number(r[6]) || 0,
        w1: Number(r[7]) || 0,
        w2: Number(r[8]) || 0,
        w3: Number(r[9]) || 0,
        w4: Number(r[10]) || 0,
        bonus: Number(r[11]) || 0,
        totalIncentive: Number(r[12]) || 0,
      });
    }
    let idxCounter = 0;
    grouped.forEach((repObj) => {
      const key = `sara_saved_report_${repObj.shop}_${repObj.month}_${repObj.year}_imported_${Date.now()}_${idxCounter++}`;
      localStorage.setItem(key, JSON.stringify(repObj));
      reportsImported += 1;
    });
  }

  return { entriesImported, reportsImported };
}

export function exportSavedReportXlsx(report: SavedReport): void {
  const wb = XLSX.utils.book_new();
  const wsData: (string | number)[][] = [
    ['SARA ARCHIVED INCENTIVE REPORT'],
    ['Shop:', report.shop, 'Month:', report.month, 'Year:', report.year, 'Date:', report.date],
    [],
    ['Staff ID', 'Staff Name', 'Total Days', 'Week 1', 'Week 2', 'Week 3', 'Week 4', 'Monthly Bonus', 'Total Incentive (AED)'],
  ];
  report.staffData.forEach((st) => {
    wsData.push([
      st.id,
      st.name,
      st.totalDays,
      Number(st.w1.toFixed(1)),
      Number(st.w2.toFixed(1)),
      Number(st.w3.toFixed(1)),
      Number(st.w4.toFixed(1)),
      Number(st.bonus.toFixed(2)),
      st.totalIncentive,
    ]);
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(wsData), 'Saved Report');
  XLSX.writeFile(wb, `Sara_Saved_Report_${report.shop}_${report.month}_${report.year}.xlsx`);
}

export function exportStaffWiseXlsx(
  rows: Array<{ id: string; name: string; shop: string; month: string; year: string; totalIncentive: number }>
): void {
  const wb = XLSX.utils.book_new();
  const wsData: (string | number)[][] = [
    ['STAFF WISE INCENTIVE REPORT (ALL SHOPS)'],
    [],
    ['Staff ID', 'Staff Name', 'Shop Name', 'Month', 'Year', 'Total Incentive (AED)'],
  ];
  rows.forEach((r) => {
    wsData.push([r.id, r.name, r.shop, r.month, r.year, r.totalIncentive]);
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(wsData), 'Staff Incentive Report');
  XLSX.writeFile(wb, 'Sara_All_Shops_Staff_Incentive_Report.xlsx');
}

export function exportStaffDirectoryXlsx(records: StaffMasterRecord[]): void {
  const wb = XLSX.utils.book_new();
  const wsData: string[][] = [['Staff ID', 'Staff Name', 'Staff Role']];
  records.forEach((r) => {
    wsData.push([r.id, r.name, r.role]);
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(wsData), 'Staff Data');
  XLSX.writeFile(wb, 'Sara_Staff_Data_Master.xlsx');
}

function normalizeStaffRole(raw: string): StaffRole {
  const v = raw.trim().toLowerCase();
  if (v === 'tailor') return 'Tailor';
  if (v === 'manager' || v === 'mgr') return 'Manager';
  return 'Sales Executive';
}

export async function importStaffDirectoryXlsx(file: File): Promise<StaffMasterRecord[]> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(new Uint8Array(buffer), { type: 'array' });
  const firstSheetName = wb.SheetNames[0];
  if (!firstSheetName) return [];

  const rows = XLSX.utils.sheet_to_json<(string | number)[]>(wb.Sheets[firstSheetName], {
    header: 1,
  });
  if (rows.length === 0) return [];

  let idCol = 0;
  let nameCol = 1;
  let roleCol = 2;
  let startRow = 0;

  const header = rows[0].map((c) => String(c ?? '').trim().toLowerCase());
  const looksLikeHeader = header.some(
    (h) => h.includes('id') || h.includes('name') || h.includes('role')
  );
  if (looksLikeHeader) {
    startRow = 1;
    const foundId = header.findIndex((h) => h === 'staff id' || h === 'id' || h.includes('id'));
    const foundName = header.findIndex((h) => h === 'staff name' || h === 'name' || h.includes('name'));
    const foundRole = header.findIndex((h) => h === 'staff role' || h === 'role' || h.includes('role'));
    if (foundId >= 0) idCol = foundId;
    if (foundName >= 0) nameCol = foundName;
    if (foundRole >= 0) roleCol = foundRole;
  }

  const imported: StaffMasterRecord[] = [];
  for (let i = startRow; i < rows.length; i++) {
    const r = rows[i];
    if (!r) continue;
    const id = String(r[idCol] ?? '').trim();
    const name = String(r[nameCol] ?? '').trim();
    const roleRaw = String(r[roleCol] ?? 'Sales Executive').trim();
    if (!id && !name) continue;
    imported.push({
      id: id || `S${101 + imported.length}`,
      name: name || `Staff ${id}`,
      role: normalizeStaffRole(roleRaw),
    });
  }
  return imported;
}

async function captureFullReportDataUrl(element: HTMLElement): Promise<string> {
  const wrapper = document.createElement('div');
  wrapper.style.position = 'fixed';
  wrapper.style.left = '-99999px';
  wrapper.style.top = '0';
  wrapper.style.zIndex = '-1';
  wrapper.style.backgroundColor = '#ffffff';
  wrapper.style.width = 'max-content';
  wrapper.style.padding = '16px';

  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.width = 'max-content';
  clone.style.maxWidth = 'none';
  clone.style.overflow = 'visible';

  // Hide interactive no-print controls (e.g. Edit Bonus Rules button)
  clone.querySelectorAll<HTMLElement>('.no-print').forEach((el) => {
    el.style.display = 'none';
  });

  // Expand scrollable table wrappers so all 21 columns including Monthly Bonus render unclipped
  clone.querySelectorAll<HTMLElement>('.overflow-x-auto').forEach((el) => {
    el.style.overflow = 'visible';
    el.style.width = 'max-content';
    el.style.maxWidth = 'none';
  });

  // Disable sticky positioning inside the export clone so columns flow naturally side by side
  clone.querySelectorAll<HTMLElement>('.sticky, .sticky-col-id, .sticky-col-name').forEach((el) => {
    el.style.position = 'static';
    el.style.left = 'auto';
    el.style.boxShadow = 'none';
  });

  // Sync live input values (such as Monthly Bonus inputs) into visible static spans
  const origInputs = Array.from(element.querySelectorAll<HTMLInputElement>('input'));
  const cloneInputs = Array.from(clone.querySelectorAll<HTMLInputElement>('input'));
  cloneInputs.forEach((clonedInput, idx) => {
    const liveValue = origInputs[idx]?.value ?? clonedInput.value ?? '0';
    const span = document.createElement('span');
    span.textContent = liveValue;
    span.style.display = 'inline-block';
    span.style.fontFamily = "'JetBrains Mono', monospace";
    span.style.fontSize = '12px';
    span.style.fontWeight = '600';
    span.style.color = '#0f172a';
    span.style.padding = '4px 8px';
    clonedInput.replaceWith(span);
  });

  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  try {
    // Allow browser to compute full unclipped layout dimensions
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const targetWidth = Math.ceil(clone.scrollWidth + 32);
    const targetHeight = Math.ceil(clone.scrollHeight + 32);
    return await toPng(wrapper, {
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      width: targetWidth,
      height: targetHeight,
    });
  } finally {
    document.body.removeChild(wrapper);
  }
}

export async function downloadReportPng(element: HTMLElement, fileName: string): Promise<void> {
  const dataUrl = await captureFullReportDataUrl(element);
  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  link.click();
}

export async function downloadReportPdf(element: HTMLElement, fileName: string): Promise<void> {
  const dataUrl = await captureFullReportDataUrl(element);
  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to render report image for PDF'));
  });
  const pdf = new jsPDF('landscape', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const maxWidth = pageWidth - margin * 2;
  const renderedHeight = (img.height * maxWidth) / img.width;
  const finalHeight = Math.min(renderedHeight, pageHeight - margin * 2);
  const finalWidth = (img.width * finalHeight) / img.height;
  pdf.addImage(dataUrl, 'PNG', margin, margin, finalWidth, finalHeight);
  pdf.save(fileName);
}

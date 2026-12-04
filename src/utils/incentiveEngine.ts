import type {
  BonusConfig,
  CalculatedStaffRow,
  DriveConfig,
  LedgerCalculation,
  StaffMember,
  StaffWeekShare,
  UserCredential,
  WeekEntry,
  WeekPool,
} from '../types/incentive';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const DEFAULT_SHOPS: string[] = [
  'SARA PLAZA - DUBAI',
  'SARA ARABIA - SHARJAH',
  'SARA PLAZA - OMAN',
  'SARA BOUTIQUE - ABU DHABI',
  'SARA FASHION - AJMAN',
  'SARA GLAMOUR - AL AIN',
  'SARA LUXURY - RAS AL KHAIMAH',
  'SARA COLLECTION - FUJAIRAH',
  'SARA TRENDS - KUWAIT',
  'SARA STYLE - RIYADH',
  'SARA ELEGANCE - DOHA',
];

export const DEFAULT_CREDENTIALS: UserCredential[] = [
  { user: 'admin', role: 'Admin', pass: 'admin123' },
  { user: 'shop', role: 'Shop User', pass: 'shop123' },
  { user: 'dubai_mgr', role: 'Manager', pass: 'dubai123' },
];

export const DEFAULT_BONUS_CONFIG: BonusConfig = {
  requiredWeeks: 3,
  bonusAmount: 100,
};

export const DEFAULT_DRIVE_CONFIG: DriveConfig = {
  scriptUrl:
    'https://script.google.com/macros/s/AKfycbwMxFviQJWf-PiSE9wfzPXa3ZcU1aNShjC7dcSsOYc7Ki7lJt4btaXF0_ias9Y0OF3O/exec',
  folderId: '1HwM5YEFdNEHv7JZhdUW_Ry4OneQdhYXZ',
  sheetName: 'SARA_SHOP_INCENTIVE_MASTER_SHEET',
};

export const APPS_SCRIPT_SNIPPET = `function doPost(e) {
  try {
    var p = e.parameter || {};
    var folderId = p.folderId || "1HwM5YEFdNEHv7JZhdUW_Ry4OneQdhYXZ";
    var folder = DriveApp.getFolderById(folderId);

    if (p.photoData && p.fileName) {
      var parts = p.photoData.split(",");
      var mime = parts[0].match(/:(.*?);/)[1];
      var bytes = Utilities.base64Decode(parts[1]);
      var blob = Utilities.newBlob(bytes, mime, p.fileName);
      var existing = folder.getFilesByName(p.fileName);
      while (existing.hasNext()) { existing.next().setTrashed(true); }
      var file = folder.createFile(blob);
      return ContentService.createTextOutput(JSON.stringify({ status: "ok", fileId: file.getId() })).setMimeType(ContentService.MimeType.JSON);
    }

    if (p.action === "saveIncentiveSheet" && p.payload) {
      var data = JSON.parse(p.payload);
      var sheetTitle = p.sheetName || "SARA_SHOP_INCENTIVE_MASTER_SHEET";
      var ss = null;
      var files = folder.getFilesByName(sheetTitle);
      while (files.hasNext()) {
        var f = files.next();
        if (f.getMimeType() === MimeType.GOOGLE_SHEETS && !f.isTrashed()) {
          ss = SpreadsheetApp.openById(f.getId());
          break;
        }
      }
      if (!ss) {
        ss = SpreadsheetApp.create(sheetTitle);
        var createdFile = DriveApp.getFileById(ss.getId());
        folder.addFile(createdFile);
        DriveApp.getRootFolder().removeFile(createdFile);
      }

      writeTab(ss, "Weeks_Entry", data.weeksRows);
      writeTab(ss, "Staff_Entry", data.staffRows);
      writeTab(ss, "Saved_Reports", data.reportRows);
      writeTab(ss, "Shops_And_Users", data.configRows);

      var defaultSheet = ss.getSheetByName("Sheet1");
      if (defaultSheet && ss.getSheets().length > 1) {
        ss.deleteSheet(defaultSheet);
      }

      return ContentService.createTextOutput(JSON.stringify({ status: "ok", sheetId: ss.getId(), url: ss.getUrl() })).setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput(JSON.stringify({ status: "ignored" })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}

function writeTab(ss, tabName, rows) {
  if (!rows || !rows.length) return;
  var sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.getRange(1, 1, 1, rows[0].length).setFontWeight("bold").setBackground("#e0e7ff");
  sheet.setFrozenRows(1);
}`;

export function getDaysInMonth(monthIndex: number, year: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getWeekDaysDistribution(totalDays: number): [number, number, number, number] {
  if (totalDays === 31) return [7, 8, 8, 8];
  if (totalDays === 30) return [7, 8, 8, 7];
  if (totalDays === 29) return [7, 7, 8, 7];
  return [7, 7, 7, 7];
}

export function createEmptyWeeks(monthIndex: number, year: number): WeekEntry[] {
  const totalDays = getDaysInMonth(monthIndex, year);
  const wDays = getWeekDaysDistribution(totalDays);
  return [
    { week: 'Week 1', days: wDays[0], target: 0, achieved: 0, tailor: 0, mukhawer: 0 },
    { week: 'Week 2', days: wDays[1], target: 0, achieved: 0, tailor: 0, mukhawer: 0 },
    { week: 'Week 3', days: wDays[2], target: 0, achieved: 0, tailor: 0, mukhawer: 0 },
    { week: 'Week 4', days: wDays[3], target: 0, achieved: 0, tailor: 0, mukhawer: 0 },
  ];
}

export function createSampleMonthData(
  monthIndex: number,
  year: number
): { weeks: WeekEntry[]; staff: StaffMember[] } {
  const totalDays = getDaysInMonth(monthIndex, year);
  const wDays = getWeekDaysDistribution(totalDays);
  const weeks: WeekEntry[] = [
    { week: 'Week 1', days: wDays[0], target: 50000, achieved: 54500, tailor: 42, mukhawer: 26 },
    { week: 'Week 2', days: wDays[1], target: 55000, achieved: 51200, tailor: 36, mukhawer: 18 },
    { week: 'Week 3', days: wDays[2], target: 55000, achieved: 58900, tailor: 46, mukhawer: 30 },
    { week: 'Week 4', days: wDays[3], target: 70000, achieved: 76400, tailor: 54, mukhawer: 38 },
  ];
  const staff: StaffMember[] = [
    { id: 'S101', name: 'Ayesha Al Mansoori', role: 'Manager', days: [wDays[0], wDays[1], wDays[2], wDays[3]] },
    { id: 'S102', name: 'Fatima Rahman', role: 'Sales Executive', days: [wDays[0], Math.max(0, wDays[1] - 1), wDays[2], wDays[3]] },
    { id: 'S103', name: 'Zainab Khalid', role: 'Sales Executive', days: [wDays[0], wDays[1], Math.max(0, wDays[2] - 2), wDays[3]] },
    { id: 'S104', name: 'Mohammed Tariq', role: 'Tailor', days: [wDays[0], wDays[1], wDays[2], wDays[3]] },
    { id: 'S105', name: 'Imran Siddiqui', role: 'Tailor', days: [Math.max(0, wDays[0] - 1), wDays[1], wDays[2], wDays[3]] },
  ];
  return { weeks, staff };
}

export function isWeekQualified(w: WeekEntry): boolean {
  return (w.target > 0 || w.achieved > 0) && w.achieved >= w.target;
}

export function calculateLedger(
  weeksData: WeekEntry[],
  staffList: StaffMember[],
  bonusConfig: BonusConfig
): LedgerCalculation {
  const totalTarget = weeksData.reduce((acc, w) => acc + (Number(w.target) || 0), 0);
  const totalAchieved = weeksData.reduce((acc, w) => acc + (Number(w.achieved) || 0), 0);

  const totalStaffWorkingDaysPerWeek = [0, 0, 0, 0];
  const nonTailorsWorkingDaysPerWeek = [0, 0, 0, 0];

  staffList.forEach((st) => {
    const isTailor = st.role.toLowerCase() === 'tailor';
    for (let i = 0; i < 4; i++) {
      const d = Number(st.days[i]) || 0;
      totalStaffWorkingDaysPerWeek[i] += d;
      if (!isTailor) nonTailorsWorkingDaysPerWeek[i] += d;
    }
  });

  const weekPools: WeekPool[] = weeksData.map((w, wIdx) => {
    const isAchieved = isWeekQualified(w);
    const salesInc = isAchieved ? (Number(w.achieved) || 0) * 0.015 : 0;
    const tailorAmt = (Number(w.tailor) || 0) * 1;
    const incTailorPool = salesInc + tailorAmt;
    const mukhTotalAmt = isAchieved ? (Number(w.mukhawer) || 0) * 5 : 0;

    return {
      isAchieved,
      salesInc,
      tailorAmt,
      incTailorPool,
      mukhTotalAmt,
      mukhTailorTotal: mukhTotalAmt * 0.5,
      mukhNonTailorHalf: mukhTotalAmt * 0.5,
      totalStaffDays: totalStaffWorkingDaysPerWeek[wIdx],
      nonTailorDays: nonTailorsWorkingDaysPerWeek[wIdx],
    };
  });

  const achievedCount = weekPools.filter((wp) => wp.isAchieved).length;
  const isBonusQualified = achievedCount >= bonusConfig.requiredWeeks;
  const defaultBonusPerStaff = isBonusQualified ? bonusConfig.bonusAmount : 0;

  const tailorsListPerWeek = [0, 1, 2, 3].map((wIdx) =>
    staffList.filter((st) => st.role.toLowerCase() === 'tailor' && (Number(st.days[wIdx]) || 0) > 0)
  );

  let totalPayout = 0;
  let totalBonusPool = 0;
  let totalDaysAllStaff = 0;
  const weeklyTotals: [number, number, number, number] = [0, 0, 0, 0];

  const rows: CalculatedStaffRow[] = staffList.map((st, index) => {
    const isTailor = st.role.toLowerCase() === 'tailor';
    const totalDays = st.days.reduce((a, b) => a + (Number(b) || 0), 0);
    totalDaysAllStaff += totalDays;

    const weekShares = [0, 1, 2, 3].map((wIdx): StaffWeekShare => {
      const stDays = Number(st.days[wIdx]) || 0;
      const wp = weekPools[wIdx];

      const incTailorShare =
        wp.totalStaffDays > 0 && wp.isAchieved ? (wp.incTailorPool * stDays) / wp.totalStaffDays : 0;

      let mukhShare = 0;
      if (wp.isAchieved && stDays > 0) {
        if (isTailor) {
          const activeTailorsCount = tailorsListPerWeek[wIdx].length;
          if (activeTailorsCount > 0) mukhShare += wp.mukhTailorTotal / activeTailorsCount;
        } else if (wp.nonTailorDays > 0) {
          mukhShare += (wp.mukhNonTailorHalf * stDays) / wp.nonTailorDays;
        }
      }

      const totalShare = incTailorShare + mukhShare;
      weeklyTotals[wIdx] += totalShare;
      return {
        days: stDays,
        incTailorShare,
        mukhShare,
        totalShare,
        isActivePayout: wp.isAchieved && totalShare > 0,
      };
    }) as [StaffWeekShare, StaffWeekShare, StaffWeekShare, StaffWeekShare];

    const staffBonus = st.customBonus !== undefined ? st.customBonus : defaultBonusPerStaff;
    const sumWeekly = weekShares.reduce((acc, s) => acc + s.totalShare, 0);
    const totalIncentive = Math.round(sumWeekly + staffBonus);

    totalBonusPool += staffBonus;
    totalPayout += totalIncentive;

    return {
      staff: st,
      index,
      totalDays,
      weeks: weekShares,
      staffBonus,
      totalIncentive,
    };
  });

  return {
    weekPools,
    achievedCount,
    defaultBonusPerStaff,
    isBonusQualified,
    totalTarget,
    totalAchieved,
    totalPayout,
    totalBonusPool,
    totalDaysAllStaff,
    weeklyTotals,
    rows,
  };
}

export type StaffRole = 'Sales Executive' | 'Manager' | 'Tailor';

export type UserRole = 'Admin' | 'Manager' | 'Shop User';

export type PageId =
  | 'incentive'
  | 'entry'
  | 'staffData'
  | 'shops'
  | 'credentials'
  | 'reports'
  | 'staffReport';

export interface StaffMasterRecord {
  id: string;
  name: string;
  role: StaffRole;
}

export interface WeekEntry {
  week: string;
  days: number;
  target: number;
  achieved: number;
  tailor: number;
  mukhawer: number;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  days: [number, number, number, number];
  customBonus?: number;
}

export interface UserCredential {
  user: string;
  role: UserRole;
  pass: string;
}

export interface BonusConfig {
  requiredWeeks: number;
  bonusAmount: number;
}

export interface DriveConfig {
  scriptUrl: string;
  folderId: string;
  sheetName: string;
}

export interface SavedReportStaffRow {
  id: string;
  name: string;
  role?: StaffRole;
  totalDays: number;
  w1: number;
  w2: number;
  w3: number;
  w4: number;
  bonus: number;
  totalIncentive: number;
}

export interface SavedReport {
  storageKey?: string;
  shop: string;
  month: string;
  year: string;
  date: string;
  staffData: SavedReportStaffRow[];
}

export interface WeekPool {
  isAchieved: boolean;
  salesInc: number;
  tailorAmt: number;
  incTailorPool: number;
  mukhTotalAmt: number;
  mukhTailorTotal: number;
  mukhNonTailorHalf: number;
  totalStaffDays: number;
  nonTailorDays: number;
}

export interface StaffWeekShare {
  days: number;
  incTailorShare: number;
  mukhShare: number;
  totalShare: number;
  isActivePayout: boolean;
}

export interface CalculatedStaffRow {
  staff: StaffMember;
  index: number;
  totalDays: number;
  weeks: [StaffWeekShare, StaffWeekShare, StaffWeekShare, StaffWeekShare];
  staffBonus: number;
  totalIncentive: number;
}

export interface LedgerCalculation {
  weekPools: WeekPool[];
  achievedCount: number;
  defaultBonusPerStaff: number;
  isBonusQualified: boolean;
  totalTarget: number;
  totalAchieved: number;
  totalPayout: number;
  totalBonusPool: number;
  totalDaysAllStaff: number;
  weeklyTotals: [number, number, number, number];
  rows: CalculatedStaffRow[];
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

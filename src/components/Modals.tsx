import { useEffect, useState } from 'react';
import { Check, CloudUpload, Copy, Save, X } from 'lucide-react';
import type { BonusConfig, DriveConfig } from '../types/incentive';
import { APPS_SCRIPT_SNIPPET } from '../utils/incentiveEngine';

interface BonusModalProps {
  open: boolean;
  config: BonusConfig;
  onClose: () => void;
  onSave: (next: BonusConfig) => void;
}

export function BonusRulesModal({ open, config, onClose, onSave }: BonusModalProps) {
  const [requiredWeeks, setRequiredWeeks] = useState(config.requiredWeeks);
  const [bonusAmount, setBonusAmount] = useState(config.bonusAmount);

  useEffect(() => {
    if (open) {
      setRequiredWeeks(config.requiredWeeks);
      setBonusAmount(config.bonusAmount);
    }
  }, [open, config]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bonus-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-md p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 id="bonus-modal-title" className="font-display text-base font-bold text-slate-900">
            Edit Monthly Bonus Rules
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="bonus-weeks" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Minimum Weeks Achieved for Bonus
            </label>
            <select
              id="bonus-weeks"
              value={requiredWeeks}
              onChange={(e) => setRequiredWeeks(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            >
              <option value={3}>3 or 4 Weeks (Default 100 AED)</option>
              <option value={4}>Strictly 4 Weeks (Default 100 AED)</option>
            </select>
          </div>

          <div>
            <label htmlFor="bonus-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Default Bonus Amount per Staff (AED)
            </label>
            <input
              id="bonus-amount"
              type="number"
              min={0}
              value={bonusAmount}
              onChange={(e) => setBonusAmount(parseFloat(e.target.value) || 0)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white font-mono text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-indigo-700"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave({ requiredWeeks, bonusAmount })}
            className="h-9 px-4 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold cursor-pointer"
          >
            Save Rules
          </button>
        </div>
      </div>
    </div>
  );
}

interface DriveModalProps {
  open: boolean;
  config: DriveConfig;
  onClose: () => void;
  onSave: (next: DriveConfig) => void;
  onTestAndSync: (next: DriveConfig) => void;
}

export function DriveSettingsModal({
  open,
  config,
  onClose,
  onSave,
  onTestAndSync,
}: DriveModalProps) {
  const [scriptUrl, setScriptUrl] = useState(config.scriptUrl);
  const [folderId, setFolderId] = useState(config.folderId);
  const [sheetName, setSheetName] = useState(config.sheetName);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setScriptUrl(config.scriptUrl);
      setFolderId(config.folderId);
      setSheetName(config.sheetName);
      setCopied(false);
    }
  }, [open, config]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drive-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h3 id="drive-modal-title" className="font-display text-lg font-bold text-slate-900">
              Google Drive Sync &amp; Store Sheet Configuration
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Connect Google Sheets via Apps Script to back up weekly entries, staff rosters, and saved reports
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="drive-url" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Google Apps Script Web App URL
            </label>
            <input
              id="drive-url"
              type="url"
              value={scriptUrl}
              onChange={(e) => setScriptUrl(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white font-mono text-xs text-slate-800 focus:outline-none focus:border-indigo-700"
            />
          </div>

          <div>
            <label htmlFor="drive-folder" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Google Drive Folder ID
            </label>
            <input
              id="drive-folder"
              type="text"
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white font-mono text-xs text-slate-800 focus:outline-none focus:border-indigo-700"
            />
          </div>

          <div>
            <label htmlFor="drive-sheet" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Google Sheet File Name
            </label>
            <input
              id="drive-sheet"
              type="text"
              value={sheetName}
              onChange={(e) => setSheetName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onSave({ scriptUrl, folderId, sheetName })}
            className="h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>

          <button
            type="button"
            onClick={() => onTestAndSync({ scriptUrl, folderId, sheetName })}
            className="h-10 px-4 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CloudUpload className="w-4 h-4" />
            <span>Test &amp; Sync Now</span>
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs text-slate-700">
          <div className="font-display font-bold text-slate-900 text-sm">
            Apps Script Setup Instructions
          </div>
          <ol className="list-decimal list-inside space-y-1.5 leading-relaxed">
            <li>
              In Google Sheets, open <strong>Extensions &rarr; Apps Script</strong> and paste the script below.
            </li>
            <li>
              Click <strong>Deploy &rarr; New deployment &rarr; Web app</strong> (Execute as: <em>Me</em>, Who has access: <em>Anyone</em>).
            </li>
            <li>
              Paste the generated <code className="font-mono text-indigo-700">/exec</code> URL into the field above and click Save.
            </li>
          </ol>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Google Apps Script Code</span>
            <button
              type="button"
              onClick={handleCopy}
              className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>
          <textarea
            readOnly
            value={APPS_SCRIPT_SNIPPET}
            className="w-full h-44 p-3 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs border border-slate-800 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

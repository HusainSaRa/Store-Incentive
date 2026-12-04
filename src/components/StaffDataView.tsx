import { useRef, useState, type ChangeEvent } from 'react';
import { FileSpreadsheet, Plus, Search, Trash2, Upload } from 'lucide-react';
import type { StaffMasterRecord, StaffRole } from '../types/incentive';

interface StaffDataViewProps {
  staffDirectory: StaffMasterRecord[];
  onAddStaffRecord: (record: StaffMasterRecord) => boolean;
  onUpdateStaffRecord: (index: number, updated: StaffMasterRecord) => void;
  onRemoveStaffRecord: (index: number) => void;
  onExportStaffExcel: () => void;
  onImportStaffExcel: (file: File) => void;
}

export function StaffDataView({
  staffDirectory,
  onAddStaffRecord,
  onUpdateStaffRecord,
  onRemoveStaffRecord,
  onExportStaffExcel,
  onImportStaffExcel,
}: StaffDataViewProps) {
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<StaffRole>('Sales Executive');
  const [query, setQuery] = useState('');
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    const added = onAddStaffRecord({
      id: newId.trim(),
      name: newName.trim(),
      role: newRole,
    });
    if (added) {
      setNewId('');
      setNewName('');
      setNewRole('Sales Executive');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportStaffExcel(file);
    }
  };

  const filtered = staffDirectory
    .map((record, index) => ({ record, index }))
    .filter(({ record }) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        record.id.toLowerCase().includes(q) ||
        record.name.toLowerCase().includes(q) ||
        record.role.toLowerCase().includes(q)
      );
    });

  return (
    <div className="space-y-6">
      <input
        ref={importInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Add Staff Master Record */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Add Staff Master Record
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Staff IDs added here automatically populate Staff Name and Role in Target &amp; Attendance Entry.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (importInputRef.current) {
                  importInputRef.current.value = '';
                  importInputRef.current.click();
                }
              }}
              className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-indigo-700" />
              <span>Import Excel (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={onExportStaffExcel}
              className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              <span>Export Excel (.xlsx)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            value={newId}
            onChange={(e) => setNewId(e.target.value)}
            placeholder="Staff ID (e.g. S101)"
            className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white font-mono text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-700"
          />
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
            }}
            placeholder="Staff Name"
            className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-700"
          />
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as StaffRole)}
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
          >
            <option value="Sales Executive">Sales Executive</option>
            <option value="Manager">Manager</option>
            <option value="Tailor">Tailor</option>
          </select>
          <button
            type="button"
            onClick={handleAdd}
            className="h-10 px-4 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Staff</span>
          </button>
        </div>
      </section>

      {/* Staff Master Directory Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Staff Data Directory ({staffDirectory.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit Staff ID, Name, or Role inline · Use Excel Import/Export for bulk updates
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, name, or role..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-700"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6 text-left w-20">S.No</th>
                <th className="py-3 px-4 text-left w-40">Staff ID</th>
                <th className="py-3 px-4 text-left">Staff Name</th>
                <th className="py-3 px-4 text-left w-52">Staff Role</th>
                <th className="py-3 px-6 text-right w-32">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 px-6 text-center text-sm text-slate-500">
                    {staffDirectory.length === 0
                      ? 'No staff records added yet. Add a staff member above or import an Excel file (.xlsx).'
                      : `No staff records match "${query}".`}
                  </td>
                </tr>
              ) : (
                filtered.map(({ record, index }) => (
                  <tr key={`${record.id}-${index}`} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-6 font-mono text-xs font-semibold text-slate-500 tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="text"
                        aria-label={`Staff ${index + 1} ID`}
                        value={record.id}
                        onChange={(e) =>
                          onUpdateStaffRecord(index, { ...record, id: e.target.value })
                        }
                        className="w-32 h-9 px-2.5 rounded-lg border border-slate-300 bg-white font-mono text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-700"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="text"
                        aria-label={`Staff ${index + 1} Name`}
                        value={record.name}
                        onChange={(e) =>
                          onUpdateStaffRecord(index, { ...record, name: e.target.value })
                        }
                        className="w-full min-w-[200px] h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-700"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <select
                        aria-label={`Staff ${index + 1} Role`}
                        value={record.role}
                        onChange={(e) =>
                          onUpdateStaffRecord(index, {
                            ...record,
                            role: e.target.value as StaffRole,
                          })
                        }
                        className="w-44 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-700"
                      >
                        <option value="Sales Executive">Sales Executive</option>
                        <option value="Manager">Manager</option>
                        <option value="Tailor">Tailor</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onRemoveStaffRecord(index)}
                        className="h-8 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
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
    </div>
  );
}

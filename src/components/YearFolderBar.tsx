import { Folder, FolderOpen } from 'lucide-react';
import { getAvailableContentYears } from '../utils/schoolUtils';

interface YearFolderBarProps {
  folders: { year: string; count: number }[];
  totalCount: number;
  selectedYear: string; // 'all' or '2026'
  onSelectYear: (year: string) => void;
  label?: string;
  itemNoun?: string;
}

export function YearFolderBar({
  folders,
  totalCount,
  selectedYear,
  onSelectYear,
  label = 'Browse by Year Folder',
  itemNoun = 'item',
}: YearFolderBarProps) {
  if (folders.length === 0) return null;

  const formatCount = (n: number) => `${n} ${itemNoun}${n === 1 ? '' : 's'}`;

  return (
    <div className="space-y-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A712C] flex items-center gap-1.5">
        <Folder className="w-3.5 h-3.5" aria-hidden="true" />
        {label}
      </p>
      <div className="flex flex-wrap gap-2.5" role="group" aria-label={label}>
        <button
          type="button"
          onClick={() => onSelectYear('all')}
          className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
            selectedYear === 'all'
              ? 'bg-[#5E0E1D] border-[#5E0E1D] text-white'
              : 'bg-white border-[#DDD5C7] text-[#181412] hover:border-[#5E0E1D]/60'
          }`}
        >
          {selectedYear === 'all' ? (
            <FolderOpen className="w-4 h-4 text-[#E5C175] shrink-0" aria-hidden="true" />
          ) : (
            <Folder className="w-4 h-4 text-[#9A712C] shrink-0" aria-hidden="true" />
          )}
          <div className="leading-tight">
            <span className="block text-xs font-semibold">All Years</span>
            <span
              className={`block text-[10px] tabular-nums ${
                selectedYear === 'all' ? 'text-white/80' : 'text-[#554E48]'
              }`}
            >
              {formatCount(totalCount)}
            </span>
          </div>
        </button>

        {folders.map(({ year, count }) => {
          const isOpen = selectedYear === year;
          return (
            <button
              key={year}
              type="button"
              onClick={() => onSelectYear(year)}
              className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                isOpen
                  ? 'bg-[#5E0E1D] border-[#5E0E1D] text-white'
                  : 'bg-white border-[#DDD5C7] text-[#181412] hover:border-[#5E0E1D]/60'
              }`}
            >
              {isOpen ? (
                <FolderOpen className="w-4 h-4 text-[#E5C175] shrink-0" aria-hidden="true" />
              ) : (
                <Folder className="w-4 h-4 text-[#9A712C] shrink-0" aria-hidden="true" />
              )}
              <div className="leading-tight">
                <span className="block text-xs font-semibold tabular-nums">{year}</span>
                <span
                  className={`block text-[10px] tabular-nums ${
                    isOpen ? 'text-white/80' : 'text-[#554E48]'
                  }`}
                >
                  {formatCount(count)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface YearFolderSelectProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (year: string) => void;
  compact?: boolean;
}

export function YearFolderSelect({
  id,
  label = 'Year Folder',
  value,
  onChange,
  compact = false,
}: YearFolderSelectProps) {
  const years = getAvailableContentYears();
  return (
    <div className={compact ? 'inline-flex items-center gap-1.5' : 'space-y-1'}>
      {label && (
        <label
          htmlFor={id}
          className={
            compact
              ? 'text-[11px] font-medium text-[#554E48] flex items-center gap-1 whitespace-nowrap'
              : 'block text-xs font-semibold text-[#181412]'
          }
        >
          {compact && <Folder className="w-3 h-3 text-[#9A712C]" aria-hidden="true" />}
          {label}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={
          compact
            ? 'px-2 py-1 text-[11px] font-semibold bg-[#FCFBF8] border border-[#CFC6B8] rounded text-[#5E0E1D] tabular-nums cursor-pointer'
            : 'w-full px-3 py-2 text-sm bg-[#FCFBF8] border border-[#CFC6B8] rounded-md tabular-nums focus:bg-white focus:border-[#5E0E1D]'
        }
      >
        {years.map((year) => (
          <option key={year} value={year}>
            {compact ? year : `${year} Folder`}
          </option>
        ))}
      </select>
    </div>
  );
}

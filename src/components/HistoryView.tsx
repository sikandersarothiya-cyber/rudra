import { useMemo, useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ActivityEntry, DateRangePreset } from '../types/activity';
import { exportEntriesToCsv, filterActivities } from '../utils/analytics';
import { formatDisplayDate, formatFullDate, getTodayString } from '../utils/dateUtils';

interface HistoryViewProps {
  entries: ActivityEntry[];
  onOpenLogModal: () => void;
  onEditEntry: (entry: ActivityEntry) => void;
  onRequestDeleteEntry: (entry: ActivityEntry) => void;
  onRequestRestoreSample: () => void;
  onRequestClearAll: () => void;
}

export function HistoryView({
  entries,
  onOpenLogModal,
  onEditEntry,
  onRequestDeleteEntry,
  onRequestRestoreSample,
  onRequestClearAll,
}: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [datePreset, setDatePreset] = useState<DateRangePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const todayStr = getTodayString();

  const availableCategories = useMemo(() => {
    const unique = Array.from(new Set(entries.map((e) => e.activity.trim())));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const filtered = useMemo(
    () => filterActivities(entries, search, category, datePreset, customFrom, customTo, todayStr),
    [entries, search, category, datePreset, customFrom, customTo, todayStr]
  );

  const filteredTotalMinutes = useMemo(
    () => filtered.reduce((sum, e) => sum + e.minutes, 0),
    [filtered]
  );

  const hasActiveFilters =
    search.trim() !== '' ||
    category !== 'all' ||
    datePreset !== 'all' ||
    customFrom !== '' ||
    customTo !== '';

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setDatePreset('all');
    setCustomFrom('');
    setCustomTo('');
  };

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Activity History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing newest records first · Filter by activity, date range, or keyword
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={entries.length === 0}
            onClick={() => exportEntriesToCsv(filtered.length > 0 ? filtered : entries)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4 text-slate-500" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onRequestRestoreSample}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4 text-slate-500" />
            Load Sample Week
          </button>
          {entries.length > 0 && (
            <button
              type="button"
              onClick={onRequestClearAll}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-red-200 bg-white px-3.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search input */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search activity, note, or date..."
              aria-label="Search activities"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category filter */}
          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by activity category"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            >
              <option value="all">All categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Date range preset */}
          <div className="md:col-span-4">
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: '7d', label: '7 days' },
                  { id: '30d', label: '30 days' },
                  { id: 'custom', label: 'Custom' },
                ] as const
              ).map((preset) => {
                const active = datePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setDatePreset(preset.id)}
                    className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded-md px-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Custom date pickers */}
        {datePreset === 'custom' && (
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
            <div>
              <label htmlFor="filter-from" className="mb-1 block text-xs font-medium text-slate-600">
                From date
              </label>
              <input
                id="filter-from"
                type="date"
                value={customFrom}
                max={customTo || todayStr}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </div>
            <div>
              <label htmlFor="filter-to" className="mb-1 block text-xs font-medium text-slate-600">
                To date
              </label>
              <input
                id="filter-to"
                type="date"
                value={customTo}
                min={customFrom || undefined}
                max={todayStr}
                onChange={(e) => setCustomTo(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>
        )}

        {/* Filter summary bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-2">
            <span className="font-mono font-medium text-slate-800 tabular-nums">
              {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{filteredTotalMinutes} total min</span>
            {hasActiveFilters && (
              <>
                <span aria-hidden="true">·</span>
                <span>Filtered view</span>
              </>
            )}
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="cursor-pointer font-medium text-emerald-700 hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Results List / Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {entries.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-semibold text-slate-800">Your activity log is empty</p>
            <p className="mt-1 text-sm text-slate-500">
              Add a movement session or load the fictional sample week to explore the charts and alerts.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenLogModal}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Log First Activity
              </button>
              <button
                type="button"
                onClick={onRequestRestoreSample}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Load Sample Week
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-800">No entries match these filters</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your search term or widening the date range.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">Date</th>
                    <th className="px-4 py-3">Activity</th>
                    <th className="px-4 py-3">Note</th>
                    <th className="px-4 py-3 text-right">Minutes</th>
                    <th className="px-4 py-3 text-right">Energy</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((entry) => (
                    <tr
                      key={entry.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <div className="font-medium text-slate-900">
                          {formatDisplayDate(entry.date)}
                        </div>
                        <div className="font-mono text-xs text-slate-400 tabular-nums">
                          {entry.date}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                        {entry.activity}
                      </td>
                      <td className="max-w-[260px] truncate px-4 py-3.5 text-slate-500">
                        {entry.note || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                        {entry.minutes} min
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap">
                        {entry.energy} / 5
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditEntry(entry)}
                            aria-label={`Edit ${entry.activity} on ${entry.date}`}
                            className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDeleteEntry(entry)}
                            aria-label={`Delete ${entry.activity} on ${entry.date}`}
                            className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked rows */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {filtered.map((entry) => (
                <li key={entry.id} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900">{entry.activity}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span>{formatFullDate(entry.date)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Energy {entry.energy}/5</span>
                      </div>
                      {entry.note && (
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{entry.note}</p>
                      )}
                    </div>
                    <span className="shrink-0 font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                      {entry.minutes} min
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEditEntry(entry)}
                      className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDeleteEntry(entry)}
                      className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

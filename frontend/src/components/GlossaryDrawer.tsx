import React, { useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '../data/glossary';

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (entry) =>
        entry.term.toLowerCase().includes(q) ||
        entry.meaning.toLowerCase().includes(q) ||
        entry.indonesianHint.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
    );
  }, [query]);

  const categories = useMemo(() => {
    const map = new Map<string, typeof GLOSSARY_ENTRIES>();
    for (const item of filtered) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs no-print">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F2537] text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#0F2537]">Kamus Istilah</h2>
              <p className="text-xs text-slate-500">
                Penjelasan singkat istilah budidaya tambak
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            aria-label="Tutup glosarium"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-100 px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari istilah (misal: FFDR, B-EIA, SPF, DO, Ramsar)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F2537] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2537]/15"
            />
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-4">
          {categories.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Istilah &ldquo;{query}&rdquo; tidak ditemukan.
            </div>
          ) : (
            categories.map(([category, items]) => (
              <div key={category}>
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#0F2537]">
                  {category}
                </h3>
                <div className="space-y-2.5">
                  {items.map((item) => (
                    <div
                      key={item.term}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                    >
                      <div className="text-sm font-bold text-slate-900">{item.term}</div>
                      <p className="mt-1 text-xs font-medium text-[#0284C7]">
                        {item.indonesianHint}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};

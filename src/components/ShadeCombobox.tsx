import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { UNDERTONE_LABELS, type Shade } from '../utils/matcher';

interface ShadeComboboxProps {
  shades: Shade[];
  value: Shade | null;
  onChange: (shade: Shade) => void;
  label: string;
  placeholder?: string;
}

export function ShadeCombobox({
  shades,
  value,
  onChange,
  label,
  placeholder = 'Search brand, shade code or name (e.g. NC25, 128, Dawn)...',
}: ShadeComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return shades.slice(0, 40);
    const terms = q.split(/\s+/);
    return shades
      .filter((s) => {
        const hay = `${s.brand} ${s.shadeCode} ${s.shadeName} ${s.undertone} ${UNDERTONE_LABELS[s.undertone]} ${s.region}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, 45);
  }, [query, shades]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, open]);

  const handleSelect = (shade: Shade) => {
    onChange(shade);
    setQuery('');
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(filtered.length - 1, prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Enter' && filtered[highlightedIndex]) {
      e.preventDefault();
      handleSelect(filtered[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <label className="mb-1.5 block text-xs font-semibold text-[#4A453F]">
        {label}
      </label>

      {!open && value ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setTimeout(() => inputRef.current?.focus(), 10);
          }}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-[#DDD7CE] bg-white px-3.5 py-2.5 text-left transition-colors hover:border-[#ABA296] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C2D3E]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="h-8 w-8 shrink-0 rounded-lg border border-black/10"
              style={{ backgroundColor: value.hex }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-[#1A1816]">
                {value.brand} — {value.shadeName}
              </div>
              <div className="truncate text-xs text-[#6E6861]">
                {UNDERTONE_LABELS[value.undertone]} · {value.finish} ·{' '}
                <span className="font-mono">{value.hex}</span>
              </div>
            </div>
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 text-[#6E6861]" />
        </button>
      ) : (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6861]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={label}
            className="min-h-[52px] w-full rounded-xl border border-[#7C2D3E] bg-white pl-10 pr-10 text-sm text-[#1A1816] placeholder:text-[#8E877E] focus:outline-none focus:ring-2 focus:ring-[#7C2D3E]/20"
          />
          {(query || value) && (
            <button
              type="button"
              aria-label="Close search"
              onClick={() => {
                if (query) {
                  setQuery('');
                  inputRef.current?.focus();
                } else {
                  setOpen(false);
                }
              }}
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#6E6861] hover:bg-[#F4F2EE] hover:text-[#1A1816]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {open && (
        <ul
          role="listbox"
          className="absolute z-50 mt-1.5 max-h-72 w-full overflow-y-auto rounded-xl border border-[#DDD7CE] bg-white py-1.5 shadow-lg"
        >
          {filtered.length === 0 ? (
            <li className="px-4 py-3 text-sm text-[#6E6861]">
              No shades matched &ldquo;{query}&rdquo;. Try a code like NC25, 128, or 2W1.
            </li>
          ) : (
            filtered.map((shade, idx) => {
              const isSelected = value?.id === shade.id;
              const isActive = idx === highlightedIndex;
              return (
                <li key={shade.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(shade)}
                    className={`flex min-h-[46px] w-full items-center justify-between gap-3 px-3.5 py-2 text-left transition-colors ${
                      isActive ? 'bg-[#F4F2EE]' : 'hover:bg-[#FAF9F7]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-7 w-7 shrink-0 rounded-md border border-black/10"
                        style={{ backgroundColor: shade.hex }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#1A1816]">
                          {shade.brand} · <span className="font-semibold">{shade.shadeName}</span>
                        </p>
                        <p className="truncate text-xs text-[#6E6861]">
                          {UNDERTONE_LABELS[shade.undertone]} · {shade.type} · Depth {shade.depth}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#7B746C]">
                      {shade.hex}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

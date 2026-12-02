"use client";
import { useState, useMemo } from "react";
import { Search, X, Eye, Trash2, Cloud, CloudOff } from "lucide-react";

export default function HistoryModal({ records, onSelect, onDelete, onClose }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        (r.doc_number || "").toLowerCase().includes(q) ||
        (r.customer_phone || "").toLowerCase().includes(q) ||
        (r.customer_name || "").toLowerCase().includes(q) ||
        (r.serial_numbers_text || "").toLowerCase().includes(q) ||
        (r.letter_subject || "").toLowerCase().includes(q)
    );
  }, [records, query]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-black text-slate-900">
            Saved History & Search ({records.length})
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              autoFocus
              placeholder="Search by Invoice No (VT-/VL-/VE-), Phone, Customer, or Serial Number (S/N)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-4 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No matching records found.
            </p>
          ) : (
            filtered.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 hover:bg-slate-50"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                      {rec.doc_number}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {rec.doc_type} • {rec.doc_date}
                    </span>
                    {rec.synced ? (
                      <Cloud className="h-3.5 w-3.5 text-emerald-600" title="Synced" />
                    ) : (
                      <CloudOff className="h-3.5 w-3.5 text-amber-600" title="Local Only" />
                    )}
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {rec.record_type === "letterhead"
                      ? rec.letter_subject || "Official Letter"
                      : `${rec.customer_name || "Unnamed"} (${rec.customer_phone || "No Phone"})`}
                  </p>
                  {rec.serial_numbers_text && (
                    <p className="text-xs font-mono text-blue-700">
                      S/N: {rec.serial_numbers_text}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {rec.record_type !== "letterhead" && (
                    <span className="text-sm font-black text-slate-900 mr-2">
                      ৳{Number(rec.grand_total || 0).toLocaleString()}
                    </span>
                  )}
                  <button
                    onClick={() => onSelect(rec)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Eye className="h-3.5 w-3.5" /> View / Print
                  </button>
                  <button
                    onClick={() => onDelete(rec.id)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

"use client";
import { useState, useEffect, useCallback } from "react";
import { BRANDS, generateDocNumber } from "@/lib/brands";
import {
  getAllLocalRecords,
  saveLocalRecord,
  deleteLocalRecord,
  syncWithCloudflareD1,
  exportRecordsAsJSON,
  exportRecordsAsCSV,
} from "@/lib/localDb";
import InvoiceEditor from "./components/InvoiceEditor";
import LetterheadEditor from "./components/LetterheadEditor";
import HistoryModal from "./components/HistoryModal";
import {
  History,
  RefreshCw,
  Download,
  Cloud,
  CloudOff,
} from "lucide-react";

export default function DashboardPage() {
  const [records, setRecords] = useState([]);
  const [activeBrand, setActiveBrand] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [showHistory, setShowHistory] = useState(false);

  const [isOnline, setIsOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const pendingCount = records.filter((r) => !r.synced).length;

  const refreshLocal = useCallback(async () => {
    const all = await getAllLocalRecords();
    setRecords(all);
  }, []);

  const runSync = useCallback(async () => {
    setSyncing(true);
    await syncWithCloudflareD1();
    await refreshLocal();
    setSyncing(false);
  }, [refreshLocal]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    setIsOnline(navigator.onLine);
    refreshLocal().then(() => {
      if (navigator.onLine) runSync();
    });

    const handleOnline = () => {
      setIsOnline(true);
      runSync();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [refreshLocal, runSync]);

  const handleSaveRecord = async (record) => {
    await saveLocalRecord(record);
    await refreshLocal();
    if (navigator.onLine) {
      runSync();
    }
  };

  const handleDeleteRecord = async (id) => {
    if (!confirm("Are you sure you want to delete this record?")) return;
    await deleteLocalRecord(id);
    if (navigator.onLine) {
      fetch(`/api/records?id=${id}`, { method: "DELETE" }).catch(() => {});
    }
    await refreshLocal();
  };

  if (activeBrand === "LETTERHEAD") {
    return (
      <LetterheadEditor
        initialRecord={editingRecord}
        docNumberDefault={generateDocNumber("LETTERHEAD", records)}
        onSave={handleSaveRecord}
        onBack={() => {
          setActiveBrand(null);
          setEditingRecord(null);
        }}
      />
    );
  }

  if (activeBrand) {
    return (
      <InvoiceEditor
        brandKey={activeBrand}
        initialRecord={editingRecord}
        docNumberDefault={generateDocNumber(activeBrand, records)}
        onSave={handleSaveRecord}
        onBack={() => {
          setActiveBrand(null);
          setEditingRecord(null);
        }}
      />
    );
  }

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <img
              src="/logo-ve.png"
              alt="Variora Enterprise"
              className="h-16 w-auto object-contain"
              onError={(e) => {
                if (!e.currentTarget.dataset.fallback) {
                  e.currentTarget.dataset.fallback = "1";
                  e.currentTarget.src = "/logo.png";
                } else {
                  e.currentTarget.style.display = "none";
                }
              }}
            />
            <div>
              <h1 className="text-xl font-black text-slate-900">
                VARIORA ENTERPRISE
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Offline-First Memo, Quotation, Challan & Letterhead Suite
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                !isOnline
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : pendingCount > 0
                  ? "border-blue-300 bg-blue-50 text-blue-800"
                  : "border-emerald-300 bg-emerald-50 text-emerald-800"
              }`}
            >
              {isOnline ? (
                <Cloud className="h-3.5 w-3.5" />
              ) : (
                <CloudOff className="h-3.5 w-3.5" />
              )}
              {!isOnline
                ? "Offline - Saved Locally"
                : pendingCount > 0
                ? `${pendingCount} Pending Sync`
                : "Synced with Cloud"}
            </span>

            <button
              onClick={runSync}
              disabled={!isOnline || syncing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
              Sync Now
            </button>

            <button
              onClick={() => setShowHistory(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              <History className="h-3.5 w-3.5" /> Saved History ({records.length})
            </button>
          </div>
        </header>

        <section className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {Object.values(BRANDS).map((b) => (
            <button
              key={b.key}
              onClick={() => {
                setEditingRecord(null);
                setActiveBrand(b.key);
              }}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-16 items-center justify-start">
                  <img
                    src={b.logo}
                    alt={b.name}
                    className="h-16 w-auto object-contain"
                    onError={(e) => {
                      if (!e.currentTarget.dataset.fallback) {
                        e.currentTarget.dataset.fallback = "1";
                        e.currentTarget.src = "/logo.png";
                      } else {
                        e.currentTarget.style.display = "none";
                      }
                    }}
                  />
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${b.badgeBg}`}
                >
                  Prefix: {b.prefix}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-black text-slate-900">
                {b.name}
              </h2>
              <p className="text-xs font-semibold text-amber-700">
                {b.subline}
              </p>
              <p className="mt-2 text-sm text-slate-600">{b.description}</p>
            </button>
          ))}
        </section>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4">
          <p className="text-xs text-slate-500">
            All records are saved locally in IndexedDB first and automatically synced to Cloudflare D1 when online.
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportRecordsAsJSON(records)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export JSON
            </button>
            <button
              onClick={() => exportRecordsAsCSV(records)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </div>
        </footer>
      </div>

      {showHistory && (
        <HistoryModal
          records={records}
          onClose={() => setShowHistory(false)}
          onDelete={handleDeleteRecord}
          onSelect={(rec) => {
            setEditingRecord(rec);
            setActiveBrand(rec.brand);
            setShowHistory(false);
          }}
        />
      )}
    </main>
  );
}

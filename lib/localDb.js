const DB_NAME = "VarioraMemoOfflineDB";
const STORE_NAME = "records";
const DB_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject("No window");
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllLocalRecords() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const sorted = (req.result || []).sort(
        (a, b) => new Date(b.updated_at) - new Date(a.updated_at)
      );
      resolve(sorted);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalRecord(record) {
  const db = await openDB();
  const serials = (record.items || [])
    .map((i) => i.serial || "")
    .filter(Boolean)
    .join(" ");

  const payload = {
    ...record,
    serial_numbers_text: serials,
    updated_at: new Date().toISOString(),
    created_at: record.created_at || new Date().toISOString(),
    synced: false,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(payload);
    tx.oncomplete = () => resolve(payload);
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteLocalRecord(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function syncWithCloudflareD1() {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return { ok: false, reason: "offline" };
  }
  const localRecords = await getAllLocalRecords();
  const unsynced = localRecords.filter((r) => !r.synced);

  try {
    if (unsynced.length > 0) {
      const pushRes = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ records: unsynced }),
      });
      if (!pushRes.ok) return { ok: false, reason: "push_failed" };

      const db = await openDB();
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      unsynced.forEach((r) => store.put({ ...r, synced: true }));
    }

    const pullRes = await fetch("/api/records", { cache: "no-store" });
    if (pullRes.ok) {
      const data = await pullRes.json();
      if (data.ok && Array.isArray(data.records) && data.records.length > 0) {
        const db = await openDB();
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        for (const cloudRec of data.records) {
          store.put({ ...cloudRec, synced: true });
        }
      }
    }
    return { ok: true, pushed: unsynced.length };
  } catch {
    return { ok: false, reason: "network_error" };
  }
}

export function exportRecordsAsJSON(records) {
  const blob = new Blob([JSON.stringify(records, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `variora-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportRecordsAsCSV(records) {
  const headers = [
    "Doc Number",
    "Brand",
    "Type",
    "Date",
    "Customer Name",
    "Phone",
    "Serial Numbers",
    "Grand Total",
    "Advance",
    "Due",
    "Synced",
  ];
  const rows = records.map((r) => [
    r.doc_number,
    r.brand,
    r.doc_type,
    r.doc_date,
    `"${(r.customer_name || "").replace(/"/g, '""')}"`,
    r.customer_phone,
    `"${(r.serial_numbers_text || "").replace(/"/g, '""')}"`,
    r.grand_total,
    r.advance_paid,
    r.due_amount,
    r.synced ? "Yes" : "No",
  ]);
  const csv = [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `variora-backup-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

"use client";
import { useState, useMemo } from "react";
import { BRANDS, COMPANY_INFO } from "@/lib/brands";
import { ArrowLeft, Plus, Trash2, Printer, Save } from "lucide-react";

function numberToWords(num) {
  const numeric = Number(num) || 0;
  const taka = Math.floor(numeric);
  const paisa = Math.round((numeric - taka) * 100);

  if (taka === 0 && paisa === 0) return "Taka Zero Only";

  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
  const teens = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  function convertLessThanThousand(n) {
    let str = "";
    if (n >= 100) {
      str += ones[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + " ";
      n %= 10;
    } else if (n >= 10) {
      str += teens[n - 10] + " ";
      return str.trim();
    }
    if (n > 0) {
      str += ones[n] + " ";
    }
    return str.trim();
  }

  function convertNumber(n) {
    if (n === 0) return "";
    let result = "";
    if (n >= 10000000) {
      result += convertLessThanThousand(Math.floor(n / 10000000)) + " Crore ";
      n %= 10000000;
    }
    if (n >= 100000) {
      result += convertLessThanThousand(Math.floor(n / 100000)) + " Lakh ";
      n %= 100000;
    }
    if (n >= 1000) {
      result += convertLessThanThousand(Math.floor(n / 1000)) + " Thousand ";
      n %= 1000;
    }
    if (n > 0) {
      result += convertLessThanThousand(n);
    }
    return result.trim();
  }

  const takaWords = convertNumber(taka);
  const paisaWords = convertNumber(paisa);

  if (taka > 0 && paisa > 0) {
    return "Taka " + takaWords + " and " + paisaWords + " Paisa Only";
  } else if (taka > 0) {
    return "Taka " + takaWords + " Only";
  } else {
    return paisaWords + " Paisa Only";
  }
}

export default function InvoiceEditor({
  brandKey,
  initialRecord,
  docNumberDefault,
  onSave,
  onBack,
}) {
  const brand = BRANDS[brandKey];
  const [paperSize, setPaperSize] = useState("A4");

  const [docType, setDocType] = useState(
    initialRecord?.doc_type || brand.docTypes[0]
  );
  const [docNumber, setDocNumber] = useState(
    initialRecord?.doc_number || docNumberDefault
  );
  const [docDate, setDocDate] = useState(
    initialRecord?.doc_date || new Date().toISOString().slice(0, 10)
  );
  const [paymentMethod, setPaymentMethod] = useState(
    initialRecord?.payment_method || "Cash"
  );
  const [customerName, setCustomerName] = useState(
    initialRecord?.customer_name || ""
  );
  const [customerPhone, setCustomerPhone] = useState(
    initialRecord?.customer_phone || ""
  );
  const [customerAddress, setCustomerAddress] = useState(
    initialRecord?.customer_address || ""
  );
  const [items, setItems] = useState(
    initialRecord?.items?.length
      ? initialRecord.items
      : [{ name: "", serial: "", warranty: "", qty: 1, price: 0 }]
  );
  const [notes, setNotes] = useState(
    initialRecord?.notes ?? brand.defaultTerms
  );
  const [saving, setSaving] = useState(false);

  const isChallan = docType === "Challan";

  const grandTotal = useMemo(() => {
    return items.reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
      0
    );
  }, [items]);

  const updateItem = (idx, field, val) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const addItem = () =>
    setItems((prev) => [
      ...prev,
      { name: "", serial: "", warranty: "", qty: 1, price: 0 },
    ]);

  const removeItem = (idx) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (shouldPrint = false) => {
    setSaving(true);
    const record = {
      id: initialRecord?.id || crypto.randomUUID(),
      record_type: "invoice",
      brand: brandKey,
      doc_type: docType,
      doc_number: docNumber,
      doc_date: docDate,
      payment_method: paymentMethod,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_address: customerAddress,
      items,
      subtotal: grandTotal,
      discount: 0,
      delivery_charge: 0,
      advance_paid: 0,
      grand_total: grandTotal,
      due_amount: 0,
      notes,
      created_at: initialRecord?.created_at,
    };
    await onSave(record);
    setSaving(false);
    if (shouldPrint) {
      setTimeout(() => window.print(), 150);
    }
  };

  return (
    <div className="min-h-screen pb-12">
      <style>{`
        .print-only-block,
        .print-only-inline {
          display: none;
        }

        @media print {
          @page {
            margin: 8mm;
          }

          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .no-print,
          .screen-only-box,
          input,
          textarea,
          select {
            display: none !important;
          }

          .print-only-block {
            display: block !important;
          }

          .print-only-inline {
            display: inline !important;
          }

          .invoice-sheet {
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            border: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            padding: 4mm !important;
            width: 100% !important;
            max-width: 100% !important;
            min-height: 274mm !important;
          }

          .invoice-sheet.is-a5 {
            min-height: 190mm !important;
          }

          .customer-box {
            border: 1px solid #e2e8f0 !important;
            background-color: #f8fafc !important;
            border-radius: 12px !important;
            padding: 12px 14px !important;
          }

          .total-box {
            border: 1px solid #e2e8f0 !important;
            background-color: #f8fafc !important;
            border-radius: 12px !important;
            padding: 10px 16px !important;
            max-width: 340px !important;
          }

          .invoice-table {
            border: 1px solid #e2e8f0 !important;
            border-radius: 8px !important;
            overflow: hidden !important;
          }

          .invoice-table th {
            background-color: #e2e8f0 !important;
            color: #0f172a !important;
            border-top: 1px solid #cbd5e1 !important;
            border-bottom: 1px solid #94a3b8 !important;
          }

          .invoice-table td {
            border-bottom: 1px solid #e2e8f0 !important;
            vertical-align: top !important;
          }

          .bottom-section {
            margin-top: auto !important;
            padding-top: 12px !important;
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>

      <div className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {brand.docTypes.length > 1 && (
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-800"
              >
                {brand.docTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            )}

            <div className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 text-xs font-bold">
              {["A4", "A5"].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPaperSize(sz)}
                  className={`rounded-md px-2.5 py-1 ${
                    paperSize === sz
                      ? "bg-slate-900 text-white"
                      : "text-slate-600"
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <button
              onClick={() => handleSave(false)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save"}
            </button>

            <button
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" /> Print / PDF
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-6 px-3">
        <div
          className={`invoice-sheet mx-auto flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm ${
            paperSize === "A5"
              ? "is-a5 max-w-[148mm] min-h-[190mm] print-sheet-a5"
              : "max-w-[210mm] min-h-[265mm] print-sheet-a4"
          }`}
        >
          {/* Top Section: Header, Customer & Items */}
          <div>
            <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="h-16 w-auto max-w-[90px] shrink-0 object-contain"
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
                  <h1 className="text-xl font-black tracking-tight text-slate-900">
                    {brand.name}
                  </h1>
                  {brand.tagline && (
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                      {brand.tagline}
                    </p>
                  )}
                  <p className={`text-xs ${brand.key === "VT" ? "italic" : ""} ${brand.tagline ? "font-medium text-slate-600" : "font-bold uppercase tracking-wider text-amber-700"}`}>
                    {brand.subline}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600">
                    {brand.address || COMPANY_INFO.address.replace(/^Flat No\.?\s*302,\s*/i, "")} | <span className="whitespace-nowrap">{COMPANY_INFO.phone}</span>
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span className="inline-block rounded-md bg-slate-900 px-3 py-1 text-xs font-black uppercase tracking-widest text-white">
                  {docType}
                </span>
                <div className="mt-2 space-y-1 text-xs">
                  <div className="flex items-center justify-end gap-1">
                    <span className="font-semibold text-slate-500">No:</span>
                    <input
                      value={docNumber}
                      onChange={(e) => setDocNumber(e.target.value)}
                      className="w-32 rounded border border-slate-200 px-1.5 py-0.5 text-right font-bold text-slate-900"
                    />
                    <span className="print-only-inline font-bold text-slate-900">
                      {docNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1">
                    <span className="font-semibold text-slate-500">Date:</span>
                    <input
                      type="date"
                      value={docDate}
                      onChange={(e) => setDocDate(e.target.value)}
                      className="rounded border border-slate-200 px-1.5 py-0.5 text-right font-semibold text-slate-800"
                    />
                    <span className="print-only-inline font-semibold text-slate-800">
                      {docDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1">
                    <span className="font-semibold text-slate-500">Payment Method:</span>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-right font-semibold text-slate-800"
                    >
                      <option value="Cash">Cash</option>
                      <option value="Bank">Bank</option>
                      <option value="bKash">bKash</option>
                    </select>
                    <span className="print-only-inline font-semibold text-slate-800">
                      {paymentMethod}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="customer-box mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Customer Details
              </p>

              {/* Screen Inputs */}
              <div className="screen-only-box grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  placeholder="Customer / Company Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold"
                />
                <input
                  placeholder="Phone Number (01XXXXXXXXX)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold"
                />
                <input
                  placeholder="Full Delivery / Billing Address"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm"
                />
              </div>

              {/* Print Plain Text Inside Same Styled Box */}
              <div className="print-only-block space-y-1 text-xs text-slate-800">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  {customerName && (
                    <p className="text-sm font-bold text-slate-900">{customerName}</p>
                  )}
                  {customerPhone && (
                    <p className="font-bold text-slate-900">Phone: {customerPhone}</p>
                  )}
                </div>
                {customerAddress && (
                  <p className="font-bold text-slate-900">Address: {customerAddress}</p>
                )}
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="invoice-table w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="rounded-tl-lg px-2.5 py-2 w-8">#</th>
                    <th className="px-2.5 py-2">Item Description</th>
                    {brand.hasSerialWarranty && (
                      <>
                        <th className="px-2 py-2 w-28">Serial (S/N)</th>
                        <th className="px-2 py-2 w-24">Warranty</th>
                      </>
                    )}
                    <th className={`px-2 py-2 w-14 text-center ${isChallan ? "rounded-tr-lg" : ""}`}>
                      Qty
                    </th>
                    {!isChallan && (
                      <>
                        <th className="px-2 py-2 w-24 text-right">Unit Price (BDT)</th>
                        <th className="rounded-tr-lg px-2.5 py-2 w-24 text-right">
                          Total (BDT)
                        </th>
                      </>
                    )}
                    <th className="no-print w-8 px-1 py-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 border-b border-slate-200">
                  {items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-2.5 py-2 font-semibold text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="px-2.5 py-2">
                        <input
                          placeholder="Product name & model"
                          value={item.name}
                          onChange={(e) => updateItem(idx, "name", e.target.value)}
                          className="w-full rounded border border-slate-200 px-2 py-1 text-xs sm:text-sm font-medium"
                        />
                        <span className="print-only-block whitespace-normal break-words text-xs sm:text-sm font-medium text-slate-900">
                          {item.name}
                        </span>
                      </td>
                      {brand.hasSerialWarranty && (
                        <>
                          <td className="px-2 py-2">
                            <input
                              placeholder="S/N"
                              value={item.serial}
                              onChange={(e) =>
                                updateItem(idx, "serial", e.target.value)
                              }
                              className="w-full rounded border border-slate-200 px-1.5 py-1 text-xs font-mono"
                            />
                            <span className="print-only-block whitespace-normal break-all text-xs font-mono text-slate-800">
                              {item.serial}
                            </span>
                          </td>
                          <td className="px-2 py-2">
                            <input
                              placeholder="e.g. 1 Year"
                              value={item.warranty}
                              onChange={(e) =>
                                updateItem(idx, "warranty", e.target.value)
                              }
                              className="w-full rounded border border-slate-200 px-1.5 py-1 text-xs"
                            />
                            <span className="print-only-block whitespace-normal text-xs text-slate-800">
                              {item.warranty}
                            </span>
                          </td>
                        </>
                      )}
                      <td className="px-2 py-2 text-center">
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) => updateItem(idx, "qty", e.target.value)}
                          className="w-12 rounded border border-slate-200 px-1 py-1 text-center text-xs sm:text-sm font-semibold"
                        />
                        <span className="print-only-inline text-xs sm:text-sm font-semibold text-slate-900">
                          {item.qty}
                        </span>
                      </td>
                      {!isChallan && (
                        <>
                          <td className="px-2 py-2 text-right">
                            <input
                              type="number"
                              min="0"
                              value={item.price}
                              onChange={(e) =>
                                updateItem(idx, "price", e.target.value)
                              }
                              className="w-20 rounded border border-slate-200 px-1.5 py-1 text-right text-xs sm:text-sm"
                            />
                            <span className="print-only-inline text-xs sm:text-sm text-slate-900">
                              {Number(item.price || 0).toLocaleString()}
                            </span>
                          </td>
                          <td className="px-2.5 py-2 text-right font-bold text-slate-900">
                            ৳{(Number(item.qty) * Number(item.price)).toLocaleString()}
                          </td>
                        </>
                      )}
                      <td className="no-print px-1 py-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <button
                type="button"
                onClick={addItem}
                className="no-print mt-2 inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>
          </div>

          {/* Bottom Anchored Section: Grand Total + Terms & Signatures */}
          <div className="bottom-section mt-8">
            {!isChallan && (
              <div className="mb-3 flex justify-end">
                <div className="total-box w-full max-w-xs rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                  <div className="flex items-center justify-between text-base font-black text-slate-900">
                    <span>Grand Total:</span>
                    <span>৳{grandTotal.toLocaleString()}</span>
                  </div>
                  <div className="mt-1.5 text-right text-xs font-medium text-slate-700">
                    <span className="font-semibold text-slate-900">In Words:</span>{" "}
                    <span>{numberToWords(grandTotal)}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200">
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-500">
                  Terms & Conditions:
                </p>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-200 p-1.5 text-[11px] leading-relaxed text-slate-600"
                />
                {notes && (
                  <p className="print-only-block mt-1 whitespace-pre-line text-[11px] leading-relaxed text-slate-700">
                    {notes}
                  </p>
                )}
              </div>

              <div className="mt-10 flex items-end justify-between text-xs font-bold text-slate-700">
                <div className="w-40 border-t border-slate-400 pt-1.5 text-center">
                  Customer Signature
                </div>
                <div className="w-44 border-t border-slate-400 pt-1.5 text-center">
                  Authorized Signature
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
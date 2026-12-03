"use client";
import { useState, useRef, useMemo, useEffect } from "react";
import { BRANDS, COMPANY_INFO } from "@/lib/brands";
import {
  ArrowLeft,
  Printer,
  Save,
  Stamp,
  FileText,
  Bold,
  Italic,
  Underline,
  List,
  Plus,
  Trash2,
  TableProperties,
} from "lucide-react";

function numberToWords(num) {
  const numeric = Number(num) || 0;
  const taka = Math.floor(numeric);
  const paisa = Math.round((numeric - taka) * 100);
  if (taka === 0 && paisa === 0) return "Taka Zero Only";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  ];
  const teens = [
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen",
    "Sixteen", "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
  ];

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

const LETTER_TEMPLATES = {
  general: {
    mode: "letter",
    label: "General Official Letter",
    subject: "Subject regarding ...",
    body: "Dear Sir/Madam,<br><br>With due respect, we would like to inform you that ...<br><br>We look forward to your kind cooperation and a positive response.<br><br>Sincerely,",
  },
  authorization: {
    mode: "letter",
    label: "Authorization / NOC Letter",
    subject: "Letter of Authorization",
    body: "To Whom It May Concern,<br><br>This is to certify and authorize <b>Mr./Ms. [Name]</b>, bearing NID/ID No. <b>[Number]</b>, to represent <b>Variora Enterprise</b> for the purpose of [Purpose/Delivery/Documentation].<br><br>Any assistance extended to him/her in this regard will be highly appreciated.<br><br>Sincerely,",
  },
  quotation: {
    mode: "quotation",
    label: "Commercial Price Quotation",
    subject: "Quotation for Supply of IT Hardware & Accessories",
    body: "Dear Sir/Madam,<br><br>In reference to your inquiry, <b>Variora Enterprise</b> is pleased to submit our competitive price quotation for the following items:",
  },
};

export default function LetterheadEditor({
  initialRecord,
  docNumberDefault,
  onSave,
  onBack,
}) {
  const [editorMode, setEditorMode] = useState(
    initialRecord?.doc_type === "Quotation" ? "quotation" : "letter"
  );
  const [refNo, setRefNo] = useState(
    initialRecord?.doc_number || docNumberDefault
  );
  const [docDate, setDocDate] = useState(
    initialRecord?.doc_date || new Date().toISOString().slice(0, 10)
  );
  const [recipient, setRecipient] = useState(
    initialRecord?.customer_name || ""
  );
  const [subject, setSubject] = useState(
    initialRecord?.letter_subject || ""
  );
  const [bodyHtml, setBodyHtml] = useState(
    initialRecord?.letter_body || LETTER_TEMPLATES.general.body
  );
  const [items, setItems] = useState(
    initialRecord?.items?.length
      ? initialRecord.items
      : [{ description: "", qty: 1, price: 0 }]
  );
  const [closingNote, setClosingNote] = useState(
    initialRecord?.notes ||
      "Terms & Validity: Prices are valid for 7 days. Delivery within 2-3 working days upon work order.\n\nSincerely,"
  );
  const [showWatermark, setShowWatermark] = useState(true);
  const [saving, setSaving] = useState(false);

  const editorRef = useRef(null);
  const isInitialized = useRef(false);

  // শুধু প্রথমবার লোড হওয়ার সময় এডিটরে লেখা বসাবে, যাতে টাইপ করার সময় কার্সর না লাফায়
  useEffect(() => {
    if (editorRef.current && !isInitialized.current) {
      editorRef.current.innerHTML = bodyHtml;
      isInitialized.current = true;
    }
  }, [bodyHtml]);

  const grandTotal = useMemo(() => {
    return items.reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
      0
    );
  }, [items]);

  const applyFormat = (command) => {
    document.execCommand(command, false, null);
    if (editorRef.current) {
      setBodyHtml(editorRef.current.innerHTML);
    }
  };

  const applyTemplate = (key) => {
    const tpl = LETTER_TEMPLATES[key];
    if (!tpl) return;
    setEditorMode(tpl.mode);
    setSubject(tpl.subject);
    setBodyHtml(tpl.body);
    if (editorRef.current) {
      editorRef.current.innerHTML = tpl.body;
    }
  };

  const updateItem = (idx, field, val) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { description: "", qty: 1, price: 0 }]);
  };

  const removeItem = (idx) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (shouldPrint = false) => {
    setSaving(true);
    const currentHtml = editorRef.current ? editorRef.current.innerHTML : bodyHtml;
    const isQuotation = editorMode === "quotation";

    await onSave({
      id: initialRecord?.id || crypto.randomUUID(),
      record_type: "letterhead",
      brand: "LETTERHEAD",
      doc_type: isQuotation ? "Quotation" : "Letterhead",
      doc_number: refNo,
      doc_date: docDate,
      customer_name: recipient,
      letter_subject: subject,
      letter_body: currentHtml,
      items: isQuotation ? items : [],
      grand_total: isQuotation ? grandTotal : 0,
      notes: isQuotation ? closingNote : "",
      created_at: initialRecord?.created_at,
    });
    setSaving(false);
    if (shouldPrint) setTimeout(() => window.print(), 150);
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Interactive Toolbar (Hidden on Print) */}
      <div className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switcher: Letter vs Quotation */}
            <div className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setEditorMode("letter")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                  editorMode === "letter"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="h-3.5 w-3.5" /> Letter
              </button>
              <button
                type="button"
                onClick={() => setEditorMode("quotation")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                  editorMode === "quotation"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <TableProperties className="h-3.5 w-3.5" /> Quotation
              </button>
            </div>

            {/* Templates */}
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
              <select
                defaultValue=""
                onChange={(e) => applyTemplate(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 focus:outline-none"
              >
                <option value="" disabled>
                  Templates...
                </option>
                {Object.entries(LETTER_TEMPLATES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Watermark Toggle */}
            <button
              type="button"
              onClick={() => setShowWatermark((w) => !w)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                showWatermark
                  ? "border-amber-300 bg-amber-50 text-amber-900"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              <Stamp className="h-3.5 w-3.5" />
              {showWatermark ? "Watermark: ON" : "Watermark: OFF"}
            </button>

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
              <Printer className="h-4 w-4" /> Print A4 / PDF
            </button>
          </div>
        </div>
      </div>

      {/* A4 Official Letterhead / Quotation Sheet */}
      <div className="mx-auto mt-6 px-3">
        <div className="print-sheet-a4 relative mx-auto flex min-h-[270mm] max-w-[210mm] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Top Executive Decorative Border Bar */}
          <div className="w-full">
            <div className="flex h-2.5 w-full">
              <div className="w-2/3 bg-slate-900" />
              <div className="w-1/3 bg-amber-600" />
            </div>
            <div className="h-[2px] w-full bg-amber-200" />
          </div>

          {/* Subtle Center Page Watermark */}
          {showWatermark && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
            >
              <div className="flex flex-col items-center opacity-[0.055]">
                <img
                  src={BRANDS.LETTERHEAD.logo}
                  alt=""
                  className="h-72 w-72 object-contain grayscale"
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
            </div>
          )}

          {/* Main Sheet Content */}
          <div className="relative z-10 flex-1 px-8 py-6 sm:px-11 sm:py-7">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-900 pb-3.5">
              <div className="flex items-center gap-4">
                <img
                  src={BRANDS.LETTERHEAD.logo}
                  alt="Variora Enterprise"
                  className="h-20 w-auto object-contain -my-2"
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
                  <h1 className="text-2xl font-black tracking-wider text-slate-900">
                    {COMPANY_INFO.parentName}
                  </h1>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700 mt-0.5">
                    {COMPANY_INFO.tagline}
                  </p>
                </div>
              </div>

              <div className="hidden sm:block text-right text-[11px] leading-4 text-slate-500 font-medium">
                <p>{COMPANY_INFO.phone}</p>
                <p>{COMPANY_INFO.email}</p>
                <p>{COMPANY_INFO.website}</p>
              </div>
            </div>

            {/* Ref & Date Strip */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50/90 px-3.5 py-1.5 border border-slate-200/80 text-xs sm:text-sm font-semibold text-slate-700">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Ref:</span>
                <input
                  value={refNo}
                  onChange={(e) => setRefNo(e.target.value)}
                  className="w-40 rounded border border-slate-200 bg-white px-2 py-0.5 font-bold text-slate-900"
                />
              </div>

              {editorMode === "quotation" && (
                <span className="rounded bg-slate-900 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-widest text-white">
                  QUOTATION
                </span>
              )}

              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Date:</span>
                <input
                  type="date"
                  value={docDate}
                  onChange={(e) => setDocDate(e.target.value)}
                  className="rounded border border-slate-200 bg-white px-2 py-0.5 font-bold text-slate-900"
                />
              </div>
            </div>

            {/* Recipient & Subject */}
            <div className="mt-4 space-y-2.5">
              <textarea
                rows={3}
                placeholder={"To,\nThe Manager / Concerned Authority\nOrganization Name & Address"}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full rounded-lg border border-slate-200/90 bg-transparent p-2 text-sm leading-snug text-slate-800"
              />
              <div className="flex items-center gap-2 border-l-4 border-amber-600 pl-2.5">
                <span className="text-sm font-black text-slate-900">Subject:</span>
                <input
                  placeholder="Enter subject..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200/90 bg-transparent px-2 py-1 text-sm font-bold text-slate-900"
                />
              </div>
            </div>

            {/* Rich Text Formatting Mini Toolbar (Hidden on Print) */}
            <div className="no-print mt-3.5 flex items-center gap-1 rounded-t-lg border border-b-0 border-slate-200 bg-slate-50 px-2 py-1">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyFormat("bold");
                }}
                title="Bold"
                className="rounded p-1 text-slate-700 hover:bg-slate-200"
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyFormat("italic");
                }}
                title="Italic"
                className="rounded p-1 text-slate-700 hover:bg-slate-200"
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyFormat("underline");
                }}
                title="Underline"
                className="rounded p-1 text-slate-700 hover:bg-slate-200"
              >
                <Underline className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyFormat("insertUnorderedList");
                }}
                title="Bullet List"
                className="rounded p-1 text-slate-700 hover:bg-slate-200"
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <span className="ml-2 text-[10px] font-medium text-slate-400">
                Select text to format (Bold, Italic, Bullet)
              </span>
            </div>

            {/* Rich Text Body Editor (Fixed Cursor Jump) */}
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={(e) => setBodyHtml(e.currentTarget.innerHTML)}
              className={`rich-editor-area w-full rounded-b-lg border border-slate-200/90 bg-transparent p-2.5 text-sm leading-relaxed text-slate-800 focus:outline-none ${
                editorMode === "quotation" ? "min-h-[85px]" : "min-h-[260px]"
              }`}
            />

            {/* Dynamic Quotation Table (Visible only in Quotation Mode) */}
            {editorMode === "quotation" && (
              <div className="mt-4">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="w-8 px-2 py-1.5 text-left">#</th>
                      <th className="px-2 py-1.5 text-left">Item & Specification</th>
                      <th className="w-16 px-2 py-1.5 text-center">Qty</th>
                      <th className="w-24 px-2 py-1.5 text-right">Unit Price</th>
                      <th className="w-24 px-2 py-1.5 text-right">Total (BDT)</th>
                      <th className="no-print w-7 px-1 py-1.5"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 border-b border-slate-300">
                    {items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-2 py-1.5 font-semibold text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="px-1.5 py-1">
                          <textarea
                            rows={1}
                            placeholder="Item name, brand, model & specs..."
                            value={item.description}
                            onChange={(e) =>
                              updateItem(idx, "description", e.target.value)
                            }
                            className="w-full rounded border border-slate-200 px-1.5 py-0.5 text-xs font-medium text-slate-900"
                          />
                        </td>
                        <td className="px-1.5 py-1 text-center">
                          <input
                            type="number"
                            min="1"
                            value={item.qty}
                            onChange={(e) => updateItem(idx, "qty", e.target.value)}
                            className="w-12 rounded border border-slate-200 px-1 py-0.5 text-center text-xs font-semibold"
                          />
                        </td>
                        <td className="px-1.5 py-1 text-right">
                          <input
                            type="number"
                            min="0"
                            value={item.price}
                            onChange={(e) => updateItem(idx, "price", e.target.value)}
                            className="w-20 rounded border border-slate-200 px-1.5 py-0.5 text-right text-xs"
                          />
                        </td>
                        <td className="px-2 py-1.5 text-right font-bold text-slate-900">
                          {(
                            (Number(item.qty) || 0) * (Number(item.price) || 0)
                          ).toLocaleString()}
                        </td>
                        <td className="no-print px-1 py-1 text-center">
                          <button
                            type="button"
                            onClick={() => removeItem(idx)}
                            className="text-rose-500 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-2 flex items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={addItem}
                    className="no-print inline-flex items-center gap-1 rounded border border-dashed border-slate-300 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="h-3 w-3" /> Add Item
                  </button>

                  <div className="ml-auto text-right">
                    <div className="inline-flex items-center gap-4 rounded bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-900">
                      <span>Grand Total:</span>
                      <span>৳{grandTotal.toLocaleString()}</span>
                    </div>
                    <p className="mt-1 text-[11px] font-medium text-slate-600">
                      <span className="font-bold text-slate-800">In Words:</span>{" "}
                      {numberToWords(grandTotal)}
                    </p>
                  </div>
                </div>

                {/* Quotation Terms & Closing */}
                <textarea
                  rows={3}
                  value={closingNote}
                  onChange={(e) => setClosingNote(e.target.value)}
                  className="mt-3 w-full rounded border border-slate-200 p-1.5 text-xs leading-relaxed text-slate-700"
                />
              </div>
            )}

            {/* Signature Block */}
            <div className={`${editorMode === "quotation" ? "mt-6" : "mt-12"} flex justify-end`}>
              <div className="w-60 text-center">
                <div className="h-10" />
                <div className="border-t-2 border-slate-900 pt-1.5">
                  <p className="text-sm font-black text-slate-900">
                    {COMPANY_INFO.proprietor}
                  </p>
                  <p className="text-xs font-semibold text-amber-800">
                    {COMPANY_INFO.designation}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Official Footer & Accent Strip */}
          <div className="relative z-10">
            <div className="mx-8 sm:mx-11 mb-3.5 border-t-2 border-slate-900 pt-2 text-center text-[11px] leading-5 text-slate-600">
              <p className="font-bold text-slate-800">
                {COMPANY_INFO.address} | Phone: {COMPANY_INFO.phone}
              </p>
              <p>
                Email: {COMPANY_INFO.email} | Web: {COMPANY_INFO.website} | Trade
                License: {COMPANY_INFO.tradeLicense}
              </p>
            </div>
            <div className="flex h-1.5 w-full">
              <div className="w-2/3 bg-amber-600" />
              <div className="w-1/3 bg-slate-900" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
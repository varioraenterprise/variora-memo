"use client";
import { useState, useRef, useEffect } from "react";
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
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Table,
  FileSpreadsheet,
  Type,
} from "lucide-react";

const LETTER_TEMPLATES = {
  general: {
    label: "General Official Letter",
    subject: "Subject regarding ...",
    body: "Dear Sir/Madam,<br><br>With due respect, we would like to inform you that ...<br><br>We look forward to your kind cooperation and a positive response.<br><br>Sincerely,",
  },
  authorization: {
    label: "Authorization / NOC Letter",
    subject: "Letter of Authorization",
    body: "To Whom It May Concern,<br><br>This is to certify and authorize <b>Mr./Ms. [Name]</b>, bearing NID/ID No. <b>[Number]</b>, to represent <b>Variora Enterprise</b> for the purpose of [Purpose/Delivery/Documentation].<br><br>Any assistance extended to him/her in this regard will be highly appreciated.<br><br>Sincerely,",
  },
  proposal: {
    label: "Corporate Supply / Proposal Cover",
    subject: "Submission of Commercial Proposal for IT Hardware & General Supply",
    body: "Dear Sir/Madam,<br><br>In reference to your requirement, <b>Variora Enterprise</b> is pleased to submit our competitive proposal for the supply and installation of the requested items.<br><br>We assure you of genuine products, standard manufacturer warranty, and prompt after-sales support.<br><br>Sincerely,",
  },
};

const FONT_FAMILIES = [
  { label: "Default (Modern)", value: "inherit" },
  { label: "Aptos", value: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },
  { label: "Times New Roman", value: "'Times New Roman', Times, serif" },
  { label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { label: "Calibri", value: "Calibri, 'Segoe UI', sans-serif" },
];

const FONT_SIZES = [
  { label: "11px (Small)", value: "11px" },
  { label: "12px", value: "12px" },
  { label: "13px", value: "13px" },
  { label: "14px (Normal)", value: "14px" },
  { label: "15px", value: "15px" },
  { label: "16px (Medium)", value: "16px" },
  { label: "18px (Large)", value: "18px" },
  { label: "20px (Heading)", value: "20px" },
  { label: "24px (Title)", value: "24px" },
];

export default function LetterheadEditor({
  initialRecord,
  docNumberDefault,
  onSave,
  onBack,
}) {
  const initialIsQuotation = initialRecord?.doc_type === "Quotation";

  const [editorMode, setEditorMode] = useState(
    initialIsQuotation ? "quotation" : "letter"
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
    initialRecord?.letter_body ??
      (initialIsQuotation ? "" : LETTER_TEMPLATES.general.body)
  );
  const [baseFontFamily, setBaseFontFamily] = useState("inherit");
  const [baseFontSize, setBaseFontSize] = useState("14px");
  const [showWatermark, setShowWatermark] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showTablePicker, setShowTablePicker] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);

  const editorRef = useRef(null);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (editorRef.current && !isInitialized.current) {
      editorRef.current.innerHTML = bodyHtml;
      isInitialized.current = true;
    }
  }, [bodyHtml]);

  const switchMode = (newMode) => {
    if (newMode === editorMode) return;
    const currentText = editorRef.current ? editorRef.current.innerHTML : bodyHtml;

    if (newMode === "quotation") {
      const isDefaultLetter = Object.values(LETTER_TEMPLATES).some(
        (t) => t.body === currentText
      );
      if (isDefaultLetter) {
        setBodyHtml("");
        if (editorRef.current) editorRef.current.innerHTML = "";
      }
    } else if (newMode === "letter") {
      if (!currentText || currentText === "<br>") {
        setBodyHtml(LETTER_TEMPLATES.general.body);
        if (editorRef.current) {
          editorRef.current.innerHTML = LETTER_TEMPLATES.general.body;
        }
      }
    }

    setEditorMode(newMode);
  };

  const applyFormat = (command) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, null);
    if (editorRef.current) {
      setBodyHtml(editorRef.current.innerHTML);
    }
  };

  const applyFontFamily = (fontVal) => {
    if (!fontVal) return;
    const selection = window.getSelection();
    const hasSelectedText =
      selection &&
      selection.rangeCount > 0 &&
      !selection.isCollapsed &&
      editorRef.current &&
      editorRef.current.contains(selection.anchorNode);

    if (hasSelectedText) {
      document.execCommand("fontName", false, fontVal);
      if (editorRef.current) {
        setBodyHtml(editorRef.current.innerHTML);
      }
    } else {
      setBaseFontFamily(fontVal);
    }
  };

  const applyFontSize = (sizePx) => {
    if (!sizePx) return;
    const selection = window.getSelection();
    const hasSelectedText =
      selection &&
      selection.rangeCount > 0 &&
      !selection.isCollapsed &&
      editorRef.current &&
      editorRef.current.contains(selection.anchorNode);

    if (hasSelectedText) {
      document.execCommand("fontSize", false, "7");
      if (editorRef.current) {
        const fontTags = editorRef.current.querySelectorAll('font[size="7"]');
        fontTags.forEach((tag) => {
          const span = document.createElement("span");
          span.style.fontSize = sizePx;
          span.innerHTML = tag.innerHTML;
          tag.replaceWith(span);
        });
        setBodyHtml(editorRef.current.innerHTML);
      }
    } else {
      setBaseFontSize(sizePx);
    }
  };

  const insertCustomTable = () => {
    const rCount = Math.max(1, Math.min(25, Number(tableRows) || 3));
    const cCount = Math.max(1, Math.min(10, Number(tableCols) || 3));

    const tableStyle =
      "width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 12px; table-layout: fixed;";
    const thStyle =
      "background-color: #0f172a; color: #ffffff; font-weight: 700; text-align: left; padding: 6px 8px; border: 1px solid #0f172a;";
    const tdStyle =
      "padding: 6px 8px; border: 1px solid #cbd5e1; color: #0f172a; vertical-align: top; word-wrap: break-word;";

    let html = `<table style="${tableStyle}"><thead><tr>`;
    for (let c = 0; c < cCount; c++) {
      html += `<th style="${thStyle}">Header ${c + 1}</th>`;
    }
    html += `</tr></thead><tbody>`;
    for (let r = 0; r < rCount - 1; r++) {
      html += `<tr>`;
      for (let c = 0; c < cCount; c++) {
        html += `<td style="${tdStyle}"><br></td>`;
      }
      html += `</tr>`;
    }
    html += `</tbody></table><div><br></div>`;

    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand("insertHTML", false, html);
      setBodyHtml(editorRef.current.innerHTML);
    }
    setShowTablePicker(false);
  };

  const applyTemplate = (key) => {
    const tpl = LETTER_TEMPLATES[key];
    if (!tpl) return;
    setSubject(tpl.subject);
    setBodyHtml(tpl.body);
    if (editorRef.current) {
      editorRef.current.innerHTML = tpl.body;
    }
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
      customer_name: isQuotation ? "" : recipient,
      letter_subject: isQuotation ? "" : subject,
      letter_body: currentHtml,
      created_at: initialRecord?.created_at,
    });
    setSaving(false);
    if (shouldPrint) setTimeout(() => window.print(), 150);
  };

  return (
    <div className="min-h-screen pb-12">
      <style>{`
        .print-only-block,
        .print-only-inline {
          display: none;
        }

        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .no-print,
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

          .rich-editor-area {
            border: none !important;
            padding-left: 0 !important;
            padding-right: 0 !important;
          }
        }
      `}</style>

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
                onClick={() => switchMode("letter")}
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
                onClick={() => switchMode("quotation")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                  editorMode === "quotation"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Quotation
              </button>
            </div>

            {/* Letter Templates (Only visible in Letter Mode) */}
            {editorMode === "letter" && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
                <select
                  defaultValue=""
                  onChange={(e) => applyTemplate(e.target.value)}
                  className="bg-transparent font-semibold text-slate-800 focus:outline-none"
                >
                  <option value="" disabled>
                    Letter Templates...
                  </option>
                  {Object.entries(LETTER_TEMPLATES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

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

      {/* A4 Official Sheet */}
      <div className="mx-auto mt-6 px-3 print:mt-0 print:px-0">
        <div className="print-sheet-a4 relative mx-auto flex min-h-[270mm] max-w-[210mm] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Top Executive Decorative Border Bar */}
          <div className="w-full print:hidden">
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
          <div className="relative z-10 flex-1 px-8 py-6 sm:px-11 sm:py-7 print:py-3 print:px-8">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-900 pb-3.5 print:hidden">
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

            {/* Ref & Date Strip (Used in both Letter & Quotation) */}
            <div className="print:mt-[36mm] mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50/90 px-3.5 py-1.5 border border-slate-200/80 print:border-0 print:bg-transparent print:px-0 text-xs sm:text-sm font-semibold text-slate-700">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Ref:</span>
                <input
                  value={refNo}
                  onChange={(e) => setRefNo(e.target.value)}
                  className="w-40 rounded border border-slate-200 bg-white px-2 py-0.5 font-bold text-slate-900"
                />
                <span className="print-only-inline font-bold text-slate-900">
                  {refNo}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Date:</span>
                <input
                  type="date"
                  value={docDate}
                  onChange={(e) => setDocDate(e.target.value)}
                  className="rounded border border-slate-200 bg-white px-2 py-0.5 font-bold text-slate-900"
                />
                <span className="print-only-inline font-bold text-slate-900">
                  {docDate}
                </span>
              </div>
            </div>

            {/* Recipient & Subject (Shown ONLY in Letter Mode) */}
            {editorMode === "letter" && (
              <div className="mt-4 mb-5 space-y-3 print:mt-3 print:mb-4">
                {/* Recipient: Screen input; reserved space in print for pre-printed letterhead */}
                <textarea
                  rows={3}
                  placeholder={"To,\nThe Manager / Concerned Authority\nOrganization Name & Address"}
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full rounded-lg border border-slate-200/90 bg-transparent p-2 text-sm leading-snug text-slate-800"
                />
                {recipient.trim() ? (
                  <p className="print-only-block whitespace-pre-line text-sm leading-snug text-slate-800">
                    {recipient}
                  </p>
                ) : (
                  <div className="print-only-block h-16" aria-hidden="true" />
                )}

                {/* Subject: Keep design in print, hide input box */}
                <div className="flex items-center gap-2 border-l-4 border-amber-600 pl-2.5">
                  <span className="text-sm font-black text-slate-900">Subject:</span>
                  <input
                    placeholder="Enter letter or application subject..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200/90 bg-transparent px-2 py-1 text-sm font-bold text-slate-900"
                  />
                  {subject.trim() && (
                    <span className="print-only-inline text-sm font-bold text-slate-900">
                      {subject}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Rich Text Formatting Toolbar (Hidden on Print) */}
            <div className="no-print relative mt-4 flex flex-wrap items-center gap-1 rounded-t-lg border border-b-0 border-slate-200 bg-slate-50 px-2 py-1">
              {/* Official Font Family Selector */}
              <div className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                <select
                  value={baseFontFamily}
                  onChange={(e) => applyFontFamily(e.target.value)}
                  title="Font Family (Select text to change specific words, or change overall document font)"
                  className="bg-transparent text-[11px] font-bold text-slate-800 focus:outline-none cursor-pointer"
                >
                  {FONT_FAMILIES.map((ff) => (
                    <option key={ff.label} value={ff.value}>
                      {ff.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Font Size Selector */}
              <div className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                <Type className="h-3 w-3 text-slate-500" />
                <select
                  value={baseFontSize}
                  onChange={(e) => applyFontSize(e.target.value)}
                  title="Font Size (Select text to resize specific words, or change overall size)"
                  className="bg-transparent text-[11px] font-bold text-slate-800 focus:outline-none cursor-pointer"
                >
                  {FONT_SIZES.map((fs) => (
                    <option key={fs.value} value={fs.value}>
                      {fs.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mx-1 h-4 w-[1px] bg-slate-300" />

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

              <div className="mx-1 h-4 w-[1px] bg-slate-300" />

              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyFormat("justifyLeft");
                }}
                title="Align Left"
                className="rounded p-1 text-slate-700 hover:bg-slate-200"
              >
                <AlignLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyFormat("justifyCenter");
                }}
                title="Align Center (Middle)"
                className="rounded p-1 text-slate-700 hover:bg-slate-200"
              >
                <AlignCenter className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyFormat("justifyRight");
                }}
                title="Align Right"
                className="rounded p-1 text-slate-700 hover:bg-slate-200"
              >
                <AlignRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyFormat("justifyFull");
                }}
                title="Justify"
                className="rounded p-1 text-slate-700 hover:bg-slate-200"
              >
                <AlignJustify className="h-3.5 w-3.5" />
              </button>

              <div className="mx-1 h-4 w-[1px] bg-slate-300" />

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

              <button
                type="button"
                onClick={() => setShowTablePicker((prev) => !prev)}
                title="Insert Table"
                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
              >
                <Table className="h-3 w-3 text-amber-600" /> Insert Table
              </button>

              {showTablePicker && (
                <div className="absolute left-40 top-9 z-40 flex items-center gap-2 rounded-lg border border-slate-300 bg-white p-2.5 text-xs shadow-lg">
                  <label className="flex items-center gap-1 font-semibold text-slate-700">
                    Rows:
                    <input
                      type="number"
                      min="1"
                      max="25"
                      value={tableRows}
                      onChange={(e) => setTableRows(e.target.value)}
                      className="w-12 rounded border border-slate-300 px-1.5 py-0.5 text-center font-bold"
                    />
                  </label>
                  <label className="flex items-center gap-1 font-semibold text-slate-700">
                    Cols:
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={tableCols}
                      onChange={(e) => setTableCols(e.target.value)}
                      className="w-12 rounded border border-slate-300 px-1.5 py-0.5 text-center font-bold"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={insertCustomTable}
                    className="rounded bg-slate-900 px-2.5 py-1 font-bold text-white hover:bg-slate-800"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* Normal Rich Text Body */}
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              style={{ fontSize: baseFontSize, fontFamily: baseFontFamily }}
              onInput={(e) => setBodyHtml(e.currentTarget.innerHTML)}
              className={`rich-editor-area w-full rounded-b-lg border border-slate-200/90 bg-transparent p-2.5 leading-relaxed text-slate-800 focus:outline-none ${
                editorMode === "quotation" ? "min-h-[430px]" : "min-h-[260px]"
              }`}
            />

            {/* Signature Block */}
            <div className="mt-10 flex justify-end print:mt-4">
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
          <div className="relative z-10 print:invisible">
            <div className="mx-8 sm:mx-11 mb-3.5 border-t-2 border-slate-900 pt-2 print:mx-8 print:mb-1.5 print:pt-1.5 text-center text-[11px] leading-5 text-slate-600">
              <p className="font-bold text-slate-800 text-[9.5px] tracking-tight">
                {COMPANY_INFO.address} | <span className="whitespace-nowrap">Phone: {COMPANY_INFO.phone}</span>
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
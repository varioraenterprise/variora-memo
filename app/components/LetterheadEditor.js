"use client";
import { useState } from "react";
import { BRANDS, COMPANY_INFO } from "@/lib/brands";
import { ArrowLeft, Printer, Save, Stamp, FileText } from "lucide-react";

const LETTER_TEMPLATES = {
  general: {
    label: "General Official Letter",
    subject: "Subject regarding ...",
    body: "Dear Sir/Madam,\n\nWith due respect, we would like to inform you that ...\n\nWe look forward to your kind cooperation and a positive response.\n\nSincerely,",
  },
  authorization: {
    label: "Authorization / NOC Letter",
    subject: "Letter of Authorization",
    body: "To Whom It May Concern,\n\nThis is to certify and authorize Mr./Ms. [Name], bearing NID/ID No. [Number], to represent Variora Enterprise for the purpose of [Purpose/Delivery/Documentation].\n\nAny assistance extended to him/her in this regard will be highly appreciated.\n\nSincerely,",
  },
  proposal: {
    label: "Corporate Supply / Proposal Cover",
    subject: "Submission of Commercial Proposal for IT Hardware & General Supply",
    body: "Dear Sir/Madam,\n\nIn reference to your requirement, Variora Enterprise is pleased to submit our competitive proposal for the supply and installation of the requested items.\n\nWe assure you of genuine products, standard manufacturer warranty, and prompt after-sales support.\n\nSincerely,",
  },
};

export default function LetterheadEditor({
  initialRecord,
  docNumberDefault,
  onSave,
  onBack,
}) {
  const [refNo, setRefNo] = useState(
    initialRecord?.doc_number || docNumberDefault
  );
  const [docDate, setDocDate] = useState(
    initialRecord?.doc_date || new Date().toISOString().slice(0, 10)
  );
  const [recipient, setRecipient] = useState(
    initialRecord?.customer_name || ""
  );
  const [subject, setSubject] = useState(initialRecord?.letter_subject || "");
  const [body, setBody] = useState(
    initialRecord?.letter_body || LETTER_TEMPLATES.general.body
  );
  const [showWatermark, setShowWatermark] = useState(true);
  const [saving, setSaving] = useState(false);

  const applyTemplate = (key) => {
    const tpl = LETTER_TEMPLATES[key];
    if (!tpl) return;
    setSubject(tpl.subject);
    setBody(tpl.body);
  };

  const handleSave = async (shouldPrint = false) => {
    setSaving(true);
    await onSave({
      id: initialRecord?.id || crypto.randomUUID(),
      record_type: "letterhead",
      brand: "LETTERHEAD",
      doc_type: "Letterhead",
      doc_number: refNo,
      doc_date: docDate,
      customer_name: recipient,
      letter_subject: subject,
      letter_body: body,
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
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
              <FileText className="h-3.5 w-3.5 text-slate-500" />
              <select
                defaultValue=""
                onChange={(e) => applyTemplate(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 focus:outline-none"
              >
                <option value="" disabled>
                  Load Template...
                </option>
                {Object.entries(LETTER_TEMPLATES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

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
              Watermark: {showWatermark ? "ON" : "OFF"}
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

      {/* A4 Official Letterhead Sheet */}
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

          {/* Main Sheet Content (Header + Body + Signature kept together naturally) */}
          <div className="relative z-10 flex-1 px-8 py-6 sm:px-11 sm:py-8">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-4">
                <img
                  src={BRANDS.LETTERHEAD.logo}
                  alt="Variora Enterprise"
                  className="h-24 w-auto object-contain -my-2"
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
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50/90 px-3.5 py-2 border border-slate-200/80 text-xs sm:text-sm font-semibold text-slate-700">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Ref:</span>
                <input
                  value={refNo}
                  onChange={(e) => setRefNo(e.target.value)}
                  className="w-40 rounded border border-slate-200 bg-white px-2 py-0.5 font-bold text-slate-900"
                />
              </div>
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
            <div className="mt-5 space-y-3">
              <textarea
                rows={3}
                placeholder="To,&#10;The Manager / Concerned Authority&#10;Organization Name & Address"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full rounded-lg border border-slate-200/90 bg-transparent p-2 text-sm leading-relaxed text-slate-800"
              />
              <div className="flex items-center gap-2 border-l-4 border-amber-600 pl-2.5">
                <span className="text-sm font-black text-slate-900">Subject:</span>
                <input
                  placeholder="Enter letter or application subject..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200/90 bg-transparent px-2 py-1 text-sm font-bold text-slate-900"
                />
              </div>
            </div>

            {/* Letter Body Editor */}
            <div className="mt-5">
              <textarea
                rows={12}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full rounded-lg border border-slate-200/90 bg-transparent p-2.5 text-sm leading-7 text-slate-800"
              />
            </div>

            {/* Signature Block right below Letter Body */}
            <div className="mt-12 flex justify-end">
              <div className="w-60 text-center">
                <div className="h-12" />
                <div className="border-t-2 border-slate-900 pt-2">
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
            <div className="mx-8 sm:mx-11 mb-4 border-t-2 border-slate-900 pt-2.5 text-center text-[11px] leading-5 text-slate-600">
              <p className="font-bold text-slate-800">
                {COMPANY_INFO.address} | Phone: {COMPANY_INFO.phone}
              </p>
              <p>
                Email: {COMPANY_INFO.email} | Web: {COMPANY_INFO.website} | Trade
                License: {COMPANY_INFO.tradeLicense}
              </p>
            </div>
            <div className="flex h-1.5 w-full">
              <div className="w-1/3 bg-amber-600" />
              <div className="w-2/3 bg-slate-900" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

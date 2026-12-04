export const COMPANY_INFO = {
  parentName: "VARIORA ENTERPRISE",
  tagline: "IT . TRADING . LIFESTYLE",
  proprietor: "Akib Rahman",
  designation: "Proprietor, Variora Enterprise",
  address: "Flat No.302, House No. 692, Road No. 12, Baitul Aman Housing Society, Adabor, Dhaka 1207, Bangladesh",
  phone: "+880 1410-069854",
  email: "info@varioraenterprise.com",
  website: "www.varioraenterprise.com",
  tradeLicense: "TRAD/DNCC/030581/2026",
};

export const BRANDS = {
  VT: {
    key: "VT",
    name: "VARIORA TECH",
    tagline: "BUY . SELL . EXCHANGE",
    subline: "A Concern of Variora Enterprise",
    description: "Computer Hardware & IT Sales (with S/N & Warranty)",
    prefix: "VT-",
    logo: "/logo-vt.png",
    accent: "from-blue-600 to-indigo-700",
    badgeBg: "bg-blue-50 text-blue-700 border-blue-200",
    hasSerialWarranty: true,
    docTypes: ["Invoice"],
    defaultTerms:
      "1. Original invoice and intact product serial sticker are mandatory for warranty claims.\n2. Warranty does not cover physical damage, burn marks, or liquid damage.\n3. Goods once sold are non-refundable.",
  },
  VL: {
    key: "VL",
    name: "VARIORA LIFESTYLE",
    subline: "Variety . Value . Vibe",
    address: "Mohammadpur, Dhaka 1207",
    description: "Gadgets & Household Retail Memo",
    prefix: "VL-",
    logo: "/logo-vl.png",
    accent: "from-amber-500 to-orange-600",
    badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
    hasSerialWarranty: false,
    docTypes: ["Invoice"],
    defaultTerms:
      "1. Please check the product in front of the delivery agent upon receipt.\n2. For any support or inquiries, please contact our hotline.",
  },
  VE: {
    key: "VE",
    name: "VARIORA ENTERPRISE",
    subline: "IT . TRADING . LIFESTYLE",
    description: "Corporate B2B Supply, Quotation & Delivery Challan",
    prefix: "VE-",
    logo: "/logo-ve.png",
    accent: "from-slate-800 to-slate-950",
    badgeBg: "bg-slate-100 text-slate-800 border-slate-300",
    hasSerialWarranty: true,
    docTypes: ["Invoice", "Quotation", "Challan"],
    defaultTerms:
      "1. Payment Terms: Payable via Cash / Bank Transfer / Cheque upon delivery.\n2. This quotation is valid for 15 days from the date of issue.",
  },
  LETTERHEAD: {
    key: "LETTERHEAD",
    name: "Official Letterhead Pad",
    subline: "VARIORA ENTERPRISE — A4 Print-Ready Pad",
    description: "Official Applications, Corporate Letters & Agreements",
    prefix: "VE/2026/",
    logo: "/logo-ve.png",
    accent: "from-emerald-600 to-teal-700",
    badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export function generateDocNumber(brandKey, existingRecords = []) {
  const now = new Date();
  const yymmdd = `${String(now.getFullYear()).slice(-2)}${String(
    now.getMonth() + 1
  ).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;

  if (brandKey === "LETTERHEAD") {
    const count =
      existingRecords.filter((r) => r.brand === "LETTERHEAD").length + 1;
    return `VE/${now.getFullYear()}/${String(count).padStart(3, "0")}`;
  }

  const prefix = BRANDS[brandKey]?.prefix || "VE-";
  const sameDayCount =
    existingRecords.filter(
      (r) => r.brand === brandKey && (r.doc_number || "").includes(yymmdd)
    ).length + 1;

  return `${prefix}${yymmdd}-${String(sameDayCount).padStart(3, "0")}`;
}

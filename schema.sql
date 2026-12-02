CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  record_type TEXT NOT NULL,
  brand TEXT NOT NULL,
  doc_type TEXT NOT NULL,
  doc_number TEXT NOT NULL,
  doc_date TEXT NOT NULL,
  customer_name TEXT DEFAULT '',
  customer_phone TEXT DEFAULT '',
  customer_address TEXT DEFAULT '',
  serial_numbers_text TEXT DEFAULT '',
  items_json TEXT DEFAULT '[]',
  letter_subject TEXT DEFAULT '',
  letter_body TEXT DEFAULT '',
  subtotal REAL DEFAULT 0,
  discount REAL DEFAULT 0,
  delivery_charge REAL DEFAULT 0,
  advance_paid REAL DEFAULT 0,
  grand_total REAL DEFAULT 0,
  due_amount REAL DEFAULT 0,
  notes TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_doc_number ON records(doc_number);
CREATE INDEX IF NOT EXISTS idx_customer_phone ON records(customer_phone);
CREATE INDEX IF NOT EXISTS idx_serial_numbers ON records(serial_numbers_text);

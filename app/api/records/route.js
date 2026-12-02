import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";

async function getDB() {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return env?.DB || null;
  } catch {
    return null;
  }
}

export async function GET() {
  const db = await getDB();
  if (!db) {
    return NextResponse.json({ ok: true, records: [], offlineFallback: true });
  }
  try {
    const { results } = await db
      .prepare("SELECT * FROM records ORDER BY updated_at DESC LIMIT 500")
      .all();

    const parsed = results.map((row) => ({
      ...row,
      items: JSON.parse(row.items_json || "[]"),
      synced: true,
    }));
    return NextResponse.json({ ok: true, records: parsed });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  const db = await getDB();
  if (!db) {
    return NextResponse.json({ ok: false, error: "D1 database not bound" }, { status: 503 });
  }
  try {
    const body = await req.json();
    const list = Array.isArray(body.records) ? body.records : [body];

    const stmt = db.prepare(`
      INSERT INTO records (
        id, record_type, brand, doc_type, doc_number, doc_date,
        customer_name, customer_phone, customer_address, serial_numbers_text,
        items_json, letter_subject, letter_body,
        subtotal, discount, delivery_charge, advance_paid, grand_total, due_amount,
        notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        doc_type = excluded.doc_type,
        doc_date = excluded.doc_date,
        customer_name = excluded.customer_name,
        customer_phone = excluded.customer_phone,
        customer_address = excluded.customer_address,
        serial_numbers_text = excluded.serial_numbers_text,
        items_json = excluded.items_json,
        letter_subject = excluded.letter_subject,
        letter_body = excluded.letter_body,
        subtotal = excluded.subtotal,
        discount = excluded.discount,
        delivery_charge = excluded.delivery_charge,
        advance_paid = excluded.advance_paid,
        grand_total = excluded.grand_total,
        due_amount = excluded.due_amount,
        notes = excluded.notes,
        updated_at = excluded.updated_at
    `);

    const batch = list.map((r) => {
      const serials = (r.items || [])
        .map((i) => i.serial || "")
        .filter(Boolean)
        .join(" ");
      return stmt.bind(
        r.id,
        r.record_type || "invoice",
        r.brand || "VT",
        r.doc_type || "Invoice",
        r.doc_number || "",
        r.doc_date || "",
        r.customer_name || "",
        r.customer_phone || "",
        r.customer_address || "",
        serials,
        JSON.stringify(r.items || []),
        r.letter_subject || "",
        r.letter_body || "",
        Number(r.subtotal) || 0,
        Number(r.discount) || 0,
        Number(r.delivery_charge) || 0,
        Number(r.advance_paid) || 0,
        Number(r.grand_total) || 0,
        Number(r.due_amount) || 0,
        r.notes || "",
        r.created_at || new Date().toISOString(),
        r.updated_at || new Date().toISOString()
      );
    });

    await db.batch(batch);
    return NextResponse.json({ ok: true, syncedCount: list.length });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const db = await getDB();
  if (!db) return NextResponse.json({ ok: false }, { status: 503 });
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 });
    await db.prepare("DELETE FROM records WHERE id = ?").bind(id).run();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

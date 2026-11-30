import { db } from "@/lib/db";

/**
 * Pengaturan permanen di database (program aktif, rencana blok).
 * Cookie tetap ditulis sebagai cadangan; kalau tabel belum ada (migrasi belum jalan)
 * semua fungsi ini diam-diam jatuh ke cookie, app tidak error.
 */
export async function getSetting(key: string): Promise<string | null | undefined> {
  try {
    const row = await db.setting.findUnique({ where: { key } });
    return row?.value ?? null; // null = belum pernah disimpan di DB
  } catch {
    return undefined; // DB/tabel tidak tersedia
  }
}

export async function setSetting(key: string, value: string | null) {
  try {
    if (value == null) await db.setting.deleteMany({ where: { key } });
    else await db.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
  } catch {
    /* tabel belum ada: cookie tetap jadi cadangan */
  }
}

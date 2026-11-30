// Semua hitungan tanggal (hari ini, Senin, minggu rencana blok) memakai jam lokal.
// Server Vercel berjalan di UTC, jadi Senin 00:00–07:00 WIB terhitung Minggu.
// Paksa zona waktu proses ke WIB sebelum request pertama.
export function register() {
  process.env.TZ = "Asia/Jakarta";
}

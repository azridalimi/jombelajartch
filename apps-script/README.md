# Peringatan email jombelajartch (Google Apps Script)

1. Buat Google Sheet baru, contoh "jombelajartch subscribers".
2. **Extensions → Apps Script**. Padam kod contoh, tampal isi `Code.gs`, simpan.
3. Pilih fungsi `setup` dan tekan **Run**. Benarkan akses (Sheets, Gmail, URL fetch, triggers).
4. **Deploy → New deployment → Web app**: Execute as **Me**, Who has access **Anyone**. Salin URL web app.
5. Tampal URL itu dalam `data/config.json` sebagai `appsScriptUrl` (atau beri kepada Claude).

Email dihantar dari akaun Gmail anda. Had Gmail percuma lebih kurang 100 penerima sehari.
Tiada kata laluan pernah diminta atau disimpan.

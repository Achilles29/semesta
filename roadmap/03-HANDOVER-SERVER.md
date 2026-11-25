# Handover lokal ke server

## Penanda tugas Wisma dan rilis dunia, 25 November 2026

Baseline rilis `97a79cc`; paket game/admin `a3b19b6` dan perbaikan migrasi `539378b` sudah ada pada checkout domain `/www/wwwroot/semesta`. Lingkup: navigasi titik peta satu ketuk, tombol kembali dari denah rinci ke posisi jelajah, nama tokoh cerita tanpa label NPC, petunjuk tugas antar paket menuju Wisma di denah/minimap/dunia 3D, tata letak ponsel, fasum Jakartawa, avatar tersimpan dan Tata Wilayah berbasis snapshot server. Produksi episode tidak menerbitkan dunia. Perubahan ini masih lokal server; **tidak ada `git push`**.

Migrasi yang benar-benar dijalankan: backup terbatas `/root/semesta-backups/world-before-facilities-20261125-045858.json` sebelum mutasi; tabel `world_facilities` dibuat memakai akun administrasi DB karena akun aplikasi tidak memiliki hak CREATE; lalu `php tools/migrate_jakartawa_facilities.php` menghasilkan 12 entri baru, pengulangan menghasilkan 0. Dunia menjadi versi 2 (`after-day2`) dengan satu audit `v2 publish_facilities`. Tidak ada migrasi rumah/ID warga. API HTTPS domain kanonis `/api?resource=world_state` merespons 200 dan mencantumkan 12 fasilitas Jakartawa `built`. Lima tapak ekonomi tetap belum dibangun.

Verifikasi: tes navigasi, peta, HUD, dunia, model world state, akun hunian, panel terkait, batas aset dan regresi produksi lulus; lint PHP, `npm run build`, `git-auto-build --check` lulus. Pratinjau Chrome headless ponsel 390×844 pada domain menunjukkan denah dan kontrol tidak meluap. Alur domain yang dicoba: atlas → regional → denah dengan titik `W` → jelajah Wisma dengan kanvas/minimap → denah dengan tombol kembali → jelajah Wisma lagi. API dan halaman utama merespons HTTP 200. Batas bukti: tugas antar paket belum diuji dari awal sampai selesai pada akun warga/domain dan HP fisik; penanda tugas 3D/GPU, dua sesi pemain, serta admin nyata masih perlu penerimaan. Pendaftaran email dan Google merupakan paket terpisah di bawah.

Berikutnya `A-09b-qa / pemilik + server`: jalankan tugas Bu Rani pada akun nyata, cek penanda di tiga peta dan arah/jarak saat bergerak, buka denah lalu kembali ke posisi sebelumnya, dan pastikan nama tokoh serta kontrol terbaca pada HP sentuh dan desktop; selesai jika petunjuk benar sejak paket diterima sampai selesai. `W-04-release / pemilik + server`: cocokkan 12 bangunan dan 5 lahan pada dua sesi game, siteplan, minimap serta Tata Wilayah di HP/desktop dengan API versi 2; selesai bila tampilan konsisten tanpa regresi. `A-12-qa`, `ADM-03b-qa` dan `ADM-04-qa` mengikuti kriteria checklist. `A-11 / server` mencatat SHA dan status Git saat publikasi remote diminta pemilik.

## Paket kondisi dunia, avatar dan wilayah — branch kerja server, 25 November 2026

**Baseline commit `6dd2461`;** lingkup `W-04-impl`, `A-12-impl`, revisi `ADM-03b-impl` pada `/www/wwwroot/semesta-admin-work` (`work/admin-routes-20261125`), bersama paket admin per halaman yang belum diterbitkan. Checkout rilis `/www/wwwroot/semesta` berada pada `97a79cc`; belum ada commit, push atau deploy paket ini. Status Tata Wilayah kini dibaca dari snapshot dunia server dan dapat difilter per wilayah; pilihan Day/rencana konten dihapus. Dua belas fasilitas umum Jakartawa yang disetujui tersedia pada geometri peta jelajah, siteplan, minimap dan admin saat statusnya `built`. Lima tapak ekonomi tetap lahan. Akun berprofil lengkap login dengan avatar V15 tersimpan; editor avatar dapat dibuka dari menu peta. ID/alamat rumah dan aturan klaim tidak berubah. Playback/seek/ekspor episode tidak mengubah status dunia.

**Migrasi yang benar-benar dijalankan: tidak ada.** `tools/migrate_jakartawa_facilities.php` disiapkan untuk membuat `world_facilities`, menerbitkan dua belas ID secara idempoten, menaikkan versi dunia sekali dan menulis audit. Belum dijalankan pada DB rilis; karena itu bangunan baru belum bisa diklaim tampak di domain. Sebelum menjalankannya, backup DB dan pastikan paket kode yang membaca `facilities` sudah terpasang. Tes PHP yang membutuhkan DB terisolasi belum dapat dijalankan di worktree ini: konfigurasi lokal mencoba `root` tanpa kata sandi dan MySQL menolak akses. Jangan anggap lint/fixture sebagai uji migrasi DB.

**Bukti verifikasi lokal:** `test_republic_revision`, `test_republic_world_state`, `test_republic_navigation`, `test_republic_map_ui`, `test_citizen_ui`, `test_admin_development`, `test_admin_world_state`, `test_admin_navigation`, `test_entry_boundaries` dan `test_production_day3` lulus. `php -l` untuk model, view, migrasi dan fixture lulus; `npm run build` serta `git-auto-build --check` lulus. Fixture PHP world yang memerlukan DB terisolasi gagal dimulai karena kredensial lokal tidak tersedia. Batas: tes DOM/CPU belum membuktikan tampilan GPU atau performa HP; DB rilis dan dua akun nyata belum diuji. Empat kota selain Jakartawa tetap belum punya bangunan rinci. Fasilitas terbangun adalah model/visual, belum layanan transaksi/ekonomi aktif.

**Berikutnya:** `W-04-release / server + pemilik` sesudah publikasi kode yang diizinkan pemilik: cocokkan SHA, backup DB, jalankan migrasi lalu ulangi untuk bukti idempotensi, periksa satu audit dan versi dunia, dua belas fasilitas tampil serta lima tapak ekonomi tidak tampil pada dua sesi game, siteplan dan Tata Wilayah. `A-12-qa / server + pemilik`: akun lama/baru, login ulang, ubah lewat menu peta, refresh dan sesi kedua; selesai bila pilihan tersimpan dipakai tanpa form ulang. `ADM-03b-qa / server + pemilik`: filter lima wilayah dan 25 kawasan, bandingkan peta admin dengan jelajah pada HP/desktop; selesai bila status sesuai server, kendali sentuh bekerja dan tidak meluap. `ADM-04-qa` tetap menguji sebelas halaman admin. Pemilik menentukan publikasi Git; tidak ada push otomatis.

## Riwayat paket atlas Tata Wilayah sebelum W-04 — branch kerja server, 25 November 2026

**Baseline commit `6dd2461`;** lingkup `ADM-03b-impl` pada worktree `/www/wwwroot/semesta-admin-work`, branch `work/admin-routes-20261125`. Checkout rilis `/www/wwwroot/semesta` tetap pada `97a79cc`; paket ini belum dipush atau diterbitkan ke domain. Tata Wilayah kini membuka atlas lima kota pada tiga daratan, peta lima kawasan per kota, dan denah kota berdasarkan sumber kanonis yang juga dipakai jelajah. Denah rinci Jakartawa, 48 reservasi, 24 fondasi, fase server, lapisan terbit/rencana serta lab aset bebas tetap tersedia. Empat kota lain menampilkan lahan belum dibangun; tidak ada bangunan baru atau hak rumah yang diterbitkan. View/CSS admin, tes DOM dan bundle hasil build termasuk dalam paket; sumber data dunia, API dan skema database tidak berubah.

**Migrasi yang benar-benar dijalankan: tidak ada.** Verifikasi lokal: `node tools/test_republic_revision.mjs` lulus untuk atlas 5 kota/25 kawasan, rute Makasabar → hutan → denah belum dibangun, dan regresi 92 objek Jakartawa serta lapisan terbit; `node tools/test_admin_navigation.mjs`, `node tools/test_republic_map_ui.mjs` dan `node tools/test_admin_world_state.mjs` lulus; `php -l application/views/admin_pages/world.php` dan `git diff --check` lulus. `npm run build` lulus dan memperbarui manifest/aset yang diperlukan. Pratinjau Chrome headless fixture desktop 1440×900 dan ponsel 390×1450 diperiksa; atlas ponsel disesuaikan agar rasio daratan dan label tidak terdistorsi. API fixture tidak memiliki database, sehingga status fase gagal pada tangkapan layar; ini bukan bukti kegagalan API rilis. Tes DOM, build dan fixture visual tidak membuktikan sesi admin domain atau sentuhan ponsel nyata. Tidak ada tes layanan eksternal atau perangkat fisik yang dicentang.

**Batas fitur:** atlas/peta regional ini navigasi dan inspeksi, bukan editor geometri dunia resmi. Empat kota lain belum mempunyai bangunan rinci, proyek, atau fasilitas terbit. Laboratorium `world_scenes` adalah draf aset bebas yang terpisah. Publikasi fase/proyek tetap melalui Dunia bersama; playback episode tidak memublikasikan fasilitas. Paket `ADM-04-impl` sebelumnya tetap menjadi prasyarat rilis karena halaman Tata Wilayah baru terletak di rute admin per halaman.

**Berikutnya:** `ADM-03b-qa / pemilik + server` sesudah paket diterbitkan: buka semua lima kota dan masing-masing lima kawasan dengan sesi admin nyata di HP/desktop; periksa pan/zoom/reset, denah kota lain, lapisan dan fase Jakartawa, serta cocokkan area dengan peta jelajah. Selesai bila semua area dapat ditemukan, status terbit/rencana konsisten dan UI tidak meluap/tidak ada kendali sentuh yang gagal. `ADM-04-qa / pemilik + server` tetap menguji keseluruhan sebelas halaman dan performa panel. `A-11 / server` mencatat SHA rilis dan memeriksa aset setelah pemilik melakukan publikasi yang disengaja; jangan menganggap build worktree sebagai rilis domain.


## Paket admin per halaman — branch kerja server, 25 November 2026

**Baseline commit `97a79cc`, worktree `/www/wwwroot/semesta-admin-work`, branch `work/admin-routes-20261125`.** Checkout rilis `/www/wwwroot/semesta` tetap bersih pada `97a79cc`; paket ini belum dipush atau diterbitkan ke domain. Lingkup: sebelas rute admin `/admin/{menu}` dengan method controller dan file view terpisah, `Admin::index()` hanya redirect tautan lama `?view=`, login langsung ke rute tujuan, satu partial halaman per respons, inisialisasi modul frontend per halaman, sidebar berkelompok, drawer ponsel, perbaikan header/kartu/filter dan keterangan Day 3 R3 di panel Produksi. Status game, akun, hunian, API publikasi dunia dan isi episode tidak diubah.

**Migrasi yang dijalankan: tidak ada.** Paket tidak mengubah skema DB. Tabel usulan/starter/hunian/dunia yang sudah ada di server tidak dimigrasi ulang. Build `npm run build` pada worktree lulus dan menghasilkan rilis frontend untuk paket branch ini. Verifikasi: PHP lint controller/view/routes dan sebelas partial; tes navigasi 11 halaman × enam base URL, aksi controller langsung ke login tujuan, redirect URL lama tanpa kebocoran `visitorDays`, filter log 30/7/30 hari, tes direktori, Hunian & ekonomi, Dunia bersama, Produksi UI, batas modul publik/admin dan kontrol akses aset PHP lulus. Tes HTTP aset penuh memerlukan vhost yang menunjuk worktree; percobaan terhadap URL default `localhost/project/` mendapat 404 dan tidak dipakai sebagai bukti. Pratinjau Chrome headless desktop 1440×900 dan ponsel 390×844 ditinjau untuk Ringkasan, Produksi, Log pengunjung, Studio Avatar serta drawer. Tiga cuplikan review disertakan: [Ringkasan desktop](../docs/admin-ui-review/overview-desktop.png), [Produksi ponsel](../docs/admin-ui-review/production-mobile.png), dan [menu ponsel](../docs/admin-ui-review/menu-mobile.png). Ini belum sesi admin nyata pada domain atau penerimaan perangkat fisik.

**Batas fitur:** rute lama tetap kompatibel melalui redirect; filter tetap memakai query hanya pada halamannya sendiri. Studio Avatar/Produksi tidak otomatis dirender oleh halaman lain. Panel tidak mengubah otorisasi, status dunia, atau data warga. Hasil tampilan headless bukan bukti performa WebGL pada HP pengguna.

**Langkah berikut:** `ADM-04-qa / pemilik + server` menguji 11 URL dengan login nyata di HP/desktop, navigasi drawer, refresh/back, filter, Studio Avatar, peta 3D dan produksi; selesai jika semua halaman terbaca, bisa dipakai dan tidak membawa filter halaman lain. `ADM-02 / pemilik + server` tetap menerima fungsi tiap panel dan hak akses pada domain. `A-11 / server` menerbitkan paket setelah commit/push yang diizinkan pemilik, lalu cocokkan SHA dan bundle serta smoke test domain; selesai jika rilis domain menunjukkan rute baru tanpa regresi. `K-03e-qa / pemilik + server` review audiovisual Day 3/MP4 tetap terbuka secara terpisah.


## Paket aktif R3 pendek — 24 November 2026

Baseline tetap `5736160`; melanjutkan working tree lokal sebelumnya. **Day 3 sekarang 33 shot / 113,475918 detik (1:53), 21 dialog**, bukan versi 4:21. Tujuh master baru memakai identitas suara yang sama; satu dialog Climenzo digunakan ulang. Semua original, timestamp dan take lama dipertahankan di manifest/provenance agar suntingan lama masih dapat diputar.

Lingkup: `production-day3-r3.js` sebagai penyusun episode, JSON dialog R3, tiga bagian narator, gestur Pasca, delapan potongan pembangunan dengan satu track Oke Gas kontinu 20 detik, insert papan rumah Demian, rumah Livia/Angel, demo game Sari–Demian, status usulan ditinjau dan penutup Climenzo. Panel game merupakan **simulasi berlabel**, bukan tangkapan akun/pemain server nyata. R3 tidak menerbitkan gedung/fase game dan tidak menjanjikan jual-beli aktif. Tidak ada migrasi database baru, commit atau push.

Verifikasi lokal: tes durasi/21 cue/20 detik musik, kontinuitas sumber musik, rig/gestureDelay/seek tiga rasio, pusat papan Demian, migrasi fixture R2 utuh dan pelestarian edit manual, regresi Day 1/Day 2 dan UI studio. Mix offline `C:/tmp/day3-r3-mix-review.wav` 86 track, tanpa pengurangan gain untuk clipping. Review dengar manusia, browser/GPU dan MP4 penuh masih terbuka; jangan menandainya lulus dari tes CPU.

[Empat gambar review offline R3](../docs/script/day3-r3-visual-review.jpg) diperiksa. Kamera rumah semula masuk atap rumah tetangga; diperbaiki dengan lensa 60/65 derajat agar tetap di gang, lalu dirender ulang. Papan terbaca dan wajah Sari tidak tertutup panel. Tes raycast memeriksa papan tidak terhalang pada tiga rasio. Build memakai dependensi lockfile (Vite 8.3.5); tidak ada perubahan package.json/package-lock.json. HTTP lokal membuktikan 23 aset privat (termasuk suara R3) dapat dimuat admin dan ditolak untuk tamu; sembilan aset publik/shared tetap tersedia. Ini bukan review gerakan GPU atau bukti MP4 penuh.

Sesudah paket diterima, server: jalankan pengecekan build; admin > Produksi pilih **Day 3 R3**. Draf bawaan lama bermigrasi otomatis. Jika masih 4:21 karena draf pernah diedit, **Muat Day 3 terbaru** membuat cadangan sesuai mekanisme studio yang sudah ada. Harus terlihat **21 cue suara, 1:53**. Uji Oke Gas saat pembangunan, alamat “dot kom”, layar penuh/ekspor dan demo fitur akun di domain rilis sebelum publikasi. Pemilik lokal: `K-03e-impl`; penerimaan server/pemilik: `K-03e-qa`.

## Riwayat sebelum R3 (bukan durasi aktif)

**Tambahan terbaru — gestur Pasca dan pelafalan alamat:** baseline tetap `5736160`, melanjutkan working tree paket di bawah. Gestur `boast`, `sneer`, `shrug` diterapkan pada dialog/reaksi yang sesuai di Day 3; tangan, dada dan dagu kembali ke pose dasar setelah aksen singkat, `gestureDelay` dihormati, seek memakai waktu absolut. D24 memakai take Gufron baru “republik wekawekaweka dot kom”, key `day3-dotkom-d24`, klip 6,811 detik; original, word timing dan provenance disimpan. Klip lama dipertahankan untuk draf pengguna. Runtime sekarang **42 shot / 260,674966 detik**. [R3 dua menit](../docs/script/003-day-3-script-r3-draft.md) baru mendapat arahan gestur dan koreksi pelafalan, belum diterapkan penuh.

Verifikasi lokal: Day 3 termasuk perubahan tulang, jeda gestur dan seek ulang; regresi Day 1/Day 2; build berhasil. Batas: belum pemeriksaan dengar manusia atas take baru, visual browser dan MP4 penuh. Tidak ada migrasi/commit/push baru. Server setelah menerima paket: muat Day 3 terbaru di Produksi untuk memeriksa perubahan; jangan menimpa draf suntingan. Tugas `K-03f / lokal` implementasi kecil ini selesai; `K-03e / lokal + server` tetap terbuka untuk R3 penuh dan penerimaan audiovisual/server.

## Paket terbaru: Day 3 bersuara, lanskap dan suara warga - 24 November 2026

**Baseline `5736160 update`; working tree awal bersih. Tidak commit/push/deploy otomatis.** Paket `f719128` di bawah adalah riwayat yang sudah masuk baseline ini. Jangan mengulang atau membatalkan perbaikan server/starter/hunian yang sudah ada.

### Lingkup lokal

- Day 3: 42 shot, **260,418934 detik**. Intro narator udara-sungai-panggung, arah badan warga ke presiden, kamera dialog dari sisi panggung, durasi mengikuti suara, reveal vila Livia/Angel, pengantar game, panel animasi pendaftaran/starter/usulan, penantian warga dan penutup komedi. Draf bawaan dapat dimuat melalui **Muat Day 3 terbaru**; suntingan pengguna dipertahankan/dicadangkan oleh jalur loader yang ada.
- **42 klip suara dari delapan master** tersimpan dengan word timing, envelope dan provenance di `docs/script/day3-voice-provenance.json`; aset `public/audio/produksi/day-3/`. Narator gufron; suara tokoh memakai voice ID yang sudah diperiksa tersedia. Jangan membuat ulang tanpa kebutuhan/otorisasi setelah error provider. Mix runtime 79 track (suara, musik, Foley), peak tidak memerlukan pengurangan gain. Salinan dengar lokal `C:/tmp/day3-r2-mix-review.wav`, dapat dibuat ulang dengan `node tools/render_production_day3_audio_review.mjs <output.wav>`.
- Rumah Livia dua lantai pink; Angel tiga lantai/penthouse/kolam atap. Model bersama jelajah/produksi. ID, alamat, petak 8 x 8 dan status reservasi tetap. Rp200 miliar adalah **nilai cerita**, bukan harga transaksi, saldo, atau hak otomatis akun.
- Sekolah tiga lantai, rumah sakit empat lantai, kepolisian dan markas komando tiga lantai, damkar dua lantai. Tapak/fasilitas tetap 17, tidak menutup jalan. Nama lembaga memakai Republik Wkwkwk. Fasilitas Day 3 hanya staging sampai publikasi resmi didukung/disetujui; playback tidak menulis DB dunia.
- Alam bersama: palet hijau tropis/biru air, Sungai Ngalir, Danau Santuy, taman dan empat siluet tanaman. Jalur lintas sungai mempertahankan tanah jalan. Medan jauh dipotong di area chunk detail untuk menghindari permukaan saling bertumpuk; near/far kamera serta frustum bayangan produksi diperbaiki. Belum bukti hilangnya flicker pada semua GPU.
- Gameplay siang/malam: `world_state` mengirim UTC server dan zona **Asia/Jakarta, UTC+7**. Klien menghitung selisih dengan performance clock, tidak jam perangkat. Cahaya produksi tetap ditetapkan untuk ekspor deterministik.
- Tata Wilayah admin utama membaca koordinat kanonis, 48 reservasi, 24 fondasi, panggung, Koplak/SPPG sesuai fase, 17 fasilitas rencana, air/taman/jalan. Lapisan terbit/rencana, pencarian, pan/zoom dan detail tersedia. Ini **belum editor pemindahan petak resmi**. Laboratorium aset bebas lama dipertahankan dalam panel lipat, renderer baru dimuat ketika dibuka. Publikasi tetap di Dunia bersama.
- Pemain membuka **Usulkan pembangunan** dari profil atau **Alat** jelajah. Isi kategori, fasilitas, lokasi, alasan. Masuk `citizen_ideas` dengan sumber `Game`; status pribadi dibaca melalui asosiasi ID akun. Maksimal tiga per 24 jam. Admin meninjau melalui inbox yang ada. Status editorial tidak menerbitkan bangunan.

### Migrasi dan kontrak usulan

**Sudah dijalankan dua kali di localhost, sukses**, hanya menambah tabel asosiasi; tidak seed/reset akun, dunia, rumah atau uang:

```sh
php tools/migrate_citizen_proposals.php
```

Server harus menjalankannya sesudah pull paket. Dependensi: tabel `citizens` dan `citizen_ideas` yang sudah ada. Tabel baru `citizen_proposals`: PK `(citizen_id, request_id)`, `idea_public_id` unik, `payload_hash`, waktu UTC. Transaksi mengunci akun sebelum memeriksa batas dan menulis inbox/asosiasi. Retry ID sama/payload sama mengembalikan data; payload berbeda ditolak 409. Galat penulisan membatalkan kedua insert.

API `GET api?resource=citizen_proposal`: akun aktif lengkap, hasil `{ok, replayed, proposals, csrfToken}` hanya usulan miliknya. POST resource sama dengan `requestId`, `csrfToken`, `category`, `title`, `location`, `reason`. ID akun/nama/status tidak boleh dikirim untuk menentukan pemilik. CSRF terikat sesi+akun; beralih akun membatalkan token lama. Kategori: pendidikan/kesehatan/ekonomi/infrastruktur/lingkungan/lainnya. Batas byte 70/70/220 untuk judul/lokasi/alasan. 401 tamu, 403 akun/profil/CSRF, 422 payload, 429 batas harian, 503 skema/penyimpanan. Belum voting umum, balasan admin terstruktur, moderasi/lapor atau alokasi anggaran otomatis.

### Bukti lokal

- `test_citizen_proposals.php`: 22 pemeriksaan model/controller MySQL terisolasi; akun bernama sama tetap terpisah, profil, CSRF/beralih akun, replay/conflict, batas, rollback, status inbox dan migrasi berulang. Bukan uji login nyata browser atau race proses serentak.
- `test_republic_revision.mjs`: waktu server, siang/malam, air/jalan/rumah kering, masker detail terrain, siluet tanaman, nilai rumah, lapisan admin/pencarian dan form usulan/session cleanup melalui DOM.
- Day 3: 42 suara pada timeline, seek deterministik, 17 tapak tanpa overlap, 48 nama, 3 rasio kamera, draf suntingan dan tidak memublikasikan dunia. Day 1/Day 2 serta audio/draf Day 2 tetap lolos.
- Dunia, peta, HUD, hunian integrasi CPU, 11 panel navigasi dan panel Hunian & ekonomi lolos. Status admin tetap privat/read-only.
- Build `npm run build` + source/output check lulus. Source hash `6d95c7d001c35f9fe9fd32f50f07d8587679f68bf4e48e467359e8d9768a24ae`. 45 modul publik tidak mengimpor episode; 74 modul admin. HTTP localhost memeriksa 18 aset privat/9 aset publik, termasuk audio Day 3, payload/range/HEAD/logout. Chunk besar tetap peringatan yang sudah ada.
- MP4 mux/decode: fixture teknis H.264/AAC satu detik pada 1080x1920, 1920x1080, 1080x1080 lolos. **Bukan rekaman Day 3 penuh.**
- [Review delapan shot offline](../docs/script/day3-r2-visual-review.jpg): pohon yang menutup dialog diperbaiki dan dirender ulang. Blender memakai cahaya netral; bukan bukti warna WebGL/FPS/browser. Mix penuh belum didengarkan. Narasi tidak boleh dinyatakan natural/final hanya dari waveform.

### Handover berikutnya, berurutan

1. **A-11 + R-03 / server:** setelah pemilik push/pull, catat SHA, `node tools/git-auto-build.mjs --check`, jalankan migrasi usulan. Starter/hunian lama hanya dimigrasikan jika belum ada. Jangan reset fase/proyek demi menampilkan Day 3.
2. **S-02b / server/pemilik:** dua akun nyata kirim usulan, refresh/logout/retry, cek pembatasan dan status inbox sumber Game. Pastikan tamu/nonaktif ditolak, akun lain tidak melihat usulan pribadi. Tambahkan uji race serentak saat mempersiapkan skala publik.
3. **K-03b + R-03 / pemilik/server:** buka admin > Produksi > Muat Day 3 terbaru > Play semua. Dengarkan pengucapan pembuka, jenis suara, jeda/komedi dan mix; fullscreen lalu ekspor MP4 penuh. Periksa gambar/subtitle/domain pada awal, rumah, demo game dan akhir. Baru setelah ini video boleh dianggap final.
4. **W-03b + A-10 / server/pemilik:** HP/desktop, jalan/lari, sungai/jalan penyeberangan, Livia/Angel, zoom dekat/jauh, perubahan siang/malam. Catat GPU/FPS/rekaman flicker; jangan centang dari tes CPU. Zona republik tetap Asia/Jakarta meski host memakai UTC.
5. **ADM-02 / server/pemilik:** Tata Wilayah lapisan terbit vs rencana, pencarian rumah, akses Dunia bersama/inbox, laboratorium lama dan semua menu. Jangan menganggap denah hanya-baca sebagai editor penerbitan bangunan umum.
6. **H-03 / server** klaim identitas terverifikasi tetap prioritas berikut; **H-04 / lokal** menunggu kontrak klaim. **E-03 / lokal/server** ledger/inventaris/siklus tani belum tersedia. Email/Google tetap A-06/A-07, ditunda ke server.

---


## Riwayat paket sebelum 5736160: Day 3, starter pack dan admin — 24 November 2026

**Baseline `f719128`; belum commit/push/deploy.** Paket ini melanjutkan working tree Kampung Perintis, tidak mengulang hasil pull server. Bagian paket sebelumnya di bawah adalah riwayat; status terbaru di sini dan checklist 02 mengalahkan keterangan lama seperti “tidak ada migrasi” atau “hanya kamar Wisma”.

### Hasil yang perlu diterima server

1. Saran avatar kini berubah ketika profesi/gender dipilih. Perubahan masih draf sampai disimpan; thumbnail memakai token permintaan sehingga pilihan lambat tidak mengganti pilihan terakhir.
2. `citizen_starter_grants` memberi **1.000 koin + satu set alat + rumah subsidi privat** sekali per ID akun lengkap. Dipicu GET `citizen_home` dari profil/jelajah; akun lama juga menerima pada request berikut. Kunci baris warga, PK grant dan ID rumah unik mencegah hadiah ganda. Ganti pekerjaan tidak mengulang grant. Angka/modal tidak diterima dari klien. Grant mencatat profesi awal, waktu, versi dan jumlah; belum ledger belanja atau inventaris umum.
3. Rumah subsidi adalah instance privat beralamat `Griya Republik · RS-{ID}`, dengan kamar, ruang duduk, dapur kecil dan teras. Masuk lewat pintu Wisma. Tugas Bu Rani opsional untuk tanaman, tidak mengunci hak rumah. Plant/dekorasi, XP/P01 dan alamat 48 reservasi tidak dihapus. Ini bukan klaim otomatis rumah perintis atau petak baru pada siteplan.
4. Day 3 **Uangnya Warga, Jasanya Presiden** terhubung ke pilihan episode admin. Naskah/animasi 33 shot, 206 detik perkiraan; 17 fasilitas, enam rumah ibadah, 48 rumah bernama, crane dan tahapan konstruksi, simulasi pendaftaran/domain. Musik seri dipakai kembali. **33 ujaran belum direkam, belum final bersuara atau MP4 diterima.** Day 1/Day 2 serta draf suntingan tetap dipertahankan. Tombol Muat Day 3 tersedia jika draf lama masih terbuka.
5. Sebelas panel admin diaudit. Menu baru **Hunian & ekonomi** memisahkan reservasi cerita, akun nyata, fasilitas rencana dan skema backend. `admin_operations` GET privat/no-store memeriksa dunia, hunian, starter dan P01 tanpa kredensial. Direktori mengabaikan respons pencarian lama; pengaturan tidak salah menonaktifkan tampilan Google setelah simpan. Endpoint episode legacy tanpa resource kini admin-only; tidak ada pemanggil game publik.
6. Peta/kanon publik tetap dari DB. Perataan tanah, bangunan baru dan jalan Day 3 hanya staging produksi. Playback/seek/ekspor tidak memublikasikan fasilitas. Jangan mereset fase atau proyek untuk membuat scene tampil.

### Migrasi dan urutan rilis

Migrasi starter berikut **sudah dijalankan dua kali di localhost**; hanya menambah satu tabel, tanpa mass grant/reset:

```sh
php tools/migrate_citizen_starter.php
```

Server memerlukan skema dunia dan hunian dari paket terdahulu. Periksa kondisi DB; bila belum ada jalankan `migrate_republic_world.php`, `migrate_citizen_home.php`, kemudian starter. Ikuti backup deploy. Tanpa tabel starter, Wisma lama tetap berfungsi dan profil menyatakan subsidi belum tersedia; jangan menyatakan fitur sudah aktif.

1. **A-11 / server:** setelah pemilik commit/push/pull, catat SHA, jalankan pemeriksaan build dan migrasi. `assets/game` beserta manifest/catatan hash harus satu paket. Jangan build manual dengan versi dependensi berbeda atau membuang fallback AAC.
2. **ADM-02 + A-10 / server/pemilik:** login admin → buka 11 menu → Hunian & ekonomi (4 status skema) → Produksi → Muat Day 3. Uji deep link/back, draf lama, hak tamu/akun biasa. Email/Google hanya diperiksa keterangannya; konfigurasi dan provider acceptance tetap A-06/A-07.
3. **E-01a/E-02a / server:** dua akun lengkap mendapat alamat berbeda dan 1.000 koin; reload/ganti profesi/login kedua tidak menambah hadiah. Akun belum lengkap/nonaktif ditolak. Buka Jakartawa, masuk lewat Wisma sebelum quest, keluar, ambil tugas Bu Rani, pasang tanaman, login ulang. Periksa layar HP/desktop dan presence privat. Jangan memakai akun follower fiktif atau mencocokkan nama.
4. **H-03 / server:** implementasikan klaim medsos terverifikasi dan review admin sesuai dokumen 06/07. Kriteria: satu rumah–satu akun, retry/race aman, penolakan/audit, tidak otomatis berdasar username. Rancang perpindahan hak subsidi ke rumah perintis tanpa petak gratis ganda.
5. **H-04 + E-03 / lokal/server:** akses tapak setelah kontrak klaim; ledger/inventaris dan satu siklus tani 140 biaya/200 hasil sebagai pilot, bukan transaksi yang sudah tersedia. **K-03b / lokal/pemilik:** selesaikan suara, efek dan review MP4 Day 3 sebelum unggah. Rilis starter pada domain harus mendahului promosi fitur.

### Bukti verifikasi dan batas

- Hunian/starter: **117 pemeriksaan MySQL terisolasi**, termasuk race pemberian, rollback grant+reservasi, profil/CSRF, dua akun bernama sama, ganti profesi, sesi privat, progres tanaman dan migrasi berulang. Tes HTTP CodeIgniter localhost menggunakan satu akun `.invalid` yang dibersihkan beserta grant; tidak mengirim email/OAuth.
- Frontend: onboarding, starter, hunian/geometri/integrasi CPU, rumah perintis, peta/HUD; DOM starter menguji angka server, XSS, logout/respons lambat, retry/dispose dan akses rumah sebelum quest.
- Day 3: 33 shot seek deterministik, tiga rasio kamera, 17 tapak tanpa overlap dengan rumah/jalan, tanah tapak rata, 48 nama, label fitur, musik saja dan tanpa publikasi dunia. Day 2 tetap diuji terpisah.
- Admin: 11 panel/enam base URL, DOM hunian, direktori dengan respons terbalik, status skema/auth/read-only, produksi dan batas chunk privat. Detail audit di [09](09-AUDIT-PANEL-ADMIN.md).
- Render offline: [empat shot](../docs/script/day3-visual-review.jpg), [siteplan](../docs/world/day3-siteplan.svg), [rumah subsidi](../docs/world/rumah-subsidi-review.png). Bukan bukti GPU browser, FPS, mix suara atau MP4 penuh. Browser/perangkat tujuan belum diuji pada paket ini.
- Tidak ada commit/push otomatis; tidak ada migrasi/perubahan server online. Semua pekerjaan lanjutan dan pemiliknya ada di checklist 02 dan ekonomi 08.

Build lokal terbaru berhasil: `d724065624818563870b0f75d3f6ae1a7da8af7e3ac7155bcb07a4d2d40ebdf3`. Pemeriksaan source/output sesuai. Batas distribusi: 40 modul publik tanpa episode dan 69 modul admin; tes HTTP 15 aset privat/9 aset publik lulus. Peringatan chunk besar masih ada; build tidak gagal. Ini bukan pengukuran performa perangkat.

---

## Riwayat paket: Kampung Perintis dan arah game — 24 November 2026

**Baseline yang benar-benar terbaca pada awal paket ini: `f719128` (working tree bersih).** Riwayat `61f5e9a` di bagian bawah adalah baseline pekerjaan sebelumnya, bukan keadaan terbaru. Belum commit/push/deploy untuk paket ini. Baca [rencana gabungan lokal/server](06-GAME-HIDUP-DAN-HUNIAN.md) dan [register alamat](07-REGISTER-RUMAH-PERINTIS.md) sebelum melanjutkan.

### Yang sudah dikerjakan lokal

- `H-01`: 48 rumah bernama di **Kampung Perintis**, timur kawasan lama, x 134–232 / z −86–14. Enam gang A–F, delapan rumah per gang; semua identitas pada roster, termasuk Zizi, mendapat reservasi. DD hanya satu rumah sesuai roster unik. Papan nama cocok dengan warga, empat palet rumah; geometri instanced dan satu atlas papan nama untuk mengurangi draw call. Geometri rumah ada di `citizen-story-homes-geometry.js`; register stabil `citizen-story-homes.json` **bukan tabel kepemilikan akun**.
- `H-02`: denah/minimap diperluas, pilihan **Tujuan di kota → Kampung Perintis** dan pencarian nama rumah. Pemilihan nama memberi alamat serta pintasan jelajah depan rumah. Jalan naik 35%, lari naik 50% dari kecepatan dasar profil; cadence animasi mengikuti perpindahan, gait pemain dipilih eksplisit. Runtime produksi memakai perilaku default lama; naskah/timing Day 1/Day 2 tidak diubah.
- Tulisan NPC/karakter cerita di profil dan jabatan tokoh dihapus; nama dan jabatan tetap ada. Tidak mengubah penghitungan presence menjadi tokoh otomatis. Jumlah akun online tetap dari API.
- Roadmap kini memiliki aturan klaim, urutan pengembangan, tanggung jawab lokal/server, kriteria selesai dan register rumah. AGENTS mewajibkan pembaruan bersamaan dengan perubahan.

**Batas penting:** rumah tapak saat ini eksterior/papan alamat dengan pintu tertutup. Tidak ada API/form klaim, akun pemilik, interior rumah tapak atau izin tamu. Kamar Wisma tetap bisa dipakai melalui tugas Bu Rani. Tidak ada akun follower palsu yang dibuat; nama medsos belum diverifikasi. Tidak ada migrasi baru pada paket rumah eksterior ini.

### Tugas yang dilimpahkan ke server, urut

1. **A-11 — rilis dan smoke test.** Setelah pemilik melakukan commit/push/pull: catat SHA yang diterima, periksa manifest/build, dan migrasi dunia/hunian yang sudah/belum dijalankan. Paket sebelumnya memerlukan `php tools/migrate_republic_world.php` dan `php tools/migrate_citizen_home.php`; jalankan sesuai keadaan DB, bukan seed ulang. Paket eksterior ini tidak memerlukan perubahan DB. Jangan menghapus rumah/P01/dekorasi lama untuk mencoba.
2. Uji domain server: login → Jakartawa → Pusat Jakartawa → Denah rinci → Tujuan di kota → pilih rumah (contoh demian) → Jelajahi. Pastikan nama/alamat sama, gang tidak tertutup pohon/rumah, jalan/lari berbeda, label tokoh tanpa NPC, Bu Rani/Wisma/P01 tetap bekerja. Uji HP/desktop dan akses privat produksi. Catat perangkat dan bukti, baru centang A-10/A-11 sesuai bagian yang benar-benar lulus.
3. **H-03 — bangun layanan klaim identitas rumah.** Ikuti kontrak dokumen 06: pilihan platform/username hanya diwajibkan pada klaim warga cerita, tantangan kode sekali pakai, review admin, alokasi satu rumah ke satu ID akun, ledger dan retry. Pendaftaran umum tidak memaksa akun medsos. H-05 diperlukan untuk nama display yang belum diketahui handle aslinya. Jangan menebak berdasarkan username login/email.
4. Kembalikan handover H-03 dengan nama tabel, migrasi, endpoint/payload/respons, status klaim, kode error, scope data publik/privat, bukti uji dua akun/CSRF/replay/rollback, SHA, dan hal yang belum selesai. **H-04 lokal menunggu kontrak tersebut:** pintu pemilik/interior serta dekorasi rumah tapak. Server tidak perlu menulis ulang 48 model rumah.
5. Setelah pilot, lanjut G-03c/P-02b/P-03a: inventaris umum → variasi pesanan → aktivitas papan nama. S-01/moderasi mendahului tamu/pasar. Email/Google tetap tugas A-06/A-07 tersendiri.

### Verifikasi paket ini

`test_citizen_story_homes.mjs` lulus: semua 48 identitas unik, ID/alamat, label, reservasi tanpa owner, lokasi peta, tabrakan rumah/jalan/petak lama, pintu tertutup, instancing/disposal, kecepatan/cadence serta penghapusan label NPC. Tes peta menjalankan dropdown nama melalui DOM. Integrasi jelajah memakai mount aktual dengan adapter CPU, bukan penerimaan browser/GPU. [Review kawasan dan papan nama](../docs/world/kampung-perintis-review.jpg) memakai geometri runtime yang dirender offline, bukan screenshot browser.

Tes regresi yang lulus: `test_republic_map_ui.mjs`, `test_republic_navigation.mjs`, `test_republic_world_hud.mjs` (delapan viewport/mode input), `test_citizen_home_integration.mjs`, `test_citizen_home.mjs`, `test_republic_construction.mjs`, `test_republic_world.mjs`, `test_production_day2_set.mjs`. Akses aset: `test_entry_boundaries.mjs` (39 modul publik/60 admin), `test_production_asset_access.php`, `test_production_asset_http.mjs` (13 berkas privat/9 public-shared). Tidak ada perubahan backend/DB pada paket ini; tes MySQL klaim belum ada karena H-03 belum diimplementasikan.

`npm run build` dan `node tools/git-auto-build.mjs` lulus. Source hash paket terbaru: `a7e4f72b471d7be1288a78ca00b7b1be923bd94ffb8d70fc8e9f0b3038b6cff0`. Manifest dan aset hasil build disertakan di working tree. `git diff --check` lulus; peringatan chunk besar masih tugas W-01/W-02. Penerimaan visual/GPU/perangkat, rasa kecepatan baru dan rilis server tetap A-10/A-11/P-07, bukan dianggap lulus dari tes CPU.

Aturan kerja: bila rencana berubah, perbarui dokumen 01/06, checklist 02, handover ini dan register 07 bila alamat/identitas berubah. Tulis penanggung jawab berikutnya. Jangan otomatis push atau menandai tugas server selesai dari hasil lokal.

---

## Handover paket sebelumnya (dipertahankan untuk migrasi dan regresi)

**Tanggal:** 24 November 2026. **Baseline sebelum pekerjaan lokal:** `61f5e9a`. Perubahan pada handover ini berada di working tree lokal sampai pemilik melakukan commit/push. Jangan menganggap dokumen ini bukti server online sudah berubah.

**Paket terbaru:** dunia/konstruksi P01 dilanjutkan dengan perbaikan HUD/LARI dan hunian awal Wisma Warga. Tugas Bu Rani, kamar per akun dan tanaman pada rak tersimpan di database. Migrasi hunian sudah dijalankan di localhost; server memerlukan migrasi tambahan di bawah. SMTP/Google **ditunda ke server**; tidak ada pengiriman audio, email, OAuth nyata atau push otomatis.

**Perbaikan antarmuka akun berikutnya:** selector `.google-sso-button>span` dahulu memberi ukuran ikon 23×23 piksel juga kepada teks. Kini ikon/label memakai class masing-masing, teks 14 piksel dapat mengalir sesuai lebar tombol, dan status tidak tersedia tetap terbaca. Pada profil akun yang sudah masuk, tombol Google/pesan pendaftaran disembunyikan; intro menjelaskan penyuntingan profil. Backend/OAuth tidak diubah. Tes `test_citizen_onboarding.mjs` memeriksa cascade CSS nyata, tampilan guest/logged-in, Google tersedia/tidak tersedia dan tombol simpan profil. Ini DOM, bukan penerimaan browser/perangkat.

Label pilihan rumah saat daftar tetap **Gaya rumah impian**. Keterangan kini membedakan preferensi rumah tapak dari kamar awal Wisma. Nilai lama tetap kompatibel; tabel hunian menyimpan kamar/progres secara terpisah. Kamar dasar disetujui pemilik; hadiah follower masih berupa arah kosmetik, belum ada verifikasi atau klaim.

## Hunian awal dan perbaikan jelajah — 24 November

Cara mencoba: masuk dengan profil lengkap → **Jakartawa → Pusat Jakartawa → Denah rinci → Tujuan di kota → Bu Rani · mulai di sini → Jelajahi**. Di dekat Bu Rani, tekan tombol tugas atau E, berjalan ke pintu Wisma mengikuti panah/jarak, serahkan paket, lalu **Masuk kamar**. Klik rak atau **Taruh tanaman**; **Keluar kamar** mengembalikan pemain ke pintu wisma. **Tujuan di kota → Wisma Warga** menyediakan pintasan kembali. Tidak perlu mengaktifkan proyek P01 untuk tugas sambutan.

- LARI kini tombol toggle untuk mouse/sentuh; Shift tetap dapat ditahan. Minimap, profil, navigasi, pekerjaan dan kontrol tidak lagi memakai posisi sama. Menu **Alat** menampung avatar, musik dan mode rekam. Pada layar kecil, rincian proyek mulai terlipat; membuka rincian sementara memakai area panel atas dengan tombol gerak tetap tersedia.
- Geometri Wisma berada di `(38,-3)`, pintu `(38,3)`, Bu Rani di `(9,6)`; tidak mengambil petak P01–P24. Vegetasi publik menghindari tapak. Set produksi Day 1/Day 2 tidak mendapat Wisma atau NPC baru secara otomatis.
- API `citizen_home` privat memberi reservasi kamar pada GET pertama akun lengkap. Satu tugas antar membuka akses dan hadiah. POST menerima aksi terbatas, requestId dan CSRF; server menentukan identitas, slot, progres serta imbalan. Paket/hadiah tidak ditentukan klien.
- Kamar ditampilkan dalam adegan 3D privat untuk penataan satu rak; belum dapat berjalan di interior, mengundang teman, membeli perabot atau memperoleh rumah tapak. Masuk mengikat mode interior ke sesi, menghentikan presence publik sesi itu; keluar aman tanpa presence. Perangkat lain harus masuk sendiri. Posisi luar tetap memakai presence klien, bukan anti-cheat gerak penuh.
- Tes backend `tools/test_citizen_home.php`: **72 pemeriksaan** pada MySQL terisolasi/HTTP adapter, dua akun, browser kedua, sesi/CSRF/profil, jarak/waktu, hadiah satu kali, slot, replay, rollback dan race. Tes `tools/test_citizen_auth_http.php` juga menjalankan **routing, loader, registrasi/login dan sesi CodeIgniter localhost asli**, lalu tugas/kamar/rak/login ulang; akun sementara `.invalid` beserta empat tabel progres/presence dibersihkan. Tidak mengirim email.
- Tes frontend `test_citizen_home.mjs`, `test_citizen_home_geometry.mjs`, `test_citizen_home_integration.mjs`, `test_republic_world_hud.mjs` lulus: replay setelah respons hilang, refresh bertumpuk, pergantian akun, kontrol/keadaan privat, disposisi, tabrakan/pintu dan delapan ukuran/mode input. Integrasi memakai mount asli dengan adapter CPU, **bukan browser/GPU**. [Review Wisma dan kamar](../docs/world/wisma-kamar-review.jpg) adalah render offline geometri runtime.
- Target waktu 5–10 menit dan penerimaan visual di HP/desktop belum diuji dengan pemain. Setelah pilot, lanjut variasi pesanan, inventaris umum dan satu kegiatan kreatif. Jangan menyatakan kunjungan, ekonomi, hadiah follower, atau tiga pekerjaan penuh sudah tersedia.

**Migrasi hunian wajib saat rilis server:** sesudah backup sesuai prosedur deploy, jalankan:

```sh
php tools/migrate_citizen_home.php
```

Menambah `citizen_homes`, `citizen_home_requests`, `citizen_home_ledger`; tidak mengubah profil, dunia, proyek P01 atau isi kamar yang sudah ada. Dua kali eksekusi localhost berhasil. Migrasi tidak membagikan kamar massal; reservasi dibuat ketika akun lengkap pertama kali membuka fitur. Tanpa migrasi, fitur memberi pesan 503 hunian belum siap. Publikasi Wisma disertakan pada paket game atas persetujuan pemilik, bukan hasil survei atau mutasi fase episode.

## Perbaikan hasil pull yang dipertahankan

| Bagian | Kontrak yang tidak boleh mundur |
|---|---|
| Distribusi frontend (`6889155`) | Build `assets/game/`, manifest dan catatan hash ikut Git. Pre-commit membangun/stage hasil yang diperlukan; pre-push memeriksa konsistensi. Server menerima hasil build melalui pull; tidak perlu Node hanya untuk menyajikan rilis. |
| Presence (`61f5e9a`) | Ruang bersama `destination: republic`, `region: world`; maksimal 12 akun nyata terdekat. Pasca dan Bu Rani adalah dua NPC yang diberi penanda, bukan akun online. Poll sekitar 1,6 detik, penemuan 55 m, chat 5 m dan interpolasi dipertahankan. Mode kamar privat menghentikan publikasi posisi sesi. Jangan memuat kembali 48 pemeran episode sebagai pemain online. |
| MP4 | `@mediabunny/aac-encoder` lazy fallback saat AAC native tidak tersedia; Mediabunny/encoder tetap 1.66.2. Tombol ekspor dapat menunggu scene selesai dibangun. Jangan mengembalikan tombol diam atau membuang fallback. |
| Public/admin | Episode, modul/chunk dan audio produksi privat dengan pemeriksaan sesi server. Geometri netral/shared tetap tersedia untuk dunia publik. |
| Dunia | ID dan anchor kota tetap. Tiga kota di daratan utama, dua di pulau lain; 25 chunk terrain sekitar pemain. Awal 24 fondasi, sesudah Day 2 hanya dua gedung program selesai. |
| Konten | Naskah/audio Day 1/Day 2, pemilihan suara, kamera dan pemeran tidak ditulis ulang pada pekerjaan ini. Angka runtime terbaru mengalahkan catatan PR lama. |

Coastline kini lebih berlekuk dan ilustrasi atlas diperbarui menggunakan sumber geometri bersama. Ini perubahan peta yang diminta, bukan pemindahan koordinat kota/jalan. Tes dunia dan navigasi memeriksa konsistensinya.

## Perubahan lokal baru

| Area | Berkas utama | Perilaku |
|---|---|---|
| Rekomendasi profesi | `game-src/citizen-professions.json`, `.js`, `citizen-accessories.js` | 23 master awal × 2 gender. Variasi tubuh/kulit/wajah/rambut, wardrobe dan alat peran. Pilihan manual bertahan; saran diterapkan ulang melalui tombol. ID profesi tetap dapat diracik dan menyimpan aksesori. |
| Aksesori koki | `citizen-accessory-designs.json`, `tools/citizen_accessories.py` | Topi koki baru mengikuti tulang kepala, tanpa membangun ulang GLB besar. Render offline dan runtime menggunakan definisi sama. |
| Form/kartu | `main.js`, `citizen-identity.js`, `citizen-auth.css`, `application/views/game.php` | Profil draft disimpan melalui tombol; kartu menggunakan data tersimpan. Nomor warga stabil, tanpa biodata privat pada kartu. Gaya modal responsif. |
| Auth | `Api.php`, `Semesta_model.php`, `citizen_identity_helper.php` | Login username/email, pilihan layanan sesuai konfigurasi, email belum diverifikasi tidak dinyatakan verified, Google subject stabil/state expired, profil wajib lengkap. |
| Navigasi/ilustrasi | `republic-map.js`, `republic-map-art.js`, `republic-map.css`, `republic-world-layout.js`, bagian peta `main.js/game.php` | Klik kota langsung membuka wilayah, kontrol reset “Lihat semua”, atlas dan wilayah lebih sederhana. |
| Keadaan resmi | `Republic_world_model.php`, `republic_world_helper.php`, rute baru `Api.php`, `republic-world-state.js` | Seed after-day2, API no-store, versi fase/proyek, sinkronisasi tiga detik. Snapshot lama tidak memundurkan progres; data privat tidak masuk store publik. Snapshot pertama wajib sebelum jelajah, dengan status/retry saat gagal. |
| Publikasi admin | `admin-world-state.js/.css`, view admin `shared-world` | Fase, aktifkan/jeda/resume proyek, alasan, konfirmasi tinjau, CSRF, expectedVersion, requestId dan riwayat. Konflik meminta muat ulang; retry jaringan memakai ID yang sama. Playback produksi tidak menulis fase. |
| Konstruksi | `republic-construction.js/.css`, `republic-construction-geometry.js`, integrasi openworld/peta | Ambil kit di depot, bawa ke P01, serahkan (+2 XP), pasang selama minimal dua detik (+5 XP). Dua belas komponen membentuk rumah. Progres, bawaan dan timer pulih setelah reload. |
| Rencana | `roadmap/`, `AGENTS.md`, pointer README/dokumen lama | Konsep game dipisah dari produksi, checklist dan kelanjutan server wajib diperbarui. |

## Migrasi database dan layanan akun

**Migrasi dunia wajib untuk paket terbaru:** enam tabel tambahan `world_state`, `world_projects`, `world_publications`, `citizen_work_state`, `world_action_requests`, `citizen_work_ledger`. Jalankan sesudah backup menggunakan konfigurasi privat aplikasi, bukan mengulang seed seluruh database:

```sh
php tools/migrate_republic_world.php
```

Migrasi telah dijalankan dua kali di localhost: seed tetap after-day2 versi 1 dan `jakartawa-home-01` draft dengan progres nol; akun/profil tidak ditulis. `CREATE TABLE IF NOT EXISTS` dan `INSERT IGNORE` mempertahankan publikasi/progres yang sudah ada. Perubahan skema selanjutnya perlu migrasi baru, jangan mengandalkan perintah ini untuk mengubah struktur tabel lama.

**Migrasi akun dari paket sebelumnya:** kolom nullable `citizens.google_sub` (ASCII, case-sensitive) dan unique index `uq_citizens_google_sub`. Schema/setup akun baru juga sudah mengenalnya. Jika belum diterapkan, gunakan migrasi sempit ini saat pengerjaan akun di server:

```sh
php tools/migrate_citizen_google.php
```

Di lokal perintah dijalankan dengan `C:\xampp\php\php.exe`, dua kali untuk memeriksa idempotensi; berhasil tanpa mengubah profil warga. Di server jalankan memakai konfigurasi database privat aplikasi yang sama setelah backup sesuai prosedur deploy. Migrasi tidak menulis kredensial ke output. Tanpa kolom itu Google dinyatakan belum tersedia, bukan memaksa query yang rusak.

Konfigurasi auth tetap dibaca dari environment atau berkas privat di luar repository. Lokasi bawaan server `/www/server/php/81/etc/semesta-auth.php`; dapat diatur melalui `SEMESTA_AUTH_CONFIG_FILE`. Variabel yang didukung meliputi `SEMESTA_SMTP_HOST`, `SEMESTA_SMTP_PORT`, `SEMESTA_SMTP_USER`, `SEMESTA_SMTP_PASSWORD`, `SEMESTA_SMTP_CRYPTO`, `SEMESTA_MAIL_FROM`, `SEMESTA_MAIL_FROM_NAME`, `SEMESTA_GOOGLE_CLIENT_ID`, `SEMESTA_GOOGLE_CLIENT_SECRET`. Jangan menyalin nilainya ke Git/dokumen.

Google redirect URI harus persis hasil `site_url('api?resource=google_sso&action=callback')` pada base URL deployment, termasuk subfolder/index.php jika konfigurasi memakainya. Jangan menyalin callback localhost ke OAuth produksi. Endpoint `api?resource=auth_options` hanya melaporkan boolean ketersediaan, tidak membuka rahasia.

**Temuan lokal:** registrasi email tersedia; verifikasi wajib mati; SMTP belum tersedia; Google belum tersedia. Akun baru yang belum menerima verifikasi tetap berstatus belum diverifikasi walaupun dapat masuk. Ini verifikasi akses email/provider, **bukan KYC dokumen resmi**. Akun legacy yang dahulu diberi `email_verified=1` ketika gate mati belum diaudit ulang massal; jangan mengubah semua akun tanpa rancangan migrasi bukti verifikasi.

Google memakai `sub` untuk identitas stabil. Email pihak ketiga tidak otomatis ditautkan tanpa pembuktian akun lama; Gmail/Workspace terverifikasi mengikuti kebijakan authority Google. Jika email provider berubah, login sub tetap dapat bekerja tetapi tidak membuat alamat tersimpan yang berbeda menjadi terverifikasi. Sumber teknis: [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect), [email authority Google](https://developers.google.com/identity/gsi/web/reference/html-reference), [email CodeIgniter 3](https://codeigniter.com/userguide3/libraries/email.html).

## Bukti verifikasi dan batasnya

- `php tools/test_republic_world.php`: **54 pemeriksaan** dengan controller/model asli, HTTP/session adapter uji dan MySQL terisolasi. Dua akun, publikasi/fase/riwayat, CSRF, profil belum lengkap, versi konflik, timer/jarak, replay tanpa mundur, stok sisa, rollback paksa, migrasi berulang. Proses PHP independen memperebutkan unit terakhir: hanya satu kontribusi dan satu hadiah. Database/sesi uji dibersihkan; ini bukan login browser atau uji beban produksi.
- `node tools/test_republic_world_state.mjs`: dua klien/reload, penolakan versi lama, pembuangan data privat, snapshot beku, koneksi gagal/retry, satu request aktif dan dispose.
- `node tools/test_republic_world_gate.mjs` dan `--restore`: peta tetap bisa dinavigasi ketika snapshot pertama pending/gagal/rusak; jelajah menunggu server. Retry, data terakhir saat offline, back/forward cache, serta navigasi sengaja mengalahkan pemulihan posisi lama.
- `node tools/test_admin_world_state.mjs`: baca tanpa mutasi, publikasi/review, status proyek, alasan/riwayat aman, konflik, retry ID sama, 401/403 dan lifecycle. `test_admin_navigation.mjs` memeriksa view baru pada enam base URL.
- `node tools/test_republic_construction.mjs`: alur lengkap, radius/timer, presence segar, retry, akun berganti, reload, guest, rekonsiliasi versi serta collider/lantai/disposal. `test_republic_map_ui.mjs` memastikan P01 sinkron di denah/minimap dan 23 petak lain tetap fondasi.
- `node tools/test_republic_construction_pose.mjs`: 144 sampel pegangan pada enam profil GLB dan Idle/Walk/Run. Kedua tangan mencapai kit; kepala/kaki tetap, pose normal dipulihkan sebelum animasi berikut atau saat kit dilepas. Ini pemeriksaan rig CPU, belum penilaian gerak pada layar perangkat.
- HTTP CodeIgniter localhost: world_state 200, after-day2 versi 1 dengan proyek draft; tamu ditolak 401 pada world_admin/world_work. Tidak mengaktifkan atau memajukan proyek live saat pengujian.
- [Review tahap rumah](../docs/world/construction-stages-review.jpg) dirender offline dari geometri runtime yang sama. Menemukan dan memperbaiki penutup segitiga atap, collider depot setelah selesai, dan permukaan tangga. Bukan bukti frame rate/WebGL perangkat.

- `php tools/test_citizen_identity.php`: nomor stabil, proyeksi kartu terbatas, verifikasi, pelengkapan profil dan kebijakan subject/email Google.
- `php tools/test_citizen_auth.php`: fixture auth/API, state/callback/expiry/cancel sebelum network, token email dikonsumsi sekali. Tidak mengirim pesan eksternal.
- `node tools/test_citizen_onboarding.mjs`: 46 rekomendasi, pilihan manual, mengganti saran secara eksplisit, draft profil/editor asli, penyimpanan dan kartu dengan teks aman.
- `php tools/test_citizen_auth_http.php`: HTTP + database localhost untuk daftar, reload, update, logout, login email, avatar dan kartu tetap. Akun `.invalid` sementara dibersihkan; tidak memakai email orang lain.
- Tes peta/dunia/presence: lihat catatan hasil akhir di bawah. DOM, geometri dan fixture presence tidak menyatakan WebGL/GPU atau dua perangkat sungguhan telah diuji.
- Render Blender memeriksa contoh polisi, konstruksi, medis dan koki pada dua gender dari GLB yang sama. Render SVG memeriksa seni atlas/wilayah. Keduanya bukan screenshot browser.
- Browser otomatis tidak tersedia pada sesi ini karena pembatasan alat sebelumnya; tidak dicoba lewat jalur alternatif. Pemeriksaan visual/interaksi HP/desktop dan login Google/email nyata tetap tugas `A-06`, `A-07`, `A-10`.

## Melanjutkan di server

1. Tarik commit yang dipilih pemilik; cocokkan sumber, manifest dan build. Baca handover ini dan checklist, kemudian periksa `git status` agar perubahan server tidak tertimpa.
2. Terapkan migrasi sempit, termasuk `php tools/migrate_citizen_home.php` untuk tiga tabel hunian baru; migrasi ini sudah dijalankan di localhost, belum di server. Periksa konfigurasi auth secara privat dan ketersediaan boolean. Jangan menyebut Google/SMTP selesai sebelum benar-benar diuji pada domain server.
3. Smoke test: buka atlas, satu klik setiap kota, kembali ke atlas, masuk distrik/denah/jelajah, ganti avatar, login ulang, kartu warga, dua akun dekat. Coba tugas Bu Rani, antar paket, masuk kamar, taruh tanaman, keluar dan login ulang untuk memeriksa penyimpanan. Cek public tidak dapat memuat episode/chunk/audio admin; admin masih dapat memutar/ekspor.
4. Untuk mencoba konstruksi, buka `/admin/?view=shared-world` → **Rumah contoh P01** → isi alasan pilot, tinjau dan aktifkan. Di game: Jakartawa → denah rinci → Permukiman warga → Jelajahi titik ini. Masuk dengan profil lengkap, dekati depot, lalu ikuti petunjuk/tombol atau E. Rumah contoh bukan hasil survei dan belum memberi kepemilikan pribadi.
5. Uji dua akun pada browser/perangkat sasaran: bawaan bertahan setelah reload, kontribusi saling terlihat, kit sisa bisa dikembalikan, pause/resume jelas, pintu/tangga dapat dilalui, kontrol HP tidak bertabrakan, chat/presence tetap bekerja. Ukur frame time/memori/query dan catat penerimaan A-10/A-11/P-07. Rumah selesai tidak dapat direset dari UI; gunakan staging untuk pilot berulang.
6. Setelah pilot, perluas P-02/P-03 (variasi pesanan logistik dan kegiatan kreatif), inventaris umum G-03/G-04 dan hunian P-05. Konsep kamar awal sudah disetujui dan alur satu tugas/satu dekorasi sudah diterapkan; interior berjalan bebas, tamu, serta penataan bebas belum tersedia. Jadwalkan A-06/A-07 ketika pengerjaan email/Google di server dilanjutkan. Jangan menganggap konfigurasi atau build sebagai pengujian layanan nyata.
7. Setiap tugas memperbarui checklist, bukti, keputusan dan handover. Jangan otomatis push.

## Catatan rilis lokal

Transaksi proyek saat ini memakai satu kunci baris dunia, kemudian proyek/pemain, untuk menjaga urutan kunci dan atomicity. Cukup untuk prototipe satu proyek; beban serentak belum diukur. Posisi interaksi berasal dari presence klien (harus segar, di ruang yang sama, dekat target, serta memenuhi waktu minimum), **bukan anti-cheat gerakan penuh**. Ledger/request menyimpan jejak kontribusi; kebijakan retensi dan pemantauan ukuran tabel belum dibuat. Fase Day 2 boleh diganti admin namun tidak mereset kit/XP/progres rumah. Pemulihan operasional memakai backup yang sesuai, bukan menghapus tabel atau requestId secara acak.

`npm ci` menyelaraskan dependency lokal dengan lockfile hasil pull; sebelumnya folder `node_modules` belum memiliki encoder AAC. Package/lockfile dan kode fallback server tidak diubah. `npm run build` berhasil menggunakan Vite 8.3.5; `node tools/git-auto-build.mjs` menyatakan source/build sesuai. Source hash build lokal terbaru setelah hunian dan perbaikan HUD, 24 November 2026: `7feca074aed6281e4fff13dfee398cbc0d0363717f6fe28eb36a5929acb45ae5`. Tes onboarding, navigasi republik, batas entry publik/admin dan lint PHP view lulus. Peringatan chunk besar masih ada; optimasinya tugas W-01/W-02, bukan disembunyikan.

Pemeriksaan tambahan yang lulus:

```sh
node tools/test_republic_map_ui.mjs
node tools/test_republic_navigation.mjs
node tools/test_republic_world.mjs
node tools/test_republic_presence.mjs
node tools/test_citizen_roster.mjs
node tools/test_entry_boundaries.mjs
php tools/test_production_asset_access.php
node tools/test_production_asset_http.mjs
node tools/test_production_studio.mjs
node tools/test_production_ui.mjs
node tools/test_production_mp4.mjs
```

Tes HTTP aset pada build 24 November memeriksa 13 berkas privat dan 9 berkas graph public/shared, termasuk payload, MIME, Range, HEAD dan logout. Batas entry memisahkan 36 modul sumber publik dari 60 modul admin. Tes MP4 sebelumnya membuat serta mendekode fixture H.264/AAC 1 detik pada 1080×1920, 1920×1080 dan 1080×1080; **bukan** penerimaan footage Day 2 atau encoder browser. PHP lint untuk seluruh berkas PHP yang diubah dan `git diff --check` lulus.

Review akhir menemukan balapan saat halaman memulihkan jelajah sebelum request akun selesai. Event akun kini menghentikan jelajah jika profil ternyata belum lengkap dan membuka pelengkapan profil. Tes navigasi memeriksa respons terhadap hasil akun yang terlambat serta memastikan menutup modal tidak melanjutkan dunia yang sudah dihentikan.

Sumber review visual: [8 rekomendasi profesi](../docs/characters/profession-onboarding-review.jpg) dan [seni atlas tanpa overlay tombol/label HTML](../docs/world/atlas-onboarding-review.jpg). Gambar memakai model/geometri asli; tidak mengaku screenshot browser. Untuk mengulang avatar: ekspor dengan `node tools/review_citizen_professions.mjs`, kemudian jalankan Blender dengan `tools/render_avatar_v15_presets.py -- --presets-json <hasil-json> --ids <daftar-id> --output-dir <folder>`.

Hasil build harus ikut commit sumber saat pemilik memublikasikan; jangan mengirim source saja. Tidak ada staging, commit atau push otomatis dalam pekerjaan ini. Pemeriksaan eksternal dan visual perangkat tetap terbuka di checklist.

# Tahapan dan checklist

Status per 24 November 2026. Centang setiap hasil secara terpisah. Urutan bergantung pada kemampuan yang diperlukan, bukan janji tanggal.

## Paket lanjutan aktif — Day 3, starter pack dan audit admin

- [x] `A-09b-impl / server` Ketuk titik regional atau denah langsung membuka jelajah; titik Wisma tertera pada denah, minimap dan dunia saat tugas paket aktif. Denah yang dibuka dari jelajah memberi tombol kembali ke posisi terakhir. Label HP dan HUD disusun ulang tanpa teks tumpang tindih pada pratinjau Chrome 390×844; tes navigasi, marker dan kontrak delapan viewport lulus.
- [x] `H-02b-impl / server` Nama Pasca dan Bu Rani tetap tampil di atas tokoh pada jarak baca lebih jauh, tanpa label NPC; tokoh tidak dihitung sebagai pemain online.
- [ ] `A-09b-qa / pemilik + server` Pada HP sentuh dan desktop nyata, jalankan tugas Bu Rani sampai paket selesai, buka/tutup denah, klik semua titik dan pantau teks serta marker saat bergerak. Selesai bila lokasi Wisma ditemukan tanpa arahan luar, kembali tidak memindahkan pemain, nama tokoh terbaca, dan tidak ada teks/kontrol tertutup.

- [x] `W-04-impl / server worktree` Status dua belas fasilitas Jakartawa ditambahkan ke snapshot dunia berversi; geometri jelajah, siteplan, minimap, Tata Wilayah dan Hunian & ekonomi membacanya. Lima fasilitas ekonomi belum dibangun. Migrasi idempoten dan audit disiapkan; tes JS, PHP lint dan build lokal dicatat di handover. Belum berarti database rilis berubah.
- [x] `W-04-deploy / server` Checkout domain diperbarui ke `539378b`, DB rilis dicadangkan dan migrasi dijalankan dua kali (12 lalu 0 tambahan). API domain mengembalikan dunia versi 2 serta 12 fasilitas `built`; pemeriksaan sesi dan perangkat nyata tetap `W-04-release`.
- [ ] `W-04-release / server + pemilik` Setelah paket dipublikasikan, backup DB, jalankan `php tools/migrate_jakartawa_facilities.php` sekali, ulangi untuk memeriksa idempotensi, lalu cek versi/audit dan dua belas bangunan pada dua sesi game, siteplan, minimap dan Tata Wilayah di HP/desktop. Kriteria selesai: seluruh tampilan sepakat dengan respons `world_state`, lima tapak ekonomi tidak muncul sebagai bangunan, tidak ada regresi navigasi/performa.
- [x] `A-12-impl / server worktree` Login akun berprofil lengkap langsung menutup form onboarding dan memakai konfigurasi avatar V15 tersimpan. Menu profil di peta tetap membuka editor; fixture login ulang dengan konfigurasi tersimpan lulus.
- [ ] `A-12-qa / server + pemilik` Pada domain, uji akun lama dan baru, login ulang, edit avatar lewat menu peta, refresh serta sesi kedua. Kriteria selesai: avatar yang sama tampil tanpa pemilihan ulang dan perubahan hanya setelah Simpan.

- [x] `ADM-04-impl / server worktree` Sebelas menu admin mendapat URL, method controller dan file view sendiri. `Admin::index()` hanya mengalihkan tautan lama `?view=`; autentikasi memakai helper bersama. Layout header/sidebar dipakai bersama, sedangkan setiap respons merender satu partial halaman dan modul JavaScript sesuai halaman. Sidebar dikelompokkan, menu ponsel menjadi drawer, layout header/kartu/filter diperbaiki. URL Log pengunjung tetap `/admin/visitors` pada periode baku 30 hari; filter 7/90 hari hanya berada di halaman itu. Build, fixture enam base URL, tes panel terkait dan tangkapan layar Chrome headless desktop/ponsel lulus pada worktree; belum rilis domain.
- [ ] `ADM-04-qa / pemilik + server` Setelah paket diterbitkan, buka tiap URL dengan sesi admin nyata pada HP/desktop; uji login langsung ke halaman, menu drawer, filter yang tidak terbawa ke menu lain, refresh/back, Studio Avatar, peta 3D, produksi, dan halaman data. Kriteria selesai: seluruh 11 halaman dapat dipakai tanpa overflow/aksi tersembunyi dan waktu buka halaman ringan dapat diterima pemilik.
- [x] `ADM-03b-impl / server worktree` Tata Wilayah menampilkan atlas 5 kota/3 daratan dan 25 kawasan dari layout kanonis game; tiap kota dapat dibuka ke peta regional dan denah. Implementasi awal menampilkan lapisan terbit/rencana; keputusan terbaru `W-04-impl` menggantinya dengan status server dan filter wilayah. Empat denah kota lain tetap lahan belum dibangun. Belum rilis domain.
- [ ] `ADM-03b-qa / pemilik + server` Setelah rilis, dengan sesi admin pada HP/desktop: pilih semua 5 kota, buka kawasan masing-masing, periksa pan/zoom/reset dan denah lahan; bandingkan posisi/kategori dengan peta jelajah, lalu periksa lapisan Jakartawa dan fase server. Kriteria selesai: seluruh area dapat ditemukan dan status rencana/terbit tidak tertukar, tanpa overflow atau kendali yang tidak dapat disentuh.

- [x] `K-03e-impl / lokal` R3 penuh terpasang: 33 shot/113,48 detik, 21 dialog (3 narator), Oke Gas kontinu 20 detik, insert rumah Demian, Sari memandu demo game bertahap dan punchline Climenzo. Tes episode/migrasi R2/edit manual serta regresi Day 1/Day 2/UI lulus. Rincian verifikasi di handover.
- [ ] `K-03e-qa / pemilik + server` Dengarkan mix/intonasi, tonton gerak di browser dan MP4 penuh, uji fitur yang dipromosikan pada server. Demo antarmuka episode adalah simulasi, bukan bukti lulus pendaftaran/live chat di server.

- [x] `K-03f / lokal` Gestur Pasca per konteks (`boast`, `sneer`, `shrug`, reaksi mendengar) dan klip D24 Gufron “wekawekaweka dot kom” diterapkan ke episode aktif. Tes rig/gestureDelay/seek, regresi Day 1/Day 2 dan build lulus. 42 shot / 260,67 detik; bukan R3 dua menit penuh. Review dengar dan visual tetap bagian K-03e.

- [x] `K-03d / lokal` Tulis [draf Day 3 R3](../docs/script/003-day-3-script-r3-draft.md) sekitar dua menit dan masukkan aturan backsound/pelafalan/insert papan ke acuan. Selesai sebatas naskah, bukan episode aktif.
- [ ] `K-03e / lokal + server` Penerapan selesai pada `K-03e-impl`; penerimaan audiovisual/server tersisa pada `K-03e-qa`. Kriteria selesai keseluruhan: klaim demo dapat dilakukan di server, musik terdengar, ucapan jelas dan ekspor penuh tidak terpotong/beradegan kosong.

Baseline paket revisi `5736160`; perubahan terbaru masih working tree lokal, tanpa commit/push. Baca handover terbaru sebelum bagian paket terdahulu di bawah.

- [x] `A-02b` Pilih profesi/gender memperbarui draf saran avatar; avatar tersimpan berubah hanya setelah Simpan. Thumbnail lambat tidak menimpa pilihan terbaru. Tes onboarding 23 profesi × dua tubuh lulus.
- [x] `E-01a` Grant 1.000 koin dan satu set alat sesuai profesi, sekali per ID akun lengkap. Akun lama menerima pada request berikutnya; ganti profesi tidak menambah hadiah. Tabel grant menyimpan waktu, versi, jumlah awal dan saldo. Race, rollback, isolasi akun, retry dan migrasi berulang diuji.
- [x] `E-02a` Rumah subsidi privat beralamat stabil, kamar/ruang duduk/dapur kecil/teras, akses melalui Wisma tanpa wajib menyelesaikan quest. Tugas Bu Rani tetap memberi tanaman; dekorasi lama tersimpan. UI membaca data server. Belum petak publik, kunjungan atau klaim rumah perintis.
- [x] `K-03a` Konsep/naskah Day 3, 42 shot/260,42 detik, simulasi pendaftaran, bangunan bertahap, 17 tapak dan 48 rumah bernama; tersedia di studio admin. Siteplan dan empat render offline diperiksa. Tidak menerbitkan dunia.
- [ ] `K-03b` **Lokal + pemilik:** 42 ujaran sudah diproduksi dan diukur, envelope lip-sync dan mix terhubung. Dengarkan seluruh mix dan tonton MP4 penuh di perangkat sasaran; belum disebut final.
- [x] `ADM-01` Audit 11 panel: perbaikan keterangan sumber data/status/fungsi, panel Hunian & ekonomi, API status privat, respons filter direktori terbaru, episode legacy privat, simpan pengaturan mempertahankan status Google. Bukti DOM/controller, bukan browser nyata. Lihat dokumen 09.
- [ ] `ADM-02` **Server + pemilik:** smoke test semua panel pada domain rilis, termasuk hak admin, deep link, draft lama, load Day 3, pengaturan tanpa mengubah SMTP/OAuth, tampilan HP/desktop.
- [ ] `E-03` **Lokal + server:** siklus tani beli–tanam–panen–jual dengan ledger transaksi/inventaris, harga server, stok/timer dan retry. Aset/peta rencana tersedia, transaksi belum dibuat.
- [ ] `E-04` **Lokal + server:** pembelian/peningkatan rumah setelah E-03, izin pemilik dan stok atomik. Jangan menganggap preferensi gaya sebagai kepemilikan.
- [ ] `E-05` **Pemilik + lokal:** pilot ekonomi 1.000 koin; contoh biaya 140/penjualan 200 belum harga produksi final.

Urutan server: **A-11 + ADM-02** (termasuk migrasi starter) → **H-03** klaim identitas → kontrak inventaris/transaksi **E-03**. Email/Google A-06/A-07 tetap ditunda ke server. Tugas lama yang belum dicentang adalah pengembangan lanjutan/penerimaan, bukan klaim sudah selesai oleh paket ini.

- [x] `K-03c` Intro udara-sungai-panggung, arah badan warga, dialog terukur, pengenalan game, usulan, rumah khusus, penantian warga dan ending diperbarui. Uji timeline/seek dan render offline; K-03b tetap terbuka.
- [x] `W-03a` Palet tropis, sungai/danau, empat siluet tanaman, masker overlap terrain, clipping kamera dan bayangan stabil diimplementasikan. Tes geometri/kontrak; flicker GPU dan FPS belum diterima.
- [x] `G-05a` Waktu server UTC dengan zona tampilan Asia/Jakarta, cahaya siang/malam memakai waktu monotonic setelah sinkronisasi. Produksi tetap memakai pencahayaan yang ditetapkan sutradara.
- [x] `H-06a` Livia vila pink dua lantai; Angel tiga lantai/penthouse dengan nilai cerita Rp200 miliar. ID/alamat/petak/klaim tetap. Nilai bukan transaksi wallet.
- [x] `S-02a` Usulan pembangunan autentikasi/CSRF, maksimum tiga per 24 jam, retry idempotent, inbox admin dan status pribadi. Migrasi tambahan lokal dua kali; belum rilis server.
- [x] `ADM-03a` Tata Wilayah utama menjadi masterplan kanonis, lapisan terbit/rencana, pencarian, pan/zoom, detail dan akses Dunia bersama/inbox. Laboratorium aset lama tetap terpisah. Belum editor pemindahan petak resmi.
- [ ] `S-02b` **Server + pemilik:** penerimaan usulan dua akun nyata, status inbox, retry/batas dan uji proses serentak sebelum skala publik.
- [ ] `W-03b` **Server + pemilik:** penerimaan cahaya, air, zoom/flicker/FPS pada GPU HP/desktop; catat perangkat dan bukti.
- [ ] `R-03` **Server + pemilik:** rilis migrasi usulan, uji nyata dua akun, panel admin, audio/fullscreen/MP4 Day 3, visual siang-malam dan flicker/FPS zoom di HP/desktop. Kriteria dan batas pada handover terbaru.

## Paket aktif — rumah perintis dan game hidup

Baseline `f719128`. Keputusan/kontrak lengkap: [dokumen 06](06-GAME-HIDUP-DAN-HUNIAN.md). Tugas server berikut **A-11 lalu H-03**, bukan mengulang model rumah atau mereset Wisma/P01. Daftar perumahan: [register 07](07-REGISTER-RUMAH-PERINTIS.md).

- [x] `H-01` **Lokal:** 48 eksterior rumah dengan alamat/ID tetap dan papan nama sesuai roster; DD satu entri; enam gang dengan akses, collider, variasi warna, instancing dan atlas nama bersama. Tidak mengambil petak P01–P24. Belum interior/kepemilikan akun.
- [x] `H-02` **Lokal:** lokasi Kampung Perintis serta pencarian rumah berdasarkan nama pada denah/minimap; jalan +35%, lari +50%, animasi pemain mengikuti gait yang dipilih; label nama/jabatan tanpa teks NPC. Tes geometri/roster/navigasi dan build; penerimaan perangkat tetap A-10.
- [ ] `H-03` **Server:** formulir klaim opsional untuk warga cerita, platform/username asal, tantangan sekali pakai, review admin, alokasi atomik dan audit. Kriteria: tidak ada klaim otomatis karena nama sama, dua akun berebut satu rumah hanya satu disetujui, bukti privat, retry/expired/CSRF/rollback teruji, profil/login lama tetap berfungsi. Kontrak dan status implementasi wajib dikembalikan ke handover.
- [ ] `H-04` **Lokal + API server, sesudah H-03:** Rumah saya → arah → pintu hanya pemilik → interior rumah tapak → dekorasi tersimpan. Uji dua akun, sesi ulang, pencabutan kepemilikan serta kesinambungan tanaman/kamar Wisma. Menambah rumah tidak boleh menghapus barang lama.
- [ ] `H-05` **Server/pemilik:** cocokkan nama display lama dengan komentar sumber, platform dan handle yang benar; selesaikan nama kembar/handle berubah tanpa menebak. Catat bukti secara privat; jangan menyimpan token/kode klaim di Git.
- [ ] `P-02b` **Lokal, kontrak server disepakati:** tiga variasi pesanan barang/tujuan dan papan kebutuhan, feedback membawa/mengantar, tidak hanya timer; dapat dimainkan solo; reward idempotent.
- [ ] `G-03c` **Server:** inventaris umum sebagai fondasi P-02b/P-03a; transaksi/ledger, kapasitas, ownership dan migrasi progres lama; tidak menggandakan tanaman/kit.
- [ ] `P-03a` **Lokal:** aktivitas membuat papan nama/motif untuk rumah; pilihan menghasilkan dekorasi terlihat dan tersimpan. Validasi teks/material dan uji lintas login.
- [ ] `L-01` **Lokal:** suasana kampung berjarak (lampu, suara lingkungan, hewan ringan); anggaran draw call/frame time terukur sebelum perluasan.
- [ ] `L-02` **Lokal + server:** papan kebutuhan dan kejadian kota singkat yang berubah sesuai fasilitas/proyek; pekerjaan tetap tersedia ketika tokoh sedang tampil atau pemain lain offline.

`H-01/H-02` selesai sebagai implementasi lokal; jangan mencentang `H-03/H-04/A-10/A-11` berdasarkan rumah yang terlihat pada render.

## A — Onboarding, identitas dan navigasi

- [x] `A-01` Saran untuk seluruh 23 profesi awal × model laki-laki/perempuan; pilihan gender lain mendapat penjelasan dan editor manual. Katalog/master tidak dikenal memakai pilihan umum yang diberi keterangan, bukan seragam palsu.
- [x] `A-02` Profesi/gender mengubah saran, pilihan manual tidak tertimpa, tombol menerapkan saran tersedia. Data disimpan melalui profil akun.
- [x] `A-03` Kartu warga dengan nomor stabil, nama, profesi, tanggal bergabung dan status email. Tidak menampilkan NIK, agama, alamat atau tanggal lahir pribadi sebagai kartu publik.
- [x] `A-04` Alur daftar/login email, profil, logout dan masuk kembali diperiksa melalui HTTP/DB lokal dengan akun sementara yang dibersihkan. Email belum terverifikasi tidak diberi label terverifikasi hanya karena verifikasi tidak diwajibkan.
- [x] `A-05` Penguatan kode Google: subject stabil, state kedaluwarsa, pembatalan jelas, profil awal harus dilengkapi; tombol layanan yang belum dikonfigurasi menjelaskan ketidaktersediaannya.
- [x] `A-05a` Perbaikan antarmuka tombol Google: ikon dan teks memiliki gaya terpisah, label tidak terkunci 23 piksel. Tombol login dan pesan pendaftaran disembunyikan pada profil akun yang sudah masuk. Tes DOM/cascade CSS lulus; pengujian OAuth tetap A-07.
- [ ] `A-06` Uji email sungguhan di server: kirim, terima, verifikasi, expired/reuse, kirim ulang. **Ditunda ke server atas arahan pemilik; tidak dikerjakan pada paket dunia/konstruksi.**
- [ ] `A-07` Uji Google sungguhan: akun baru/lama, pembatalan, callback/state expired, subfolder, profil dan login ulang. **Ditunda ke server atas arahan pemilik; tidak dikerjakan pada paket dunia/konstruksi.**
- [x] `A-08` Satu klik kota menuju wilayah yang benar. Tombol “Lihat semua” mengembalikan pan/zoom; tidak mengaku melacak posisi pemain.
- [x] `A-09` Atlas dan wilayah memakai pantai bersama, palet laut/daratan, relief ilustratif, label yang disederhanakan. ID/koordinat kota dan jalur tetap.
- [x] `A-09a` HUD jelajah memiliki area terpisah untuk minimap, navigasi, tugas, aksi, joystick, zoom dan LARI. LARI toggle mouse/sentuh + Shift; reset blur, pause dan fokus formulir. Tes kontrak delapan viewport/mode input, DOM dan integrasi CPU lulus. Detail proyek dapat dibuka sebagai lembar petunjuk pada layar kecil. Penerimaan browser tetap A-10.
- [ ] `A-10` Penerimaan visual/interaksi pada browser HP dan desktop: modal/kartu, saran dan editor 3D, fit rambut/topi/APD, label peta, pinch/drag/keyboard, memori/frame time. Tes DOM/render offline hanya bukti pendukung.
- [ ] `A-11` Rilis server dan smoke test sesudah pemilik melakukan commit/push/pull. Build lokal tidak berarti sudah tayang.

## G — Fondasi dunia dan progres server

Paket dunia resmi dan konstruksi P01 sudah diimplementasikan lokal. Pertahankan jalur public/admin dan presence yang telah diperbaiki. Penerimaan browser/perangkat dan deploy tetap terpisah.

- [x] `G-01` Migrasi tambahan dan API versi/fase/proyek server. Seed after-day2, P01 draft, tidak mengimpor localStorage. Dua sesi/reload, fase sebelum/sesudah dan idempotensi migrasi diperiksa pada database uji terisolasi.
- [x] `G-02` Admin Dunia bersama: publikasi fase, aktivasi/jeda/resume proyek, alasan, versi pembanding, riwayat dan retry. Semua pembaca publik memakai server. Tes memastikan preview/seek/playback penuh/ekspor tidak menerbitkan dunia.
- [ ] `G-03` Inventaris, keterampilan dan catatan imbalan per akun. Server menghitung hasil, transaksi atomic, kunci request unik, batas jumlah, penolakan akses akun lain, rollback/retry teruji.
- [x] `G-03a` Bagian konstruksi: satu kit per akun, XP bangun, timer, ledger dan requestId. Tes server meliputi dua akun, akses, replay, rollback, bahan berlebih, dan race hadiah terakhir. Inventaris barang umum/kemampuan lain belum dibuat.
- [x] `G-03b` Bagian hunian: satu paket tugas dan tanaman sambutan per akun, transaksi/ledger, requestId, validasi slot/pemilik/sesi, imbalan satu kali. Tes 72 pemeriksaan backend terisolasi termasuk race, rollback, dua akun dan presence privat; HTTP aplikasi localhost juga lulus.
- [ ] `G-04` Kontrak pekerjaan dan proyek: kebutuhan bahan, status, contributor, tahap visual; uji kontribusi bersamaan dan retry tanpa hadiah ganda.
- [x] `G-04a` Proyek P01 tetap: 12 kit/komponen, draft–active–paused–completed, ledger kontribusi, versi proyek, rumah bertahap serta denah/minimap sinkron. Editor proyek umum/jenis kerja lain belum tersedia.
- [ ] `G-05` Observabilitas: error API yang aman, waktu muat, frame time, pemakaian memori, beban query/polling, prosedur backup/restore dan migrasi.
- [ ] `G-06` Audit interaksi dua akun: target chat saat request lambat/berganti target, presence masuk/keluar, blokir/lapor/rate limit, tidak membocorkan profil privat.

## P — Satu bagian Jakartawa yang bisa dimainkan

Tergantung `G-01`–`G-04`. Gunakan satu proyek yang disetujui; jangan menyatakan klinik telah memenangkan survei.

- [x] `P-01` Implementasi konstruksi ambil–bawa–serahkan–pasang, feedback, hasil server, geometri bertahap dan lanjut setelah reload. Bukti: tes HTTP/DB, DOM/state/geometri dan render offline. Rasa bermain/GPU perangkat menunggu P-07.
- [ ] `P-02` Layanan/logistik: pesanan NPC, pilihan barang dan tujuan, validasi penyelesaian, dapat dimainkan solo.
- [x] `P-02a` Satu tugas sambutan solo dari Bu Rani, paket terlihat di punggung, petunjuk arah/jarak, serahkan di Wisma untuk membuka kamar + satu tanaman. Pilihan pesanan/barang dan kemampuan layanan umum belum tersedia.
- [ ] `P-03` Satu kegiatan kreatif: papan/mural atau pertunjukan, interaksi yang berbeda dari dua pekerjaan lain, hasil tersimpan.
- [ ] `P-04` Proyek bersama utuh: kebutuhan, kontribusi, kemajuan bertahap, penyelesaian sekali, fasilitas hasil dapat dipakai.
- [ ] `P-05` Putuskan kapasitas hunian; alokasi rumah/ruang pribadi, inventaris perabot, penempatan dengan validasi, izin tamu, persistensi lintas perangkat.

  Model kapasitas sudah disetujui: kamar dasar per akun melalui hunian bersama; 24 petak tidak membatasi akun. Peningkatan rumah dan hadiah follower kosmetik menyusul; pilihan gaya rumah saat daftar tetap preferensi.
- [x] `P-05a` Wisma di dunia publik, kamar 3D terpisah per akun, tempat tidur/meja/jendela/karpet, satu rak tanaman yang dapat diisi/dikosongkan dan tersimpan. Masuk/keluar memakai sesi server; presence publik dihentikan di kamar. Tidak ada kunjungan, pemindahan bebas perabot atau rumah tapak.
- [ ] `P-06` Alur awal 5–10 menit: tujuan terbaca, dapat berhenti tanpa kehilangan hasil, contoh tiga aktivitas, satu barang untuk rumah, tujuan kembali.
- [x] `P-06a` Rangkaian awal tugas–hadiah–kamar–dekorasi–keluar/login ulang terhubung dan diuji. Tempo 5–10 menit, rasa bermain dan contoh tiga kegiatan penuh tetap menunggu P-06/P-07; tidak mengklaim target durasi dari tes API.
- [ ] `P-07` Uji pilot dengan pemilik: aktivitas terasa berbeda, solo tetap berjalan, kerja sama nyata, tidak ada dead end/progres ganda. Catat hasil dan revisi sebelum perluasan.

## S — Sosial dan ekonomi setelah aktivitas inti

- [ ] `S-01` Teman, undangan kerja/rumah, mute/blokir/lapor dan panel moderasi yang sesuai peran.
- [ ] `S-02` Pasar barang buatan/hasil kegiatan: transaksi server, stok, pertukaran atomic, catatan, pembatasan penyalahgunaan; tanpa uang nyata pada tahap awal.
- [ ] `S-03` Acara alun-alun terjadwal serta kegiatan asinkron. Tidak mengunci progres dasar pada jadwal acara.
- [ ] `S-04` Tambah profesi berdasarkan kegiatan yang diminati dan fitur yang siap, bukan hanya jumlah seragam.

## W — Performa dan perluasan dunia

Pekerjaan pengukuran dapat berjalan sejak G; perluasan kota menunggu pilot.

- [ ] `W-01` Ukur biaya muat avatar/body/tekstur/wardrobe di perangkat sasaran. Pertahankan runtime terpisah dan tekstur bersama yang sudah tersedia.
- [ ] `W-02` Prototipe satu avatar modular + level detail dengan kualitas sebanding. Ukur bytes, draw calls, RAM/GPU, transisi pakaian dan kecocokan rig sebelum migrasi semua aset. Jangan sekadar membelah file tanpa mengurangi yang diunduh.
- [ ] `W-03` Rancang satu kota baru dengan kegiatan/identitas yang berbeda. Terrain kosong yang ada tetap dapat dijelajahi; jangan mengisinya dengan kota jadi sebelum fungsi dan kanon siap.
- [ ] `W-04` Optimalkan presence/transport berdasarkan beban terukur, kompatibel dengan ID dunia/koordinat yang sama. Tidak mengganti mesin atau transport hanya karena daftar fitur bertambah.

## K — Konten dan keputusan warga

- [x] `K-01` Pisahkan panduan game dari produksi; catat aturan kanon, komentar dan publikasi dunia.
- [ ] `K-02` Rangkuman survei pembangunan berikut, jumlah/asal komentar dan keputusan pemilik. Belum ada hasil yang ditetapkan dalam pekerjaan ini.
- [ ] `K-03` Daftar kemampuan scene/fitur game siap pakai untuk penulis; episode baru memakai kemampuan yang tersedia atau menandai kebutuhan implementasi.
- [ ] `K-04` Penerimaan MP4 penuh Day 2 di browser/perangkat tujuan tetap dicatat terpisah dari perubahan onboarding/peta.

# Tahapan dan checklist

## Day 4 R6 · Kota megah, warga nyeker, 4 Desember 2026

- [x] `K-04-R6-script / lokal` Konsep yang disetujui menjadi 27 shot / 89,60 detik estimasi sebelum suara, 17 ujaran, 8 pemeran. [Breakdown](../docs/script/004-day-4-kota-megah-warga-nyeker.md) dan sumber JSON tersimpan.
- [x] `K-04-R6-scene / lokal` Set Kampung Perintis memakai rumah/fasilitas Day 3; air dangkal, sandal, pompa, papan penghalang saluran, excavator/sling dan ponsel live. Seek deterministik, framing tiga rasio dan penurunan air diuji. Draf suntingan server tetap terjaga.
- [x] `K-04-R6-music / lokal` Musik latar, Foley hujan/air/mesin dan 13,70 detik Oke Gas kontinu mengikuti timeline preview/export. Uji routing lulus, bukan bukti dengar mix penuh.
- [x] `K-04-R6-build / lokal` Build Vite 8.3.5, konsistensi auto-build, batas entry dan regresi Day 1/2/3, Studio/editor serta arsip Day 4 lulus. Enam frame offline diperiksa; [contact sheet](../docs/script/day4-flood-visual-review.jpg). Tidak menggantikan QA MP4/HP.
- [ ] `K-04-R6-voice / lokal + pemilik` 17 suara baru. HeyGen HTTP 402 insufficient_credit pada narator; belum retry/fallback. Tunggu jawaban pilihan audio, lalu verifikasi identitas suara/gender, pelafalan Wekawekaweka, intonasi dan ukuran jeda. Simpan take asli/provenance dan ukur ulang timeline.
- [ ] `K-04-R6-master / lokal + pemilik` Setelah suara terpasang: dengar seluruh mix, tonton ekspor MP4 penuh, cek gestur/gerak kamera/teks di HP tujuan. Dilarang menyebut draf tanpa ujaran sebagai master selesai.
- [ ] `K-04-R6-release / server` Sesudah handover disetujui: pull paket, pastikan default baru tampil pada admin; draf suntingan lama tetap bisa dibuka; aset/audio privat tetap memerlukan admin. Tidak menerbitkan fase dunia otomatis.

R5 dan varian lama di bawah adalah catatan historis; penerimaan editorial terbaru beralih ke R6.

## Day 4 · Saya Gandakan, 2 Desember 2026

- [x] `K-04-R5 / server` Versi ringkas 18 shot dengan 11 klip suara, pose duduk V15, sanggul Bu Ida, chat dan nota. Build, pemuatan di Chrome, regresi rig dan dekode penuh hasil ekspor MP4 720p lulus. [Lembar R5](../docs/script/004-day-4-saya-gandakan-ringkas.md)
- [ ] `K-04-R5-qa / lokal + pemilik` Tonton master lengkap di HP unggahan. Periksa ujaran Bu Ida, waktu baca balasan Sari dan harga bordir, lalu catat keputusan tayang.
- [x] `K-04-R4-scene / server` Breakdown editorial 5 adegan dan 25 shot, dialog, blocking, cue suara/grafis, arisan serta bordir “PB” tersusun. [Lembar scene](../docs/script/004-day-4-saya-gandakan-scenes.md)
- [x] `K-04-R4-studio / server` R4 terpasang pada pilihan episode, tombol versi terbaru dan default baru. Build, pemuatan 25 shot, play WebGL dan cue suara baca sudah diuji.
- [ ] `K-04-R4-qa / lokal + pemilik` Arsip R4, penerimaan dialihkan ke K-04-R5-qa. Sasaran semula adalah mengganti suara baca dengan take masing-masing pemeran, periksa timing, kontak properti, mix dan master penuh di HP sebelum persetujuan tayang.

## Day 4, 1 Desember 2026

- [x] `K-04-R3 / server` Produksi 18 shot warung dari headline nasional bertanggal dengan sumber, takaran sambal, foto dan nota sebagai payoff. [Rincian](../docs/script/004-day-4-satu-orang-satu-sendok.md)
- [x] `K-04-R2 / server` Ganti episode pasar dengan cerita kurir dan tiga pagar hijau. Sembilan shot, chat, font lokal dan watermark IG di tiga rasio. [Naskah dan bukti visual](../docs/script/004-day-4-yang-pagarnya-hijau.md)
- [ ] `K-04-profil / pemilik + server` URL Facebook masih diperlukan untuk tautan langsung pada caption unggahan. Nama halaman tersedia.
- [ ] `K-04-qa / pemilik + lokal` Tonton MP4 di HP. Pastikan angka dan sumber headline, dua ukuran sendok, porsi asli dan isi nota mudah terbaca serta watermark berada dalam area aman aplikasi unggahan. Catat keputusan tayang.
- [ ] `K-04-cache / server` Setelah invalidasi atau kedaluwarsa cache lama, periksa URL modul produksi melalui CDN tanpa sesi dan dengan sesi admin. Selesai ketika modul privat hanya terbuka untuk sesi admin dan entry Jelajah tetap berhasil.

## Arah, alamat pulang dan bengkel, 1 Desember 2026

- [x] `H-13 / server` Pembeli menerima kunci dan alamat pulang JR dalam transaksi yang sama. Rumah jatah tersedia sebagai pilihan. Penjualan mencabut kunci penjual dan mengembalikan pemilik ke RS jika unit itu alamat utamanya.
- [x] `E-09b / server` Tampilkan harga, rute ke loket kendaraan, pembelian dan tombol menaiki sepeda dari garasi.
- [x] `J-02 / server` Penanda tujuan, tugas dan konstruksi mengikuti arah kamera. Pada denah utara di atas, penanda pemain mengikuti arah berjalan.

## Ekonomi warga, 30 November 2026

- [x] `E-08 / server` Angkut gudang berulang, dompet yang sama untuk belanja, tas barang ekonomi dan pembayaran satu kali per transaksi.
- [x] `E-09 / server` Beli sepeda listrik dan pilih kendaraan dari garasi bengkel. Tombol kendaraan pada Jelajah memakai pilihan akun.
- [x] `G-03c / server` Tas & mutasi menampilkan alat starter, tanaman, kit konstruksi, muatan dan pesanan yang benar-benar dibawa bersama belanja. Data dibaca dari pemilik progres masing-masing. Uji dua akun, perpindahan tanaman serta regresi rumah/konstruksi lulus.

## Pemuatan Jelajah saat pergantian rilis

- [x] `J-01 / server` Terbitkan manifest setelah berkas lengkap, simpan satu generasi modul publik sebelumnya, dan pulihkan kegagalan impor Jelajah. Diverifikasi melalui build berurutan, permintaan domain dan Chrome WebGL.
- [ ] `J-01-HP / lokal + pemilik` Pada pembaruan berikut, biarkan tab di peta pada HP fisik, lalu masuk Jelajah. Catat perangkat, browser dan apakah area terbuka setelah berpindah dari latar belakang.

## Pesanan Pasar Warga, 30 November 2026

- [ ] `P-07-market / lokal + pemilik` Mainkan satu rute dengan sepeda di HP fisik tanpa pintasan denah. Catat perangkat, durasi dari rumah sampai dibayar, keterbacaan dan setiap titik tersesat. Target sesi pertama 5–10 menit.

## Hunian selatan dan pemerintahan utara, 26 November 2026

- [x] `W-09 / server` Tata 23 fasilitas, boulevard pemerintahan, dua permukiman dan jalan pasar. Uji persil dan jalur depan memeriksa jalan menuju setiap fasilitas serta keterhubungan jaringan jalan dengan perluasan hunian.
- [x] `H-12 / server` Lokasi publik 48 Perintis dan alamat RS memakai denah baru. API domain mengembalikan sembilan rumah terisi. Chrome memeriksa posisi pada denah, pintasan Griya dan koordinat pilihan di editor 3D dengan snapshot domain.
- [ ] `W-09-HP / lokal + pemilik` Uji di HP fisik dengan akun warga. Selesai setelah keluar rumah, bersepeda ke pasar, berbelok ke stadion, dan mencapai boulevard kantor melalui jalan kota.

## Tata Wilayah 3D, sambungan jalan dan profil Republik, 26 November 2026

- [x] `ADM-06b / server` Seret model pada denah 3D Jakartawa, batalkan atau terbitkan satu posisi. Chrome desktop dan emulasi sentuh 390 px membaca kembali hasil lewat API dunia publik pada database uji.
- [x] `W-08b / server` Potong aspal, trotoar dan marka pada batas jalan tanah serta pertemuan jalan kota. Luas bidang tersisa dan arah muka diperiksa untuk perpotongan tegak dan diagonal.
- [x] `A-12 / server` Data server menyimpan URL lima platform. Atlas menampilkan profil yang diisi. Penyimpanan dan tampilan lima tautan diuji dengan data sementara.
- [ ] `A-12-AKUN / pemilik + server` Isi alamat resmi Instagram, TikTok, Facebook, YouTube dan Threads. Selesai setelah setiap tautan dari atlas domain publik membuka profil Republik yang benar.
- [ ] `ADM-06b-HP / lokal + pemilik` Uji seret satu rumah, batalkan, lalu periksa satu simpang aspal dan jalan tanah sambil menggerakkan kamera dekat dan jauh di HP fisik.

## Orientasi bangunan dan editor penempatan, 26 November 2026

- [x] `H-11 / server` Jalan tengah berpasangan di Griya dan Kampung Perintis. Uji jalur masuk/keluar dan ID alamat tetap lulus.
- [x] `W-08 / server` Fasad dan pintu fasilitas di kawasan selatan menghadap kawasan hunian. Geometri, penanda denah, batas dinding dan titik masuk mengikuti penempatan publik.
- [x] `ADM-06 / server` Pemindahan aset individual memakai pratinjau, posisi X/Z, arah, publikasi berversi dan penolakan konflik. Penyimpanan dibaca oleh sesi pemain lain dalam uji basis data terisolasi.
- [ ] `ADM-06-HP / lokal + pemilik` Pada HP fisik, uji sentuhan untuk memilih, menggeser dan membatalkan penempatan. Selesai ketika titik pratinjau tepat di bawah sentuhan pada beberapa tingkat zoom dan kontrol tetap terbaca.

## Aktivitas warga dan layanan kota, 26 November 2026

- [x] `H-10a / server` Tombol sepeda langsung di layar dan arah kayuhan maju pada enam profil V15. Area kendali diuji pada delapan kombinasi layar dan penunjuk.
- [x] `H-10 / server` Pose istirahat, membaca, menyeduh teh dan mengayuh memakai rangka V15. Petak RS diperlebar, denah meliputi blok utara dan arah maju dari teras menghadap jalan. Chrome pada domain menguji teras, aktivitas serta naik, turun dan panggil sepeda.
- [x] `W-07 / server` Lampu jalan, taman dan gang memakai siklus gelap-terang. Sebanyak 18 lokasi memiliki jadwal WIB dan petugas bernama dengan dialog layanan. Tes memeriksa buka, tutup, akhir pekan, tengah malam dan pencahayaan. Chrome di domain mencoba pintu Istana yang tutup dan loket IGD yang buka.
- [ ] `H-10-HP / lokal + pemilik` Coba pada HP fisik di gang kedua dan loket. Selesai bila warga bisa keluar, mengayuh, memilih aktivitas, melihat posisi tubuh dan berbicara dengan petugas lewat sentuhan. Catat model perangkat, waktu uji, keterbacaan dan kelancaran ketika lampu menyala.

## Pusat kota dan hunian jelajah, 25 November 2026

- [x] `E-07 / server` Delapan grant lama disesuaikan dan satu akun lengkap mendapat grant yang belum tercatat. Sembilan saldo rilis diperiksa. Ulangan migrasi menghasilkan nol perubahan. Uji database terisolasi mencakup saldo yang sudah dibelanjakan dan saldo dengan pendapatan tambahan.
- [x] `W-06 / server` Dunia v3 menerbitkan 23 fasilitas, pintu yang dapat dikunjungi, denah jalan, elevasi pusat kota, pondasi, tekstur, delapan tokoh kota dan empat jenis hewan bergerak. Tombol Alat membuka pandangan kota. Uji denah, geometri, jalur dan render Chrome tercatat pada handover.
- [x] `H-09 / server` Interior rumah dan gedung menampilkan avatar berjalan. Sepeda kembali ke parkir rumah saat pemilik masuk. Status baca narator disimpan per akun. Uji dua sesi dan jalur Chrome pada domain tercatat pada handover.
- [ ] `W-06-HP / lokal + pemilik` Uji sentuh pada HP fisik di pusat pemerintahan, pasar dan perumahan. Catat perangkat dan kelancaran pada pandangan jauh, keterbacaan pintu, jalan di ruangan serta kembali ke tampilan karakter. Teruskan temuan ke server.

- [x] `ADM-05 / server` Peta warga aktif di halaman admin tersendiri, status luar/dalam rumah, posisi kedaluwarsa dan badge direktori mengikuti presence 20 detik. Dua akun uji domain bertemu. Login admin dan kedaluwarsa diuji pada panel terisolasi.
- [x] `H-08 / server` Login atau buka kembali game menuju teras RS akun. Wisma membuka rumah pribadi, paket diserahkan di dalam. Rumah berukuran tapak Wisma, memiliki papan username, perabot, istirahat, baca buku, seduh teh dan rak persisten. Uji sesi akun di domain dan integrasi rumah lulus.
- [x] `E-06 / server` Grant baru memberi 100 juta dan sepeda sekali per akun. Tombol sepeda tersedia di layar jelajah sejak H-10a. Dua akun uji domain memperoleh grant masing-masing.
- [x] `W-05 / server` Atlas, peta regional dan denah menampilkan rumah terdaftar dan jumlah warga aktif dari snapshot publik. Lokasi pemain per akun tersedia untuk admin.
- [x] `P-08 / server` Perbedaan collation pada join riwayat telah diperbaiki. Kirim melalui formulir Chrome pada domain berhasil dan baris usulan game masuk inbox. Retry, token, deduplikasi dan batas kirim diuji.
- [ ] `H-08-HP / pemilik + server` Coba tombol Naik sepeda di atas Lari, masuk Wisma, aktivitas interior, keluar ke teras dan login ulang pada HP fisik. Selesai bila kontrol sentuh, ukuran teks, bingkai 3D dan alamat nyaman pada perangkat pemain.

## Rumah jatah warga, 25 November 2026

- [x] `H-07-impl / server` Satu akun membentuk satu rumah RS beserta papan alamat. Kunjungan pertama melalui Wisma, rak tetap tersimpan, dan keluar mengantar warga ke teras miliknya dengan teks narator. Dua akun uji memperoleh pintu berbeda. API publik, render Chrome, integrasi jelajah dan build diperiksa. Rincian ada di handover.
- [ ] `H-07-qa / pemilik + server` Jalankan alur dengan dua akun pemain nyata di HP dan desktop. Selesai ketika masing-masing bisa membaca narator, menyimpan tanaman di Wisma, keluar di rumah dengan nomor berbeda, lalu masuk kembali dan menemukan tanaman sendiri. Periksa juga bahwa kedua bangunan terlihat pada sesi tetangga.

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
- [x] `E-03 / server` Beli benih, tanam, panen tiga ikat, jual per ikat ke Bu Ida. Waktu panen dan inventaris tersimpan.
- [x] `E-04 / server` Pembelian unit JR, penawaran ulang, penarikan, pembayaran ke penjual, kunci per akun, dan pemasangan kanopi pada rumah RS.
- [ ] `E-05 / pemilik + lokal` Dua pemain memakai HP fisik untuk mencari bengkel, membeli kendaraan, dan masuk kembali ke alamat pilihan. Catat waktu, pendapatan, pembelian pertama dan langkah yang membingungkan.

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
- [x] `P-02b / server` Tiga pesanan Pasar Warga dengan papan, pilihan barang, tujuan dan upah. Chrome pada domain menyelesaikan tiga pengiriman solo. MariaDB menguji pengiriman bersamaan dan pemulihan saldo setelah kegagalan transaksi.
Tas dan transaksi barang kegiatan baru sudah tersedia melalui E-08. Pekerjaan lintas inventaris lama tercatat pada G-03c di atas.
- [x] `P-03a / server` Bengkel menawarkan empat motif/warna terverifikasi, membuat papan dari kayu dan cat, dan memasangnya di teras bernama akun. Uji lintas login dan snapshot publik lulus.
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
- [x] `A-06a / server` Audit konfigurasi domain dan petunjuk pada Data & pengaturan. Pada 25 November pendaftaran email terbuka, verifikasi wajib mati, pengiriman email dan Google tidak tersedia. Kolom token dan subject tersedia.
- [x] `A-06b / server` Data server, Email & verifikasi, Google SSO menjadi tiga submenu. Simpan konfigurasi privat dan aturan verifikasi diuji terpisah. Form, validasi, enkripsi, retensi rahasia, benturan simpan dan opsi publik diperiksa. Uji penyedia tetap A-06/A-07.
- [x] `A-06c / server` Admin dapat menyimpan subjek, isi dengan {nama}, dan teks tautan. Fixture pendaftaran dan kirim ulang memeriksa pesan yang dirakit, token, dan masa berlaku. Penerimaan di kotak masuk tetap A-06.
- [x] `A-06d / server` Modal masuk menampilkan petunjuk memeriksa folder Spam setelah pendaftaran email yang memerlukan verifikasi berhasil dikirim. Respons dan tampilan modal diuji dengan fixture.
- [ ] `A-06 / server + pemilik` Menunggu SMTP, kotak masuk uji dan aktivasi verifikasi. Buktikan pesan tiba, login tertahan sebelum klik, login berhasil sesudah klik, tautan kedaluwarsa/terpakai ditolak dan kirim ulang bekerja.
- [x] `A-07a / server` Panduan OAuth pada panel berisi pengisian Branding, Audience, Clients, callback yang tepat, serta uji nomor warga setelah login ulang. Kolom dan indeks identitas Google terkonfirmasi di database domain.
- [ ] `A-07 / server + pemilik` Menunggu klien OAuth web dan akun Google uji. Buktikan callback pada domain kanonis, akun baru/lama, pembatalan, state kedaluwarsa, pelengkapan profil dan login ulang ke ID warga yang sama. Callback subfolder tetap diuji pada instalasi subfolder.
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
- [x] `P-02 / server` Layanan/logistik: pesanan NPC, pilihan barang dan tujuan, validasi penyelesaian, dapat dimainkan solo.
- [x] `P-02a` Satu tugas sambutan solo dari Bu Rani, paket terlihat di punggung, petunjuk arah/jarak, serahkan di Wisma untuk membuka kamar + satu tanaman. Pilihan barang untuk tugas pasar tercatat di P-02b.
- [x] `P-03` Satu kegiatan kreatif: papan/mural atau pertunjukan, interaksi yang berbeda dari dua pekerjaan lain, hasil tersimpan.
- [ ] `P-04` Proyek bersama utuh: kebutuhan, kontribusi, kemajuan bertahap, penyelesaian sekali, fasilitas hasil dapat dipakai.
- [ ] `P-05` Putuskan kapasitas hunian; alokasi rumah/ruang pribadi, inventaris perabot, penempatan dengan validasi, izin tamu, persistensi lintas perangkat.

  Model kapasitas sudah disetujui: kamar dasar per akun melalui hunian bersama; 24 petak tidak membatasi akun. Peningkatan rumah dan hadiah follower kosmetik menyusul; pilihan gaya rumah saat daftar tetap preferensi.
- [x] `P-05a` Wisma di dunia publik, kamar 3D terpisah per akun, tempat tidur/meja/jendela/karpet, satu rak tanaman yang dapat diisi/dikosongkan dan tersimpan. Masuk/keluar memakai sesi server; presence publik dihentikan di kamar. Tidak ada kunjungan, pemindahan bebas perabot atau rumah tapak.
- [ ] `P-06` Alur awal 5–10 menit: tujuan terbaca, dapat berhenti tanpa kehilangan hasil, contoh tiga aktivitas, satu barang untuk rumah, tujuan kembali.
- [x] `P-06a` Rangkaian awal tugas–hadiah–kamar–dekorasi–keluar/login ulang terhubung dan diuji. Tempo 5–10 menit, rasa bermain dan contoh tiga kegiatan penuh tetap menunggu P-06/P-07; tidak mengklaim target durasi dari tes API.
- [ ] `P-07` Uji pilot dengan pemilik: aktivitas terasa berbeda, solo tetap berjalan, kerja sama nyata, tidak ada dead end/progres ganda. Catat hasil dan revisi sebelum perluasan.

## S — Sosial dan ekonomi setelah aktivitas inti

- [ ] `S-01` Teman, undangan kerja/rumah, mute/blokir/lapor dan panel moderasi yang sesuai peran.
- [x] `S-02 / server` Lapak sawi dan empat papan lukis, titip dan ambil kembali di pasar, beli dari akun lain, stok serta kedua dompet dalam satu transaksi. Verifikasi mencakup dua pembeli bersamaan, percobaan ulang, kapasitas, harga, dan batas akun.
- [ ] `S-02-HP / pemilik + lokal` Dua warga pada HP fisik membuat dan menjual satu papan, membelinya dari akun lain, memasang di teras, lalu membandingkan kedua saldo. Catat waktu, keterbacaan harga dan kemudahan menemukan loket.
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

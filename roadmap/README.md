# Roadmap Republik Wkwkwk

**4 Desember 2026 — Day 4 R6 lokal:** default Produksi beralih ke “Kota Sudah Megah, Kok Warganya Nyeker?”. [Breakdown](../docs/script/004-day-4-kota-megah-warga-nyeker.md). Visual, kamera, genangan, pengangkatan papan dan musik dikerjakan; 17 rekaman baru tertahan HTTP 402 HeyGen. Ini draf produksi, bukan master tayang atau perubahan dunia publik. Status rinci: K-04-R6 pada checklist/handover.

**Lapak warga, 1 Desember 2026.** Pemain dapat menjual sawi dan papan lukis kepada warga lain di Pasar Warga Jakartawa. Masuk melalui **Ekonomi warga → Lapak warga** atau datangi loket pasar. [Harga dan cara berdagang](08-EKONOMI-DAN-STARTER-PACK.md)

**Jelajah, 1 Desember 2026.** Kompas mengikuti kamera. Pembelian unit JR mengubah alamat pulang dan membuka daftar kunci. Di **Ekonomi warga → Kendaraan**, warga bisa menemukan bengkel, membeli sepeda listrik dan menaikinya. [Aturan hunian](06-GAME-HIDUP-DAN-HUNIAN.md) · [Layanan ekonomi](08-EKONOMI-DAN-STARTER-PACK.md)

**Tas warga, 1 Desember 2026.** Di Jelajah, buka **Ekonomi warga → Tas & mutasi** untuk melihat alat profesi, belanja, titipan dan dekorasi terpasang. Lihat [handover](03-HANDOVER-SERVER.md) untuk status rilis dan penerimaan berikutnya.

**Ekonomi warga, 30 November 2026.** Di Jakartawa sudah tersedia angkut barang berulang, bertani sawi, bengkel lukis, sepeda listrik, renovasi teras dan bursa delapan unit hunian tambahan. Lihat [harga dan layanan](08-EKONOMI-DAN-STARTER-PACK.md) serta [bukti uji](03-HANDOVER-SERVER.md).

**Keandalan Jelajah, 30 November 2026.** Saat game diperbarui, modul publik rilis sebelumnya tetap tersedia untuk tab yang masih terbuka. Pemulihan Jelajah dan hasil uji domain tercatat di [handover](03-HANDOVER-SERVER.md).

**Pasar Warga, 30 November 2026.** Warga Jakartawa dapat mengambil tiga pesanan solo dari papan pasar. Setiap pengiriman memiliki penerima, pilihan barang dan upah sendiri. Progres tersimpan di akun. Berikutnya P-07-market mengukur satu perjalanan dari rumah dengan sepeda di HP fisik. Lihat [konsep bermain](01-KONSEP-GAME.md) dan [handover server](03-HANDOVER-SERVER.md).

**Denah Jakartawa, 26 November 2026.** Kantor pemerintahan menempati boulevard utara. Kampung Perintis dan Griya Republik berada di selatan, dihubungkan jalan pasar dan pertokoan. Sekolah, stadion dan taman bermain berada di sisi barat permukiman. Tata Wilayah dan denah rinci mengikuti susunan ini.

**Tata wilayah, 26 November 2026.** Di Griya Republik dan Kampung Perintis, dua deret rumah menghadap satu jalan tengah. Pintu fasilitas kota menghadap ke arah kawasan hunian. Admin memilih rumah atau fasilitas pada Denah Jakartawa untuk memindahkan dan menerbitkan posisinya ke dunia bersama.

**26 November 2026.** Griya Republik memiliki petak 24 × 24 m, gang keluar dan ruang untuk perluasan rumah. Aktivitas memakai perabot. Warga dapat memanggil dan menaiki sepeda dengan satu tombol di layar jelajah. Penerangan jalan dan jam layanan 18 lokasi di Jakartawa mengikuti waktu server WIB. Bukti uji dan tindak lanjut tercatat di [handover](03-HANDOVER-SERVER.md).

**Jakartawa, pembaruan 25 November 2026.** Dunia publik v3 memiliki 23 fasilitas pada denah gameplay sendiri. Istana, DPR dan perkantoran menghadap kawasan taman. Warga menjelajahi rumah dan ruang kunjungan dengan avatar V15. Grant lama telah disesuaikan ke modal awal 100 juta. Rincian uji dan batas perangkat ada di [handover server](03-HANDOVER-SERVER.md).

Pembaruan game 25 November. Paket awal versi 2 memberi 100 juta Koin Republik dan sepeda. Masuk kembali membawa warga ke teras RS. Atlas dan peta jalan menampilkan rumah dan jumlah warga aktif. Admin dapat memantau posisi publik serta status di rumah melalui Peta warga aktif.

**Hunian warga, 25 November 2026.** Setiap akun warga membentuk satu rumah bernomor RS di Griya Republik. Warga baru masuk lewat Wisma, dapat menaruh tanaman sambutan di rak, lalu keluar di teras rumah jatahnya. Nomor, lokasi dan barang mengikuti akun. Status implementasi dan uji perangkat tercatat di H-07 pada [checklist](02-TAHAP-DAN-CHECKLIST.md) dan [handover](03-HANDOVER-SERVER.md).

**Riwayat tahap 12 fasilitas sebelum W-06.** Tata Wilayah memfilter lima wilayah dan membaca keadaan peta jelajah dari server, bukan urutan episode. Jakartawa menampilkan dua belas fasilitas umum yang disetujui untuk dibangun; lima tapak ekonomi tetap lahan. Status bangunan dicatat pada `world_facilities` dengan versi/audit dunia. Login akun lengkap langsung memakai avatar V15 yang tersimpan; perubahan avatar tetap lewat menu di peta. Migrasi bangunan belum dijalankan pada database rilis. Lihat [handover](03-HANDOVER-SERVER.md).

**Paket admin 25 November 2026 (branch kerja server):** navigasi 11 halaman dengan rute sendiri dan layout responsif sudah diimplementasikan serta dibuild di worktree terpisah. Checkout publik `main` tetap pada rilis Git sebelumnya sampai paket ini dipublikasikan. Status implementasi dan penerimaan terpisah di `ADM-04-impl/qa`, dengan rincian pada [audit admin](09-AUDIT-PANEL-ADMIN.md) dan [handover server](03-HANDOVER-SERVER.md).

**Diperbarui 24 November 2026.** Acuan pengembangan game dan handover lokal–server. Konsep ini menggabungkan arahan pemilik proyek, gagasan server, serta kondisi kode pada baseline terbaru `5736160`. Paket revisi sinematik, lanskap dan usulan warga masih lokal; tidak ada push otomatis.

**Arah game:** simulasi kehidupan warga multiplayer dengan pembangunan kota bersama. Pemain memiliki kehidupan, kemampuan, barang, dan rumah sendiri; kerja mereka juga mengubah republik. Three.js dan backend PHP/MySQL yang ada tetap dipakai untuk tahap pertama.

## Mulai membaca

**Alamat game:** https://republikwkwkwk.com. Paket lokal terbaru sudah memberi rumah subsidi privat, **1.000 Koin Republik** dan satu set alat sesuai pekerjaan sekali per akun lengkap. Migrasi starter dijalankan lokal; server memerlukan migrasi dan smoke test. Belanja/usaha belum aktif. Progres Wisma tetap dipertahankan. Usulan pembangunan dalam game masuk ke inbox admin setelah migrasi tambahan; waktu dunia mengikuti server dengan zona Asia/Jakarta. Lihat [ekonomi dan starter pack](08-EKONOMI-DAN-STARTER-PACK.md).

1. [Konsep dan pengalaman bermain](01-KONSEP-GAME.md): apa yang membuat warga mau kembali.
2. [Tahapan dan checklist](02-TAHAP-DAN-CHECKLIST.md): status, ketergantungan, dan kriteria selesai.
3. [Handover server](03-HANDOVER-SERVER.md): perbaikan yang wajib dipertahankan, perubahan lokal, verifikasi, dan pekerjaan berikutnya.
4. [Konten dan kanon](04-KONTEN-DAN-KANON.md): hubungan episode, komentar, keputusan, dan fitur game.
5. [Riset dan arah visual](05-RISET-DAN-ARAH-VISUAL.md): rujukan desain, profesi/avatar, dan peta.
6. [Game hidup, hunian dan klaim](06-GAME-HIDUP-DAN-HUNIAN.md): sintesis ide server/lokal, aturan kepemilikan dan urutan kerja.
7. [Register 48 rumah perintis](07-REGISTER-RUMAH-PERINTIS.md): ID stabil, nama dan alamat reservasi.
8. [Ekonomi dan starter pack](08-EKONOMI-DAN-STARTER-PACK.md): subsidi, 1.000 koin, fasilitas dan siklus usaha.
9. [Audit panel admin](09-AUDIT-PANEL-ADMIN.md): fungsi setiap panel, koreksi konsep, bukti dan batas pemeriksaan.

## Ringkasan baseline 24 November (pembaruan berikutnya tercatat di atas)

| Bagian | Keadaan sebenarnya |
|---|---|
| Game publik | Pendaftaran, profil/avatar, peta, presence dan obrolan tersedia. Konstruksi P01 menyimpan kit, XP dan kontribusi. Rumah subsidi privat melalui Wisma, saldo 1.000 dan alat awal tersedia setelah migrasi starter; tugas Bu Rani memberi satu tanaman dan rak persisten. Eksterior 48 rumah tapak bernama tersedia sebagai reservasi cerita. Klaim akun, interior rumah tapak, inventaris umum dan kunjungan belum tersedia. |
| Onboarding lokal terbaru | Saran avatar untuk 23 pilihan profesi awal × dua model gender, editor manual, kartu warga virtual, penyempurnaan login email/Google dan pelengkapan profil. Rincian penerimaan ada di checklist. |
| Dunia | Keadaan resmi di database, awal sesudah Day 2: panggung, 24 fondasi, Koplak Desa dan SPPG. Wisma Warga + Bu Rani adalah perluasan game yang disetujui, tidak ditambahkan ke rekaman episode lama. Admin mengaktifkan/menjeda P01; proyek masih draft, bukan hasil survei. Kampung Perintis ditambahkan di sebelah timur tanpa mengambil P01-P24. Empat kota lain belum dibangun. |
| Konten | Produksi hanya di admin. Day 1/Day 2 dipertahankan; Day 3 R3 memiliki 33 shot/113,48 detik, 21 dialog, Oke Gas kontinu 20 detik, 12 fasilitas dalam montase dan 48 rumah termasuk vila Livia/Angel. Review MP4 penuh dan dengar mix masih menunggu penerimaan. Pemeran konten dan akun pemain tetap berbeda. |
| Pekerjaan utama selanjutnya | Server: rilis/migrasi starter dan smoke test 11 panel, lalu klaim identitas H-03. Lokal berikutnya: pintu/interior H-04 setelah kontrak klaim siap. Uji alur sambutan–kamar serta konstruksi di HP/desktop (`P-07`, `A-10`), pilot tiga pesanan `P-07-market`, inventaris umum dan satu kegiatan kreatif `P-03`. Rilis server `A-11` dan email/Google tetap terpisah. |

## Cara memperbarui roadmap

- Sebelum mengerjakan perubahan, baca handover dan tugas yang terkait. Cocokkan dengan kode/commit yang benar-benar ditarik.
- Gunakan ID tugas yang tetap. `[x]` berarti kriteria pada baris itu telah dibuktikan; pekerjaan yang baru dirancang tetap `[ ]`.
- Setelah perubahan, perbarui status, bukti tes, batas yang tersisa, keputusan produk yang berubah, dan tugas berikutnya di handover. Jangan hanya menambahkan catatan di chat.
- Jika arah berubah, revisi konsep dan checklist terkait pada perubahan yang sama. Simpan alasan singkat agar server tidak menghidupkan konsep lama.
- Pisahkan **implementasi**, **verifikasi lokal**, **penerimaan perangkat sasaran**, dan **rilis server**. Build lokal atau tes DOM bukan bukti bahwa SMTP, OAuth, GPU perangkat, atau server produksi sudah bekerja.
- Jangan simpan kredensial, token, email pribadi, atau data identitas sensitif di roadmap. Jangan otomatis melakukan commit/push.

## Catatan keputusan

| Tanggal | Keputusan |
|---|---|
| 2026-11-23 | Pemain menjadi warga dengan profesi yang dapat dikembangkan; jabatan presiden/polisi dalam komentar tidak otomatis memberikan wewenang pada akun. |
| 2026-11-23 | Identitas permainan berupa Kartu Warga Republik. Email dan Google memverifikasi akses akun, bukan identitas hukum/KYC dokumen. |
| 2026-11-23 | Saran avatar mengikuti profesi dan gender; perubahan manual tetap milik pemain. Seluruh 23 profesi awal memiliki dua pilihan model. |
| 2026-11-23 | Satu klik kota membuka peta wilayah. Tombol bekas simbol lokasi berarti reset pan/zoom; labelnya menjadi **Lihat semua**. |
| 2026-11-25 | Tata Wilayah admin menampilkan seluruh atlas, lima kawasan per kota dan denah kota. Jakartawa tetap satu-satunya kota dengan denah bangunan rinci; empat kota lain berstatus lahan belum dibangun. |
| 2026-11-23 | Prioritas berikutnya: dunia tersimpan server → tiga kegiatan + proyek → rumah → sosial/pasar → perluasan wilayah. Jenis proyek berikut belum diputuskan hasil survei. |
| 2026-11-23 | Dunia resmi dimulai setelah Day 2. Rumah contoh P01 menjadi proyek uji yang perlu aktivasi admin; tidak menggantikan hasil survei. Playback/seek/ekspor tidak menerbitkan dunia. SMTP dan Google dikerjakan nanti di server. |
| 2026-11-23 | Pemilik menyetujui kamar dasar untuk semua akun melalui Wisma Warga, dibuka dengan tugas pengantar singkat. Rumah berkembang lewat kegiatan; hadiah follower hanya kosmetik opsional, integrasi klaim belum dibuat. |
| 2026-11-24 | Implementasi lokal pertama: Bu Rani → paket ke Wisma → kamar + tanaman → rak tersimpan. HUD jelajah ditata dan LARI menjadi toggle yang terlihat pada mouse/sentuh. Belum merupakan penerimaan visual browser atau rilis server. |
| 2026-11-24 | Rumah bernama untuk 48 warga cerita di Kampung Perintis. Nama medsos opsional untuk pendaftaran umum; wajib pada pengajuan klaim warga cerita, diverifikasi sebelum ditautkan ke ID akun. Tanpa klaim otomatis berdasarkan nama. Label NPC dihapus; presence tetap hanya pemain nyata. |

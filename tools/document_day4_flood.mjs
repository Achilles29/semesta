import fs from 'node:fs';
import {day4Scenario} from '../game-src/production-day4.js';
import {compileScenario,srtFor} from '../game-src/production-scenario.js';
import script from '../game-src/production-day4-flood-script.json' with {type:'json'};
import audio from '../game-src/production-day4-flood-audio.json' with {type:'json'};
const scenario=day4Scenario(),c=compileScenario(scenario),cell=s=>String(s??'—').replaceAll('|','/').replaceAll('\n',' ');
const rows=c.shots.map(s=>{
  const line=script.lines.find(l=>l.id===s.id),cast=s.actors[s.focus];
  return [s.start.toFixed(2)+'–'+s.end.toFixed(2)+' s',s.id+' · '+s.label,line?line.speaker+': '+line.text:'Tanpa dialog',
    s.focus+'; '+(cast.expression||'netral'),Object.entries(s.actors).filter(([,a])=>a.action!=='Idle').map(([id,a])=>id+' '+a.action+(a.to?' → '+a.to.join(','):'')).join('; ')||'Respons gestur dan arah pandang',
    'Air '+JSON.stringify(s.flood.water)+'; fondasi '+JSON.stringify(s.flood.lift)+'; sandal '+s.flood.sandal,
    (s.frame.motion?.type||'hold')+'; target '+s.frame.target.join(',')+'; lebar '+s.frame.width,
    s.label,s.sound?'Oke Gas kontinu + Foley kerja':s.musicBedVolume===0?'Jeda musik; ambience tetap':'Instrumental rendah + suasana hujan/air sesuai aksi',
    s.overlay||'Subtitle ujaran; nama kondisional',s.id==='question'?'Tahan konteks kota lalu selesai':'Cut saat perhatian berpindah; arah ruang dipertahankan'].map(cell).join(' | ');
});
const content=`# Day 4 R6 · ${scenario.title}

Status: **implementasi visual lokal; ${Object.keys(audio).length}/17 rekaman dialog terpasang**. ${c.shots.length} shot, ${c.duration.toFixed(2)} detik pada timeline sekarang. Durasi ujaran yang belum ada masih estimasi; timeline mengikuti durasi rekaman setelah tersedia. Ini belum master layak tayang.

## Cerita dan kesinambungan

Setelah pembangunan Day 3, hujan pertama menggenangi jalan depan rumah Demian. Pasca percaya laporan baik, sementara pompa memindahkan air ke sisi warga. Xel menemukan saluran tertutup fondasi papan penghargaan. Warga mengamankan lokasi dan operator memindahkan fondasi; air mulai surut. Pasca mengambil kredit, Demian membongkar penyebabnya, dan Sheaza menjawab bahwa rekamannya sedang live. Narator hanya pembuka dan ajakan penutup.

Pemeran: Demian, Pasca Bowow, Xel, aku.ardhyy, ammarhddhhjj3, sheaza; Sari dan zizi sebagai warga pendukung. Nama tampil ketika framing memungkinkan. Preset V15 yang sama dipertahankan. Lokasi mengambil rumah founder-demian / Kampung Perintis A-01 dari set Day 3 dengan transform origin untuk pengambilan gambar, bukan mengganti koordinat/alamat publik. Fasilitas yang selesai pada Day 3 tetap berdiri; lima fasilitas ekonomi rencana tidak mendadak jadi. Tidak ada publish fase dunia, transaksi, klaim hunian atau perubahan backend.

Sandal, air dangkal, fondasi, selang pompa, excavator, sling, kerucut pengaman dan ponsel merupakan properti adegan. Seluruh keadaan dihitung dari waktu absolut agar seek/export tidak mengakumulasi gerakan. Air mulai surut, bukan klaim seluruh kota selesai diperbaiki. Humor menyorot keputusan Pasca; bukan korban bencana nyata.

## Suara dan penerimaan

Teks ujaran yang disetujui: [sumber JSON](../../game-src/production-day4-flood-script.json). Tidak memakai chat sebagai pengganti dialog atau take lama yang maknanya berbeda. Brand diucapkan Wekawekaweka tersambung. Gufron, Alistaire dan Brodie tetap acuan narator/Pasca/Demian; Xel mengikuti Lachie. Suara operator dan Sheaza perlu dicatat saat tersedia, laki-laki/perempuan sesuai tokoh.

HeyGen menolak percobaan narator dengan HTTP 402 insufficient_credit. Tidak dilakukan retry atau fallback tanpa jawaban pengguna. [Status dan instruksi narrator yang dimuat](day4-flood-audio-status.json). Musik latar, Foley hujan/air/pompa, serta Oke Gas 13,70 detik selama kerja sudah masuk jalur audio preview/export. Itu tidak menggantikan kebutuhan 17 ujaran. Subtitle draf memiliki waktu per-ujaran; tidak mengarang alignment kata.

## Breakdown produksi

| Waktu | Tujuan dramatik | Pembicara / ujaran | Fokus / ekspresi | Aksi / posisi akhir | Properti | Ukuran / gerak kamera | Alasan kamera | Musik / efek | Teks / subtitle | Transisi |
|---|---|---|---|---|---|---|---|---|---|---|
${rows.map(r=>'| '+r+' |').join('\n')}

## Verifikasi dan kelanjutan

- Uji otomatis: tools/test_production_day4_flood.mjs (seek maju/mundur, framing tiga rasio, fondasi berpindah, genangan surut, migrasi default lama, draf suntingan tetap utuh, satu segmen Oke Gas).
- Pratinjau render offline: tools/render_production_day4_review.mjs, tidak menggantikan pemeriksaan playback GPU dan MP4 penuh.
- Belum selesai: 17 suara, dengar pelafalan/intonasi seluruh take, koreksi timing setelah audio, tonton MP4 penuh dan pemeriksaan HP unggahan.
- Keputusan tayang dan penerbitan kanon belum dibuat. Ganti default produksi bukan berarti episode telah diunggah.

## Dasar isu

Rujukan konteks yang ditelusuri 4 Desember 2026: [BNPB, penanganan banjir tujuh wilayah Sumut 3 Desember](https://bnpb.go.id/index.php/berita/banjir-tujuh-wilayah-sumut-penanganan-warga-terdampak-terus-dilakukan). Penyebab fondasi papan, laporan Pasca, pompa dan siaran langsung adalah rekaan episode, bukan tuduhan tentang kejadian pada sumber. Tidak menampilkan angka korban atau mengaku sebagai rekonstruksi berita.
`;
fs.writeFileSync('docs/script/004-day-4-kota-megah-warga-nyeker.md',content);
fs.writeFileSync('docs/script/day4-flood.srt',srtFor(scenario));
console.log('Day 4 documentation and subtitles updated.');

// Opening hours for the fictional city. Days and hours use the world clock (WIB).
const daily=[0,1,2,3,4,5,6], weekdays=[1,2,3,4,5], workweek=[1,2,3,4,5,6];
const definitions=[
  ['istana',weekdays,8,16,'Raras','v15-laras','Penerima tamu','Tamu istana diterima di aula ini. Gedung DPR berada di sebelah timur taman.'],
  ['dpr',weekdays,8,16,'Bram','v15-danu','Petugas aspirasi','Usulan pembangunan dapat dikirim lewat tombol Usul pembangunan di peta jelajah.'],
  ['kantor',weekdays,8,17,'Lani','v15-mira','Resepsionis','Meja informasi ada di lobi. Untuk urusan rumah, kunjungi Balai Hunian.'],
  ['hunian',weekdays,8,16,'Murni','v15-bu-ratna','Petugas hunian','Alamat RS tertera di papan rumah. Pintu Wisma juga mengantar langsung ke rumahmu.'],
  ['agro',workweek,7,17,'Darto','v15-pak-hadi','Penjaga toko tani','Di sini etalase perlengkapan tani. Gudang dan logistik berada di selatan pasar.'],
  ['pasar',daily,5,15,'Ningsih','v15-bu-ratna','Pengelola pasar','Los pasar buka sejak subuh. Setelah pasar tutup, toko sembako masih buka sampai malam.'],
  ['sembako',daily,6,21,'Tini','v15-ayu','Penjaga kasir','Rak kiri untuk kebutuhan dapur. Pasar Warga terletak satu blok ke barat.'],
  ['gudang',workweek,7,17,'Yusuf','v15-bayu','Petugas logistik','Pengunjung melapor di meja penerimaan. Untuk paket sambutan, temui Bu Rani di Wisma.'],
  ['bengkel',workweek,8,17,'Yanto','v15-pak-hadi','Mekanik','Tekan tombol sepeda di layar jelajah atau tekan B untuk naik. Masuk rumah akan mengembalikannya ke teras.'],
  ['apotek',daily,8,22,'Ratih','v15-laras','Petugas apotek','Loket apotek buka sampai pukul sepuluh malam. IGD RSUD berjaga sepanjang hari.'],
  ['rumah-sakit',daily,0,24,'Sinta','v15-mira','Petugas IGD','Ini meja penerimaan IGD. Petugas jaga tersedia setiap saat.'],
  ['polisi',daily,0,24,'Bagas','v15-danu','Petugas piket','Pos piket menerima warga sepanjang hari. Silakan sampaikan keperluanmu di meja depan.'],
  ['damkar',daily,0,24,'Rudi','v15-bayu','Petugas jaga','Regu piket siaga sepanjang hari. Jalur di depan garasi harus selalu kosong.'],
  ['kodim',weekdays,8,15,'Arman','v15-pak-hadi','Petugas tamu','Layanan tamu dibuka pada hari kerja. Pengunjung dapat menunggu di ruang penerimaan.'],
  ['sekolah',weekdays,7,15,'Diah','v15-ayu','Tata usaha','Ruang tata usaha melayani pada hari sekolah. Silakan gunakan ruang tunggu.'],
  ['stadion',daily,6,21,'Seno','v15-bayu','Pengelola stadion','Lapangan tersedia untuk latihan warga hingga malam.'],
  ['koplak',daily,7,20,'Asep','v15-danu','Penjaga koperasi','Selamat datang di koperasi. Pasar dan toko tani ada di kawasan perdagangan.'],
  ['sppg',workweek,6,14,'Wati','v15-bu-ratna','Petugas dapur','Penerimaan dapur berlangsung dari pagi sampai siang. Silakan tunggu di ruang depan.'],
];
const services=new Map(definitions.map(([id,days,start,end,name,preset,role,reply])=>{
  const period=days===daily?'Setiap hari':days===weekdays?'Senin–Jumat':'Senin–Sabtu';
  const schedule=end-start===24?'24 jam setiap hari':period+' '+String(start).padStart(2,'0')+'.00–'+String(end).padStart(2,'0')+'.00 WIB';
  return [id,{name,preset,role,reply,days,start,end,schedule}];
}));
export const cityService=id=>services.get(id);
export function serviceOpen(service,clock){
  return !service || service.end-service.start===24 || (clock.synced&&service.days.includes(clock.weekday)&&clock.hour>=service.start&&clock.hour<service.end);
}

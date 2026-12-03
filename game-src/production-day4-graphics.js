let fontReady;
export function loadGangFont(){
  if(!globalThis.document?.fonts||!globalThis.FontFace)return;
  if(!fontReady){
    const base=new URL(globalThis.SEMESTA_AVATAR_V15_BASE||'../public/models/characters/v15/',document.baseURI);
    const url=new URL('../../../fonts/produksi/BarlowCondensed-Black.ttf',base);
    const face=new FontFace('Gang Display','url('+url.href+')',{weight:'900'});
    fontReady=face.load().then(loaded=>document.fonts.add(loaded)).catch(error=>{fontReady=null;throw error;});
  }
  return fontReady;
}

const paper='#fff8da',ink='#103747',yellow='#ffe15b';
function panel(ctx,x,y,w,h,r,color){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();
}
function text(ctx,value,x,y,size,color,align='left',maxWidth){
  ctx.font='900 '+size+'px "Gang Display",sans-serif';ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';if(maxWidth)ctx.fillText(value,x,y,maxWidth);else ctx.fillText(value,x,y);
}
export function drawGangFrame(ctx,sample,{stall=false,gandakan=false}={}){
  const {width:w,height:h}=ctx.canvas,scale=Math.min(w,h)/720;
  const {shot,elapsed}=sample,edge=w*.065,top=h*.057;
  ctx.save();
  const mark='@republikwkwkwk',fontSize=27*scale;
  ctx.font='900 '+fontSize+'px "Gang Display",sans-serif';
  const markWidth=ctx.measureText(mark).width+34*scale;
  panel(ctx,w-edge-markWidth,top-17*scale,markWidth,37*scale,18*scale,'rgba(10,44,53,.91)');
  text(ctx,mark,w-edge-markWidth/2,top+scale,fontSize,'#fff','center');
  panel(ctx,edge,top-17*scale,77*scale,37*scale,8*scale,yellow);
  text(ctx,'DAY 4',edge+38.5*scale,top+scale,27*scale,ink,'center');
  if(gandakan){
    const inserts={
      'r4-02':['DISIMPAN SARI','Mesin jahit bekas'],
      'r4-04':['KALKULATOR','Sisa 100.000'],
      'r4-15':['BUKU ARISAN BU IDA','10 × 200.000 = 2.000.000'],
      'r4-18':elapsed<2?['TRANSFER MASUK · PASCA','2.000.000']:['SARI → PENJUAL MESIN','Bu, mesinnya masih ada?','Saya jadi ambil.'],
      'r4-19':['BESOK SORE','Teras rumah Sari'],
      'r4-23':['PESANAN PERTAMA','Pak Pasca · PB · 2.000']
    };
    const shortCut={
      'r5-01':['HARI KEEMPAT · PASAR WARGA','UMK Jakartawa: 3.200.000 / bulan'],
      'r5-02':['DISIMPAN SARI · 3 BULAN','Mesin jahit bekas · 2.000.000'],
      'r5-05':['SARI → BU IDA','Sisa seratus ribu, Bu. Cukup…','kalau tanggal 28 aku berhenti makan.'],
      'r5-12':['JANJI PRIBADI PASCA','Tabungan hari ini saya gandakan.'],
      'r5-15':['BUKU ARISAN · GILIRAN SARI','10 × 200.000 = 2.000.000'],
      'r5-18':elapsed<1.8?['TRANSFER MASUK · PASCA','+ 2.000.000']:['SARI → PENJUAL MESIN','Bu, mesinnya jadi saya ambil.'],
      'r5-19':['BESOK SORE','Teras Sari · Jahit & bordir'],
      'r5-20':['PESANAN PASCA · BORDIR SAKU','Presiden yang Membantu Warga','Membeli Mesin Jahit'],
      'r5-21':['TARIF BORDIR SARI','1.000 per huruf'],
      'r5-22':elapsed<1.45?['REVISI PESANAN','Pasca · 5.000']:['PASCA → SARI','PB berapa?'],
      'r5-23':['PESANAN NOMOR 01','Pak Pasca · PB · 2.000'],
      'r5-25':['BESOK DI JAKARTAWA','Bahas apa? Bikin acara apa?','Bangun apa?']
    };
    const lines=shortCut[shot.id]||inserts[shot.id];
    if(lines){
      const size=Math.min(scale,h/940),x=w*.09,y=h*.14;
      panel(ctx,x,y,w*.82,(27+lines.length*39)*size,12*size,paper);
      lines.forEach((line,i)=>text(ctx,line,x+16*size,y+(29+i*40)*size,(i?34:23)*size,i?ink:'#177664','left',w*.82-32*size));
    }
  }
  if(stall&&shot.id==='headline'){
    const cardW=Math.min(w*.85,680*scale),x=(w-cardW)/2;
    // Vertical space in square/landscape is tighter, so the card scales with height.
    const u=Math.min(scale,h/870),y=h*.21;
    panel(ctx,x+4*u,y+6*u,cardW,221*u,15*u,ink);
    panel(ctx,x,y,cardW,221*u,15*u,paper);
    text(ctx,'KABAR PANGAN  /  01 DES 2026',x+18*u,y+28*u,27*u,'#116955');
    text(ctx,'CABAI RAWIT MERAH',x+18*u,y+76*u,49*u,ink);
    text(ctx,'Rp88.500/kg',x+18*u,y+145*u,79*u,'#b33221');
    text(ctx,'Eceran nasional · PIHPS via ANTARA · 09.16 WIB',x+18*u,y+198*u,23*u,ink);
  }
  if(stall&&shot.id==='macro'){
    const label=elapsed<2?'KAMERA PASCA  /  4×':'KAMERA PASCA  /  1×';
    panel(ctx,edge,h*.15,238*scale,39*scale,7*scale,ink);
    text(ctx,label,edge+12*scale,h*.15+20*scale,25*scale,yellow);
  }
  if(shot.id==='courier'){
    ctx.save();ctx.translate(edge,h*.16);ctx.rotate(-.045);
    for(const [i,word] of ['PAKET BUAT','PRESIDEN!'].entries()){
      const size=(i===0?41:63)*scale;const y=i*47*scale;
      ctx.font='900 '+size+'px "Gang Display",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=7*scale;ctx.strokeStyle=ink;ctx.strokeText(word,0,y);
      ctx.fillStyle=i===0?'#fff':yellow;ctx.fillText(word,0,y);
    }
    ctx.restore();
  }
  if(shot.caption){
    const incoming=shot.focus==='pasca',delivered=shot.id==='delivered';
    const boxW=Math.min(w*.78,630*scale),size=42*scale,gutter=19*scale;
    const sender=stall?({pasca:'PASCA BOWOW',ida:'BU IDA',demian:'DEMIAN'}[shot.focus]||'JAKARTAWA'):delivered?'STATUS PAKET':incoming?'PAK PASCA':'DEMIAN  /  KURIR';
    const lines=[''];ctx.font='900 '+size+'px "Gang Display",sans-serif';
    for(const word of shot.caption.split(/\s+/)){
      const previous=lines.at(-1),next=previous?previous+' '+word:word;
      if(previous&&ctx.measureText(next).width>boxW-gutter*2)lines.push(word);else lines[lines.length-1]=next;
    }
    const boxH=(38+46*lines.length+13)*scale,boxX=incoming?w-edge-boxW:edge;
    const enter=Math.min(1,elapsed/.18),boxY=h*.79-boxH+(1-enter)**2*11*scale;
    ctx.globalAlpha=.45+enter*.55;
    panel(ctx,boxX+4*scale,boxY+6*scale,boxW,boxH,15*scale,ink);
    panel(ctx,boxX,boxY,boxW,boxH,15*scale,delivered?'#b8f5ab':incoming?'#ffe582':paper);
    text(ctx,sender,boxX+gutter,boxY+20*scale,23*scale,incoming?'#943917':'#146851');
    lines.forEach((line,i)=>text(ctx,line,boxX+gutter,boxY+(59+i*46)*scale,size,ink));
  }
  ctx.restore();
}

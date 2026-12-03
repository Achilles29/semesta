let active=null;
export function openCitizenProposals({apiUrl,source=document.activeElement}={}){
  if(active){active.focus();return;}
  const dialog=document.createElement('dialog');active=dialog;dialog.className='citizen-proposals';
  dialog.innerHTML=`<form><header><span>SUARA WARGA</span><button type="button" data-close aria-label="Tutup">×</button></header><h2>Kota ini butuh apa?</h2><p>Usulanmu masuk ke inbox admin. Keputusan dan pembangunan dilakukan setelah ditinjau.</p><label>Kategori<select name="category"><option value="pendidikan">Pendidikan</option><option value="kesehatan">Kesehatan</option><option value="ekonomi">Ekonomi</option><option value="infrastruktur">Infrastruktur</option><option value="lingkungan">Lingkungan</option><option value="lainnya">Lainnya</option></select></label><label>Fasilitas<input name="title" required minlength="3" maxlength="70" placeholder="Misalnya: taman bermain"></label><label>Lokasi<input name="location" required minlength="3" maxlength="70" placeholder="Misalnya: dekat Kampung Perintis"></label><label>Kenapa dibutuhkan?<textarea name="reason" required minlength="3" maxlength="220" rows="3"></textarea></label><button type="submit" disabled>Kirim usulan</button><p role="status">Memuat akun dan usulan…</p><h3>Usulan saya</h3><div data-history></div><small>Maksimal 3 usulan per 24 jam. Status tinjauan bukan tanda bangunan telah terbit.</small></form>`;
  document.body.append(dialog);dialog.showModal();
  const abort=new AbortController(),form=dialog.querySelector('form'),status=dialog.querySelector('[role=status]'),button=dialog.querySelector('[type=submit]');let csrf='',request=null,busy=false;
  const retry=document.createElement('button');retry.type='button';retry.textContent='Coba lagi';retry.hidden=true;status.after(retry);
  const close=()=>{abort.abort();dialog.close();dialog.remove();active=null;source?.focus?.();};
  dialog.querySelector('[data-close]').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  const changed=e=>{if(e.detail?.citizen)close();else close();};window.addEventListener('semesta:citizen-change',changed,{signal:abort.signal});
  const render=data=>{csrf=data.csrfToken;const history=dialog.querySelector('[data-history]');history.replaceChildren();for(const p of data.proposals||[]){const row=document.createElement('p');row.textContent=p.comment+' — '+({baru:'Menunggu tinjauan',dipilih:'Dipilih untuk dibahas',dipakai:'Dipakai oleh admin',disimpan:'Disimpan'}[p.status]||p.status);history.append(row);}if(!history.children.length)history.textContent='Belum ada usulan.';};
  const call=async(payload)=>{const response=await fetch(payload?apiUrl:apiUrl+(apiUrl.includes('?')?'&':'?')+'resource=citizen_proposal',{method:payload?'POST':'GET',credentials:'same-origin',cache:'no-store',signal:abort.signal,headers:{'Content-Type':'application/json'},...(payload?{body:JSON.stringify(payload)}:{})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Usulan belum tersimpan.');return data;};
  const load=async()=>{retry.hidden=true;button.disabled=true;status.textContent='Memuat akun dan usulan…';try{const data=await call();if(abort.signal.aborted)return;if(typeof data.csrfToken!=='string'||!data.csrfToken)throw new Error('Sesi usulan belum siap. Coba lagi.');render(data);button.disabled=false;status.textContent='Ceritakan kebutuhan yang paling penting.';}catch(e){if(!abort.signal.aborted){status.textContent=e.message||'Koneksi usulan belum tersedia.';retry.hidden=false;}}};
  retry.onclick=load;void load();
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy||!csrf)return;
    busy=true;button.disabled=true;status.textContent='Mengirim usulan…';
    try{
      const fields=Object.fromEntries(new FormData(form));
      const signature=JSON.stringify(fields);
      if(request?.signature!==signature){
        const id=globalThis.crypto?.randomUUID?.()||'proposal-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
        request={signature,id};
      }
      const data=await call({resource:'citizen_proposal',csrfToken:csrf,requestId:request.id,...fields});
      if(abort.signal.aborted)return;
      render(data);form.reset();request=null;
      status.textContent='Usulan diterima. Terima kasih sudah ikut membangun republik!';
    }catch(error){if(!abort.signal.aborted)status.textContent=error.message;}
    finally{busy=false;if(!abort.signal.aborted)button.disabled=false;}
  };
}

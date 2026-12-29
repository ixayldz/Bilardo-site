'use strict';
const $ = q => document.querySelector(q);
const menu = $('#menu');
function toggle(on) {
  $('#nav').classList.toggle('open', on);
  menu.setAttribute('aria-expanded', String(on));
}
menu.onclick = () => toggle(!$('#nav').classList.contains('open'));
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggle(false); });

const thumbs = document.querySelectorAll('.thumb');
thumbs.forEach(button => button.addEventListener('click', () => {
  thumbs.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  $('#hero-photo').src = button.querySelector('img').src;
  $('#hero-photo').alt = $('#scene').textContent = button.getAttribute('aria-label');
}));

const route = $('#route'), play = $('#play'), length = route.getTotalLength();
const cuts = [Math.hypot(114,40), Math.hypot(162,162), Math.hypot(223,223), Math.hypot(51,51)];
for (let i=1; i<cuts.length; i++) cuts[i]+=cuts[i-1];
let frame;
function animation(t) {
  const d = length * (1.42*t - .42*t*t);
  const p = route.getPointAtLength(d);
  $('#white').setAttribute('transform','translate('+(p.x-100)+' '+(p.y-245)+')');
  const red = Math.min(1, Math.max(0,(d-cuts[0])/330));
  const dr = 69*(2*red-red*red);
  $('#red').setAttribute('transform','translate('+dr+' '+dr+')');
  $('#hits').querySelectorAll('circle').forEach((hit,i) => hit.style.opacity = d >= cuts[i+1] ? 1 : .25);
  const count = cuts.slice(1).filter(k=>k<=d).length;
  const message = t===1 ? '3 bant · 1 sayı' : count+' bant';
  if ($('#hit-count').textContent !== message) $('#hit-count').textContent=message;
}
play.addEventListener('click', () => {
  cancelAnimationFrame(frame);
  const start = performance.now(), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function step(now) {
    const t = reduce ? 1 : Math.min(1,Math.max(0,now-start)/3700);
    animation(t);
    if(t<1) frame = requestAnimationFrame(step);
    else $('#play span').textContent = 'Yeniden izle';
  }
  $('#play span').textContent='Baştan oynat';
  step(start);
});

const modal = $('dialog');
function info(title, text) {
  $('#dialog-title').textContent = title;
  $('#dialog-text').textContent = text;
  modal.showModal();
}
// E-posta bağlantısından dönüldüğünde site oturum açmaz. Kod URL'de kalmasın.
function confirmation() {
  const query = new URLSearchParams(location.search);
  const fragment = new URLSearchParams(location.hash.slice(1));
  const failed = query.has('error') || fragment.has('error');
  if (!failed && !query.has('code') && !fragment.has('access_token')) return;
  history.replaceState(null, '', location.pathname);
  if (failed) info('Doğrulama tamamlanamadı', 'Bağlantı geçersiz veya süresi dolmuş olabilir. En son gelen doğrulama e-postasını kontrol et.');
  else info('Bilardo’ya dön', 'Doğrulama bağlantısını açtın. Bilardo’daki Giriş yap ekranından e-posta adresin ve şifrenle devam edebilirsin.');
}
confirmation();
const local = ['127.0.0.1','localhost','[::1]'].includes(location.hostname);
async function settings() {
  if (local) {
    try {
      const response = await fetch('/yerel-ayar', {cache:'no-store'});
      if(response.ok) return {server: location.origin, ...await response.json()};
    } catch {}
  }
  const r=await fetch('./bilardo.json', {cache:'no-cache'});
  if(!r.ok) throw Error('Ayar dosyası bulunamadı');
  return r.json();
}
function link(address) {
  if (!address) return null;
  try {
    const u = new URL(address, location.href);
    if (u.username || u.password || (u.protocol!=='https:' && !(local && u.origin===location.origin))) return null;
    return u;
  } catch { return null; }
}
function connect(config) {
  const service=link(config.server), download=link(config.download);
  const note = 'Çevrimiçi kayıt henüz açılmadı. Antrenman için hesap gerekmez.';
  const limited = service && config.registration === 'team';
  $('#status').textContent = limited ? 'Çevrimiçi maçlar test aşamasında. Şimdilik yalnızca proje ekibine doğrulama e-postası gönderiliyor. Antrenman herkese açık.' :
    service ? 'Web’de oluşturduğun hesapla oyuna giriş yapabilirsin.' : note;
  for (const el of document.querySelectorAll('[data-register]')) {
    if (limited) el.textContent = 'Ekip kaydı';
    if (service) el.href=new URL('/kayit', service);
    else el.onclick = e => { e.preventDefault(); info('Çevrimiçi kayıt', note); };
  }
  for (const el of document.querySelectorAll('[data-download]')) {
    if (download) el.href=download;
    else el.onclick = e => { e.preventDefault(); info('Windows paketi', 'İlk Windows sürümü yayımlandığında oyunu buradan indirebileceksin.'); };
  }
  if(config.bytes>0 && download) $('[data-size]').textContent=' · '+(config.bytes/1048576).toLocaleString('tr-TR',{maximumFractionDigits:1})+' MB';
}
settings().then(connect).catch(() => connect({}));

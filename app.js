const $ = s => document.querySelector(s);

const menu = $('#menu'), ac = $('.menu-ac');
const menuYap = v => { menu.classList.toggle('acik', v); ac.setAttribute('aria-expanded', v); };
ac.onclick = () => menuYap(!menu.classList.contains('acik'));
menu.onclick = e => e.target.closest('a') && menuYap(false);
addEventListener('keydown', e => e.key === 'Escape' && menuYap(false));

const mesaj = (ihtiyac, calisma) => `Merhaba, görüşme talebi oluşturmak istiyorum.\n\nİhtiyacım: ${ihtiyac}\nÇalışma şekli: ${calisma}`;
console.assert(mesaj('A.', 'B.').endsWith('İhtiyacım: A.\nÇalışma şekli: B.'), 'mesaj');

const form = $('#talep'), gonder = $('.gonder');
const dar = matchMedia('(max-width:760px)');
let dokunma = false;
addEventListener('pointerdown', () => { dokunma = true; }); addEventListener('keydown', () => { dokunma = false; });

const uyari = document.createElement('p');
uyari.className = 'uyari'; uyari.setAttribute('role', 'alert');

// geri dönüşte tarayıcının sakladığı seçimler için pageshow
const tamam = () => form.ihtiyac.value && form.calisma.value;
const goster = () => {
  form.querySelectorAll('.sec').forEach(s => s.classList.toggle('secili', s.querySelector('input').checked));
};
addEventListener('pageshow', goster);

form.addEventListener('change', () => {
  goster(); uyari.remove();
  if (!dokunma) return; // ok tuşuyla gezerken sayfa kaymasın
  if (tamam()) setTimeout(() => gonder.scrollIntoView({ block: dar.matches ? 'end' : 'nearest' }), 260);
  else if (dar.matches && !form.calisma.value) setTimeout(() => $('#calisma').scrollIntoView(), 260);
  else if (dar.matches) setTimeout(() => $('#ihtiyac').scrollIntoView(), 260);
});

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!tamam()) { // eksik soruya götür
    const soru = $(form.ihtiyac.value ? '#calisma' : '#ihtiyac');
    soru.querySelector('.sec').before(uyari); uyari.textContent = 'Devam etmek için birini seçin.';
    return soru.scrollIntoView();
  }
  location.href = 'https://wa.me/905459325821?text=' + encodeURIComponent(mesaj(form.ihtiyac.value, form.calisma.value));
});

// Yorum yelpazesi: yandaki karta dokununca o öne gelir, öndekine dokununca sıradaki; yana kaydırma ve oklar da çalışır
const deste = $('.yorumlar'), kartlar = [...deste.children];
let on = 0, bas = 0, kaydi = false;
const diz = n => {
  on = (n + kartlar.length) % kartlar.length;
  kartlar.forEach((k, i) => {
    const yer = { 0: 'on', 1: 'sag', [kartlar.length - 1]: 'sol' }[(i - on + kartlar.length) % kartlar.length];
    yer ? k.dataset.yer = yer : delete k.dataset.yer;
    k.setAttribute('aria-hidden', i !== on);
  });
};
deste.classList.add('yelpaze'); deste.setAttribute('aria-live', 'polite');
deste.insertAdjacentHTML('afterend', '<div class="yon">' + ['Önceki yorum', 'Sonraki yorum'].map(a => `<button type="button" aria-label="${a}"><svg class="ik" aria-hidden="true"><use href="#i-caret-down"/></svg></button>`).join('') + '</div>');
const [geri, ileri] = document.querySelectorAll('.yon button');
geri.onclick = () => diz(on - 1); ileri.onclick = () => diz(on + 1);
deste.addEventListener('pointerdown', e => { bas = e.clientX; kaydi = false; });
deste.addEventListener('pointerup', e => {
  const fark = e.clientX - bas;
  if (e.pointerType !== 'mouse' && Math.abs(fark) > 40) { kaydi = true; diz(on + (fark < 0 ? 1 : -1)); }
});
deste.addEventListener('click', e => {
  const i = kartlar.indexOf(e.target.closest('figure'));
  if (i < 0 || kaydi || String(getSelection())) return; // yazı seçilirken kart değişmesin
  diz(i === on ? on + 1 : i);
});
diz(0);

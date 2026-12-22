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

const $ = s => document.querySelector(s);

const menu = $('#menu'), ac = $('.menu-ac');
const menuYap = v => { menu.classList.toggle('acik', v); ac.setAttribute('aria-expanded', v); };
ac.onclick = () => menuYap(!menu.classList.contains('acik'));
menu.onclick = e => e.target.closest('a') && menuYap(false);
addEventListener('keydown', e => e.key === 'Escape' && menuYap(false));

const mesaj = (ihtiyac, calisma) => `Merhaba, görüşme talebi oluşturmak istiyorum.\n\nİhtiyacım: ${ihtiyac}\nÇalışma şekli: ${calisma}`;
console.assert(mesaj('A.', 'B.').endsWith('İhtiyacım: A.\nÇalışma şekli: B.'), 'mesaj');

const form = $('#talep'), uyari = $('#uyari');
const dar = matchMedia('(max-width:760px)');
let dokunma = false;
addEventListener('pointerdown', () => { dokunma = true; }); addEventListener('keydown', () => { dokunma = false; });

form.addEventListener('change', e => {
  uyari.textContent = '';
  // telefonda ilk seçimden sonra ikinci soruya, ikinciden sonra düğmeye iner; ok tuşuyla gezene karışmaz
  if (!dar.matches || !dokunma) return;
  if (e.target.name === 'ihtiyac') { if (!form.calisma.value) setTimeout(() => $('#calisma').scrollIntoView(), 260); }
  else if (form.ihtiyac.value) setTimeout(() => $('.gonder').scrollIntoView({ block: 'end' }), 260);
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const eksik = ['ihtiyac', 'calisma'].find(a => !form[a].value);
  if (eksik) {
    uyari.textContent = eksik === 'ihtiyac' ? 'Önce işletmenizin ihtiyacını seçin.' : 'Nasıl çalışacağımızı da seçin.';
    $('#' + eksik).scrollIntoView();
    $(`#${eksik} input`).focus({ preventScroll: true });
    return;
  }
  location.href = 'https://wa.me/905459325821?text=' + encodeURIComponent(mesaj(form.ihtiyac.value, form.calisma.value));
});

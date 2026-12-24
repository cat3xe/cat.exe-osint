'use strict';
/* ───────── État et langue ───────── */
const METH = { UOIF: 'Musulmans de France (12°)', Paris: 'Grande Mosquée de Paris (18°)', MuslimWorldLeague: 'Muslim World League', Egyptian: 'Egyptian General Authority', UmmAlQura: 'Umm al-Qura', NorthAmerica: 'ISNA', Karachi: 'Karachi', Turkey: 'Diyanet (Turquie)', MoonsightingCommittee: 'Moonsighting Committee', Dubai: 'Dubai', Qatar: 'Qatar', Kuwait: 'Kuwait', Singapore: 'Singapour' };
const RECS = { alafasy: 'Mishary Rashid Alafasy', husary: ['Mahmoud Khalil Al-Husary (plus lent)', 'Mahmoud Khalil Al-Husary (slower)'] };
const DEF = { lang: 'fr', theme: 'dark', arS: 1, frS: 1, rate: 1, loop: false, reciter: 'alafasy', mosque: null, mode: 'mosque', loc: null, mset: false,
  method: 'UOIF', school: '', surah: 112, fav: [], known: [], lessons: [], les15: false, done: 0, auto: false, pace: 1, gap: .7, sync: 1, surah2: 0, sess: null,
  n: { on: false, next: true, before: true, min: 10, learn: false, at: '19:00' } };
// Données locales relues avec méfiance : type inattendu = valeur par défaut.
const clean = o => {
  for (const k in DEF) if (DEF[k] !== null && (typeof o[k] !== typeof DEF[k] || Array.isArray(DEF[k]) !== Array.isArray(o[k]))) o[k] = structuredClone(DEF[k]);
  const num = (k, a, b) => { if (!(o[k] >= a && o[k] <= b)) o[k] = DEF[k]; }; num('arS', .8, 1.6); num('frS', .85, 1.5); num('rate', .75, 1.25); num('gap', .45, 1.1); num('sync', 0, 1); if (o.surah2 && (!QURAN[o.surah2] || o.surah2 === 1)) o.surah2 = 0;
  if (!QURAN[o.surah] || o.surah === 1) o.surah = 112; o.fav = o.fav.filter(x => QURAN[x]); o.known = o.known.filter(x => QURAN[x]); if (!o.les15) { o.lessons = o.lessons.map(x => x >= 3 ? x + 1 : x); o.les15 = true; } o.lessons = o.lessons.filter(x => Number.isInteger(x) && x >= 0 && x < 15);
  if (o.loc && !(isFinite(o.loc.lat) && isFinite(o.loc.lon))) o.loc = null; if (o.mosque && !(o.mosque.days && o.mosque.name)) o.mosque = null;
  if (o.sess && !(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].includes(o.sess.p) && Number.isInteger(o.sess.i))) o.sess = null;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(o.n.at)) o.n.at = DEF.n.at; return o;
};
let S; try { const o = JSON.parse(localStorage.getItem('salah-guide')) || {}; S = { ...DEF, ...o, n: { ...DEF.n, ...o.n } }; S = clean(S); if (!Object.hasOwn(METH, S.method)) S.method = 'UOIF'; if (!Object.hasOwn(RECS, S.reciter)) S.reciter = DEF.reciter; } catch { S = structuredClone(DEF); }
const save = () => { try { localStorage.setItem('salah-guide', JSON.stringify(S)); } catch {} };
const T = x => Array.isArray(x) ? x[S.lang === 'en' ? 1 : 0] : x;
const L = (fr, en) => S.lang === 'en' ? en : fr;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2, '0');

/* ───────── Icônes et illustrations ───────── */
const IC = { home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', pray: 'M5 21V11c0-4 4-4 7-8 3 4 7 4 7 8v10M9 21v-7c0-2 2-2 3-4 1 2 3 2 3 4v7', book: 'M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zm0 0v14', comp: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.5 5.5-2 5-5 2 2-5z', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 3.500-6 8-6s8 2 8 6',
  play: 'M8 5v14l11-7z', pause: 'M8 5v14M16 5v14', re: 'M4 12a8 8 0 1 0 3-6.200M7 2v4h4', loop: 'M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4', back: 'M15 5l-7 7 7 7', nx: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6 6 18', heart: 'M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z', ok: 'M5 13l4 4L19 7', pin: 'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zm0-8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', drop: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z', add: 'M12 5v14M5 12h14' };
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const LOGO = '<svg viewBox="0 0 512 512" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M128 452V220c0-72 72-90 128-164 56 74 128 92 128 164v232" stroke="currentColor" stroke-width="32"/><path d="M200 452V248c0-40 32-52 56-86 24 34 56 46 56 86v204" stroke="var(--gold)" stroke-width="22"/></svg>';

const st = (d, w, c = 'currentColor') => `<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
const hd = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="currentColor"/>`;
const ROBE = '<path d="M100 47C82 48 77 58 78 78L72 142H128L122 78C123 58 118 48 100 47Z" fill="currentColor"/>';
const SIT = st('M92 135H142', 13) + st('M134 122H92', 18) + st('M129 116 124 74', 27) + hd(121, 45);
const BACK = '<path d="M100 60C76 61 72 74 70 96L52 142H148L130 96C128 74 124 61 100 60Z" fill="currentColor"/>';
const FACE = st('M70 78C70 40 82 26 100 26S130 40 130 78 114 128 100 128 70 116 70 78Z', 5) + st('M68 70C56 62 56 92 70 90M132 70C144 62 144 92 130 90', 5);
const HAND = (x, m = 1) => `<g transform="translate(${x} 0) scale(${m} 1)">` + st('M0 96V118', 34) + st('M-13 92V56M-4 90V46M6 90V48M15 92V58', 8) + st('M18 112 32 90', 9) + '</g>';
const G_ = 'var(--gold)', B_ = 'var(--up)';
const drops = a => a.map(([x, y]) => `<path d="M${x} ${y}s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z" fill="${G_}"/>`).join('');
const FIG = {
  bism: `<text x="100" y="92" text-anchor="middle" font-family="Amiri Quran" font-size="44" fill="currentColor">بِسْمِ اللَّهِ</text>`,
  end: `<text x="100" y="92" text-anchor="middle" font-family="Amiri Quran" font-size="46" fill="currentColor">أَشْهَدُ</text>`,
};
/* Personnage modélisé dans Blender (blender/), toujours le même. img/<position>.webp : image fixe ; img/m-<de>-<vers>.webp : planche du mouvement (5 images par ligne). */
const SHEET = { 'side-takbir': 10, 'takbir-stand': 10, 'stand-ruku': 14, 'ruku-side': 14, 'side-sujud': 22, 'sujud-sit': 14, 'sujud-stand': 22, 'sit-tash': 6, 'tash-stand': 20, 'tash-salamR': 10, 'salamR-salamL': 14 };
const INTO = { takbir: 'side-takbir', stand: 'takbir-stand', ruku: 'stand-ruku', side: 'ruku-side', sujud: 'side-sujud', sit: 'sujud-sit', tash: 'sit-tash', salamR: 'tash-salamR', salamL: 'salamR-salamL' };
const moveOf = (a, b) => a === b ? '' : a === 'sujud' && b === 'tash' ? 'sujud-sit,sit-tash' : SHEET[a + '-' + b] ? a + '-' + b : SHEET[b + '-' + a] ? '~' + b + '-' + a : INTO[b] || ''; // « ~ » : planche jouée à l'envers
const fig = (n, alt, from) => {
  if (FIG[n]) return `<div class="fig"><svg viewBox="0 0 200 158" role="img" aria-label="${esc(alt || '')}">${FIG[n]}</svg></div>`;
  const m = from ? moveOf(from, n) : INTO[n] || '', im = `<img src="img/${n}.webp" width="640" height="506" alt="${esc(alt || '')}" loading="lazy">`;
  return m ? `<button class="fig" data-a="mv" data-mv="${m}" aria-label="${esc(alt || '')}. ${L('Revoir le mouvement', 'Replay the movement')}">${im}<canvas width="480" height="379" aria-hidden="true"></canvas></button>` : `<div class="fig">${im}</div>`;
};
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const sheet = n => { const i = new Image(); i.src = `img/m-${n}.webp`; return i.decode().then(() => i); };
const preMv = m => { if (m && !calm.matches) m.split(',').forEach(x => { new Image().src = `img/m-${x.replace('~', '')}.webp`; }); };
async function mv(el, loop) { // joue le mouvement, puis laisse l'image fixe de la position atteinte
  if (!el?.dataset.mv || calm.matches) return; const t = el.t_ = (el.t_ || 0) + 1, c = el.querySelector('canvas'), x = c.getContext('2d'), ok = () => el.isConnected && el.t_ === t;
  try {
    const parts = el.dataset.mv.split(','), im = await Promise.all(parts.map(p => sheet(p.replace('~', ''))));
    do {
      for (let k = 0; k < parts.length; k++) {
        const back = parts[k][0] === '~', n = SHEET[parts[k].replace('~', '')], t0 = performance.now(); let was = -1;
        for (;;) {
          if (!ok()) return; const i = Math.floor((performance.now() - t0) / 75); if (i >= n) break;
          if (i !== was) { was = i; const f = back ? n - 1 - i : i; x.clearRect(0, 0, 480, 379); x.drawImage(im[k], f % 5 * 480, Math.floor(f / 5) * 379, 480, 379, 0, 0, 480, 379); el.classList.add('mv'); }
          await new Promise(requestAnimationFrame);
        }
      }
      el.classList.remove('mv'); if (loop) await new Promise(q => setTimeout(q, 1800));
    } while (loop && ok());
  } catch { el.classList.remove('mv'); } // planche injoignable : l'image fixe reste affichée
}

/* ───────── Contenu religieux ───────── */
const SNAME = { 1: 'Al-Fâtiha', 112: 'Al-Ikhlâs', 113: 'Al-Falaq', 114: 'An-Nâs', 108: 'Al-Kawthar', 103: 'Al-ʿAsr', 110: 'An-Nasr', 109: 'Al-Kâfirûn' };
const SHORT = [112, 113, 114, 108, 103, 110, 109];
const TL = {
  1: ['Bismi Llâhi r-Rahmâni r-Rahîm', 'Al-hamdu li-Llâhi Rabbi l-ʿâlamîn', 'Ar-Rahmâni r-Rahîm', 'Mâliki yawmi d-dîn', 'Iyyâka naʿbudu wa iyyâka nastaʿîn', 'Ihdinâ s-sirâta l-mustaqîm', 'Sirâta lladhîna anʿamta ʿalayhim, ghayri l-maghdûbi ʿalayhim wa lâ d-dâllîn'],
  103: ['Wa l-ʿasr', 'Inna l-insâna la-fî khusr', 'Illâ lladhîna âmanû wa ʿamilû s-sâlihâti wa tawâsaw bi l-haqqi wa tawâsaw bi s-sabr'],
  108: ['Innâ aʿtaynâka l-kawthar', 'Fa-salli li-Rabbika wa nhar', 'Inna shâniʾaka huwa l-abtar'],
  109: ['Qul yâ ayyuhâ l-kâfirûn', 'Lâ aʿbudu mâ taʿbudûn', 'Wa lâ antum ʿâbidûna mâ aʿbud', 'Wa lâ anâ ʿâbidun mâ ʿabadtum', 'Wa lâ antum ʿâbidûna mâ aʿbud', 'Lakum dînukum wa liya dîn'],
  110: ['Idhâ jâʾa nasru Llâhi wa l-fath', 'Wa raʾayta n-nâsa yadkhulûna fî dîni Llâhi afwâjâ', 'Fa-sabbih bi-hamdi Rabbika wa staghfirh, innahu kâna tawwâbâ'],
  112: ['Qul huwa Llâhu ahad', 'Allâhu s-samad', 'Lam yalid wa lam yûlad', 'Wa lam yakun lahu kufuwan ahad'],
  113: ['Qul aʿûdhu bi-Rabbi l-falaq', 'Min sharri mâ khalaq', 'Wa min sharri ghâsiqin idhâ waqab', 'Wa min sharri n-naffâthâti fî l-ʿuqad', 'Wa min sharri hâsidin idhâ hasad'],
  114: ['Qul aʿûdhu bi-Rabbi n-nâs', 'Maliki n-nâs', 'Ilâhi n-nâs', 'Min sharri l-waswâsi l-khannâs', 'Alladhî yuwaswisu fî sudûri n-nâs', 'Mina l-jinnati wa n-nâs'],
};
// Invocations : arabe, translittération, traduction [fr,en], source
const D = {
  nawm: ['الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ', 'As-salâtu khayrun mina n-nawm', ['La prière est meilleure que le sommeil.', 'Prayer is better than sleep.'], 'Abû Dâwûd 500'],
  hawla: ['لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'Lâ hawla wa lâ quwwata illâ bi-Llâh', ['Il n’y a de force ni de puissance que par Allah.', 'There is no might nor power except through Allah.'], 'Bukhârî 613, Muslim 385'],
  adhandua: ['اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ', 'Allâhumma Rabba hâdhihi d-daʿwati t-tâmma, wa s-salâti l-qâʾima, âti Muhammadani l-wasîlata wa l-fadîla, wa bʿath-hu maqâman mahmûdani lladhî waʿadtah', ['Ô Allah, Seigneur de cet appel parfait et de la prière qui s’accomplit, accorde à Muhammad la place élevée et le mérite, et ressuscite-le à la station louée que Tu lui as promise.', 'O Allah, Lord of this perfect call and of the prayer being established, grant Muhammad the high station and merit, and raise him to the praised position You promised him.'], 'Bukhârî 614'],
  takbir: ['اللَّهُ أَكْبَرُ', 'Allâhu Akbar', ['Allah est le Plus Grand.', 'Allah is the Greatest.'], 'Bukhârî 789, Muslim 392'],
  istiftah: ['سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ', 'Subhânaka Llâhumma wa bi-hamdik, wa tabâraka smuk, wa taʿâlâ jadduk, wa lâ ilâha ghayruk', ['Gloire et louange à Toi, ô Allah. Que Ton nom soit béni, que Ta majesté soit élevée ; il n’y a pas d’autre divinité que Toi.', 'Glory and praise be to You, O Allah. Blessed is Your name, exalted is Your majesty; there is no god but You.'], 'Abû Dâwûd 775, Tirmidhî 242'],
  taawwudh: ['أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ', 'Aʿûdhu bi-Llâhi mina sh-shaytâni r-rajîm', ['Je cherche protection auprès d’Allah contre Satan le banni.', 'I seek refuge in Allah from Satan the outcast.'], 'Coran 16:98'],
  ruku: ['سُبْحَانَ رَبِّيَ الْعَظِيمِ', 'Subhâna Rabbiya l-ʿAdhîm', ['Gloire à mon Seigneur, le Très Grand.', 'Glory be to my Lord, the Magnificent.'], 'Muslim 772, Abû Dâwûd 871'],
  rafa: ['سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ', 'Samiʿa Llâhu li-man hamidah', ['Allah entend celui qui Le loue.', 'Allah hears the one who praises Him.'], 'Bukhârî 789, Muslim 392'],
  hamd: ['رَبَّنَا وَلَكَ الْحَمْدُ', 'Rabbanâ wa laka l-hamd', ['Notre Seigneur, à Toi la louange.', 'Our Lord, to You belongs all praise.'], 'Bukhârî 795, Muslim 392'],
  sujud: ['سُبْحَانَ رَبِّيَ الْأَعْلَى', 'Subhâna Rabbiya l-Aʿlâ', ['Gloire à mon Seigneur, le Très Haut.', 'Glory be to my Lord, the Most High.'], 'Muslim 772, Abû Dâwûd 871'],
  jalsa: ['رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي', 'Rabbi ghfir lî, Rabbi ghfir lî', ['Seigneur, pardonne-moi. Seigneur, pardonne-moi.', 'My Lord, forgive me. My Lord, forgive me.'], 'Abû Dâwûd 874'],
  tashahhud: ['التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', 'At-tahiyyâtu li-Llâhi wa s-salawâtu wa t-tayyibât. As-salâmu ʿalayka ayyuhâ n-nabiyyu wa rahmatu Llâhi wa barakâtuh. As-salâmu ʿalaynâ wa ʿalâ ʿibâdi Llâhi s-sâlihîn. Ash-hadu an lâ ilâha illâ Llâh, wa ash-hadu anna Muhammadan ʿabduhu wa rasûluh', ['Les salutations sont pour Allah, ainsi que les prières et les bonnes choses. Que la paix soit sur toi, ô Prophète, ainsi que la miséricorde d’Allah et Ses bénédictions. Que la paix soit sur nous et sur les serviteurs vertueux d’Allah. J’atteste qu’il n’y a de divinité qu’Allah et j’atteste que Muhammad est Son serviteur et Son messager.', 'All greetings, prayers and good things are for Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no god but Allah, and I bear witness that Muhammad is His servant and messenger.'], 'Bukhârî 831, Muslim 402 (Ibn Masʿûd)'],
  ibrahim: ['اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ', 'Allâhumma salli ʿalâ Muhammadin wa ʿalâ âli Muhammad, kamâ sallayta ʿalâ Ibrâhîma wa ʿalâ âli Ibrâhîm, innaka Hamîdun Majîd. Allâhumma bârik ʿalâ Muhammadin wa ʿalâ âli Muhammad, kamâ bârakta ʿalâ Ibrâhîma wa ʿalâ âli Ibrâhîm, innaka Hamîdun Majîd', ['Ô Allah, prie sur Muhammad et sur la famille de Muhammad, comme Tu as prié sur Ibrahim et sur la famille d’Ibrahim. Tu es certes digne de louange et de gloire. Ô Allah, bénis Muhammad et la famille de Muhammad, comme Tu as béni Ibrahim et la famille d’Ibrahim. Tu es certes digne de louange et de gloire.', 'O Allah, send prayers upon Muhammad and the family of Muhammad, as You sent prayers upon Ibrahim and the family of Ibrahim. You are Praiseworthy, Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim. You are Praiseworthy, Glorious.'], 'Bukhârî 3370'],
  refuge: ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، وَمِنْ عَذَابِ جَهَنَّمَ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ', 'Allâhumma innî aʿûdhu bika min ʿadhâbi l-qabr, wa min ʿadhâbi jahannam, wa min fitnati l-mahyâ wa l-mamât, wa min sharri fitnati l-masîhi d-dajjâl', ['Ô Allah, je cherche refuge auprès de Toi contre le châtiment de la tombe, contre le châtiment de l’Enfer, contre l’épreuve de la vie et de la mort, et contre le mal de l’épreuve du faux Messie.', 'O Allah, I seek refuge in You from the punishment of the grave, from the punishment of Hell, from the trials of life and death, and from the evil of the trial of the False Messiah.'], ['Hisn al-Muslim 55 ; demande rapportée dans Muslim 588, où l’Enfer est cité avant la tombe', 'Hisn al-Muslim 55; reported in Muslim 588, where Hell is mentioned before the grave']],
  salam: ['السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ', 'As-salâmu ʿalaykum wa rahmatu Llâh', ['Que la paix et la miséricorde d’Allah soient sur vous.', 'Peace and the mercy of Allah be upon you.'], 'Abû Dâwûd 996'],
  salam1: ['السَّلَامُ عَلَيْكُمْ', 'As-salâmu ʿalaykum', ['Que la paix soit sur vous.', 'Peace be upon you.'], 'Risâla d’Ibn Abî Zayd, chap. 10'],
  bismillah: ['بِسْمِ اللَّهِ', 'Bismi Llâh', ['Au nom d’Allah.', 'In the name of Allah.'], 'Abû Dâwûd 101'],
  wudu: ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', 'Ash-hadu an lâ ilâha illâ Llâhu wahdahu lâ sharîka lah, wa ash-hadu anna Muhammadan ʿabduhu wa rasûluh', ['J’atteste qu’il n’y a de divinité qu’Allah, Seul, sans associé, et j’atteste que Muhammad est Son serviteur et Son messager.', 'I bear witness that there is no god but Allah alone, without partner, and I bear witness that Muhammad is His servant and messenger.'], 'Muslim 234'],
};
const SCH = { hanafi: 'Hanafi', maliki: 'Maliki', shafii: 'Shafiʿi', hanbali: 'Hanbali' };
// Divergences reconnues : [hanafi, maliki, shafii, hanbali], résumé de la position courante de chaque école
const DIV = {
  adhan: [['Adhân en 15 phrases. L’iqâma en compte 17 : les mêmes, plus « Qad qâmati s-salâh » deux fois.', 'Adhân of 15 phrases. The iqâma has 17: the same ones, plus “Qad qâmati s-salâh” twice.'], ['Adhân en 17 phrases : deux takbîr au début, et les deux attestations dites à voix plus basse puis reprises à voix haute (tarjîʿ). Iqâma en 10 phrases, « Qad qâmati s-salâh » une seule fois.', 'Adhân of 17 phrases: two takbîr at the start, and the two testimonies said in a lower voice, then repeated aloud (tarjîʿ). Iqâma of 10 phrases, “Qad qâmati s-salâh” only once.'], ['Adhân en 19 phrases : quatre takbîr au début, avec le tarjîʿ. Iqâma en 11 phrases.', 'Adhân of 19 phrases: four takbîr at the start, with the tarjîʿ. Iqâma of 11 phrases.'], ['Adhân en 15 phrases, iqâma en 11 phrases.', 'Adhân of 15 phrases, iqâma of 11 phrases.']],
  takbir: [['Les hommes lèvent les mains vers les oreilles, puis les posent sous le nombril.', 'Men raise the hands to the ears, then fold them below the navel.'], ['Mains levées vers les épaules. Bras le long du corps ou mains posées sous la poitrine : les deux sont rapportés.', 'Hands raised to the shoulders. Arms at the sides or folded below the chest: both are reported.'], ['Mains levées vers les épaules, puis posées sous la poitrine, au-dessus du nombril.', 'Hands raised to the shoulders, then folded below the chest, above the navel.'], ['Mains levées vers les épaules ou les oreilles, puis posées ; plusieurs emplacements sont rapportés.', 'Hands raised to the shoulders or ears, then folded; several placements are reported.']],
  istiftah: [['Sunna, avec cette formule.', 'Sunnah, with this wording.'], ['Pas pratiquée dans la prière obligatoire selon l’avis connu.', 'Not practised in the obligatory prayer according to the known view.'], ['Sunna ; la formule « Wajjahtu wajhiya… » est préférée.', 'Sunnah; the wording “Wajjahtu wajhiya…” is preferred.'], ['Sunna, avec cette formule.', 'Sunnah, with this wording.']],
  fatiha: [['Requise dans les deux premières rakʿât, sunna dans les suivantes. Basmala à voix basse. Derrière un imam, on écoute sans réciter.', 'Required in the first two rakʿât, sunnah in the others. Basmala said silently. Behind an imam, listen without reciting.'], ['Pilier pour l’imam et celui qui prie seul. Basmala et « Aʿûdhu… » non récités dans la prière obligatoire selon l’avis connu.', 'A pillar for the imam and the one praying alone. Basmala and “Aʿûdhu…” are not recited in obligatory prayers according to the known view.'], ['Pilier dans chaque rakʿa, même derrière un imam. La Basmala en fait partie et se dit à voix haute dans les prières à voix haute.', 'A pillar in every rakʿa, even behind an imam. The Basmala is part of it and is said aloud in audible prayers.'], ['Pilier pour l’imam et celui qui prie seul. Basmala à voix basse.', 'A pillar for the imam and the one praying alone. Basmala said silently.']],
  surah: [['Requis (wâjib) dans les deux premières rakʿât : une sourate courte ou l’équivalent de trois versets courts.', 'Required (wâjib) in the first two rakʿât: a short surah or the equivalent of three short verses.'], ['Sunna.', 'Sunnah.'], ['Sunna.', 'Sunnah.'], ['Sunna.', 'Sunnah.']],
  ruku: [['Trois fois au minimum recommandé. Les mains ne sont pas levées avant le rukûʿ.', 'At least three times is recommended. Hands are not raised before rukûʿ.'], ['Glorification recommandée, sans nombre fixé. Mains non levées selon l’avis répandu.', 'Glorification is recommended, with no fixed number. Hands not raised according to the widespread view.'], ['Trois fois recommandé. On lève les mains avant de s’incliner et en se relevant.', 'Three times is recommended. Hands are raised before bowing and when rising.'], ['Une fois obligatoire, trois fois recommandé. On lève les mains avant de s’incliner et en se relevant.', 'Once is obligatory, three times recommended. Hands are raised before bowing and when rising.']],
  rise: [['Derrière un imam, on dit seulement « Rabbanâ wa laka l-hamd ».', 'Behind an imam, say only “Rabbanâ wa laka l-hamd”.'], ['Derrière un imam, on dit seulement « Rabbanâ wa laka l-hamd ». Au Fajr, qunût recommandé à voix basse, de préférence avant le rukûʿ de la 2e rakʿa.', 'Behind an imam, say only “Rabbanâ wa laka l-hamd”. At Fajr, a silent qunût is recommended, preferably before the rukûʿ of the 2nd rakʿa.'], ['On dit les deux formules, même derrière un imam. Au Fajr, qunût sunna après le rukûʿ de la 2e rakʿa.', 'Say both phrases, even behind an imam. At Fajr, qunût is sunnah after the rukûʿ of the 2nd rakʿa.'], ['Derrière un imam, on dit seulement « Rabbanâ wa laka l-hamd ».', 'Behind an imam, say only “Rabbanâ wa laka l-hamd”.']],
  sujud: [['Trois glorifications au minimum recommandé. Genoux d’abord, puis les mains, puis le visage (geste montré ici).', 'At least three glorifications recommended. Knees first, then the hands, then the face (the movement shown here).'], ['Glorification recommandée, sans nombre fixé. On pose de préférence les mains avant les genoux.', 'Glorification is recommended, with no fixed number. Preferably, the hands touch the ground before the knees.'], ['Trois glorifications recommandées. Genoux d’abord, puis les mains, puis le visage (geste montré ici).', 'Three glorifications recommended. Knees first, then the hands, then the face (the movement shown here).'], ['Une glorification obligatoire, trois recommandées. Genoux d’abord, selon l’avis le plus connu ; un autre avis rapporté d’Ahmad est de poser les mains d’abord.', 'One glorification is obligatory, three are recommended. Knees first according to the best-known view; another view reported from Ahmad is hands first.']],
  sit: [['L’assise est requise ; l’invocation est permise sans être exigée.', 'The sitting is required; the supplication is allowed but not required.'], ['L’assise est requise ; aucune formule précise n’est imposée.', 'The sitting is required; no specific wording is imposed.'], ['Invocation sunna ; une formule plus longue est préférée.', 'Supplication is sunnah; a longer wording is preferred.'], ['Dire « Rabbi ghfir lî » une fois est obligatoire.', 'Saying “Rabbi ghfir lî” once is obligatory.']],
  tashahhud: [['Requis (wâjib), avec cette version d’Ibn Masʿûd. On lève l’index à « lâ ilâha » et on le baisse à « illâ Llâh ».', 'Required (wâjib), with this version of Ibn Masʿûd. The index finger is raised at “lâ ilâha” and lowered at “illâ Llâh”.'], ['Sunna ; la version de ʿUmar est préférée. L’avis le plus courant est de remuer l’index.', 'Sunnah; ʿUmar’s version is preferred. The most common view is to move the index finger.'], ['Le dernier est un pilier ; la version d’Ibn ʿAbbâs est préférée. On pointe l’index sans le remuer.', 'The final one is a pillar; Ibn ʿAbbâs’s version is preferred. The index finger is pointed without moving it.'], ['Le dernier est un pilier, avec cette version d’Ibn Masʿûd. On pointe l’index sans le remuer.', 'The final one is a pillar, with this version of Ibn Masʿûd. The index finger is pointed without moving it.']],
  ibrahim: [['Sunna dans la dernière assise.', 'Sunnah in the final sitting.'], ['Sunna dans la dernière assise.', 'Sunnah in the final sitting.'], ['La prière sur le Prophète est un pilier ; cette forme complète est la meilleure.', 'Sending prayers on the Prophet is a pillar; this full form is best.'], ['La prière sur le Prophète est un pilier selon l’avis retenu.', 'Sending prayers on the Prophet is a pillar according to the adopted view.']],
  salam: [['Deux salâms, tous deux requis (wâjib).', 'Two salâms, both required (wâjib).'], ['Celui qui prie seul dit une seule fois « As-salâmu ʿalaykum », en tournant un peu la tête à droite.', 'The one praying alone says “As-salâmu ʿalaykum” once, turning the head slightly to the right.'], ['Le premier est un pilier, le second est sunna.', 'The first is a pillar, the second is sunnah.'], ['Les deux salâms sont requis dans la prière obligatoire.', 'Both salâms are required in the obligatory prayer.']],
  wudu: [['Intention et ordre sunna. Essuyer au moins le quart de la tête.', 'Intention and order are sunnah. Wipe at least a quarter of the head.'], ['Intention obligatoire, ordre sunna. Essuyer toute la tête, frotter les membres et enchaîner sans longue pause.', 'Intention obligatory, order sunnah. Wipe the whole head, rub the limbs, and avoid long pauses.'], ['Intention et ordre obligatoires. Essuyer une partie de la tête suffit.', 'Intention and order obligatory. Wiping part of the head is enough.'], ['Intention, ordre et continuité obligatoires. Bouche et nez obligatoires. Essuyer toute la tête.', 'Intention, order and continuity obligatory. Mouth and nose obligatory. Wipe the whole head.']],
};
const P = [
  { id: 'fajr', n: 'Fajr', r: 2, loud: ['À voix haute', 'Aloud'], w: ['De l’aube au lever du soleil', 'From dawn to sunrise'] },
  { id: 'dhuhr', n: 'Dhuhr', r: 4, loud: ['À voix basse', 'Silently'], w: ['Après le zénith', 'After midday'] },
  { id: 'asr', n: 'Asr', r: 4, loud: ['À voix basse', 'Silently'], w: ['L’après-midi', 'In the afternoon'] },
  { id: 'maghrib', n: 'Maghrib', r: 3, loud: ['À voix haute dans les 2 premières rakʿât', 'Aloud in the first 2 rakʿât'], w: ['Dès le coucher du soleil', 'From sunset'] },
  { id: 'isha', n: 'Isha', r: 4, loud: ['À voix haute dans les 2 premières rakʿât', 'Aloud in the first 2 rakʿât'], w: ['À la nuit tombée', 'After nightfall'] },
];
/* Une étape : k=clé, t=titre, f=illustration, p=consigne, lead=formule de passage, say=[[récitation, répétitions, libellé]], dv=clé de divergence */
const K = {
  takbir: { t: ['Takbîratu l-Ihrâm', 'Opening Takbîr'], f: 'takbir', p: ['Debout, face à la Qibla, l’intention dans le cœur. Lève les mains et entre dans la prière.', 'Stand facing the Qibla with the intention in your heart. Raise your hands and enter the prayer.'], say: [['takbir']], dv: 'takbir' },
  istiftah: { t: ['Invocation d’ouverture', 'Opening supplication'], f: 'stand', p: ['Debout, à voix basse. Recommandée, pas obligatoire.', 'Standing, silently. Recommended, not obligatory.'], say: [['istiftah']], dv: 'istiftah' },
  fatiha: { t: 'Al-Fâtiha', f: 'stand', p: ['Debout, récite calmement, verset par verset. À la fin, dis « Âmîn ».', 'Standing, recite calmly, verse by verse. At the end, say “Âmîn”.'], say: [['q1']], dv: 'fatiha' },
  surah: { t: ['Sourate', 'Surah'], f: 'stand', p: ['Toujours debout, récite une sourate après Al-Fâtiha.', 'Still standing, recite a surah after Al-Fâtiha.'], dv: 'surah' },
  ruku: { t: 'Rukûʿ', f: 'ruku', p: ['Incline-toi, le dos droit, les mains sur les genoux, le regard vers le sol.', 'Bow with a straight back, hands on your knees, eyes toward the ground.'], lead: ['En t’inclinant', 'As you bow'], say: [['ruku', 3]], dv: 'ruku' },
  rise: { t: ['Se relever du Rukûʿ', 'Rising from Rukûʿ'], f: 'side', p: ['Redresse-toi complètement et marque un temps d’arrêt.', 'Stand up fully and pause for a moment.'], say: [['rafa', 0, ['En te relevant', 'As you rise']], ['hamd', 0, ['Une fois debout', 'Once upright']]], dv: 'rise' },
  sujud: { t: ['Premier Sujûd', 'First Sujûd'], f: 'sujud', p: ['Pose au sol le front et le nez, les deux paumes, les genoux et les orteils.', 'Place your forehead and nose, both palms, knees and toes on the ground.'], lead: ['En descendant', 'As you go down'], say: [['sujud', 3]], dv: 'sujud' },
  sit: { t: ['Assise entre les deux Sujûd', 'Sitting between the two Sujûd'], f: 'sit', p: ['Assieds-toi, le dos droit, les mains sur les cuisses.', 'Sit with a straight back, hands on your thighs.'], lead: ['En te relevant', 'As you rise'], say: [['jalsa']], dv: 'sit' },
  sujud2: { t: ['Deuxième Sujûd', 'Second Sujûd'], f: 'sujud', p: ['Prosterne-toi une seconde fois, de la même manière.', 'Prostrate a second time, in the same way.'], lead: ['En descendant', 'As you go down'], say: [['sujud', 3]], dv: 'sujud' },
  tash1: { t: ['Premier Tashahhud', 'First Tashahhud'], f: 'tash', p: ['Assis après la deuxième rakʿa. Tu te relèveras ensuite pour continuer.', 'Sitting after the second rakʿa. You will then stand up to continue.'], lead: ['En t’asseyant', 'As you sit'], say: [['tashahhud']], dv: 'tashahhud' },
  tash: { t: 'Tashahhud', f: 'tash', p: ['Dernière assise, mains sur les cuisses. On pointe l’index droit (Muslim 580) ; le moment varie selon les écoles.', 'Final sitting, hands on your thighs. The right index finger is pointed (Muslim 580); the moment varies between schools.'], lead: ['En t’asseyant', 'As you sit'], say: [['tashahhud']], dv: 'tashahhud' },
  ibrahim: { t: ['Salât Ibrâhîmiyya', 'Salât Ibrâhîmiyya'], f: 'tash', p: ['Reste assis et prie sur le Prophète.', 'Remain seated and send prayers upon the Prophet.'], say: [['ibrahim']], dv: 'ibrahim' },
  dua: { t: ['Invocation avant le Salâm', 'Supplication before Salâm'], f: 'tash', p: ['Toujours assis. Recommandée ; tu peux la passer si tu ne la connais pas encore.', 'Still seated. Recommended; you may skip it if you do not know it yet.'], say: [['refuge']] },
  salam: { t: 'Salâm', f: 'salamR', f2: 'salamL', p: ['Tourne la tête à droite, puis à gauche, pour terminer la prière.', 'Turn your head to the right, then to the left, to end the prayer.'], say: [['salam', 0, ['À droite', 'To the right']], ['salam', 0, ['À gauche', 'To the left']]], dv: 'salam' },
};
/* Structure de la prière obligatoire : sourate seulement dans les rakʿât 1 et 2 (Bukhârî 776). */
const sayOf = (s, g = G()) => s.k === 'surah' ? [['q' + surIn(s)]] : s.k === 'salam' && g?.sc === 'maliki' ? [['salam1', 0, ['Face à toi, en tournant un peu la tête à droite', 'Facing forward, turning the head slightly to the right']]] : K[s.k].say;
function steps(n, school = S.school) {
  const o = [];
  for (let r = 1; r <= n; r++) {
    const add = (k, x) => o.push({ k, r, ...x });
    if (r === 1) { add('takbir'); if (school !== 'maliki') add('istiftah'); }
    add('fatiha', { up: r > 1, taw: r === 1 && school !== 'maliki' });
    if (r <= 2) add('surah');
    ['ruku', 'rise', 'sujud', 'sit', 'sujud2'].forEach(k => add(k));
    if (r === 2 && n > 2) add('tash1');
    if (r === n) ['tash', 'ibrahim', 'dua', 'salam'].forEach(k => add(k));
  }
  return o;
}
const WUDU = [
  ['heart', ['L’intention', 'Intention'], ['Aie l’intention, dans ton cœur, de te purifier pour la prière. Il n’est pas nécessaire de la prononcer.', 'Intend in your heart to purify yourself for prayer. It does not need to be spoken.']],
  ['bism', ['Dire Bismillâh', 'Say Bismillâh'], ['Commence au nom d’Allah.', 'Begin in the name of Allah.'], 'bismillah'],
  ['hands', ['Les mains', 'The hands'], ['Lave tes mains jusqu’aux poignets, 3 fois, en passant l’eau entre les doigts.', 'Wash your hands up to the wrists 3 times, letting water pass between the fingers.']],
  ['mouth', ['La bouche', 'The mouth'], ['Prends de l’eau avec la main droite et rince ta bouche, 3 fois.', 'Take water with your right hand and rinse your mouth 3 times.']],
  ['nose', ['Le nez', 'The nose'], ['Aspire un peu d’eau par le nez puis expulse-la avec la main gauche, 3 fois.', 'Draw a little water into the nose, then blow it out using the left hand, 3 times.']],
  ['face', ['Le visage', 'The face'], ['Lave tout le visage 3 fois : du haut du front au menton, d’une oreille à l’autre.', 'Wash the whole face 3 times: from the hairline to the chin, from ear to ear.']],
  ['arm', ['Les bras', 'The arms'], ['Lave le bras droit des doigts jusqu’au coude inclus, 3 fois. Puis le gauche.', 'Wash the right arm from the fingers up to and including the elbow 3 times. Then the left.']],
  ['head', ['La tête', 'The head'], ['Mains mouillées, essuie la tête une fois : de l’avant vers la nuque, puis reviens vers l’avant.', 'With wet hands, wipe the head once: from front to nape, then back to the front.']],
  ['ear', ['Les oreilles', 'The ears'], ['Essuie l’intérieur avec les index et l’arrière avec les pouces, une fois.', 'Wipe the inside with your index fingers and the back with your thumbs, once.']],
  ['foot', ['Les pieds', 'The feet'], ['Lave le pied droit jusqu’à la cheville incluse, 3 fois, entre les orteils aussi. Puis le gauche.', 'Wash the right foot up to and including the ankle 3 times, between the toes too. Then the left.']],
  ['end', ['L’attestation de foi', 'The testimony of faith'], ['Une fois les ablutions terminées, il est recommandé de dire :', 'Once you have finished, it is recommended to say:'], 'wudu'],
];
/* Appel à la prière : phrase [arabe, translittération, traduction], puis composition selon l'école (Abû Dâwûd 499 et 500, Muslim 379, Tirmidhî 192). */
const CALL = {
  tk: ['اللَّهُ أَكْبَرُ', 'Allâhu Akbar', ['Allah est le Plus Grand.', 'Allah is the Greatest.']],
  s1: ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ', 'Ash-hadu an lâ ilâha illâ Llâh', ['J’atteste qu’il n’y a de divinité digne d’adoration qu’Allah.', 'I bear witness that none is worthy of worship but Allah.']],
  s2: ['أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', 'Ash-hadu anna Muhammadan rasûlu Llâh', ['J’atteste que Muhammad est le Messager d’Allah.', 'I bear witness that Muhammad is the Messenger of Allah.']],
  h1: ['حَيَّ عَلَى الصَّلَاةِ', 'Hayya ʿalâ s-salâh', ['Venez à la prière.', 'Come to prayer.']],
  h2: ['حَيَّ عَلَى الْفَلَاحِ', 'Hayya ʿalâ l-falâh', ['Venez au succès.', 'Come to success.']],
  qd: ['قَدْ قَامَتِ الصَّلَاةُ', 'Qad qâmati s-salâh', ['La prière commence.', 'The prayer is beginning.']],
  il: ['لَا إِلَهَ إِلَّا اللَّهُ', 'Lâ ilâha illâ Llâh', ['Il n’y a de divinité digne d’adoration qu’Allah.', 'None is worthy of worship but Allah.']],
};
// [phrase, nombre de fois, extraits de l'enregistrement, remarque]
const adhanOf = sc => { const tj = sc === 'maliki' || sc === 'shafii', low = ['à voix plus basse', 'in a lower voice'], hi = tj && ['de nouveau, à voix haute', 'again, aloud'];
  return [['tk', sc === 'maliki' ? 2 : 4, [0, 1]], ...(tj ? [['s1', 2, [], low], ['s2', 2, [], low]] : []), ['s1', 2, [2, 3], hi], ['s2', 2, [4, 5], hi], ['h1', 2, [6, 7]], ['h2', 2, [8, 9]], ['tk', 2, [10]], ['il', 1, [11]]]; };
const iqamaOf = sc => { const n = sc === 'hanafi' ? 2 : 1; return [['tk', 2 * n], ['s1', n], ['s2', n], ['h1', n], ['h2', n], ['qd', sc === 'maliki' ? 1 : 2], ['tk', 2], ['il', 1]]; };
const callList = l => `<div class="call">${l.map(([k, n, sg, nt]) => { const [ar, tl, tr] = CALL[k]; return `<div${sg ? ` data-sg="${sg}"` : ''}><span class="x num">${n}×</span><div class="g4" style="flex:1"><span class="ar" lang="ar">${ar}</span><span class="tl" lang="ar-Latn">${tl}</span><span class="sm dim">${T(tr)}${nt ? ` <i>(${T(nt)})</i>` : ''}</span></div>${sg?.length ? `<button class="ic" data-a="play" data-v="adhan.${sg[0]}" aria-label="${L('Écouter', 'Listen')} ${tl}">${ic('play')}</button>` : ''}</div>`; }).join('')}</div>`;
const total = l => l.reduce((a, x) => a + x[1], 0);
const adhanBody = () => { const a = adhanOf(S.school), q = iqamaOf(S.school), sc = S.school ? ` ${L('selon l’école', 'in the school:')} ${SCH[S.school]}` : ''; return `<section class="g12"><h2>${L('L’adhân', 'The adhân')}</h2><p class="sm dim">${total(a)} ${L('phrases', 'phrases')}${sc}. ${L('Appuie sur une phrase pour l’écouter, puis répète-la.', 'Tap a phrase to listen, then repeat it.')}</p>${player('adhan')}${callList(a)}<p class="sm dim">${L('L’enregistrement suit la version de Bilâl en 15 phrases (Abû Dâwûd 499).', 'The recording follows Bilâl’s 15-phrase version (Abû Dâwûd 499).')}</p></section>
<section class="g12"><h2>${L('Au Fajr, on ajoute', 'At Fajr, we add')}</h2><p class="body">${L('Après « Hayya ʿalâ l-falâh », deux fois :', 'After “Hayya ʿalâ l-falâh”, twice:')}</p>${rec('nawm')}</section>
<section class="g12"><h2>${L('Quand tu entends l’adhân', 'When you hear the adhân')}</h2><p class="body">${L('Redis chaque phrase après le muezzin (Bukhârî 611). Après « Hayya ʿalâ s-salâh » et « Hayya ʿalâ l-falâh », dis plutôt :', 'Repeat each phrase after the muezzin (Bukhârî 611). After “Hayya ʿalâ s-salâh” and “Hayya ʿalâ l-falâh”, say instead:')}</p>${rec('hawla')}<p class="body">${L('À la fin, prie sur le Prophète ﷺ (Muslim 384), puis dis :', 'At the end, send prayers on the Prophet ﷺ (Muslim 384), then say:')}</p>${rec('adhandua')}</section>
<section class="g12"><h2>${L('L’iqâma', 'The iqâma')}</h2><p class="body">${L('C’est le second appel, plus rapide, juste avant de commencer la prière.', 'This is the second call, said faster, right before the prayer starts.')}</p><p class="sm dim">${total(q)} ${L('phrases', 'phrases')}${sc}.</p>${callList(q)}</section>
<section class="g12"><h2>${L('Et si tu pries seul ?', 'What if you pray alone?')}</h2><p class="body">${L('Tu peux les dire toi-même, une fois l’heure de la prière entrée. Si tu ne les dis pas, ta prière reste valable. Pour une femme, l’iqâma n’est pas exigée ; les avis varient sur le fait de la dire.', 'You may say them yourself once the prayer time has begun. If you do not, your prayer is still valid. For a woman, the iqâma is not required; opinions vary on whether to say it.')}</p></section>`; };
const LES = [
  { t: ['Les ablutions', 'Ablution (Wudû)'], f: 'hands', x: ['Avant de prier, on se purifie avec de l’eau. Le Coran (5:6) mentionne quatre gestes : laver le visage, laver les bras jusqu’aux coudes, passer les mains mouillées sur la tête et laver les pieds jusqu’aux chevilles. Les autres gestes viennent de la pratique du Prophète ﷺ.\n\nLes ablutions restent valables jusqu’à ce que quelque chose les annule : passer aux toilettes, des gaz, un sommeil profond, par exemple.', 'Before praying, we purify ourselves with water. The Qurʾan (5:6) mentions four acts: washing the face, washing the arms to the elbows, wiping the head and washing the feet to the ankles. The other acts come from the practice of the Prophet ﷺ.\n\nWudû stays valid until something breaks it: using the toilet, passing wind or deep sleep, for example.'], say: ['bismillah', 'wudu'], go: ['wudu', ['Suivre les ablutions pas à pas', 'Follow wudû step by step']], dv: 'wudu' },
  { t: ['La préparation à la prière', 'Preparing for prayer'], f: 'heart', x: ['Vérifie cinq points :\n1. L’heure de la prière est entrée.\n2. Tu as tes ablutions.\n3. Ton corps, tes vêtements et l’endroit sont propres.\n4. Ta tenue couvre ce qui doit l’être.\n5. Tu es face à la Qibla.\n\nL’intention se fait dans le cœur : sache quelle prière tu vas accomplir. Choisis un endroit calme et mets ton téléphone en silencieux.', 'Check five things:\n1. The prayer time has begun.\n2. You have wudû.\n3. Your body, clothes and place are clean.\n4. Your clothing covers what must be covered.\n5. You are facing the Qibla.\n\nThe intention is in the heart: know which prayer you are about to perform. Choose a quiet place and silence your phone.'], none: 1 },
  { t: ['La Qibla', 'The Qibla'], f: 'stand', x: ['La Qibla est la direction de la Kaaba, à La Mecque. On s’oriente vers elle pour prier (Coran 2:144).\n\nSi tu ne peux pas la déterminer, fais de ton mieux pour l’estimer. En mosquée, suis les rangs.', 'The Qibla is the direction of the Kaaba in Mecca. We face it to pray (Qurʾan 2:144).\n\nIf you cannot determine it, make your best estimate. In a mosque, follow the rows.'], none: 1, go: ['qibla', ['Ouvrir la boussole Qibla', 'Open the Qibla compass']] },
  { t: ['L’appel à la prière', 'The call to prayer'], f: 'adhan', b: adhanBody, dv: 'adhan', x: ['L’adhân annonce que l’heure de la prière est entrée. Le muezzin se tient debout, face à la Qibla, et le dit à voix haute.', 'The adhân announces that the prayer time has begun. The muezzin stands facing the Qibla and says it aloud.'] },
  { t: ['Le Takbîr', 'The Takbîr'], k: 'takbir', x: ['Le premier « Allâhu Akbar » fait entrer dans la prière : à partir de là, on ne parle plus et on ne mange plus. On le redit ensuite à chaque changement de position, sauf en se relevant du rukûʿ.', 'The first “Allâhu Akbar” enters you into prayer: from then on, no talking or eating. It is repeated at each change of position, except when rising from rukûʿ.'] },
  { t: 'Al-Fâtiha', k: 'fatiha', x: ['C’est la première sourate du Coran, récitée dans chaque rakʿa. Apprends-la en premier : écoute un verset, répète-le, puis passe au suivant.', 'It is the first surah of the Qurʾan, recited in every rakʿa. Learn it first: listen to a verse, repeat it, then move on.'] },
  { t: 'Al-Ikhlâs', f: 'stand', say: ['q112'], x: ['Quatre versets courts, faciles à retenir : c’est la sourate recommandée ici pour débuter. Elle n’est pas obligatoire ; tu peux en choisir une autre.', 'Four short verses, easy to remember: the surah suggested here for beginners. It is not mandatory; you may choose another.'], go: ['sourates', ['Voir les autres sourates', 'See the other surahs']], dv: 'surah' },
  { t: 'Le Rukûʿ', k: 'ruku' }, { t: ['Le redressement', 'Rising'], k: 'rise' }, { t: ['Le Sujûd', 'The Sujûd'], k: 'sujud', x: ['On se prosterne deux fois dans chaque rakʿa. Sept appuis touchent le sol : le front avec le nez, les deux mains, les deux genoux et les orteils des deux pieds (Bukhârî 812).', 'We prostrate twice in each rakʿa. Seven parts touch the ground: the forehead with the nose, both hands, both knees and the toes of both feet (Bukhârî 812).'] },
  { t: ['L’assise', 'The sitting'], k: 'sit' }, { t: ['Le Tashahhud', 'The Tashahhud'], k: 'tash', x: ['Il se récite assis, après la 2e rakʿa et à la fin de la prière. Dans une prière de 2 rakʿât, il n’y en a qu’un.', 'It is recited sitting, after the 2nd rakʿa and at the end of the prayer. A 2-rakʿa prayer has only one.'] },
  { t: ['La Salât Ibrâhîmiyya', 'The Salât Ibrâhîmiyya'], k: 'ibrahim' }, { t: ['Le Salâm', 'The Salâm'], k: 'salam' },
  { t: ['Faire une prière complète', 'Praying a complete prayer'], f: 'takbir', x: ['Tu connais maintenant chaque étape. Commence par le Fajr : deux rakʿât, c’est la prière la plus courte.\n\nEntraîne-toi d’abord avec le guide, puis avec le mode prière complète.', 'You now know every step. Start with Fajr: with two rakʿât, it is the shortest prayer.\n\nPractise first with the guide, then with full prayer mode.'], none: 1, go: ['priere-fajr', ['S’entraîner avec Fajr', 'Practise with Fajr']] },
];
LES[7].t = ['Le Rukûʿ', 'The Rukûʿ'];
const WARN = () => L('Ce guide est destiné à l’apprentissage. Certaines pratiques peuvent varier selon les écoles juridiques. En cas de doute, demandez conseil à un imam ou à une personne qualifiée en sciences islamiques.', 'This guide is for learning. Some practices may vary between schools of law. If in doubt, ask an imam or a person qualified in Islamic sciences.');

/* ───────── Horaires ───────── */
const zoneNow = tz => {
  let p; const o = { hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' };
  try { p = new Intl.DateTimeFormat('en-CA', { ...o, timeZone: tz || undefined }).formatToParts(new Date()); } catch { p = new Intl.DateTimeFormat('en-CA', o).formatToParts(new Date()); }
  const g = t => +p.find(x => x.type === t).value;
  return { key: `${g('year')}-${pad(g('month'))}-${pad(g('day'))}`, y: g('year'), m: g('month'), d: g('day'), sec: g('hour') * 3600 + g('minute') * 60 + g('second') };
};
const shift = (key, n) => { const d = new Date(key + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const toMin = t => { const m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(t || ''); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
const hm = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
const tzOff = (tz, key) => { try { const d = new Date(key + 'T12:00:00Z'); return new Intl.DateTimeFormat('en', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(d).find(x => x.type === 'timeZoneName').value; } catch { return ''; } };

/* Fournisseur de données des mosquées. Pour brancher une autre source : même interface { search, near, detail }.
   Chaque mosquée normalisée : { id, slug, name, place, lat, lon, dist, tz, days: { 'AAAA-MM-JJ': { t:[5], j:[5|null], ju } } } */
const five = a => Array.isArray(a) ? (a.length >= 6 ? [a[0], a[2], a[3], a[4], a[5]] : a.length === 5 ? a : null) : null;
const jam = (t, v) => { // valeur publiée par la mosquée : « +10 » (minutes après l'entrée) ou « 13:30 » (heure fixe)
  v = String(v ?? '').trim(); const a = toMin(t); if (a == null) return null;
  if (/^\+\d{1,3}$/.test(v)) return hm(a + +v.slice(1));
  const f = toMin(v); return f != null && f >= a ? hm(f) : null;
};
const mkDay = (times, iq, on, ju) => {
  const t = five(times); if (!t || t.some(x => toMin(x) == null)) return null;
  const q = on === false ? null : five(iq);
  return { t: t.map(x => hm(toMin(x))), j: t.map((x, i) => q ? jam(x, q[i]) : null), ju: (ju || []).map(toMin).filter(x => x != null).map(hm) };
};
const Mawaqit = {
  name: 'Mawaqit',
  async get(u) { const c = AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined; const r = await fetch(u, { signal: c }); if (!r.ok) throw Error(r.status); return r.json(); },
  norm(m) {
    const d = mkDay(m.times, m.iqama, m.iqamaEnabled, [m.jumua, m.jumua2, m.jumua3]), tz = m.timezone || '';
    return { id: m.uuid || String(m.id), src: 'mawaqit', name: m.label || m.name, place: m.localisation || '', lat: +m.latitude, lon: +m.longitude, dist: m.proximity, tz, days: d ? { [zoneNow(tz).key]: d } : {}, at: Date.now() };
  },
  async list(q) { const a = await this.get('api/mosques?' + new URLSearchParams(q)); if (!Array.isArray(a)) throw Error('format'); return a.map(m => this.norm(m)); },
  search(w) { return this.list({ word: w }); },
  near(p) { return this.list({ lat: p.lat.toFixed(2), lon: p.lon.toFixed(2) }); },
  /* Calendrier de la mosquée : utilisé pour les 14 jours suivants seulement s'il concorde avec les horaires du jour. */
  async detail(m) {
    const c = await this.get('api/mosque/' + encodeURIComponent(m.id)), tz = c.timezone || m.tz, now = zoneNow(tz), days = {}, ju = [c.jumua, c.jumua2, c.jumua3];
    const cal = k => { const [, mo, d] = k.split('-').map(Number); return [c.calendar?.[mo - 1]?.[d], c.iqamaCalendar?.[mo - 1]?.[d]]; };
    const [t0, i0] = cal(now.key), live = five(c.times), base = five(t0);
    const today = mkDay(live || t0, i0, c.iqamaEnabled, ju); if (!today) throw Error('no_data');
    days[now.key] = today;
    if (base && live) {
      const df = live.map((x, i) => toMin(x) - toMin(base[i])), off = df[0];
      if ((off === 0 || off === 60) && df.every(x => x === off)) for (let i = 1; i <= 14; i++) {
        const k = shift(now.key, i); if (tzOff(tz, k) !== tzOff(tz, now.key)) break; // changement d'heure : on attend la source
        const [t, q] = cal(k), b = five(t); if (!b) break;
        const d = mkDay(b.map(x => toMin(x) == null ? '' : hm(toMin(x) + off)), q, c.iqamaEnabled, ju); if (d) days[k] = d;
      }
    }
    return { ...m, tz, days, at: Date.now() };
  },
};
/* Repli OpenStreetMap : trouve de vraies mosquées (nom, adresse, position) mais ne connaît aucun horaire. */
const nap = () => new Promise(k => setTimeout(k, 1000)); // 1 requête par seconde au plus (règle de Nominatim)
const Osm = {
  async q(p) {
    const a = await Mawaqit.get('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ format: 'jsonv2', extratags: 1, addressdetails: 1, limit: 40, 'accept-language': S.lang, ...p }));
    return a.filter(m => m.type === 'place_of_worship' && m.extratags?.religion === 'muslim').map(m => ({ id: 'osm' + m.osm_type + m.osm_id, src: 'osm', name: m.name || L('Mosquée sans nom', 'Unnamed mosque'), place: m.display_name.split(', ').filter(x => x !== m.name).slice(0, 4).join(', '), lat: +m.lat, lon: +m.lon, cc: m.address?.country_code || '', tz: '', days: {}, at: Date.now() }));
  },
  exact(w) { return this.q({ q: /mosqu|masjid/i.test(w) ? w : L('mosquée ', 'mosque ') + w }); },
  async town(w) {
    await nap(); w = w.replace(/\b(grande )?(mosqu[ée]e?s?|mosques?|masjid)\b( (de|du|des|d’|d'|à|of|in)\b)?/gi, ' ').trim() || w;
    return (await Mawaqit.get('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ format: 'jsonv2', limit: 1, addressdetails: 1, featureType: 'settlement', 'accept-language': S.lang, q: w })))[0];
  },
  async place(w) { return (await Mawaqit.get('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ format: 'jsonv2', limit: 1, addressdetails: 1, 'accept-language': S.lang, q: w })))[0]; },
  async near(p) { const a = await this.box(p, .12); return a.length > 2 ? a : this.box(p, .5); },
  async box(q, d) { // position arrondie à ~1 km avant envoi
    const p = { lat: +q.lat.toFixed(2), lon: +q.lon.toFixed(2) }, e = d / Math.max(.2, Math.cos(p.lat * Math.PI / 180)), a = await this.q({ q: L('mosquée', 'mosque'), viewbox: [p.lon - e, p.lat + d, p.lon + e, p.lat - d], bounded: 1 }), k = Math.PI / 180;
    return a.map(m => ({ ...m, dist: 6371e3 * Math.hypot((m.lat - q.lat) * k, (m.lon - q.lon) * k * Math.cos(q.lat * k)) })).sort((x, y) => x.dist - y.dist);
  },
};
/* Liste intégrée (mosquees.json) : Overture Maps, base ouverte alimentée entre autres par Meta et Microsoft. Elle couvre la France et ses voisins
   et contient beaucoup de mosquées absentes d'OpenStreetMap. Ligne : nom, adresse, ville, code postal, pays, lat, lon, 1 = à confirmer. */
const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ı/g, 'i').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const meters = (a, b) => 111195 * Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos(a.lat * Math.PI / 180));
const Local = {
  all: null,
  async load() { return this.all ||= (await Mawaqit.get('mosquees.json')).map(([name, ad, city, zip, cc, lat, lon, chk]) => ({ id: `ov${lat},${lon}`, src: 'osm', name, place: [ad, [zip, city].filter(Boolean).join(' ')].filter(Boolean).join(', '), city: plain(city), key: ` ${plain(name)} ${plain(city)} ${zip}`, lat, lon, cc, chk, tz: '', days: {} })); },
  async search(w) {
    const l = await this.load(), q = plain(w).split(' ').filter(x => !/^(mosqu?ee?s?|mosques?|masjid|grande?|de|du|des|d|la|le|les|l|a|of|in|en)$/.test(x)); if (!q.length) return [];
    const hit = l.filter(m => q.every(x => m.key.includes(' ' + x))), city = hit.filter(m => m.city === plain(w) || m.city === q.join(' ')), has = new Set(hit);
    return [...city, ...hit.filter(m => !city.includes(m)), ...(city.length ? l.filter(m => !has.has(m) && city.some(c => meters(c, m) < 8000)) : [])].slice(0, 80); // une ville : ses mosquées, puis celles à moins de 8 km
  },
  async near(p, max) { return (await this.load()).map(m => ({ ...m, dist: meters(p, m) })).filter(m => m.dist < max).sort((a, b) => a.dist - b.dist).slice(0, 40); },
};
/* Réunit les deux sources sans doublon : même endroit (100 m), ou même nom à moins de 1 km. */
const both = (a, b) => [...a, ...b.filter(m => !a.some(x => { const d = meters(x, m); return d < 100 || d < 1000 && (plain(x.name) === plain(m.name) || d < 600 && Math.min(plain(x.name).length, plain(m.name).length) > 14 && (plain(m.name).includes(plain(x.name)) || plain(x.name).includes(plain(m.name)))); }))];
const duo = async (l, o) => { const [a, b] = await Promise.allSettled([l, o]), x = a.value || [], y = b.value || []; if (!x.length && !y.length && (a.reason || b.reason)) throw a.reason || b.reason; return both(x, y); };
const Libre = {
  async search(w) { const a = await duo(Local.search(w), Osm.exact(w)); return a.length ? a : this.around(w); },
  async near(p) { return (await duo(Local.near(p, 40000), Osm.near(p))).sort((a, b) => a.dist - b.dist).slice(0, 40); },
  /* Aucune mosquée dans la ville écrite : on la situe, puis on donne les plus proches. */
  async around(w) {
    const t = await Osm.town(w); if (!t) return []; const p = { lat: +t.lat, lon: +t.lon }; await nap();
    let r = await duo(Local.near(p, 60000), Osm.box(p, .3)); if (!r.length) { await nap(); r = await Osm.box(p, 2); }
    nearOf = r.length ? t.name || w : ''; return r.sort((a, b) => a.dist - b.dist).slice(0, 15);
  },
};
let viaOsm = false, nearOf = '';
const either = async (k, x) => { try { let a = await Mawaqit[k](x); viaOsm = false; if (!a.length && k === 'search') { a = await Libre.search(x); viaOsm = a.length > 0; } return a; } catch { const a = await Libre[k](x); viaOsm = true; return a; } };
const SOURCE = { search: w => either('search', w), near: p => either('near', p), detail: m => Mawaqit.detail(m) };
let mBusy = false, mErr = false;
async function refreshMosque(force) {
  const m = S.mosque; if (!m || mBusy || m.src !== 'mawaqit') return;
  const has = m.days[zoneNow(m.tz).key] && m.days[shift(zoneNow(m.tz).key, 1)];
  if (!force && has && Date.now() - m.at < 6 * 36e5) return;
  mBusy = true;
  try {
    let r = null;
    try { r = await SOURCE.detail(m); } catch {}
    if (!r) { const l = await Mawaqit.search(m.name); r = l.find(x => x.id === m.id && Object.keys(x.days).length); }
    if (r && S.mosque?.id === m.id) { S.mosque = { ...m, ...r, name: m.name, place: m.place, dist: undefined }; mErr = false; } else mErr = true;
  } catch { mErr = true; }
  mBusy = false; save(); if (['accueil', 'prieres', 'mosquee', 'priere'].includes(route().p)) render(true);
}
const METH_CC = { fr: 'UOIF', tr: 'Turkey', us: 'NorthAmerica', ca: 'NorthAmerica', gb: 'MoonsightingCommittee', eg: 'Egyptian', sa: 'UmmAlQura', ae: 'Dubai', qa: 'Qatar', kw: 'Kuwait', sg: 'Singapore', pk: 'Karachi', in: 'Karachi', bd: 'Karachi' };
function calc(key, at) {
  if (!window.adhan) return null; // module non chargé : « indisponible » plutôt qu'un plantage
  const c = at || S.loc || (S.mosque && isFinite(S.mosque.lat) ? S.mosque : null); if (!c) return null;
  const [y, m, d] = key.split('-').map(Number), A = window.adhan; let p;
  if (S.method === 'UOIF' || S.method === 'Paris') { p = A.CalculationMethod.Other(); p.fajrAngle = p.ishaAngle = S.method === 'UOIF' ? 12 : 18; } else p = A.CalculationMethod[S.method]();
  p.madhab = S.school === 'hanafi' ? A.Madhab.Hanafi : A.Madhab.Shafi;
  const co = new A.Coordinates(c.lat, c.lon); p.highLatitudeRule = A.HighLatitudeRule.recommended(co);
  const t = new A.PrayerTimes(co, new Date(y, m - 1, d), p), a = P.map(x => t[x.id]);
  if (a.some(x => !x || isNaN(x))) return null;
  return { t: a.map(x => pad(x.getHours()) + ':' + pad(x.getMinutes())), j: [null, null, null, null, null], ju: [], calc: 1 };
}
const tzUse = () => S.mode === 'mosque' ? S.mosque?.tz : '';
/* Mosquée sans horaires publiés : entrée estimée à son emplacement (est), Jamaʿa uniquement si l'utilisateur l'a relevée.
   Une heure fixe est affichée telle quelle ; un délai reste affiché « +10 min », jamais converti en heure. */
const estim = k => {
  const m = S.mosque; if (!m || m.src !== 'osm' || !isFinite(m.lat)) return null; const d = calc(k, m); if (!d) return null;
  const R = m.jr || []; return { ...d, est: 1, j: d.t.map((t, i) => { const x = R[i] || ''; return x[0] === '+' ? x + ' min' : toMin(x) != null && toMin(x) >= toMin(t) ? x : null; }) };
};
const dayOf = k => S.mode === 'calc' ? calc(k) : S.mosque?.days[k] || estim(k);
/* Isha peut tomber après minuit en été : on garde un ordre croissant. */
const mins = d => { let a = 0; return d.t.map(x => { let m = toMin(x); while (m < a) m += 1440; return a = m; }); };
function nextP() {
  const z = zoneNow(tzUse()), d = dayOf(z.key); if (!d) return null;
  const a = mins(d), y = dayOf(shift(z.key, -1)), ym = y && mins(y)[4] - 1440;
  if (y && ym * 60 > z.sec) return { i: 4, t: y.t[4], left: ym * 60 - z.sec, pct: 90 };
  const i = a.findIndex(m => m * 60 > z.sec);
  if (i >= 0) { const prev = i ? a[i - 1] : (ym ?? 0); return { i, t: d.t[i], left: a[i] * 60 - z.sec, pct: 100 * (z.sec / 60 - prev) / (a[i] - prev), jam: i ? jamLeft(d, i - 1, z) : null }; }
  const n = dayOf(shift(z.key, 1)), base = { i: 0, tom: 1, jam: jamLeft(d, 4, z) };
  if (!n) return { ...base, t: null };
  const tot = toMin(n.t[0]) + 1440 - a[4]; return { ...base, t: n.t[0], left: toMin(n.t[0]) * 60 + 86400 - z.sec, pct: 100 * (z.sec / 60 - a[4]) / tot };
}
const jamLeft = (d, i, z) => { const j = toMin(d.j[i]); return j != null && j * 60 > z.sec ? { i, t: d.j[i], left: j * 60 - z.sec } : null; };
const dur = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${pad(m)} min` : m ? `${m} min ${pad(Math.floor(s % 60))} s` : `${Math.floor(s)} s`; };

/* ───────── Audio ───────── */
/* Invocations : Hamad ad-Durayhim, Hisn al-Muslim (hisnmuslim.com). [fichier, début, fin] en secondes :
   le début saute l'annonce du titre (« Invocation du rukûʿ, dire : ») pour ne garder que la récitation. */
const ADHAN = [[0, 11.4], [15.1, 27], [30.4, 42.5], [46.9, 63.3], [68.3, 80.5], [85.5, 100.3], [106, 116.8], [122.8, 137.6], [144, 154.3], [160.4, 175.5], [180.9, 189.5], [190.4, 202]]; // les 12 prises de souffle de l'adhân
const HISN = { hawla: [22, 14.95, 18.5], adhandua: [25, 3.6, 18.75], takbir: [241], bismillah: [12, 5.5, 7], wudu: [13, 7.35], istiftah: [28, .6], ruku: [33, 5.3, 7.65], rafa: [38, 5.42, 7.75], hamd: [39, .3, 3], sujud: [41, 4.85, 7.35], jalsa: [48, 7.05, 11.2], tashahhud: [52, 6.9], ibrahim: [53, 9.3, 36.95], refuge: [55, 8.65] };
let MAN = {}, own = {}; // MAN : audio/index.json ; own : fichiers importés par l'utilisateur (IndexedDB)
const au = new Audio(); au.preload = 'auto';
const A = { id: null, q: [], i: 0, err: false };
const p3 = n => String(n).padStart(3, '0');
// Chaque sourate vient d'une seule prise de son, avec son propre Bismillah : la voix ne change jamais en cours de sourate.
// CUT : [début de la Basmala (ou de « Aʿûdhu… » pour Al-Fâtiha), début de chaque verset, fin], en secondes.
const DIR = { alafasy: 'mishaari_raashid_al_3afaasee', husary: 'mahmood_khaleel_al-husaree' };
const CUT = {"alafasy":{"1":[0.1,6.17,12.21,17.74,22.31,26.89,33.54,39.08,51.9],"103":[0.1,6.83,8.88,14.86,26.31],"108":[0.1,7.4,14.26,18.02,23.19],"109":[0.1,7.15,15.1,22.8,31.42,38.45,47.41,53.16],"110":[0.1,7.97,14.99,23.68,33.78],"112":[0.1,7.1,10.18,12.82,15.88,20.56],"113":[0.1,7.31,10.94,14.94,20.32,26.39,31.97],"114":[0.1,7.14,13.7,19.23,24.7,33.1,41.56,49.8]},"husary":{"1":[0.3,6.31,12.35,18.06,22.58,27.37,34.19,39.65,54.43],"103":[0.3,8.38,11.34,18.92,35.59],"108":[0.3,7.67,16.41,22.21,28.86],"109":[0.3,8.49,17.43,25.32,35.69,44.32,54.88,61.19],"110":[0.3,8.51,17.51,30.1,45.51],"112":[0.3,8.65,14.32,19.15,24.83,31.8],"113":[0.3,8.46,14.54,19.62,27.68,36.81,44.29],"114":[0.3,8.74,16.4,21.18,26.22,35.89,46.37,53.75]}};
const srcs = id => {
  if (id.startsWith('adhan') && id !== 'adhandua') { const l = ADHAN.map(([a, b]) => ({ u: 'api/adhan.mp3', a, b })); return id === 'adhan' ? l.map((x, i) => ({ ...x, full: 1, b: l[i + 1]?.a || x.b })) : [l[+id.slice(6)]]; }
  if (id[0] === 'q' || id === 'taawwudh') { const s = id === 'taawwudh' ? 1 : +id.slice(1), t = CUT[S.reciter][s], u = `https://download.quranicaudio.com/quran/${DIR[S.reciter]}/${p3(s)}.mp3`, l = t.slice(0, -1).map((a, i) => ({ u, a, b: t[i + 1], full: id !== 'taawwudh' })); return s > 1 ? l : id === 'q1' ? l.slice(1) : l.slice(0, 1); }
  if (own[id]) return [own[id]];
  if (MAN[id]) return [/^https:/.test(MAN[id]) ? MAN[id] : 'audio/' + MAN[id]];
  return HISN[id] ? [{ u: `https://www.hisnmuslim.com/audio/ar/${HISN[id][0]}.mp3`, a: HISN[id][1] || 0, b: HISN[id][2] }] : null;
};
const seg_ = () => { const q = A.q[A.i]; return q && q.u ? q : { u: q, a: 0 }; }; // extrait demandé
/* Découpe exacte. Les fichiers source commencent par une annonce du titre et une image de 150 Ko : un téléphone qui « saute » au bon endroit
   se trompe de plusieurs secondes et fait entendre des mots en trop. On ne lui donne donc que les trames MP3 de l'extrait, jamais le reste.
   full : suite de versets d'une même prise. Le morceau va alors jusqu'à la fin du fichier, pour enchaîner sans coupure. */
const FILES = {}, CLIPS = {};
const mp3 = u => FILES[u] ||= fetch(u, { signal: AbortSignal.timeout?.(20000) }).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(buf => {
  const d = new Uint8Array(buf), at = [], KB = [[0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]];
  const len = i => { // longueur de la trame MPEG couche III qui commence en i, ou 0
    if (d[i] !== 255 || (d[i + 1] & 0xe6) !== 0xe2) return 0; const v = d[i + 1] >> 3 & 3, k = d[i + 2] >> 4, f = d[i + 2] >> 2 & 3; if (v === 1 || !k || k === 15 || f === 3) return 0;
    const v1 = v === 3, sr = [44100, 48000, 32000][f] / (v1 ? 1 : v === 2 ? 2 : 4); dur = (v1 ? 1152 : 576) / sr; return Math.floor((v1 ? 144 : 72) * KB[+v1][k] * 1000 / sr) + (d[i + 2] >> 1 & 1); };
  let dur = 0, i = d[0] === 73 && d[1] === 68 && d[2] === 51 ? 10 + (d[6] << 21 | d[7] << 14 | d[8] << 7 | d[9]) : 0;
  while (i + 4 < d.length) { const n = len(i); if (n && (i + n + 4 >= d.length || len(i + n) || at.length)) { at.push(i); i += n; } else i++; }
  if (!at.length) throw Error('mp3'); at.push(Math.min(i, d.length)); return { buf, at, dur };
}).catch(e => { delete FILES[u]; throw e; });
async function clip(g) { // → { u, a, b, base } prêt à jouer depuis 0, base = instant du fichier source
  if (!g.b && !g.a && !/^https:/.test(g.u)) return { ...g, base: 0 }; const k = `${g.u} ${g.a} ${g.full ? '' : g.b}`; const { buf, at, dur } = await mp3(g.u), n = at.length - 1;
  const x = Math.max(0, Math.min(n - 1, Math.floor(g.a / dur))), y = g.full || !g.b ? n : Math.min(n, Math.ceil(g.b / dur) + 1);
  CLIPS[k] ||= URL.createObjectURL(new Blob([buf.slice(at[x], at[y])], { type: 'audio/mpeg' })); const base = x * dur;
  return { u: CLIPS[k], a: 0, b: g.full ? g.b - base : 0, base };
}
const quiet = () => quiet.u ||= (() => { const w = new Uint8Array(844).fill(128), h = new DataView(w.buffer), S4 = (o, x) => [...x].forEach((c, i) => h.setUint8(o + i, c.charCodeAt())); S4(0, 'RIFF'); h.setUint32(4, 836, true); S4(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true); h.setUint32(24, 8000, true); h.setUint32(28, 8000, true); h.setUint16(32, 1, true); h.setUint16(34, 8, true); S4(36, 'data'); h.setUint32(40, 800, true); return URL.createObjectURL(new Blob([w], { type: 'audio/wav' })); })();
const load = async () => {
  const t = A.tk = (A.tk || 0) + 1; A.cut = false; A.wait = true; A.g = null;
  if (!A.free) { A.free = true; au.src = quiet(); au.play().catch(() => {}); } // iPhone : le son s'autorise pendant le toucher, avant le téléchargement
  let g; try { g = await clip(seg_()); } catch { if (t === A.tk) { A.wait = false; A.err = true; sync(); } return; }
  if (t !== A.tk || !A.q.length) return; A.g = g; A.wait = false; au.src = g.u; au.defaultPlaybackRate = au.playbackRate = S.rate; au.play().catch(e => { if (e.name === 'NotAllowedError') { A.free = false; sync(); } });
  const n = A.q[A.i + 1]; if (n?.u && !n.full) clip(n).catch(() => {});
};
function play(id, restart) {
  if (A.id === id && !restart && !A.err && A.q.length) { if (A.wait) return stopAudio(); au.paused ? au.play().catch(() => {}) : au.pause(); return; }
  const q = srcs(id); if (!q) return; Object.assign(A, { id, q, i: 0, err: false }); load(); sync();
}
const stopAudio = () => { A.tk = (A.tk || 0) + 1; A.wait = false; au.pause(); A.id = null; A.q = []; sync(); };
const stop = stopAudio;
setInterval(() => { const g = A.g; if (!g?.b || au.paused || A.cut || au.currentTime < g.b) return; const q = seg_(), n = A.q[A.i + 1]; // fin d'un verset
  if (q.full && n?.u === q.u && Math.abs(n.a - q.b) < .5) { A.i++; A.g = { ...g, a: n.a - g.base, b: n.b - g.base }; sync(); } else { A.cut = true; au.pause(); au.onended(); } }, 40);
au.onended = () => { if (A.wait || !A.g) return; if (A.i < A.q.length - 1) { A.i++; load(); } else { A.i = 0; if (S.loop) load(); else { A.q = []; } } sync(); };
au.onplay = au.onpause = au.onplaying = () => sync(); au.ontimeupdate = () => sync();
au.onerror = () => { if (A.id && A.g) { A.err = true; sync(); } };
function sync() {
  document.querySelectorAll('[data-p]').forEach(e => {
    const me = e.dataset.p === A.id, g = A.g || { a: 0 }, on = me && A.q.length && (A.wait || !au.paused) && !A.err, b = e.querySelector('.pl'); if (!b) return;
    const lb = on ? 'pause' : 'play', tx = on ? 'Pause' : me && A.q.length && au.currentTime > g.a + .05 && !A.err ? L('Reprendre', 'Resume') : L('Écouter', 'Listen');
    if (b.dataset.s !== lb + tx) { b.dataset.s = lb + tx; b.innerHTML = ic(lb) + tx; }
    e.querySelector('.bar i').style.width = me && A.q.length && au.duration ? Math.max(0, 100 * (A.i + (au.currentTime - g.a) / ((g.b || au.duration) - g.a)) / A.q.length) + '%' : 0;
    e.querySelector('.er').hidden = !(me && A.err);
  });
  document.querySelectorAll('[data-sg]').forEach(e => { const m = /^adhan(?:\.(\d+))?$/.exec(A.id || ''); e.classList.toggle('on', !!m && !!A.q.length && !A.err && e.dataset.sg.split(',').includes(m[1] || String(A.i))); });
  document.querySelectorAll('[data-vs]').forEach(e => { const s = e.dataset.vs, me = A.id === 'q' + s && A.q.length && !A.err; e.querySelectorAll('[data-v]').forEach(v => v.classList.toggle('on', me && +v.dataset.v === A.i + (s === '1' ? 1 : 0))); });
}
const player = id => srcs(id) ? `<div class="player" data-p="${id}"><div class="row"><button class="pl" data-a="play" data-v="${id}">${ic('play')}${L('Écouter', 'Listen')}</button>
<button class="tb" data-a="replay" data-v="${id}" aria-label="${L('Réécouter depuis le début', 'Replay from start')}">${ic('re')}</button><button class="tb" data-a="loop" aria-pressed="${S.loop}" aria-label="${L('Répéter en boucle', 'Repeat')}">${ic('loop')}</button></div><div class="row">${[.75, 1, 1.25].map(r => `<button class="tb" style="flex:1" data-a="rate" data-v="${r}" aria-pressed="${S.rate === r}" aria-label="${L('Vitesse', 'Speed')} ${r}">${r}×</button>`).join('')}</div><div class="bar"><i></i></div><p class="er bad sm" hidden>${L('Audio injoignable. Vérifie ta connexion puis réessaie.', 'Audio unreachable. Check your connection and try again.')}</p></div>`
  : `<div class="player"><div class="row"><span class="grow sm dim" style="padding-left:6px">${L('Audio à ajouter : aucun enregistrement disponible.', 'Audio to be added: no recording available.')}</span><button class="b s" data-a="addAudio" data-v="${id}">${ic('add')}${L('Ajouter', 'Add')}</button></div></div>`;
const idb = fn => new Promise((ok, ko) => { const o = indexedDB.open('salah-guide', 1); o.onupgradeneeded = () => o.result.createObjectStore('audio'); o.onerror = ko; o.onsuccess = () => { const t = o.result.transaction('audio', 'readwrite'), r = fn(t.objectStore('audio')); t.oncomplete = () => ok(r.result); t.onerror = ko; }; });

/* ───────── Récitations ───────── */
const name = id => id[0] === 'q' ? SNAME[id.slice(1)] : D[id][1];
function rec(id, o = {}) {
  const full = !o.min; let ar, tl, tr, src;
  if (id[0] === 'q') {
    const s = id.slice(1), v = QURAN[s].v;
    ar = `<div data-vs="${s}">${s === '1' ? '' : `<span data-v="0">${QURAN[1].v[0][0]}</span><br>`}${v.map((x, i) => `<span data-v="${i + 1}">${x[0]}<small>﴿${(i + 1).toLocaleString('ar-EG')}﴾</small></span>`).join(' ')}</div>`;
    tl = v.map((_, i) => TL[s][i]).join('<br>'); tr = v.map(x => esc(x[S.lang === 'en' ? 2 : 1])).join('<br>'); src = L('Coran, sourate ', 'Qurʾan, surah ') + s;
  } else { [ar, tl, tr, src] = D[id]; tr = T(tr); src = T(src); }
  return `<div class="rec">${o.label ? `<h3 class="gold" style="text-align:center">${o.label}</h3>` : ''}${o.n ? `<span class="x">${o.n} ${L('fois', 'times')}</span>` : ''}
<div class="ar" lang="ar">${ar}</div><p class="tl" lang="ar-Latn">${tl}</p>${full ? `<p class="tr">${tr}</p>` : ''}${o.noAudio ? '' : player(id)}${full ? `<p class="sm dim" style="text-align:center">${src}</p>` : ''}</div>`;
}
const divs = k => !k || !DIV[k] ? '' : `<details><summary>${L('Selon les écoles juridiques', 'According to the schools of law')}</summary><dl>${Object.keys(SCH).map((s, i) => `<div class="${s === S.school ? 'me' : ''}"><dt>${SCH[s]}</dt><dd>${T(DIV[k][i])}</dd></div>`).join('')}</dl></details>`;

/* ───────── Écrans ───────── */
const top_ = (title, right = '', back = true) => `<header class="g12"><div class="top">${back ? `<button class="ic" data-a="back" aria-label="${L('Retour', 'Back')}">${ic('back')}</button>` : `<div class="logo">${LOGO}Salah Guide</div>`}${right}</div>${title ? `<h1 tabindex="-1">${title}</h1>` : ''}</header>`;
const link = (r, t, s, i) => `<a href="#${r}">${i ? ic(i) : ''}<span class="grow g4" style="flex:1"><span style="font-weight:600">${t}</span>${s ? `<span class="sm dim">${s}</span>` : ''}</span><span class="dim">${ic('nx')}</span></a>`;
const mosqueLine = () => S.mode === 'calc' ? `<a class="card row" href="#mosquee" style="color:inherit;text-decoration:none">${ic('pin')}<span class="g4" style="flex:1"><b style="font-weight:600">${L('Horaires calculés', 'Calculated times')}</b><span class="sm dim">${METH[S.method]}. ${L('Ce ne sont pas les horaires d’une mosquée.', 'These are not a mosque’s times.')}</span></span></a>`
  : `<a class="card row" href="#mosquee" style="color:inherit;text-decoration:none">${ic('pin')}<span class="g4" style="flex:1"><span class="sm dim">${L('Ma mosquée', 'My mosque')}</span><b style="font-weight:600">${S.mosque ? esc(S.mosque.name) : L('Choisir ma mosquée', 'Choose my mosque')}</b></span><span class="dim">${ic('nx')}</span></a>`;
function table() {
  const z = zoneNow(tzUse()), d = dayOf(z.key), n = nextP();
  if (!d) return S.mode === 'mosque' && !S.mosque ? `<div class="list">${P.map(p => link('priere-' + p.id, p.n, `${p.r} rakʿât`)).join('')}</div>` : `<div class="g12"><div class="card g12"><b style="font-weight:600">${S.mode === 'calc' ? L('Position nécessaire pour calculer les horaires.', 'Location needed to calculate times.') : mBusy ? L('Chargement des horaires…', 'Loading times…') : L('Horaires de cette mosquée indisponibles.', 'This mosque’s times are unavailable.')}</b>${mBusy ? '' : S.mode === 'calc' ? `<button class="b s" data-a="locCalc">${L('Utiliser ma position', 'Use my location')}</button>` : `<div class="two">${S.mosque.src === 'osm' ? '' : `<button class="b s" data-a="refresh">${L('Réessayer', 'Retry')}</button>`}<button class="b s" data-a="man">${L('Saisir les horaires', 'Enter times')}</button><a class="b s" href="#mosquee">${L('Autres options', 'Other options')}</a></div>`}</div><div class="list">${P.map(p => link('priere-' + p.id, p.n, `${p.r} rakʿât`)).join('')}</div></div>`;
  const anyJ = d.j.some(Boolean);
  return `<div class="g8"><div class="list" style="display:block"><div class="pt h"><span>${L('Aujourd’hui', 'Today')}</span><span>${L('Entrée', 'Begins')}</span><span>${anyJ ? 'Jamaʿa' : ''}</span></div>${P.map((p, i) => `<button class="pt ${n && n.i === i && !n.tom ? 'nx' : ''}" data-a="go" data-v="priere-${p.id}"><b>${p.n}</b><span class="t num">${d.t[i]}</span><span class="j num">${d.j[i] || (anyJ ? '–' : '')}</span></button>`).join('')}</div>
${d.ju.length && new Date(z.key + 'T12:00Z').getUTCDay() === 5 ? `<p class="sm">${L('Jumuʿa (vendredi)', 'Jumuʿa (Friday)')} : <b class="num">${d.ju.join(' · ')}</b></p>` : ''}
<p class="sm dim">${d.est ? `<b style="color:var(--ink)">${L('Horaires publiés de cette mosquée indisponibles.', 'This mosque’s published times are unavailable.')}</b> ${L('L’entrée est estimée par calcul à son emplacement', 'Start times are calculated for its location')} (${METH[S.method]}). ${anyJ ? L('Jamaʿa : ce que tu as relevé sur place.', 'Jamaʿa: what you noted on site.') : ''} <a href="#mosquee">${anyJ ? L('Modifier', 'Edit') : L('Ajouter les heures de Jamaʿa', 'Add Jamaʿa times')}</a>` : d.man ? L('Horaires saisis par toi, valables aujourd’hui seulement. ', 'Times entered by you, valid today only. ') : ''}${d.est ? '' : d.calc ? L('Horaires estimés par calcul astronomique. L’heure de Jamaʿa n’est connue que par la mosquée.', 'Times estimated by astronomical calculation. Jamaʿa time is only known by the mosque.') : anyJ ? L('Entrée : début du temps de la prière. Jamaʿa : prière en groupe à la mosquée.', 'Begins: start of the prayer time. Jamaʿa: group prayer at the mosque.') : L('Cette mosquée ne publie pas ses heures de Jamaʿa.', 'This mosque does not publish Jamaʿa times.')}</p></div>`;
}
const V = Object.create(null); // pas de prototype : #constructor-… ne doit jamais être pris pour un écran
V.accueil = () => {
  const n = nextP(), ARC = 'M20 372V190C20 112 118 88 180 12C242 88 340 112 340 190V372';
  return `${top_('', `<a class="ic" href="#reglages" style="color:inherit" aria-label="${L('Paramètres', 'Settings')}">${ic('set')}</a>`, false)}
<div class="row"><div class="g4" style="flex:1"><h1 style="font-size:24px" tabindex="-1">As-salâmu ʿalaykum</h1><p class="dim">${new Date().toLocaleDateString(L('fr-FR', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div><b class="num" style="font-size:22px;font-weight:600" data-clock></b></div>
${mosqueLine()}
<div class="arch"><svg viewBox="0 0 360 380" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ARC}" stroke="var(--line)" stroke-width="3"/>${n && n.t ? `<path data-arc d="${ARC}" pathLength="100" stroke-dasharray="${Math.max(0, Math.min(100, n.pct))} 200" stroke="var(--gold)" stroke-width="4"/>` : ''}</svg>
<div class="in">${n && n.t ? `<span class="dim">${L('Prochaine prière', 'Next prayer')}${dayOf(zoneNow(tzUse()).key)?.calc ? L(' (estimée)', ' (estimated)') : ''}</span><span class="nm">${P[n.i].n}${n.tom ? L(' (demain)', ' (tomorrow)') : ''}</span><span class="big num">${n.t}</span><span class="num" data-left></span>${n.jam ? `<span class="sm dim num" data-jam style="margin-top:6px"></span>` : ''}`
      : n ? `<span class="nm">${L('Fajr, demain', 'Fajr, tomorrow')}</span><span class="dim sm">${L('L’horaire de demain n’est pas encore publié par la source.', 'Tomorrow’s time has not been published by the source yet.')}</span>`
      : S.mosque || S.mode === 'calc' ? `<span class="nm">${L('Prochaine prière', 'Next prayer')}</span><span class="dim">${mBusy ? L('Chargement…', 'Loading…') : L('Horaire indisponible', 'Time unavailable')}</span>`
      : `<span class="nm" style="color:inherit">${L('Quelle est ta mosquée ?', 'Which is your mosque?')}</span><span class="dim sm" style="margin-bottom:12px">${L('Ses horaires s’afficheront ici.', 'Its times will appear here.')}</span><a class="b s p" href="#mosquee">${L('Choisir ma mosquée', 'Choose my mosque')}</a>`}</div></div>
<div class="g8">${S.sess ? `<button class="b" data-a="resume">${L('Reprendre', 'Resume')} ${P.find(p => p.id === S.sess.p).n}</button>` : ''}<button class="b p" data-a="pick">${L('Commencer une prière', 'Start a prayer')}</button><a class="b" href="#apprendre">${L('Apprendre la Salah', 'Learn the Salah')}</a></div>
${table()}`;
};
V.prieres = () => `${top_(L('Les 5 prières', 'The 5 prayers'), '', false)}${mosqueLine()}${table()}
<div class="list">${P.map(p => link('priere-' + p.id, p.n, `${p.r} rakʿât fard. ${T(p.w)}.`)).join('')}</div><div class="list">${link('cours-4', L('L’appel à la prière', 'The call to prayer'), L('Apprendre l’adhân et l’iqâma', 'Learn the adhân and the iqâma'))}</div>`;
V.priere = id => {
  const i = P.findIndex(p => p.id === id), p = P[i]; if (!p) return V.prieres(); const d = dayOf(zoneNow(tzUse()).key);
  return `${top_(p.n)}<p class="dim" style="margin-top:-16px">${T(p.w)}. ${T(p.loud)}.</p>
<div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center">${[[p.r, 'rakʿât fard'], [d ? d.t[i] : '–', d?.calc ? L('Entrée (calculée)', 'Begins (calculated)') : L('Entrée', 'Begins')], [d?.j[i] || '–', 'Jamaʿa']].map(x => `<div class="g4"><b class="num" style="font-size:27px;font-weight:600;line-height:1.1">${x[0]}</b><span class="sm dim">${x[1]}</span></div>`).join('')}</div>
${d ? (d.j[i] || d.calc ? '' : `<p class="sm dim">${L('Heure de Jamaʿa non publiée par cette mosquée.', 'Jamaʿa time not published by this mosque.')}</p>`) : `<p class="sm dim">${S.mosque ? L('Horaires de cette mosquée indisponibles.', 'This mosque’s times are unavailable.') : `<a href="#mosquee">${L('Choisis ta mosquée', 'Choose your mosque')}</a> ${L('pour voir l’horaire.', 'to see the time.')}`}</p>`}
<div class="g8"><button class="b p" data-a="start" data-v="${id},i">${ic('play')}${L('S’entraîner avec la voix', 'Practise with the voice')}</button><p class="sm dim">${L('Pour apprendre en faisant les gestes : récite en même temps que la voix, elle enchaîne seule jusqu’au salâm. Pour ta vraie prière, récite toi-même (voir plus bas).', 'To learn by doing the movements: recite along with the voice, it goes on by itself until the salâm. For your actual prayer, recite by yourself (see below).')}</p></div>
<div class="two">${sel('surah', L('Sourate, rakʿa 1', 'Surah, rakʿa 1'), SHORT.map(s => [s, SNAME[s]]), S.surah)}${sel('surah2', L('Sourate, rakʿa 2', 'Surah, rakʿa 2'), SHORT.map(s => [s, SNAME[s]]), surOf(2))}</div>${surNote()}
<div class="g8"><button class="b" data-a="start" data-v="${id},g">${L('Commencer étape par étape', 'Start step by step')}</button><button class="b" data-a="start" data-v="${id},f">${L('Mode prière complète', 'Full prayer mode')}</button><a class="b" href="#apprendre">${L('Apprendre', 'Learn')}</a></div>
<p class="card sm">${L('<b>Avant ta vraie prière :</b> des savants n’autorisent pas à suivre un enregistrement pendant la prière elle-même. Utilise la voix pour t’entraîner, puis prie en récitant toi-même, en remuant les lèvres. Si tu débutes et ne sais pas encore réciter, demande à un imam comment faire en attendant.', '<b>Before your actual prayer:</b> some scholars do not allow following a recording during the prayer itself. Use the voice to practise, then pray by reciting yourself, moving your lips. If you are new and cannot recite yet, ask an imam what to do in the meantime.')} <a href="https://www.islamweb.org/en/printfatwa.php?id=124837" target="_blank" rel="noopener">${L('Voir une fatwa (en anglais)', 'See a fatwa')}</a></p>
<p class="sm dim">${L('« Étape par étape » détaille chaque étape avec traduction et audio. « Mode prière complète » n’affiche que l’essentiel.', '“Step by step” explains each step with translation and audio. “Full prayer mode” shows only the essentials.')}</p>
<div class="g12"><h2>${L('Déroulement', 'Outline')}</h2><div class="list">${Array.from({ length: p.r }, (_, r) => `<div><b class="gold num" style="font-weight:600">${r + 1}</b><span>${steps(p.r).filter(s => s.r === r + 1).map(s => T(s.k === 'surah' ? SNAME[surOf(s.r)] : K[s.k].t)).join(', ')}</span></div>`).join('')}</div></div>`;
};
const pct = () => Math.round(100 * (S.lessons.length + S.known.length) / (LES.length + SHORT.length));
V.apprendre = () => { const nx = LES.findIndex((_, i) => !S.lessons.includes(i)); return `${top_(L('Apprendre la Salah', 'Learn the Salah'), '', false)}
<div class="g8"><div class="row"><span class="grow">${S.lessons.length} / ${LES.length} ${L('étapes maîtrisées', 'steps mastered')}</span></div><div class="bar"><i style="width:${100 * S.lessons.length / LES.length}%"></i></div></div>
${nx >= 0 ? `<a class="b p" href="#cours-${nx + 1}">${S.lessons.length ? L('Continuer', 'Continue') : L('Commencer', 'Start')} : ${T(LES[nx].t)}</a>` : ''}
<div class="list">${LES.map((l, i) => `<a href="#cours-${i + 1}"><span class="num ${S.lessons.includes(i) ? 'gold' : 'dim'}" style="width:24px">${S.lessons.includes(i) ? ic('ok') : i + 1}</span><span style="flex:1;font-weight:550">${T(l.t)}</span><span class="dim">${ic('nx')}</span></a>`).join('')}</div>
<div class="list">${link('sourates', L('Bibliothèque de sourates', 'Surah library'), `${S.known.length} / ${SHORT.length} ${L('apprises', 'learned')}`, 'book')}${link('wudu', L('Guide des ablutions', 'Wudû guide'), L('Pas à pas, avec illustrations', 'Step by step, with illustrations'), 'drop')}</div>`; };
V.cours = a => { const i = a - 1, l = LES[i]; if (!l) return V.apprendre(); const k = l.k ? K[l.k] : {}, say = l.say ? l.say.map(x => [x]) : k.say || [], ok = S.lessons.includes(i);
  return `${top_(T(l.t), `<span class="dim num">${a} / ${LES.length}</span>`)}${fig(l.f || k.f, T(l.t), l.f)}<div class="body g12">${[l.x, l.k && k.p].filter(Boolean).map(x => `<p style="white-space:pre-line">${T(x)}</p>`).join('')}</div>
${k.lead ? `<p class="body">${T(k.lead)} : <b>Allâhu Akbar</b>.</p>` : ''}
${say.length ? `<div class="g18">${say.map(s => rec(s[0], { n: s[1], label: T(s[2]) })).join('')}</div>` : l.none ? `<p class="sm dim">${L('Pas de récitation à apprendre dans ce cours.', 'No recitation to learn in this lesson.')}</p>` : ''}
${l.b ? l.b() : ''}
${divs(l.dv || k.dv)}
${l.go ? `<a class="b" href="#${l.go[0]}">${T(l.go[1])}</a>` : ''}
<div class="${say.length ? 'two' : 'g8'}">${say.length ? `<button class="b" data-a="replay" data-v="${say[0][0]}" ${srcs(say[0][0]) ? '' : 'disabled'}>${ic('re')}${L('Répéter', 'Repeat')}</button>` : ''}<button class="b p" data-a="lesson" data-v="${i}">${ok ? L('Suivant', 'Next') : L('J’ai compris', 'Got it')}</button></div>
${ok ? `<button class="sm dim" data-a="unlesson" data-v="${i}" style="min-height:44px;text-align:center">${L('Marquer comme à revoir', 'Mark for review')}</button>` : ''}`; };
const surRow = s => link('sourate-' + s, SNAME[s], [T([QURAN[s].fr, QURAN[s].en]), S.surah === s && L('utilisée en prière', 'used in prayer'), S.known.includes(s) && L('apprise', 'learned')].filter(Boolean).join(' · '));
V.sourates = () => `${top_(L('Sourates', 'Surahs'))}<p class="dim">${L('Sourate recommandée pour débuter : Al-Ikhlâs. Elle n’est pas obligatoire, choisis celle que tu veux.', 'Recommended surah for beginners: Al-Ikhlâs. It is not mandatory; choose whichever you like.')}</p>
<div class="g12"><h2>${L('Mes sourates', 'My surahs')}</h2>${S.fav.length ? `<div class="list">${S.fav.map(surRow).join('')}</div>` : `<p class="dim sm">${L('Aucun favori. Ouvre une sourate et touche le cœur.', 'No favourites. Open a surah and tap the heart.')}</p>`}</div>
<div class="g12"><h2>${L('Sourates courtes', 'Short surahs')}</h2><div class="list">${SHORT.map(surRow).join('')}</div></div><div class="list">${surRow(1)}</div>`;
V.sourate = a => { const s = +a, f = S.fav.includes(s); if (!QURAN[s]) return V.sourates(); return `${top_(SNAME[s], `<button class="ic ${f ? 'on' : ''}" data-a="fav" data-v="${s}" aria-pressed="${f}" aria-label="${L('Favori', 'Favourite')}">${ic('heart')}</button>`)}<p class="dim" style="margin-top:-16px">${T([QURAN[s].fr, QURAN[s].en])}. ${QURAN[s].v.length} ${L('versets', 'verses')}.</p>${rec('q' + s)}
${s === 1 ? '' : `<div class="g8"><button class="b p" data-a="use" data-v="${s}" ${S.surah === s ? 'disabled' : ''}>${S.surah === s ? L('Utilisée dans tes prières', 'Used in your prayers') : L('Utiliser cette sourate', 'Use this surah')}</button><button class="b" data-a="known" data-v="${s}">${S.known.includes(s) ? ic('ok') + L('Apprise', 'Learned') : L('Je la connais par cœur', 'I know it by heart')}</button></div>`}`; };
let wi = 0;
V.wudu = a => a === 'complet' ? `${top_(L('Guide complet des ablutions', 'Complete wudû guide'))}${WUDU.map((w, i) => `<section class="g12"><h2>${i + 1}. ${T(w[1])}</h2>${fig(w[0], T(w[1]))}<p class="body">${T(w[2])}</p>${w[3] ? rec(w[3]) : ''}</section>`).join('')}${divs('wudu')}<p class="sm dim">${L('Sources : Coran 5:6, Bukhârî 159, Muslim 226 et 234.', 'Sources: Qurʾan 5:6, Bukhârî 159, Muslim 226 and 234.')}</p><p class="sm dim">${WARN()}</p>`
  : (w => `${top_(T(w[1]), `<span class="dim num">${wi + 1} / ${WUDU.length}</span>`)}<div class="dots">${WUDU.map((_, i) => `<i class="${i <= wi ? 'd' : ''}"></i>`).join('')}</div>${fig(w[0], T(w[1]))}<p class="body" style="font-size:calc(18px*var(--fr))">${T(w[2])}</p>${w[3] ? rec(w[3]) : ''}
<div class="two"><button class="b" data-a="wu" data-v="-1" ${wi ? '' : 'disabled'}>${L('Précédent', 'Previous')}</button><button class="b p" data-a="wu" data-v="1">${wi < WUDU.length - 1 ? L('Suivant', 'Next') : L('Terminer', 'Finish')}</button></div><a class="b" href="#wudu-complet">${L('Voir le guide complet des ablutions', 'See the complete wudû guide')}</a>${divs('wudu')}`)(WUDU[wi]);

/* Guide de prière */
let gFlip = 0, wake = null, autoT = null, autoOn = false;
const G = () => S.sess;
const surOf = n => (n === 2 && S.surah2) || S.surah;
const surNote = () => { const a = S.surah, b = surOf(2), h = S.school === 'hanafi'; return a > b ? `<p class="sm ${h ? 'bad' : 'dim'}">${L(`Dans le Coran, ${SNAME[b]} vient avant ${SNAME[a]}. ` + (h ? 'Pour les hanafites, il faut suivre l’ordre du Coran dans la prière obligatoire : échange-les.' : 'Ta prière reste valable, mais suivre l’ordre du Coran est préférable.'), `In the Qurʾan, ${SNAME[b]} comes before ${SNAME[a]}. ` + (h ? 'For Hanafis, the order of the Qurʾan must be followed in the obligatory prayer: swap them.' : 'Your prayer is still valid, but following the order of the Qurʾan is preferable.'))}</p>` : a === b ? `<p class="sm dim">${L('La même sourate dans les deux rakʿât, c’est permis (Abû Dâwûd 816). Les hanafites préfèrent en changer si tu en connais une autre.', 'The same surah in both rakʿât is allowed (Abû Dâwûd 816). Hanafis prefer varying if you know another one.')}</p>` : ''; };
const surIn = s => (G().ov || {})[s.r] || surOf(s.r);
const gTitle = s => T(s.k === 'surah' ? SNAME[surIn(s)] : K[s.k].t);
V.guide = () => {
  const g = G(); if (!g) return V.prieres(); const p = P.find(x => x.id === g.p), st_ = steps(p.r, g.sc), s = st_[g.i], k = K[s.k], full = g.m === 'f';
  if (!s) return V.accueil(); if (g.m === 'i') return IM.view(p, st_);
  const say = sayOf(s, g), lead = k.lead || (s.up ? ['En te relevant', 'As you stand up'] : null), mine = st_.filter(x => x.r === s.r);
  const from = g.i ? K[st_[g.i - 1].k].f : 'side', nk = st_[g.i + 1]; if (nk) preMv(moveOf(k.f, K[nk.k].f));
  const leadH = lead ? `<p class="body" style="text-align:center">${T(lead)} : <b class="gold">Allâhu Akbar</b></p>` : '';
  return `<header class="g12"><div class="top"><button class="ic" data-a="quit" aria-label="${L('Quitter', 'Exit')}">${ic('x')}</button><div class="g4"><span class="sm dim">${p.n}</span><span class="rk num" aria-live="polite">Rakʿa ${s.r} / ${p.r}</span></div>${full ? `<button class="ic" data-a="auto" aria-pressed="${autoOn}" aria-label="${L('Avance automatique', 'Auto-advance')}">${ic(autoOn ? 'pause' : 'play')}</button>` : `<span class="dim num">${g.i + 1} / ${st_.length}</span>`}</div>
<div class="dots" role="progressbar" aria-valuemin="1" aria-valuemax="${st_.length}" aria-valuenow="${g.i + 1}">${mine.map(x => `<i class="${st_.indexOf(x) <= g.i ? 'd' : ''}"></i>`).join('')}</div>${full && autoOn ? `<div class="bar"><i data-auto style="transition:none"></i></div>` : ''}</header>
<div class="mid"><div class="g8" style="text-align:center"><h1 tabindex="-1">${gTitle(s)}</h1>${full ? '' : `<p class="body dim">${s.k === 'salam' && g.sc === 'maliki' ? L('Un seul salâm termine la prière.', 'A single salâm ends the prayer.') : T(k.p)}</p>`}</div>
${k.f2 && g.sc !== 'maliki' ? `<div class="two">${fig(k.f, L('Tête à droite', 'Head to the right'))}${fig(k.f2, L('Tête à gauche', 'Head to the left'))}</div>` : fig(k.f, gTitle(s), from)}${leadH}
<div class="g18">${s.taw && !full ? rec('taawwudh', { label: L('Avant, à voix basse', 'First, silently') }) : ''}${say.map((x, i) => rec(x[0], { n: x[1], label: T(x[2]), min: full, noAudio: (full || k.f2) && i < say.length - 1 && x[0] === say[i + 1][0] })).join('')}</div>
${s.k === 'surah' && !full ? `<div class="g8"><p class="sm dim" style="text-align:center">${L('Sourate recommandée pour débuter : Al-Ikhlâs.', 'Recommended surah for beginners: Al-Ikhlâs.')}</p><button class="b s" data-a="chg">${L('Choisir une autre sourate', 'Choose another surah')}</button></div>` : ''}
${full ? (g.i < st_.length - 1 ? `<p class="chain">${L('Ensuite', 'Next')} : ${st_[g.i + 1].r > s.r ? `Rakʿa ${s.r + 1}, ` : ''}${gTitle(st_[g.i + 1])}</p>` : '') : divs(k.dv)}</div>
<div class="foot"><button class="b" data-a="gp" ${g.i ? '' : 'disabled'} aria-label="${L('Étape précédente', 'Previous step')}">${ic('back')}</button><button class="b p" data-a="gn">${g.i < st_.length - 1 ? L('Suivant', 'Next') : L('Terminer', 'Finish')}${ic('nx')}</button></div>`;
};
V.termine = a => `<div class="done"><svg viewBox="0 0 150 160" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="100" d="M20 152V76C20 44 52 34 75 6 98 34 130 44 130 76V152" stroke="var(--gold)" stroke-width="4"/><path pathLength="100" d="M50 98 69 117 103 78" stroke="currentColor" stroke-width="7"/></svg><div class="g8"><h1 tabindex="-1">${L('Prière terminée', 'Prayer completed')}</h1><p class="dim">${P.find(p => p.id === a)?.n || ''}. ${L('Qu’Allah l’accepte.', 'May Allah accept it.')}</p></div><a class="b p" href="#accueil">${L('Retour à l’accueil', 'Back to home')}</a></div>`;
function autoStep() {
  if (G()?.m === 'i' && route().p === 'guide') { clearInterval(autoT); return IM.run(); }
  clearInterval(autoT); if (!autoOn || route().p !== 'guide' || !G()) return;
  const g = G(), s = steps(P.find(x => x.id === g.p).r, g.sc)[g.i], say = sayOf(s, g);
  const words = say.reduce((n, x) => n + (x[0][0] === 'q' ? TL[x[0].slice(1)].join(' ') : D[x[0]][1]).split(' ').length * (x[1] || 1), 0);
  const tot = (5 + words * .85) * S.pace * 1000; let t = 0;
  autoT = setInterval(() => { t += 200; const b = $('[data-auto]'); if (b) b.style.width = 100 * t / tot + '%'; if (t >= tot) { clearInterval(autoT); ACT.gn(); } }, 200);
}
/* ───────── Prière guidée par la voix : écoute, puis silence pour réciter, sans toucher l'écran ───────── */
// Longues invocations coupées aux silences de l'enregistrement : [début, fin, nombre de morceaux de texte séparés par « ، »]
const SEG = { istiftah: [[.6, 3.6, 1], [4.3, 6.5, 1], [6.8, 9.3, 1], [9.6, 12.2, 1]], tashahhud: [[6.9, 12.9, 1], [13.6, 18.8, 1], [19.55, 24.35, 1], [24.85, 33.3, 2]],
  ibrahim: [[9.3, 13.75, 1], [14.7, 22.5, 2], [23.85, 28.6, 1], [29.4, 36.9, 2]], refuge: [[8.65, 12.35, 1], [13.45, 15.85, 1], [16.7, 19.9, 1], [20.45, 23.7, 1]] };
const cuesOf = id => { // [{ ar, tl, src }]
  if (id[0] === 'q') { const n = id.slice(1), q = srcs(id), v = QURAN[n].v.map((x, i) => [x[0], TL[n][i]]); if (n !== '1') v.unshift([QURAN[1].v[0][0], TL[1][0]]); return v.map(([ar, tl], i) => ({ ar, tl, src: q[i] })); }
  const [ar, tl] = D[id], q = srcs(id), one = q && (q[0].u ? q[0] : { u: q[0], a: 0 });
  if (!SEG[id] || !q || !q[0].u) return [{ ar, tl, src: one, id }];
  const a = ar.split('، '), t = tl.split(/[,.] /); let i = 0;
  return SEG[id].map(([x, y, n]) => { const c = { ar: a.slice(i, i + n).join('، '), tl: t.slice(i, i + n).join(', '), src: { u: one.u, a: x, b: y } }; i += n; return c; });
};
const IM = {
  el: new Audio(), el2: new Audio(), t: 0, on: false, cue: null, ph: '',
  unlock() { // iPhone : le son doit être autorisé pendant le toucher
    this.nil = quiet();
    for (const e of [this.el, this.el2]) { e.onerror = null; e.pre = ''; e.src = this.nil; e.play().catch(() => {}); }
  },
  stop() { this.t++; this.on = false; this.el.pause(); this.el2.pause(); this.ph = ''; },
  /* Toute la prière mise à plat, phrase par phrase : { s: étape, ar, tl, src, label } */
  plan() {
    const g = G(), o = []; steps(P.find(x => x.id === g.p).r, g.sc).forEach((s, i) => {
      const k = K[s.k], add = (c, x) => o.push({ s: i, ...c, ...x });
      if (k.lead || s.up) add(cuesOf('takbir')[0], { label: T(k.lead || ['En te relevant', 'As you stand up']), move: true });
      if (s.taw) cuesOf('taawwudh').forEach(c => add(c));
      for (const [id, n, lb] of sayOf(s, g)) {
        const all = cuesOf(id), cs = id[0] === 'q' && g.sc === 'maliki' ? all.slice(1) : all; // malikites : Basmala non récitée dans la prière obligatoire
        for (let j = 0; j < (n || 1); j++) cs.forEach(c => add(c, { label: T(lb) || '' }));
      }
      if (s.k === 'fatiha') add({ ar: 'آمِينَ', tl: 'Âmîn' }, { mute: true });
    }); return o;
  },
  at(pl) { const g = G(); return Number.isInteger(g.li) && pl[g.li]?.s === g.i ? g.li : Math.max(0, pl.findIndex(c => c.s === g.i)); },
  view(p, st_) {
    const g = G(), pl = this.plan(), li = this.at(pl); let n = 0;
    return `<header class="top"><button class="ic" data-a="quit" aria-label="${L('Quitter', 'Exit')}">${ic('x')}</button><h1 tabindex="-1" style="font-size:22px">${p.n}</h1><span class="rk num" id="lrk" aria-live="polite">Rakʿa ${st_[g.i].r} / ${p.r}</span></header>
<div class="lv">${st_.map((s, i) => { const k = K[s.k], head = s.r !== n ? `<h2 class="lr">Rakʿa ${n = s.r} / ${p.r}</h2>` : '';
      return `${head}<section data-s="${i}" class="${i === g.i ? 'cur' : ''}"><h3>${gTitle(s)}${s.k === 'fatiha' ? `<small>${s.r <= 2 && !['dhuhr', 'asr'].includes(p.id) ? L('Récitation à voix haute', 'Recited aloud') : L('Récitation à voix basse', 'Recited silently')}</small>` : ''}</h3>${k.f2 && g.sc !== 'maliki' ? `<div class="two">${fig(k.f, L('Tête à droite', 'Head to the right'))}${fig(k.f2, L('Tête à gauche', 'Head to the left'))}</div>` : fig(k.f, gTitle(s), i ? K[st_[i - 1].k].f : 'side')}${pl.map((c, j) => c.s === i ? `<button data-a="il" data-v="${j}" class="ln${j === li ? ' on' : ''}"${j === li ? ' aria-current="true"' : ''}>${c.label ? `<small>${c.label}</small>` : ''}<span class="ar" lang="ar">${c.ar}</span><span class="tl" lang="ar-Latn">${c.tl}</span></button>` : '').join('')}</section>`; }).join('')}</div>
<div class="foot lp"><p class="sm dim" id="lph" style="text-align:center">${this.txt()}</p><div class="bar"><i id="imb" style="transition:none"></i></div>
<div class="row"><button class="ic" data-a="irate" aria-label="${L('Vitesse', 'Speed')}"><span class="num" id="lrt">${S.rate}×</span></button><button class="ic" data-a="gp" aria-label="${L('Partie précédente', 'Previous part')}">${ic('back')}</button><button class="ic big" data-a="im" id="lpp" aria-label="${this.on ? L('Pause', 'Pause') : L('Lecture', 'Play')}">${ic(this.on ? 'pause' : 'play')}</button><button class="ic" data-a="gn" aria-label="${L('Partie suivante', 'Next part')}">${ic('nx')}</button><button class="ic${this.rep ? ' rp' : ''}" data-a="irep" id="lrep" aria-pressed="${!!this.rep}" aria-label="${L('Répéter cette partie', 'Repeat this part')}">${ic('loop')}</button></div></div>`;
  },
  txt() { return { ready: L('Mets-toi en place, face à la Qibla', 'Get in place, facing the Qibla'), move: L('Change de position', 'Change position'), hear: S.sync ? L('Récite avec la voix', 'Recite with the voice') : L('Écoute', 'Listen'), you: L('À toi, récite', 'Your turn, recite'), '': L('En pause', 'Paused') }[this.ph]; },
  show(ph) { this.ph = ph; const e = $('#lph'); if (e) e.textContent = this.txt(); this.bar(0); },
  btn() { const b = $('#lpp'); if (b) { b.innerHTML = ic(this.on ? 'pause' : 'play'); b.setAttribute('aria-label', this.on ? L('Pause', 'Pause') : L('Lecture', 'Play')); } },
  /* Allume la phrase en cours et la garde au milieu de l'écran, sauf si la personne fait défiler elle-même. */
  mark(pl, li, force) {
    const g = G(), i = pl[li].s; g.li = li; if (g.i !== i) { g.i = i; } save();
    document.querySelectorAll('.lv .on').forEach(x => { x.classList.remove('on'); x.removeAttribute('aria-current'); }); document.querySelectorAll('.lv .cur').forEach(x => x.classList.remove('cur'));
    const e = $(`.lv [data-v="${li}"]`), c = $(`.lv [data-s="${i}"]`); e?.classList.add('on'); e?.setAttribute('aria-current', 'true'); c?.classList.add('cur');
    const p = P.find(x => x.id === g.p), k = $('#lrk'), rt = `Rakʿa ${steps(p.r, g.sc)[i].r} / ${p.r}`; if (k && k.textContent !== rt) k.textContent = rt;
    if (!e || (!force && Date.now() < (this.free || 0))) return;
    const y = pl[li - 1]?.s !== i ? c.getBoundingClientRect().top + scrollY - 76 : e.getBoundingClientRect().top + scrollY - (innerHeight - 63 - e.offsetHeight) / 2;
    clearTimeout(this.fix); if (force !== 2) this.fix = setTimeout(() => { // la page a bougé (police arabe chargée) : on recentre
      const b = e.getBoundingClientRect(); if (e.isConnected && G()?.li === li && Date.now() > (this.free || 0) && (b.top < 64 || b.bottom > innerHeight - 127)) this.mark(pl, li, 2); }, 700);
    scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  },
  jump(li) { stop(); this.t++; this.el.pause(); this.free = 0; const pl = this.plan(); G().ready = 1; this.mark(pl, Math.max(0, Math.min(pl.length - 1, li)), true); if (this.on) this.run(); else this.move(pl, G().li); },
  move(pl, li) { // le personnage fait le geste quand l'étape commence (salâm : un côté par phrase)
    const i = pl[li].s, f = $(`.lv [data-s="${i}"]`)?.querySelectorAll('[data-mv]') || [], n = li - pl.findIndex(c => c.s === i); mv(f[n]);
    const st = steps(P.find(x => x.id === G().p).r, G().sc); if (!n && st[i + 1]) preMv(moveOf(K[st[i].k].f, K[st[i + 1].k].f));
  },
  part(d) { const pl = this.plan(), li = this.at(pl), i = pl[li].s, a = pl.findIndex(c => c.s === i); if (d < 0 && li > a) return this.jump(a); const j = pl.findIndex(c => c.s === i + d); if (j >= 0) this.jump(j); else if (d > 0) this.end(); else this.jump(0); },
  end() { const p = G().p; this.stop(); S.done++; S.sess = null; save(); navigator.vibrate?.([30, 60, 30]); location.replace('#termine-' + p); },
  bar(x) { const b = $('#imb'); if (b) b.style.width = Math.min(100, 100 * x) + '%'; },
  tick: ms => new Promise(ok => setTimeout(ok, ms)),
  async wait(sec, t) { const t0 = performance.now(); for (;;) { const x = (performance.now() - t0) / 1000; if (t !== this.t) throw 0; if (x >= sec) return; this.bar(x / sec); await this.tick(50); } },
  /* Prépare l'extrait suivant dans le second lecteur, déjà calé au bon instant : l'enchaînement est immédiat. */
  prep(g) { const e = this.el2; if (!g || e.pre === g.u) return; e.pause(); e.pre = g.u; e.onerror = () => { e.pre = ''; }; e.preload = 'auto'; e.src = g.u; e.load(); },
  /* Joue un extrait ; renvoie sa durée réelle, ou 0 s'il est injoignable (la prière continue quand même). */
  async play(c, t, nx) {
    const r = c.src; if (!r) return 0; let bad = false, g;
    const run = this.el, flow = r.full && !run.paused && run.on_ === r.u && Math.abs(run.currentTime + run.base - r.a) < 1.5; // même prise déjà en lecture : on laisse couler
    if (flow) g = { a: r.a - run.base, b: r.b - run.base };
    else {
      run.pause(); try { g = await clip(r); } catch { if (t !== this.t) throw 0; return 0; } if (t !== this.t) throw 0;
      if (this.el2.pre === g.u) { this.el = this.el2; this.el2 = run; run.pre = ''; }
    }
    const e = this.el; e.onerror = () => { bad = true; };
    if (!flow) { if (e.pre !== g.u) e.src = g.u; e.pre = ''; e.on_ = r.u; e.base = g.base; e.defaultPlaybackRate = e.playbackRate = S.rate; e.play().catch(x => { if (x.name !== 'AbortError') bad = true; }); }
    const flows = S.sync && nx && r.full && nx.full && nx.u === r.u && nx.a >= r.b && nx.a - r.b < 1.5; if (!flows && nx) clip(nx).then(x => { if (t === this.t && this.el === e) this.prep(x); }, () => {});
    let last = -1, still = performance.now();
    for (;;) {
      await this.tick(25); if (t !== this.t) throw 0; const now = performance.now(), end = g.b || e.duration;
      if (e.currentTime !== last) { last = e.currentTime; still = now; }
      if (bad || now - still > 10000) { e.pause(); return 0; }
      if (e.ended || (g.b && e.currentTime >= g.b)) { if (!flows) e.pause(); return (end - g.a) / S.rate; }
      if (end) this.bar((e.currentTime - g.a) / (end - g.a));
    }
  },
  async run() {
    const t = ++this.t; this.el.pause(); if (!this.on) return this.show(''); const pl = this.plan(); let li = this.at(pl);
    try {
      this.mark(pl, li, true); await document.fonts.ready; if (t !== this.t) return; this.mark(pl, li, true); if (li === 0 && !G().ready) { this.show('ready'); await this.wait(6, t); G().ready = 1; }
      for (;;) {
        const c = pl[li]; this.mark(pl, li); this.move(pl, li); this.show(c.mute ? 'you' : 'hear');
        if (c.mute) await this.wait(S.sync ? 1.8 : 2.5, t);
        else {
          const near = pl[li - 1]?.s === c.s && !pl[li - 1].move; if (!S.sync || !near) await this.wait(S.sync ? .6 : .2, t); // dans une même partie, les phrases s'enchaînent sans blanc
          const d = await this.play(c, t, (this.rep && pl[li + 1]?.s !== c.s ? pl.find(x => x.s === c.s) : pl.slice(li + 1).find(x => !x.mute))?.src);
          if (!d) { this.show('you'); await this.wait(3 + c.tl.split(' ').length * .8, t); } // son injoignable : temps de lecture
          else if (!S.sync) { this.show('you'); await this.wait(Math.max(1.8, d * S.gap + .5), t); }
          if (c.move) { this.show('move'); await this.wait(S.sync ? 2.8 : Math.max(2.5, 5 * S.gap), t); }
        }
        if (this.rep && pl[li + 1]?.s !== c.s) li = pl.findIndex(x => x.s === c.s); else li++;
        if (li >= pl.length) return this.end();
      }
    } catch (e) { if (e !== 0) throw e; }
  },
};
for (const ev of ['wheel', 'touchmove']) addEventListener(ev, () => { IM.free = Date.now() + 5000; }, { passive: true });
const wakeOn = async () => { try { if (!wake || wake.released) wake = await navigator.wakeLock?.request('screen'); } catch {} };
const wakeOff = () => { wake?.release?.().catch?.(() => {}); wake = null; };

/* Mosquée */
let lastQ = '', found = null, fState = '';
V.mosquee = () => `${top_(L('Choisir ma mosquée', 'Choose my mosque'))}
${S.mosque ? `<div class="card g12"><div class="g4"><span class="sm dim">${L('Ma mosquée', 'My mosque')}</span><h2>${esc(S.mosque.name)}</h2><span class="sm dim">${esc(S.mosque.place)}</span>${S.mosque.days[zoneNow(S.mosque.tz).key] ? `<span class="sm dim">${S.mosque.days[zoneNow(S.mosque.tz).key].man ? L('Horaires saisis par toi, le', 'Times entered by you on') : L('Source : Mawaqit, mise à jour le', 'Source: Mawaqit, updated')} ${new Date(S.mosque.at).toLocaleString(L('fr-FR', 'en-GB'), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>` : `<span class="sm bad">${mBusy ? L('Chargement des horaires…', 'Loading times…') : S.mosque.src === 'osm' ? L('Horaires publiés indisponibles : entrée estimée par calcul.', 'Published times unavailable: start times are calculated.') : L('Horaires de cette mosquée indisponibles.', 'This mosque’s times are unavailable.')}</span>`}</div>${S.mosque.src === 'osm' ? `<button class="b s p" data-a="jam">${L('Mes heures de Jamaʿa', 'My Jamaʿa times')}</button>` : ''}<div class="two">${S.mosque.src === 'osm' ? `<button class="b s" data-a="man">${L('Heures du jour', 'Today’s times')}</button>` : `<button class="b s" data-a="refresh">${L('Actualiser', 'Refresh')}</button>`}<button class="b s" data-a="rmMosque">${L('Retirer', 'Remove')}</button></div></div>` : ''}
<form data-f="search" class="g8"><label class="fld"><span>${L('Nom de la mosquée ou ville', 'Mosque name or city')}</span><input type="search" id="q" enterkeyhint="search" autocomplete="off" placeholder="${L('Ex. : Lyon', 'E.g. London')}"></label><div class="two"><button class="b p">${L('Rechercher', 'Search')}</button><button class="b" type="button" data-a="near">${ic('pin')}${L('Autour de moi', 'Near me')}</button></div></form>
<div id="res" class="g8" aria-live="polite">${results()}</div>
<div class="card g12"><div class="row"><label for="cm" class="g4" style="flex:1"><b style="font-weight:600">${L('Utiliser des horaires calculés', 'Use calculated times')}</b><span class="sm dim">${L('Si ta mosquée n’est pas disponible. Estimation astronomique, sans heure de Jamaʿa.', 'If your mosque is not available. Astronomical estimate, without Jamaʿa times.')}</span></label><input class="sw" type="checkbox" id="cm" data-c="calc" ${S.mode === 'calc' ? 'checked' : ''}></div>${S.mode === 'calc' ? methodSel() : ''}</div>
<p class="sm dim">${L('« Autour de moi » envoie ta position approximative au service de recherche (Mawaqit ou OpenStreetMap). Rien n’est conservé par Salah Guide hors de ton appareil.', '“Near me” sends your approximate location to the search service (Mawaqit or OpenStreetMap). Salah Guide keeps nothing outside your device.')}</p>`;
const methodSel = () => `<label class="fld"><span>${L('Méthode de calcul', 'Calculation method')}</span><select id="method" data-c="method">${Object.entries(METH).map(([k, v]) => `<option value="${k}" ${S.method === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
function results() {
  if (fState === 'load') return '<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
  if (fState) return `<p class="card">${fState}</p>${missing()}`; if (!found) return '';
  return found.length ? `${nearOf ? `<p class="card">${L(`Pas de mosquée trouvée à <b>${esc(nearOf)}</b>. Voici les plus proches :`, `No mosque found in <b>${esc(nearOf)}</b>. Here are the nearest ones:`)}</p>` : ''}${viaOsm ? `<p class="sm dim">${L('Mawaqit n’est pas connecté : voici les mosquées des bases ouvertes OpenStreetMap et Overture Maps, sans horaires publiés. L’entrée des prières sera estimée à l’emplacement choisi et tu pourras noter les heures de Jamaʿa.', 'Mawaqit is not connected: these are the mosques from the open databases OpenStreetMap and Overture Maps, without published times. Start times will be calculated for the chosen location and you can note the Jamaʿa times.')} <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>, <a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener">© Overture Maps Foundation</a></p>` : ''}<div class="list">${found.map((m, i) => `<button data-a="pickM" data-v="${i}"><span class="g4" style="flex:1"><b style="font-weight:600">${esc(m.name)}</b><span class="sm dim">${esc(m.place)}</span>${m.chk ? `<span class="sm dim">${L('À confirmer : vérifie qu’on y prie bien.', 'To confirm: check that prayers are held there.')}</span>` : ''}${Object.keys(m.days).length || m.src === 'osm' ? '' : `<span class="sm bad">${L('Horaires indisponibles', 'Times unavailable')}</span>`}</span>${m.dist != null && isFinite(m.dist) ? `<span class="sm dim num">${m.dist < 1000 ? Math.round(m.dist) + ' m' : (m.dist / 1000).toFixed(1) + ' km'}</span>` : ''}</button>`).join('')}</div>${missing()}` : `<p class="card">${L('Aucune mosquée trouvée. Essaie un autre nom ou une autre ville.', 'No mosque found. Try another name or city.')}</p>${missing()}`;
}
const missing = () => { const q = encodeURIComponent(L('mosquée ', 'mosque ') + (lastQ || '')).trim(); return `<div class="card g12"><b style="font-weight:600">${L('Ta mosquée n’est pas dans la liste ?', 'Is your mosque not listed?')}</b><span class="sm dim">${L('Retrouve son adresse sur Plans ou Waze, puis ajoute-la ici.', 'Find its address on Apple Maps or Waze, then add it here.')}</span><div class="two"><a class="b s" href="https://maps.apple.com/?q=${q}" target="_blank" rel="noopener">Plans</a><a class="b s" href="https://waze.com/ul?q=${q}" target="_blank" rel="noopener">Waze</a></div><button class="b s p" data-a="addM">${L('Ajouter ma mosquée', 'Add my mosque')}</button></div>`; };
const paintRes = () => { const r = $('#res'); if (r) r.innerHTML = results(); };
async function find(fn) {
  fState = 'load'; nearOf = ''; paintRes();
  try { found = await fn(); fState = ''; } catch (e) { found = null; fState = e?.loc || L('La recherche de mosquées ne répond pas. Vérifie ta connexion ou réessaie plus tard.', 'The mosque search is not responding. Check your connection or try again later.'); }
  paintRes();
}
const locate = () => new Promise((ok, ko) => {
  const no = m => ko({ loc: m }); if (!navigator.geolocation) return no(L('La localisation n’est pas prise en charge par ce navigateur.', 'Location is not supported by this browser.'));
  navigator.geolocation.getCurrentPosition(p => { S.loc = { lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }; save(); ok(S.loc); }, e => no(e.code === 1 ? L('Localisation refusée. Autorise-la dans les réglages du navigateur, ou cherche par nom ou ville.', 'Location denied. Allow it in your browser settings, or search by name or city.') : L('Position introuvable pour le moment. Réessaie.', 'Location not found right now. Try again.')), { enableHighAccuracy: true, timeout: 15000, maximumAge: 6e4 });
});

/* Qibla */
let head_ = null, qMsg = '', qOn = false, qT = null, hit = false;
const rad = Math.PI / 180, KA = [21.4225, 39.8262];
const qBear = l => { const a = l.lat * rad, d = (KA[1] - l.lon) * rad; return (Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(KA[0] * rad) - Math.sin(a) * Math.cos(d)) / rad + 360) % 360; };
const qDist = l => { const a = Math.sin((KA[0] - l.lat) * rad / 2) ** 2 + Math.cos(l.lat * rad) * Math.cos(KA[0] * rad) * Math.sin((KA[1] - l.lon) * rad / 2) ** 2; return 12742 * Math.asin(Math.sqrt(a)); };
V.qibla = () => { const b = S.loc && qBear(S.loc); return `${top_('Qibla', '', false)}
${S.loc ? `<div class="dial"><svg viewBox="0 0 320 320" fill="none" aria-hidden="true"><path d="M160 2l9 16h-18z" fill="currentColor"/><g id="rose" style="transform-origin:160px 160px"><circle cx="160" cy="160" r="128" stroke="var(--line)" stroke-width="2"/>${Array.from({ length: 72 }, (_, i) => `<path d="M160 ${i % 18 ? 40 : 38}V${i % 6 ? 46 : 52}" stroke="${i % 6 ? 'var(--line)' : 'var(--dim)'}" stroke-width="2" transform="rotate(${i * 5} 160 160)"/>`).join('')}${[L('N', 'N'), 'E', 'S', L('O', 'W')].map((c, i) => `<text x="160" y="74" text-anchor="middle" fill="${i ? 'var(--dim)' : 'currentColor'}" font-size="18" font-weight="600" transform="rotate(${i * 90} 160 160)">${c}</text>`).join('')}
<g transform="rotate(${b} 160 160)"><path d="M160 84V52" stroke="var(--gold)" stroke-width="3" stroke-linecap="round"/><rect x="145" y="18" width="30" height="30" rx="3" fill="#111" stroke="var(--gold)" stroke-width="2"/><path d="M145 28h30" stroke="var(--gold)" stroke-width="4"/></g></g></svg><div class="ang"><b class="num">${Math.round(b)}°</b><span class="sm dim">${L('depuis le nord', 'from north')}</span></div></div>
<div class="g4" style="text-align:center"><h2 id="qh" aria-live="polite"></h2><p class="dim sm">${L('Kaaba à', 'Kaaba')} ${Math.round(qDist(S.loc)).toLocaleString(L('fr-FR', 'en-GB'))} km${L('', ' away')}</p></div>` : `<p class="body">${L('Pour calculer la direction de la Kaaba, l’application a besoin de ta position. Elle reste sur ton appareil.', 'To calculate the direction of the Kaaba, the app needs your location. It stays on your device.')}</p>`}
<p id="qm" class="card" ${qMsg ? '' : 'hidden'}>${qMsg}</p>
<button class="b p" data-a="qibla">${qOn ? L('Actualiser ma position', 'Update my location') : L('Activer la Qibla', 'Activate the Qibla')}</button>
<p class="sm dim">${L('Pose le téléphone à plat, loin des objets métalliques, et fais un mouvement en 8 pour calibrer. La boussole indique le nord magnétique : un écart de quelques degrés, parfois plus selon la région, est possible.', 'Hold the phone flat, away from metal objects, and move it in a figure 8 to calibrate. The compass points to magnetic north: a difference of a few degrees, sometimes more depending on the region, is possible.')} ${navigator.vibrate ? L('Le téléphone vibre quand tu es pile dans la bonne direction.', 'The phone vibrates when you face exactly the right direction.') : L('Un son te prévient quand tu es pile dans la bonne direction : Safari sur iPhone ne permet pas aux sites de vibrer. Enlève le mode silencieux.', 'A sound tells you when you face exactly the right direction: Safari on iPhone does not let websites vibrate. Turn off silent mode.')}</p>`; };
function onOri(e) {
  let h = null; if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) h = e.webkitCompassHeading; else if ((e.absolute || e.type === 'deviceorientationabsolute') && e.alpha != null) h = 360 - e.alpha;
  if (h == null) return; h = (h + (screen.orientation?.angle || 0) + 360) % 360; if (head_ == null) { qMsg = ''; const m = $('#qm'); if (m) m.hidden = true; }
  head_ = head_ == null ? h : (head_ + (((h - head_ + 540) % 360) - 180) * .25 + 360) % 360; paintQ();
}
function paintQ() {
  const r = $('#rose'), t = $('#qh'); if (!r || !S.loc) return;
  if (head_ == null) { t.textContent = L('Nord en haut du cadran', 'North is at the top of the dial'); return; }
  r.style.transform = `rotate(${-head_}deg)`; const d = ((qBear(S.loc) - head_ + 540) % 360) - 180, ok = Math.abs(d) < (hit ? 6 : 3);
  t.textContent = ok ? L('Tu es face à la Qibla', 'You are facing the Qibla') : d > 0 ? L(`Tourne à droite de ${Math.round(d)}°`, `Turn right ${Math.round(d)}°`) : L(`Tourne à gauche de ${Math.round(-d)}°`, `Turn left ${Math.round(-d)}°`); t.classList.toggle('gold', ok);
  r.closest('.dial').classList.toggle('hit', ok);
  if (ok && Date.now() - buzzAt > (hit ? 1500 : 400)) { buzz(!hit); buzzAt = Date.now(); } hit = ok;
}
// Pile sur la Qibla : vibration forte, puis un petit rappel tant qu'on y reste. Safari (iPhone) ne laisse pas les sites vibrer : un son léger la remplace.
let buzzAt = 0, tone = null;
function buzz(first) {
  if (navigator.vibrate) return navigator.vibrate(first ? [120, 60, 120, 60, 220] : 60);
  if (!tone || tone.state !== 'running') return; const o = tone.createOscillator(), v = tone.createGain(), t = tone.currentTime; o.frequency.value = first ? 880 : 660;
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(first ? .25 : .08, t + .01); v.gain.exponentialRampToValueAtTime(.001, t + (first ? .45 : .15)); o.connect(v).connect(tone.destination); o.start(t); o.stop(t + .5);
}
const qOff = () => { tone?.close?.(); tone = null; hit = false; ['deviceorientation', 'deviceorientationabsolute'].forEach(x => removeEventListener(x, onOri)); clearTimeout(qT); head_ = null; qOn = false; qMsg = ''; };
async function qStart() {
  if (!navigator.vibrate && !tone) try { tone = new (window.AudioContext || webkitAudioContext)(); tone.resume(); } catch {}
  const NO = L('Autorisation de la boussole nécessaire pour déterminer précisément la Qibla.', 'Compass permission is required to determine the Qibla precisely.'), DO = window.DeviceOrientationEvent;
  let perm = 'granted'; if (DO?.requestPermission) try { perm = await DO.requestPermission(); } catch { perm = 'denied'; } // iOS : doit suivre directement le toucher
  qMsg = '';
  try { await locate(); } catch (e) { qMsg = e.loc; if (!S.loc) return render(true); }
  if (perm !== 'granted') qMsg = NO; else {
    qOn = true; head_ = null; ['deviceorientation', 'deviceorientationabsolute'].forEach(x => { removeEventListener(x, onOri); addEventListener(x, onOri); });
    clearTimeout(qT); qT = setTimeout(() => { if (head_ == null && route().p === 'qibla') { qMsg = L('Aucune boussole détectée sur cet appareil. L’angle affiché reste exact : oriente-toi à partir du nord.', 'No compass detected on this device. The angle shown is still correct: orient yourself from north.'); render(true); } }, 3000);
  }
  if (route().p === 'qibla') render(true);
}

/* Profil et réglages */
V.profil = () => `${top_(L('Profil', 'Profile'), '', false)}
<section class="card g18"><h2>${L('Progression', 'Progress')}</h2><div class="g8"><div class="row" style="align-items:baseline"><b class="num" style="font-size:52px;line-height:1;font-weight:600;letter-spacing:-.03em">${pct()} %</b><span class="dim">Salah</span></div><div class="bar" style="height:5px"><i style="width:${pct()}%"></i></div></div>
<div class="g8"><div class="row"><span style="flex:1">${L('Sourates apprises', 'Surahs learned')}</span><b class="num">${S.known.length} / ${SHORT.length}</b></div><div class="row"><span style="flex:1">${L('Étapes maîtrisées', 'Steps mastered')}</span><b class="num">${S.lessons.length} / ${LES.length}</b></div><div class="row"><span style="flex:1">${L('Prières guidées terminées', 'Guided prayers completed')}</span><b class="num">${S.done}</b></div></div></section>
<div class="list">${link('sourates', L('Mes sourates', 'My surahs'), S.fav.map(s => SNAME[s]).join(', ') || L('Aucun favori', 'No favourites'), 'heart')}${link('mosquee', L('Ma mosquée', 'My mosque'), S.mosque ? esc(S.mosque.name) : L('Non choisie', 'Not chosen'), 'pin')}${link('reglages', L('Paramètres', 'Settings'), '', 'set')}${link('sources', L('Sources et écoles juridiques', 'Sources and schools of law'), '', 'book')}</div>`;
const seg = (k, o) => `<div class="seg" role="group">${o.map(([v, t]) => `<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${String(S[k]) === String(v)}">${t}</button>`).join('')}</div>`;
const sw = (k, t, s, on) => `<div class="row"><label for="s-${k}" class="g4" style="flex:1"><span style="font-weight:550">${t}</span>${s ? `<span class="sm dim">${s}</span>` : ''}</label><input class="sw" type="checkbox" id="s-${k}" data-c="${k}" ${on ? 'checked' : ''}></div>`;
const sel = (k, t, o, cur) => `<label class="fld"><span>${t}</span><select id="f-${k}" data-c="${k}">${o.map(([v, n]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
V.reglages = () => `${top_(L('Paramètres', 'Settings'))}
<section class="g18"><h2>${L('Affichage', 'Display')}</h2><div class="fld"><span>${L('Langue', 'Language')}</span>${seg('lang', [['fr', 'Français'], ['en', 'English']])}</div><div class="fld"><span>${L('Thème', 'Theme')}</span>${seg('theme', [['dark', L('Sombre', 'Dark')], ['light', L('Clair', 'Light')]])}</div>
<label class="fld"><span>${L('Taille du texte arabe', 'Arabic text size')}</span><input type="range" id="arS" data-c="arS" min=".8" max="1.6" step=".1" value="${S.arS}"></label><p class="ar" lang="ar">${D.takbir[0]}</p><label class="fld"><span>${L('Taille du texte français', 'Translation text size')}</span><input type="range" id="frS" data-c="frS" min=".85" max="1.5" step=".05" value="${S.frS}"></label><p class="tr">${T(D.takbir[2])}</p></section>
<section class="g18"><h2>Audio</h2>${sel('reciter', L('Récitateur du Coran', 'Qurʾan reciter'), Object.entries(RECS).map(([k, v]) => [k, T(v)]), S.reciter)}<div class="fld"><span>${L('Vitesse', 'Speed')}</span>${seg('rate', [[.75, '0.75×'], [1, '1×'], [1.25, '1.25×']])}</div>${sw('loop', L('Répétition automatique', 'Automatic repeat'), '', S.loop)}</section>
<section class="g18"><h2>${L('Prière', 'Prayer')}</h2>${sel('school', L('Méthode / école juridique', 'Method / school of law'), [['', L('Non précisée', 'Not specified')], ...Object.entries(SCH)], S.school)}${sel('surah', L('Sourate, rakʿa 1', 'Surah, rakʿa 1'), SHORT.map(s => [s, SNAME[s]]), S.surah)}${sel('surah2', L('Sourate, rakʿa 2', 'Surah, rakʿa 2'), SHORT.map(s => [s, SNAME[s]]), surOf(2))}<div class="fld"><span>${L('Prière avec la voix', 'Prayer with the voice')}</span>${seg('sync', [[1, L('En même temps', 'Together')], [0, L('Répéter après', 'Repeat after')]])}</div>${S.sync ? '' : `<div class="fld"><span>${L('Temps pour répéter', 'Time to repeat')}</span>${seg('gap', [[.45, L('Court', 'Short')], [.7, 'Normal'], [1.1, L('Long', 'Long')]])}</div>`}${sw('auto', L('Avance automatique', 'Auto-advance'), L('En mode prière complète, passe seul à l’étape suivante.', 'In full prayer mode, moves to the next step by itself.'), S.auto)}${S.auto ? `<div class="fld"><span>${L('Rythme', 'Pace')}</span>${seg('pace', [[1.5, L('Lent', 'Slow')], [1, 'Normal'], [.75, L('Rapide', 'Fast')]])}</div>` : ''}</section>
<section class="g18"><h2>${L('Horaires', 'Times')}</h2><div class="list">${link('mosquee', S.mosque ? esc(S.mosque.name) : L('Choisir ma mosquée', 'Choose my mosque'), S.mode === 'calc' ? L('Horaires calculés utilisés', 'Using calculated times') : '', 'pin')}</div>${methodSel()}<p class="sm dim">${L('La méthode ne sert que si tu actives les horaires calculés.', 'The method is only used if you turn on calculated times.')}</p></section>
<section class="g18"><h2>Notifications</h2>${sw('n.on', L('Activer les notifications', 'Enable notifications'), L('Elles arrivent tant que l’application reste ouverte, même en arrière-plan. Fermée, elle ne peut pas te prévenir.', 'They arrive while the app stays open, even in the background. Once closed, it cannot alert you.'), S.n.on)}${S.n.on ? `${sw('n.next', L('À l’heure de la prière', 'At prayer time'), '', S.n.next)}${sw('n.before', L('Rappel avant la prière', 'Reminder before prayer'), '', S.n.before)}${S.n.before ? sel('n.min', L('Combien de temps avant', 'How long before'), [5, 10, 15, 30].map(x => [x, x + ' min']), S.n.min) : ''}${sw('n.learn', L('Rappel d’apprentissage', 'Learning reminder'), '', S.n.learn)}${S.n.learn ? `<label class="fld"><span>${L('Heure du rappel', 'Reminder time')}</span><input type="time" id="nat" data-c="n.at" value="${S.n.at}"></label>` : ''}<button class="b s" data-a="testN">${L('Envoyer une notification de test', 'Send a test notification')}</button>` : ''}</section>
<section class="g12"><button class="b" data-a="reset">${L('Réinitialiser ma progression', 'Reset my progress')}</button></section>`;
V.sources = () => `${top_(L('Sources et écoles juridiques', 'Sources and schools of law'))}<p class="card">${WARN()}</p>
<div class="g12"><h2>${L('Mon école', 'My school')}</h2>${sel('school', L('Sert à adapter le guide et à mettre en avant la position correspondante', 'Used to adapt the guide and highlight the matching position'), [['', L('Non précisée', 'Not specified')], ...Object.entries(SCH)], S.school)}<p class="sm dim">${L('Les quatre écoles sont reconnues. Une différence entre elles n’est pas une erreur.', 'All four schools are recognised. A difference between them is not a mistake.')}</p></div>
<div class="g8">${Object.keys(DIV).map(k => divs(k).replace(/<summary>.*?<\/summary>/, `<summary>${T(k === 'wudu' ? LES[0].t : k === 'adhan' ? LES[3].t : (K[k === 'tashahhud' ? 'tash' : k] || {}).t)}</summary>`)).join('')}</div>
<div class="g12"><h2>${L('Textes', 'Texts')}</h2><dl><div><dt>${L('Coran', 'Qurʾan')}</dt><dd>${L('Texte uthmani, lecture Hafs. Traduction française de Muhammad Hamidullah.', 'Uthmani script, Hafs reading. English translation: Saheeh International.')}</dd></div>${Object.entries(D).map(([k, d]) => `<div><dt>${d[1].split(/[.,]/)[0]}</dt><dd>${T(d[3])}</dd></div>`).join('')}<div><dt>${L('Sourate dans les deux premières rakʿât seulement', 'Surah only in the first two rakʿât')}</dt><dd>Bukhârî 776</dd></div></dl></div>
<div class="g12"><h2>${L('Services', 'Services')}</h2><dl><div><dt>${L('Horaires des mosquées', 'Mosque times')}</dt><dd><a href="https://mawaqit.net" target="_blank" rel="noopener">Mawaqit</a>, <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, <a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener">Overture Maps</a></dd></div><div><dt>${L('Récitations du Coran', 'Qurʾan recitations')}</dt><dd><a href="https://quranicaudio.com" target="_blank" rel="noopener">QuranicAudio</a></dd></div><div><dt>${L('Invocations', 'Supplications')}</dt><dd>${L('Voix de Hamad ad-Durayhim,', 'Voice of Hamad ad-Durayhim,')} <a href="https://www.hisnmuslim.com" target="_blank" rel="noopener">Hisn al-Muslim</a></dd></div><div><dt>${L('Appel à la prière', 'Call to prayer')}</dt><dd><a href="https://aladhan.com" target="_blank" rel="noopener">AlAdhan</a></dd></div><div><dt>${L('Horaires calculés', 'Calculated times')}</dt><dd>adhan-js</dd></div></dl></div>`;

/* ───────── Navigation et actions ───────── */
const NAV = [['accueil', 'home', ['Accueil', 'Home']], ['prieres', 'pray', ['Prières', 'Prayers']], ['apprendre', 'book', ['Apprendre', 'Learn']], ['qibla', 'comp', 'Qibla'], ['profil', 'user', ['Profil', 'Profile']]];
const TAB = { priere: 'prieres', cours: 'apprendre', sourates: 'apprendre', sourate: 'apprendre', wudu: 'apprendre', reglages: 'profil', sources: 'profil', mosquee: 'accueil' };
const UP = { priere: 'prieres', cours: 'apprendre', sourates: 'apprendre', sourate: 'sourates', wudu: 'apprendre', reglages: 'profil', sources: 'profil', mosquee: 'accueil' };
const route = () => { const m = /^#?([a-z]*)(?:-(.*))?$/.exec(location.hash) || []; return V[m[1]] ? { p: m[1], a: m[2] } : { p: 'accueil' }; };
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
let last = '', trail = 0;
let lastMv = '';
function render(keep) {
  const r = route(), y = scrollY, app = $('#app'), here = r.p + (r.a || ''), q = $('#q')?.value;
  Object.assign(document.documentElement, { lang: S.lang }); document.documentElement.dataset.theme = S.theme; document.documentElement.style.cssText = `--ar:${S.arS};--fr:${S.frS}`;
  $('meta[name=theme-color]').content = S.theme === 'dark' ? '#09090a' : '#ffffff';
  const g = r.p === 'guide' && S.sess; app.className = g ? 'guide' + (S.sess.m === 'f' ? ' full' : S.sess.m === 'i' ? ' live' : '') : '';
  const f = document.activeElement?.id; app.innerHTML = V[r.p](r.a);
  if (q && $('#q')) $('#q').value = q;
  $('#nav').hidden = !!g || r.p === 'termine'; $('#nav').style.display = $('#nav').hidden ? 'none' : '';
  $('#nav').innerHTML = NAV.map(n => `<a href="#${n[0]}" ${(TAB[r.p] || r.p) === n[0] ? 'aria-current="page"' : ''}>${ic(n[1])}${T(n[2])}</a>`).join('');
  if (!keep || last !== here) { app.style.animation = 'none'; void app.offsetWidth; app.style.animation = ''; scrollTo(0, 0); if (last) app.querySelector('h1')?.focus({ preventScroll: true }); }
  else { app.style.animation = 'none'; scrollTo(0, y); if (f) document.getElementById(f)?.focus({ preventScroll: true }); }
  if (!g || S.sess.m !== 'i') { const k = here + (g ? S.sess.i : ''), fs = [...app.querySelectorAll('[data-mv]')], lp = r.p === 'cours'; if (lp || k !== lastMv) (async () => { for (const f of fs) await mv(f, lp && fs.length < 2); })(); lastMv = k; }
  last = here; tick(); sync(); paintQ();
}
addEventListener('hashchange', () => {
  trail++; const r = route(); if ($('#dlg').open) $('#dlg').close(); stop();
  if (r.p !== 'qibla') qOff(); if (r.p !== 'guide') { wakeOff(); clearInterval(autoT); autoOn = false; IM.stop(); }
  if (r.p === 'wudu' && !last.startsWith('wudu')) wi = 0; if (r.p !== 'mosquee') { found = null; fState = ''; }
  render(); if (r.p === 'guide') { wakeOn(); autoStep(); }
});
let lastN = '';
function tick() {
  const c = $('[data-clock]'); if (c) c.textContent = new Date().toLocaleTimeString(L('fr-FR', 'en-GB'), { hour: '2-digit', minute: '2-digit' });
  const n = nextP(), id = n ? zoneNow(tzUse()).key + n.i + n.t + !!n.jam : zoneNow(tzUse()).key;
  if (lastN && id !== lastN && ['accueil', 'prieres'].includes(route().p)) { lastN = id; return render(true); } lastN = id;
  const l = $('[data-left]'); if (l && n?.t) { l.textContent = L('Dans ', 'In ') + dur(n.left); $('[data-arc]')?.setAttribute('stroke-dasharray', `${Math.max(.1, Math.min(100, n.pct))} 200`); }
  const j = $('[data-jam]'); if (j && n?.jam) j.textContent = `Jamaʿa ${P[n.jam.i].n} ${n.jam.t}, ${L('dans', 'in')} ${dur(n.jam.left)}`;
}
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2800); };
const tog = (k, v) => { S[k] = S[k].includes(v) ? S[k].filter(x => x !== v) : [...S[k], v]; };
const dlg = h => { const d = $('#dlg'); d.innerHTML = h; if (!d.open) d.showModal(); };
const startP = (p, m) => { S.sess = { p, m, i: 0, sc: S.school, ov: {} }; autoOn = m === 'f' && S.auto; IM.on = m === 'i'; if (IM.on) { stop(); IM.unlock(); } save(); go('guide'); };
const ACT = {
  back() { trail > 0 ? history.back() : go(UP[route().p] || 'accueil'); trail = Math.max(-1, trail - 2); },
  go, play: id => play(id), replay: id => play(id, true),
  loop() { S.loop = !S.loop; save(); document.querySelectorAll('[data-a=loop]').forEach(b => b.setAttribute('aria-pressed', S.loop)); },
  rate(v) { S.rate = +v; au.defaultPlaybackRate = au.playbackRate = S.rate; save(); document.querySelectorAll('[data-a=rate]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === S.rate)); },
  addAudio(id) { const f = $('#file'); f.value = ''; f.onchange = async () => { const b = f.files[0]; if (!b) return; if (b.size > 2e7) return toast(L('Fichier trop lourd (20 Mo maximum).', 'File too large (20 MB maximum).')); if (!b.type.startsWith('audio/')) return toast(L('Ce fichier n’est pas un audio.', 'This file is not audio.')); own[id] = URL.createObjectURL(b); let ok = true; try { await idb(s => s.put(b, id)); } catch { ok = false; } render(true); toast(ok ? L('Audio ajouté sur cet appareil.', 'Audio added on this device.') : L('Audio ajouté pour cette visite seulement.', 'Audio added for this visit only.')); }; f.click(); },
  pick() { dlg(`<div class="g18"><h2>${L('Quelle prière ?', 'Which prayer?')}</h2><p class="dim sm">${L('Entraînement avec la voix, du début à la fin. Pour ta vraie prière, récite toi-même.', 'Practice with the voice, from start to finish. For your actual prayer, recite by yourself.')}</p><div class="list">${P.map(p => `<button data-a="start" data-v="${p.id},i"><b style="flex:1;font-weight:600">${p.n}</b><span class="dim">${p.r} rakʿât</span></button>`).join('')}</div><button class="b" data-a="close">${L('Annuler', 'Cancel')}</button></div>`); },
  close() { $('#dlg').close(); },
  start(v) { const [p, m] = v.split(','); if ($('#dlg').open) $('#dlg').close(); startP(p, m); },
  im() { if (IM.on) { IM.stop(); IM.show(''); return IM.btn(); } stop(); IM.unlock(); IM.on = true; IM.btn(); IM.run(); },
  il(v) { if (!IM.on) IM.unlock(); IM.on = true; IM.btn(); IM.jump(+v); },
  irep() { IM.rep = !IM.rep; const b = $('#lrep'); b.classList.toggle('rp', IM.rep); b.setAttribute('aria-pressed', IM.rep); toast(IM.rep ? L('Cette partie se répète', 'This part repeats') : L('Répétition arrêtée', 'Repeat off')); },
  irate() { const o = [.75, 1, 1.25]; S.rate = o[(o.indexOf(S.rate) + 1) % 3]; save(); IM.el.defaultPlaybackRate = IM.el.playbackRate = S.rate; $('#lrt').textContent = S.rate + '×'; },
  resume() { S.sess.ready = 0; IM.on = S.sess.m === 'i'; if (IM.on) { stop(); IM.unlock(); } autoOn = S.sess.m === 'f' && S.auto; go('guide'); },
  quit() { const p = S.sess.p; if (S.sess.i === 0) S.sess = null; save(); location.replace('#priere-' + p); },
  gn() { const g = S.sess; if (!g) return; if (g.m === 'i') return IM.part(1); const n = steps(P.find(x => x.id === g.p).r, g.sc).length; stop();
    if (g.i < n - 1) { g.i++; save(); render(); autoStep(); } else { S.done++; S.sess = null; save(); navigator.vibrate?.([30, 60, 30]); location.replace('#termine-' + g.p); } },
  gp() { if (S.sess?.m === 'i') return IM.part(-1); if (S.sess.i) { S.sess.i--; save(); stop(); render(); autoStep(); } },
  auto() { autoOn = !autoOn; render(true); autoStep(); },
  chg() { dlg(`<div class="g18"><h2>${L('Choisir une sourate', 'Choose a surah')}</h2><p class="dim sm">${L('Pour cette rakʿa seulement. Le choix par défaut se règle dans la bibliothèque.', 'For this rakʿa only. The default is set in the library.')}</p><div class="list">${SHORT.map(s => `<button data-a="ov" data-v="${s}"><b style="flex:1;font-weight:600">${SNAME[s]}</b><span class="dim sm">${QURAN[s].v.length} ${L('versets', 'verses')}</span></button>`).join('')}</div></div>`); },
  ov(v) { const g = S.sess, s = steps(P.find(x => x.id === g.p).r, g.sc)[g.i]; g.ov[s.r] = +v; save(); $('#dlg').close(); stop(); render(); },
  mv(v, el) { mv(el); },
  lesson(v) { const i = +v; if (!S.lessons.includes(i)) S.lessons.push(i); save(); go(i + 1 < LES.length ? 'cours-' + (i + 2) : 'apprendre'); },
  unlesson(v) { S.lessons = S.lessons.filter(x => x !== +v); save(); render(true); },
  fav(v) { tog('fav', +v); save(); render(true); toast(S.fav.includes(+v) ? L('Ajoutée à Mes sourates', 'Added to My surahs') : L('Retirée de Mes sourates', 'Removed from My surahs')); },
  use(v) { S.surah = +v; S.surah2 = 0; save(); render(true); toast(SNAME[v] + L(' sera utilisée dans tes prières', ' will be used in your prayers')); },
  known(v) { tog('known', +v); save(); render(true); },
  wu(v) { const n = wi + +v; if (n >= WUDU.length) { wi = 0; if (!S.lessons.includes(0)) S.lessons.push(0); save(); toast(L('Ablutions terminées', 'Wudû completed')); return go('apprendre'); } wi = Math.max(0, n); stop(); render(); },
  near() { lastQ = ''; find(async () => SOURCE.near(await locate())); },
  pickM(i) { const { key, city, ...m } = found[i]; S.mosque = { ...m, at: m.at || Date.now() }; S.mode = 'mosque'; if (!S.mset && S.mosque.cc) S.method = METH_CC[S.mosque.cc] || 'MuslimWorldLeague'; mErr = false; save(); toast(L('Mosquée enregistrée', 'Mosque saved')); go('accueil'); refreshMosque(true); },
  addM() { dlg(`<form data-f="addM" class="g18"><h2>${L('Ajouter ma mosquée', 'Add my mosque')}</h2><label class="fld"><span>${L('Nom de la mosquée', 'Mosque name')}</span><input type="search" id="an" required maxlength="80" autocomplete="off"></label><label class="fld"><span>${L('Adresse ou ville', 'Address or city')}</span><input type="search" id="aa" maxlength="150" autocomplete="off"></label><p class="sm dim">${L('Tu es sur place ? Laisse l’adresse vide : ta position sera utilisée. La mosquée est enregistrée sur ton appareil seulement.', 'Are you there now? Leave the address empty: your location will be used. The mosque is saved on your device only.')}</p><p class="sm bad" id="ae" role="alert"></p><button class="b p">${L('Ajouter', 'Add')}</button><button class="b" type="button" data-a="close">${L('Annuler', 'Cancel')}</button></form>`); },
  jam() {
    const R = S.mosque.jr || [];
    dlg(`<form data-f="jam" class="g18"><div class="g8"><h2>${L('Heures de Jamaʿa', 'Jamaʿa times')}</h2><p class="dim sm">${L('Relève-les sur l’écran ou l’affiche de ta mosquée. Elles sont gardées : pense à les mettre à jour quand la mosquée les change.', 'Copy them from your mosque’s screen or poster. They are kept: update them when the mosque changes them.')}</p></div>${P.map((p, i) => { const x = R[i] || '', f = x && x[0] !== '+'; return `<div style="display:grid;grid-template-columns:70px 1fr 1.1fr;gap:8px;align-items:center"><b style="font-weight:600">${p.n}</b><select id="js${i}" data-j="${i}" aria-label="${p.n}, Jamaʿa">${[['', L('Inconnue', 'Unknown')], ['f', L('Heure fixe', 'Fixed time')], ...[5, 10, 15, 20, 30].map(n => ['+' + n, `+${n} min`])].map(([v, t]) => `<option value="${v}" ${(f ? 'f' : x) === v ? 'selected' : ''}>${t}</option>`).join('')}</select><input type="time" id="jt${i}" aria-label="${p.n}, ${L('heure fixe', 'fixed time')}" value="${f ? x : ''}" ${f ? '' : 'disabled style="visibility:hidden"'}></div>`; }).join('')}<div class="two"><button type="button" class="b" data-a="close">${L('Annuler', 'Cancel')}</button><button class="b p">${L('Enregistrer', 'Save')}</button></div></form>`);
  },
  man() {
    const d = S.mosque.days[zoneNow(S.mosque.tz).key];
    dlg(`<form data-f="man" class="g18"><div class="g8"><h2>${L('Horaires d’aujourd’hui', 'Today’s times')}</h2><p class="dim sm">${L('Recopie ceux affichés par ta mosquée. Laisse la Jamaʿa vide si tu ne la connais pas.', 'Copy those posted by your mosque. Leave Jamaʿa empty if you do not know it.')}</p></div><div style="display:grid;grid-template-columns:auto 1fr 1fr;gap:8px 10px;align-items:center"><span></span><span class="sm dim">${L('Entrée', 'Begins')}</span><span class="sm dim">Jamaʿa</span>${P.map((p, i) => `<b style="font-weight:600">${p.n}</b><input type="time" id="mt${i}" required aria-label="${p.n}, ${L('entrée', 'begins')}" value="${d?.t[i] || ''}"><input type="time" id="mj${i}" aria-label="${p.n}, Jamaʿa" value="${d?.j[i] || ''}">`).join('')}</div><p id="me" class="bad sm" role="alert"></p><div class="two"><button type="button" class="b" data-a="close">${L('Annuler', 'Cancel')}</button><button class="b p">${L('Enregistrer', 'Save')}</button></div></form>`);
  },
  rmMosque() { S.mosque = null; save(); render(true); },
  refresh() { if (S.mosque) refreshMosque(true).then(() => toast(mErr ? L('La source ne répond pas.', 'The source is not responding.') : L('Horaires à jour', 'Times up to date'))); render(true); },
  async locCalc() { try { await locate(); } catch (e) { toast(e.loc); } render(true); },
  qibla: () => qStart(),
  set(v, e) { const k = e.dataset.k; S[k] = typeof DEF[k] === 'number' ? +v : v; if (k === 'rate') au.playbackRate = S.rate; save(); render(true); },
  testN: () => notify('Salah Guide', L('Les notifications fonctionnent.', 'Notifications are working.'), 'test'),
  reset() { dlg(`<div class="g18"><h2>${L('Effacer ta progression ?', 'Erase your progress?')}</h2><p class="dim">${L('Étapes, sourates apprises et compteur de prières. Ta mosquée et tes réglages sont conservés.', 'Steps, learned surahs and prayer count. Your mosque and settings are kept.')}</p><div class="two"><button class="b" data-a="close">${L('Annuler', 'Cancel')}</button><button class="b p" data-a="resetOk">${L('Effacer', 'Erase')}</button></div></div>`); },
  resetOk() { S.lessons = []; S.known = []; S.done = 0; S.sess = null; save(); $('#dlg').close(); render(true); toast(L('Progression effacée', 'Progress erased')); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a](b.dataset.v, b); else if (e.target.id === 'dlg') e.target.close(); });
document.addEventListener('submit', e => { e.preventDefault();
  if (e.target.dataset.f === 'addM') {
    const n = $('#an').value.trim(), a = $('#aa').value.trim(), f = e.target, bt = f.querySelector('.p'); if (!n || bt.disabled) return; bt.disabled = true; $('#ae').textContent = '';
    (async () => { const t = a ? await Osm.place(a) : { ...await locate(), display_name: L('Ajoutée à ma position', 'Added at my location') }; if (!t) throw { loc: L('Adresse introuvable. Essaie avec la rue et la ville, ou la ville seule.', 'Address not found. Try the street and city, or the city alone.') };
      if (!f.isConnected) return; found = [{ id: 'moi' + Date.now(), src: 'osm', name: n, place: a ? t.display_name.split(', ').slice(0, 4).join(', ') : t.display_name, lat: +t.lat, lon: +t.lon, cc: t.address?.country_code || '', tz: '', days: {}, at: Date.now() }]; $('#dlg').close(); ACT.pickM(0); found = null;
    })().catch(x => { if (f.isConnected) { bt.disabled = false; $('#ae').textContent = x?.loc || L('La recherche d’adresse ne répond pas. Réessaie plus tard.', 'The address search is not responding. Try again later.'); } });
    return;
  }
  if (e.target.dataset.f === 'jam') {
    S.mosque.jr = P.map((_, i) => { const v = $('#js' + i).value; return v === 'f' ? $('#jt' + i).value : v; });
    save(); $('#dlg').close(); render(true); return toast(L('Heures de Jamaʿa enregistrées', 'Jamaʿa times saved'));
  }
  if (e.target.dataset.f === 'man') {
    const g = k => P.map((_, i) => $('#' + k + i).value || null), t = g('mt'), j = g('mj'), up = t.every((x, i) => !i || toMin(x) > toMin(t[i - 1]) || i === 4), ok = j.every((x, i) => x == null || toMin(x) >= toMin(t[i]) || i === 4);
    if (!up || !ok) { $('#me').textContent = up ? L('Une heure de Jamaʿa est avant l’entrée de la prière.', 'A Jamaʿa time is before the prayer begins.') : L('Les prières doivent être dans l’ordre de la journée.', 'Prayers must be in order of the day.'); return; }
    S.mosque.days = { [zoneNow(S.mosque.tz).key]: { t, j, ju: [], man: 1 } }; S.mosque.at = Date.now(); save(); $('#dlg').close(); render(true); return toast(L('Horaires enregistrés', 'Times saved'));
  } const w = $('#q').value.trim(); if (w.length < 2) return toast(L('Écris au moins 2 lettres.', 'Type at least 2 letters.')); $('#q').blur(); lastQ = w; find(() => SOURCE.search(w)); });
document.addEventListener('input', e => { const k = e.target.dataset.c; if (k === 'arS' || k === 'frS') { S[k] = +e.target.value; save(); document.documentElement.style.setProperty(k === 'arS' ? '--ar' : '--fr', S[k]); } });
document.addEventListener('change', async e => {
  const el = e.target, k = el.dataset.c; if (el.dataset.j) { const t = $('#jt' + el.dataset.j), f = el.value === 'f'; t.disabled = !f; t.required = f; t.style.visibility = f ? '' : 'hidden'; return; }
  if (!k || k === 'arS' || k === 'frS') return; const v = el.type === 'checkbox' ? el.checked : el.value;
  if (k === 'calc') { S.mode = v ? 'calc' : 'mosque'; save(); if (v && !S.loc) try { await locate(); } catch (x) { if (!S.mosque) toast(x.loc); } return render(true); }
  if (k === 'n.on' && v) { if (!('Notification' in window)) { el.checked = false; return toast(L('Notifications non prises en charge ici. Sur iPhone, ajoute d’abord l’app à l’écran d’accueil.', 'Notifications not supported here. On iPhone, add the app to the Home Screen first.')); } if (await Notification.requestPermission() !== 'granted') { el.checked = false; return toast(L('Notifications refusées par le navigateur.', 'Notifications denied by the browser.')); } }
  if (k.startsWith('n.')) S.n[k.slice(2)] = k === 'n.min' ? +v : v; else S[k] = typeof DEF[k] === 'number' ? +v : v;
  if (k === 'reciter') stop(); if (k === 'method') S.mset = true; if (k === 'surah' && S.surah2 === S.surah) S.surah2 = 0; save(); render(true);
});
document.addEventListener('keydown', e => { if (route().p === 'guide' && S.sess && !$('#dlg').open) { if (e.key === 'ArrowRight') ACT.gn(); if (e.key === 'ArrowLeft') ACT.gp(); } });

/* ───────── Notifications (application ouverte ou en arrière-plan) ───────── */
async function notify(t, body, tag) {
  try { const r = await navigator.serviceWorker?.getRegistration(); const o = { body, tag, icon: 'icon-192.png', badge: 'icon-192.png' }; if (r) await r.showNotification(t, o); else new Notification(t, o); } catch { toast(L('Notification impossible sur cet appareil.', 'Notification not possible on this device.')); }
}
const sent = new Set(); let prevSec = null, prevKey = '';
function alarms() {
  const z = zoneNow(tzUse()); if (prevSec == null || prevKey !== z.key) { prevSec = z.sec; prevKey = z.key; return; }
  const from = Math.max(prevSec, z.sec - 300), hitAt = s => s > from && s <= z.sec; prevSec = z.sec; // tolère les minuteries ralenties, sans rattraper un vieux rappel
  if (!S.n.on || !('Notification' in window) || Notification.permission !== 'granted') return;
  const once = (k, t, b) => { k = z.key + k; if (!sent.has(k)) { sent.add(k); notify(t, b, k); } }, d = dayOf(z.key);
  if (d) d.t.forEach((t, i) => { const s = toMin(t) * 60; if (S.n.next && hitAt(s)) once('a' + i, P[i].n, L('Le temps de la prière est entré', 'The prayer time has begun') + ` (${t}).` + (d.j[i] ? ` Jamaʿa ${d.j[i]}.` : '')); if (S.n.before && hitAt(s - S.n.min * 60)) once('b' + i, `${P[i].n} ${L('dans', 'in')} ${S.n.min} min`, L('Prépare-toi pour la prière.', 'Get ready for prayer.')); });
  const l = zoneNow(''); if (S.n.learn && toMin(S.n.at) === Math.floor(l.sec / 60)) once('l', 'Salah Guide', L('C’est le moment de ton apprentissage.', 'Time for your lesson.'));
}

/* ───────── Démarrage ───────── */
setInterval(() => { tick(); alarms(); }, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); refreshMosque(); if (route().p === 'guide') wakeOn(); } });
setInterval(refreshMosque, 30 * 6e4); addEventListener('online', () => refreshMosque());
render(); if (route().p === 'guide') wakeOn(); refreshMosque(); // au rechargement, la voix attend un toucher
(async () => {
  try { MAN = await (await fetch('audio/index.json')).json(); } catch {}
  try { const ks = await idb(s => s.getAllKeys()); for (const k of ks) own[k] = URL.createObjectURL(await idb(s => s.get(k))); } catch {}
  if (Object.keys(MAN).length + Object.keys(own).length) render(true);
})();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

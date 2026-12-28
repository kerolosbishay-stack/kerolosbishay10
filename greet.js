// KERO: New Year greeting popup. Messages are readable only by the platform owner (see Firestore rules).
const cfg = window.KERO_FIREBASE || {}, stub = window.KERO_GREET_STUB;
const UNTIL = Date.parse('2027-01-20T23:59:59+02:00'); // the popup stops showing after this date
const SEEN = 'kero-greet-2027-';

const CSS = `
.gr{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,.82)}
.gr-card{position:relative;width:min(420px,100%);max-height:calc(100dvh - 32px);overflow:auto;box-sizing:border-box;padding:22px 22px 24px;text-align:center;border-radius:24px;border:2px solid rgba(0,229,255,.55);background:radial-gradient(circle at 50% 18%,#06306e,#04215c 40%,#030b24);box-shadow:0 0 40px rgba(0,229,255,.35);color:#eaf6ff;font-family:'Poppins','KeroNaskh',sans-serif}
.gr-x{position:absolute;z-index:1;top:8px;left:12px;width:36px;height:36px;border:0;background:none;color:#9cc3e6;font-size:28px;cursor:pointer}
.gr-tree{display:block;width:min(100%,300px,34dvh);height:auto;margin:0 auto;-webkit-mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent),linear-gradient(transparent,#000 5%,#000 93%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent),linear-gradient(transparent,#000 5%,#000 93%,transparent);mask-composite:intersect}
.gr h2{margin:8px 0 0;font:800 2.3rem/1.1 'Poppins','KeroNaskh',sans-serif;color:#fff;letter-spacing:1px;text-shadow:0 0 16px #00e5ff}
.gr-c{font:600 1.45rem/1.2 'Poppins','KeroNaskh',sans-serif;color:#1be4ff;letter-spacing:2px;text-shadow:0 0 14px rgba(0,229,255,.8)}
.gr p.gr-ar{font-size:1.9rem;line-height:1.7;margin:4px 0;text-shadow:0 0 14px rgba(0,229,255,.55)}
.gr p.gr-tag{margin:12px 0 0;font-size:1rem;color:#bfe6ff}
.gr p{margin:6px 0;font-size:1.15rem;line-height:1.8}
.gr-pen{display:inline-flex;align-items:center;gap:8px;margin-top:8px;padding:8px 20px;border-radius:999px;border:1px solid #00e5ff;background:none;color:#00e5ff;font:inherit;cursor:pointer}
.gr textarea{width:100%;box-sizing:border-box;margin-top:10px;padding:12px;min-height:96px;resize:vertical;border-radius:14px;border:1px solid rgba(0,229,255,.5);background:#02102e;color:#eaf6ff;font:inherit;font-size:1rem}
.gr-note{font-size:.85rem!important;color:#9cc3e6}
.gr-main{margin-top:12px;width:100%;padding:11px;border:0;border-radius:999px;background:#00e5ff;color:#030b24;font:inherit;font-size:1.1rem;cursor:pointer}
.gr-main:disabled{opacity:.6}
.gr [hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){.gr-tree .l{animation:none}}
`;

const TREE = `<img class="gr-tree" src="tree.webp" width="720" height="837" alt="شجرة كريسماس من حلقات البنزين فوقها لوجو KERO">`;

const PEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>';

let box = null;
function show(user, send) {
  let seen = false;
  try { seen = localStorage.getItem(SEEN + user.uid); } catch (e) {}
  if (box || seen || Date.now() > UNTIL) return;
  if (!document.getElementById('grCss')) {
    const st = document.createElement('style'); st.id = 'grCss'; st.textContent = CSS; document.head.appendChild(st);
  }
  box = document.createElement('div'); box.className = 'gr'; box.dir = 'rtl';
  box.innerHTML = `<div class="gr-card" role="dialog" aria-modal="true" aria-labelledby="grT">
<button type="button" class="gr-x" aria-label="إغلاق">×</button>${TREE}
<h2 id="grT" dir="ltr">MERRY</h2><div class="gr-c" dir="ltr">CHRISTMAS 2027</div>
<p class="gr-ar">كل سنة وإنتم طيبين</p>
<button type="button" class="gr-pen">${PEN} اكتب رسالة</button>
<form hidden><textarea maxlength="500" aria-label="رسالتك" placeholder="اكتب رسالتك هنا..."></textarea>
<p class="gr-note">رسالتك هتوصل لصاحب المنصة بس، ومعاها اسمك وإيميلك.</p>
<button type="submit" class="gr-main">إرسال</button></form>
<p class="gr-msg" role="status"></p>
<button type="button" class="gr-main gr-go">ادخل المنصة</button>
<p class="gr-tag">#كل_حاجة_بتبدأ_بذرة</p></div>`;
  document.body.appendChild(box);
  const q = s => box.querySelector(s), form = q('form'), msg = q('.gr-msg');
  const close = () => {
    try { localStorage.setItem(SEEN + user.uid, '1'); } catch (e) {}
    remove();
  };
  q('.gr-x').onclick = q('.gr-go').onclick = close;
  box.onkeydown = e => { if (e.key === 'Escape') close(); };
  q('.gr-pen').onclick = () => { q('.gr-pen').hidden = q('.gr-go').hidden = true; form.hidden = false; q('textarea').focus(); };
  form.onsubmit = async e => {
    e.preventDefault();
    const text = q('textarea').value.trim(), btn = form.querySelector('button');
    if (!text) { msg.textContent = 'اكتب حاجة الأول'; return; }
    btn.disabled = true; msg.textContent = 'بنبعت...';
    try {
      await send(user, text);
      form.hidden = true; q('.gr-go').hidden = false; msg.textContent = 'رسالتك وصلت، شكراً ليك';
    } catch (err) { btn.disabled = false; msg.textContent = 'الرسالة ما اتبعتتش، جرّب تاني'; }
  };
  q('.gr-x').focus();
}
function remove() { if (box) { box.remove(); box = null; } }

(async () => {
  if (stub) { stub.onAuth(u => u ? show(u, stub.send) : remove()); return; }
  if (!cfg.apiKey) return;
  const b = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const [A, B] = await Promise.all([import(b + 'firebase-app.js'), import(b + 'firebase-auth.js')]);
  const app = A.initializeApp(cfg), auth = B.getAuth(app);
  const send = async (u, text) => {
    const F = await import(b + 'firebase-firestore.js');
    const write = F.setDoc(F.doc(F.getFirestore(app), 'greetings', u.uid), {
      name: (u.displayName || '').slice(0, 80), email: u.email || '', text, at: F.serverTimestamp()
    });
    // Firestore waits forever when offline or not set up, so give up after 12 seconds
    await Promise.race([write, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 12000))]);
  };
  B.onAuthStateChanged(auth, u => u ? show(u, send) : remove());
})();

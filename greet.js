// KERO: New Year greeting popup. Messages are readable only by the platform owner (see Firestore rules).
const cfg = window.KERO_FIREBASE || {}, stub = window.KERO_GREET_STUB;
const UNTIL = Date.parse('2027-01-20T23:59:59+02:00'); // the popup stops showing after this date
const SEEN = 'kero-greet-2027-';

const CSS = `
.gr{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,.82)}
.gr-card{position:relative;width:min(420px,100%);max-height:calc(100dvh - 32px);overflow:auto;box-sizing:border-box;padding:22px 22px 24px;text-align:center;border-radius:24px;border:2px solid rgba(0,229,255,.55);background:radial-gradient(circle at 50% 18%,#06306e,#04215c 40%,#030b24);box-shadow:0 0 40px rgba(0,229,255,.35);color:#eaf6ff;font-family:'KeroNaskh','Segoe UI',Tahoma,sans-serif}
.gr-x{position:absolute;top:8px;left:12px;width:36px;height:36px;border:0;background:none;color:#9cc3e6;font-size:28px;cursor:pointer}
.gr-tree{width:150px;height:auto;display:block;margin:0 auto}
.gr-tree .l{animation:grL 1.4s ease-in-out infinite}.gr-tree .l:nth-of-type(2n){animation-delay:.7s}
@keyframes grL{50%{opacity:.3}}
.gr h2{margin:8px 0 0;font:700 1.75rem/1.3 'Poppins','Segoe UI',sans-serif;color:#eaf6ff;text-shadow:0 0 16px #00e5ff}
.gr-y{font:700 2.4rem/1.2 'Poppins','Segoe UI',sans-serif;color:#E09F1F;letter-spacing:4px}
.gr p{margin:6px 0;font-size:1.15rem;line-height:1.8}
.gr-pen{display:inline-flex;align-items:center;gap:8px;margin-top:8px;padding:8px 20px;border-radius:999px;border:1px solid #00e5ff;background:none;color:#00e5ff;font:inherit;cursor:pointer}
.gr textarea{width:100%;box-sizing:border-box;margin-top:10px;padding:12px;min-height:96px;resize:vertical;border-radius:14px;border:1px solid rgba(0,229,255,.5);background:#02102e;color:#eaf6ff;font:inherit;font-size:1rem}
.gr-note{font-size:.85rem!important;color:#9cc3e6}
.gr-main{margin-top:12px;width:100%;padding:11px;border:0;border-radius:999px;background:#00e5ff;color:#030b24;font:inherit;font-size:1.1rem;cursor:pointer}
.gr-main:disabled{opacity:.6}
.gr [hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){.gr-tree .l{animation:none}}
`;

const TREE = `<svg class="gr-tree" viewBox="0 0 160 176" role="img" aria-label="شجرة الكريسماس">
<path fill="#E09F1F" d="M80 2l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z"/>
<path fill="#0f8f5f" d="M80 28l34 44H46z"/><path fill="#12a56d" d="M80 52l46 54H34z"/><path fill="#15b877" d="M80 82l60 66H20z"/>
<rect x="68" y="148" width="24" height="24" rx="3" fill="#8a5a2b"/>
<g><circle class="l" cx="72" cy="60" r="5" fill="#ff6b6b"/><circle class="l" cx="96" cy="68" r="5" fill="#00e5ff"/><circle class="l" cx="62" cy="96" r="5" fill="#E09F1F"/><circle class="l" cx="94" cy="100" r="5" fill="#ff6b6b"/><circle class="l" cx="48" cy="134" r="5" fill="#00e5ff"/><circle class="l" cx="82" cy="128" r="5" fill="#eaf6ff"/><circle class="l" cx="114" cy="136" r="5" fill="#E09F1F"/></g></svg>`;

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
<h2 id="grT" dir="ltr">Merry Christmas</h2><div class="gr-y">2027</div>
<p>كل سنة وأنت طيب، وسنة جديدة كلها نجاح وفرح</p>
<button type="button" class="gr-pen">${PEN} اكتب رسالة</button>
<form hidden><textarea maxlength="500" aria-label="رسالتك" placeholder="اكتب رسالتك هنا..."></textarea>
<p class="gr-note">رسالتك هتوصل لصاحب المنصة بس، ومعاها اسمك وإيميلك.</p>
<button type="submit" class="gr-main">إرسال</button></form>
<p class="gr-msg" role="status"></p>
<button type="button" class="gr-main gr-go">ادخل المنصة</button></div>`;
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

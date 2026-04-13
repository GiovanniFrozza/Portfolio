(function () {
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, pts = [], mouse = { x: -9999, y: -9999 };
  const N = 110;

  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  function rnd(a, b) { return Math.random() * (b - a) + a; }
  function make() {
    return { x: rnd(0,W), y: rnd(0,H), vx: rnd(-.25,.25), vy: rnd(-.25,.25), r: rnd(.8,2.2), a: rnd(.15,.55), c: Math.random() > .6 ? '0,212,255' : '57,255,20' };
  }
  function init() { pts = []; for (let i = 0; i < N; i++) pts.push(make()); }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach((p, i) => {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.sqrt(dx*dx+dy*dy);
      if (d < 90) { p.vx += dx/d*.25; p.vy += dy/d*.25; }
      p.vx *= .99; p.vy *= .99;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(${p.c},${p.a})`; ctx.fill();
      for (let j = i+1; j < pts.length; j++) {
        const q = pts[j], dd = Math.hypot(p.x-q.x, p.y-q.y);
        if (dd < 110) {
          ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y);
          ctx.strokeStyle = `rgba(${p.c},${(1-dd/110)*.12})`; ctx.lineWidth = .5; ctx.stroke();
        }
      }
    });
    requestAnimationFrame(draw);
  }
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('resize', () => { resize(); init(); });
  resize(); init(); draw();
})();

const nav = document.getElementById('nav');
window.addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40));

document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('nav-menu').classList.toggle('open');
});
document.querySelectorAll('.nav-menu a').forEach(a => {
  a.addEventListener('click', () => document.getElementById('nav-menu').classList.remove('open'));
});

const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  let cur = '';
  sections.forEach(s => { if (scrollY >= s.offsetTop - 120) cur = s.id; });
  document.querySelectorAll('.nav-menu a').forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + cur ? 'var(--white)' : '';
  });
});

function handleForm(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  btn.querySelector('span').textContent = currentLang === 'pt' ? 'Enviando…' : 'Sending…';
  btn.disabled = true;

  fetch('https://formspree.io/f/xwvakvne', {
    method: 'POST',
    body: new FormData(form),
    headers: { 'Accept': 'application/json' }
  })
  .then(res => {
    btn.style.display = 'none';
    const ok = document.getElementById('form-ok');
    if (res.ok) {
      ok.textContent = LANG[currentLang]['contact.f.success'];
      ok.style.color = '#39ff14';
      ok.style.borderColor = 'rgba(57,255,20,.2)';
      ok.style.background = 'rgba(57,255,20,.05)';
      form.reset();
    } else {
      const msg = currentLang === 'pt'
        ? '✗ Erro ao enviar. Tente me chamar no <a href="https://wa.me/5551996977727" target="_blank" style="color:#25d366;text-decoration:underline;">WhatsApp</a>.'
        : '✗ Failed to send. Try reaching me on <a href="https://wa.me/5551996977727" target="_blank" style="color:#25d366;text-decoration:underline;">WhatsApp</a>.';
      ok.innerHTML = msg;
      ok.style.color = '#ff4444';
      ok.style.borderColor = 'rgba(255,68,68,.2)';
      ok.style.background = 'rgba(255,68,68,.05)';
      btn.style.display = '';
      btn.disabled = false;
    }
    ok.style.display = 'block';
  })
  .catch(() => {
    btn.style.display = '';
    btn.disabled = false;
    btn.querySelector('span').textContent = LANG[currentLang]['contact.f.send'];
    const ok = document.getElementById('form-ok');
    const msg = currentLang === 'pt'
      ? '✗ Sem conexão. Tente me chamar no <a href="https://wa.me/5551996977727" target="_blank" style="color:#25d366;text-decoration:underline;">WhatsApp</a>.'
      : '✗ No connection. Try reaching me on <a href="https://wa.me/5551996977727" target="_blank" style="color:#25d366;text-decoration:underline;">WhatsApp</a>.';
    ok.innerHTML = msg;
    ok.style.color = '#ff4444';
    ok.style.borderColor = 'rgba(255,68,68,.2)';
    ok.style.background = 'rgba(255,68,68,.05)';
    ok.style.display = 'block';
  });
}

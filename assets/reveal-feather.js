(()=>{
const reveal = document.querySelector('#centerReveal');
const hero = document.querySelector('#hero');

if (reveal && hero) {
  let frame = 0;
  const clamp = (value) => Math.min(1, Math.max(0, value));

  const update = () => {
    frame = 0;
    const range = Math.max(1, hero.offsetHeight - window.innerHeight);
    const pageProgress = clamp(window.scrollY / range);
    const q = clamp((pageProgress - .475) / .47);
    const radius = Math.hypot(reveal.clientWidth, reveal.clientHeight) / 2;
    const edge = Math.min(48, radius * .05);
    const r = (radius + edge + 2) * (.35 * q + .65 * q*q*(3-2*q));
    reveal.style.setProperty('--outer', r + 'px');
    reveal.style.setProperty('--inner', (r - Math.min(edge, r * .46)) + 'px');
    reveal.style.opacity = q ? '1' : '0';
    reveal.style.setProperty('--blur', Math.min(edge, r*.46) + 'px');
    reveal.style.setProperty('--rim', Math.sin(q*Math.PI));
    reveal.inert = pageProgress < .76;
    reveal.style.pointerEvents = reveal.inert ? 'none' : 'auto';
    reveal.setAttribute('aria-hidden', String(reveal.inert));
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  schedule();
}

})();
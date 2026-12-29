'use strict';
(() => {
  const $ = q => document.querySelector(q);
  const menu = $('#menu');
  function toggle(on) {
    $('#nav').classList.toggle('open', on);
    menu.setAttribute('aria-expanded', String(on));
  }
  menu.onclick = () => toggle(!$('#nav').classList.contains('open'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) toggle(false); });
})();

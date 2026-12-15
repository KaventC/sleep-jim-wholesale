(() => {
  'use strict';
  const contactEmail = document.querySelector('.contact-email').getAttribute('href').slice('mailto:'.length);
  const photos = [
    ['canyon','In-car setup','The sleep jim mattress inside a Model Y with the hatch open against sandstone cliffs'],
    ['cabin','Sleeping surface','An angled view of the mattress extending toward the front seats'],
    ['trail','At the trailhead','Model Y parked beside canyon walls with the bed set up'],
    ['profile','Leveling profile','Side profile of the stepped underside and flat sleeping surface'],
    ['model-y-side','Side view','The mattress resting on the folded rear seats'],
    ['model-y-rear','Rear view','The mattress between the rear wheel arches'],
    ['surface','Fabric detail','Fingers resting on the fabric cover'],
    ['materials-en','Five-layer construction','Soft-touch fabric and 25D foam over two layers of TPU-laminated pongee joined by TPU support straps'],
    ['pump-detail','Built-in air pump','The pump and cigarette lighter plug inside the sidewall'],
    ['frunk-storage','Front trunk storage','The packed bag in a front trunk'],
    ['carry-bag','Carry bag','The sleep jim carry bag with handles in a storage compartment']
  ].map(([file,caption,alt]) => ({src:'assets/'+file+'.webp', caption, alt}));
  const count = (index,total) => [index+1,total].map(n=>String(n).padStart(2,'0')).join(' / ');

  const hero = document.querySelector('.hero-photo');
  const fieldPhotos = photos.slice(0,3);
  function changeScene(step) {
    const index = (Number(hero.dataset.photo) + step + fieldPhotos.length) % fieldPhotos.length;
    const photo = fieldPhotos[index];
    hero.dataset.photo = index;
    hero.setAttribute('aria-label','View photo: '+photo.caption);
    const img = hero.querySelector('img');
    img.src = photo.src;
    img.alt = photo.alt;
    document.querySelector('#hero-count').textContent = count(index,fieldPhotos.length);
  }
  document.querySelector('#hero-prev').addEventListener('click',()=>changeScene(-1));
  document.querySelector('#hero-next').addEventListener('click',()=>changeScene(1));

  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  const closeMenu = () => { menu.setAttribute('aria-expanded','false'); nav.classList.remove('is-open'); };
  menu.addEventListener('click', () => {
    const expanded = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded',String(expanded)); nav.classList.toggle('is-open',expanded);
  });
  nav.addEventListener('click',event => { if(event.target.closest('a')) closeMenu(); });
  document.addEventListener('click',event => { if(!event.target.closest('.site-header')) closeMenu(); });
  document.addEventListener('keydown',event => { if(event.key === 'Escape') closeMenu(); });
  window.matchMedia('(min-width: 651px)').addEventListener('change',closeMenu);

  const photoDialog = document.querySelector('#photo-dialog');
  let photoIndex = 0;
  function updatePhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    const photo = photos[photoIndex];
    const img = document.querySelector('#lightbox-image'); img.src = photo.src; img.alt = photo.alt;
    document.querySelector('#lightbox-caption').textContent = photo.caption;
    document.querySelector('#lightbox-count').textContent = count(photoIndex,photos.length);
  }
  document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
    updatePhoto(Number(button.dataset.photo)); photoDialog.showModal();
  }));
  document.querySelector('#photo-prev').addEventListener('click',() => updatePhoto(photoIndex-1));
  document.querySelector('#photo-next').addEventListener('click',() => updatePhoto(photoIndex+1));
  photoDialog.addEventListener('keydown',event => {
    if(event.key === 'ArrowLeft') { event.preventDefault(); updatePhoto(photoIndex-1); }
    if(event.key === 'ArrowRight') { event.preventDefault(); updatePhoto(photoIndex+1); }
  });
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click',() => dialog.close());
    dialog.addEventListener('click',event => { if(event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if(event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    }});
    dialog.addEventListener('close',() => { document.body.style.overflow = ''; });
  });
  const dialogsObserver = new MutationObserver(() => { document.body.style.overflow = [...document.querySelectorAll('dialog')].some(x => x.open) ? 'hidden' : ''; });
  document.querySelectorAll('dialog').forEach(x=>dialogsObserver.observe(x,{attributes:true,attributeFilter:['open']}));

  const form = document.querySelector('#inquiry-form');
  const inquiryDialog = document.querySelector('#inquiry-dialog');
  const status = document.querySelector('#inquiry-status');
  let currentInquiry = '';
  form.addEventListener('submit',event => {
    event.preventDefault();
    if(!form.reportValidity()) return;
    const data = new FormData(form);
    const field = key => String(data.get(key)||'').trim();
    const subject = `sleep jim — ${field('interest')} — ${field('company')}`;
    const body = [
      'Hello sleep jim,','',
      `I’m interested in ${field('interest').toLowerCase()} for your Model Y 2-Meter Leveling Mattress.`, '',
      `Name: ${field('name')}`,`Email: ${field('email')}`,`Company / store: ${field('company')}`,
      `Website: ${field('website')||'Not provided'}`,`Estimated quantity: ${field('quantity')}`,
      '', 'Model Y versions, delivery destination and other requirements:',field('message')||'Please share the available product and wholesale information.',
      '', `Best regards,`,field('name')
    ].join('\n');
    currentInquiry = `To: ${contactEmail}\nSubject: ${subject}\n\n${body}`;
    document.querySelector('#inquiry-preview').textContent = currentInquiry;
    document.querySelector('#email-draft').href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'No message has been sent yet.';
    inquiryDialog.showModal();
  });
  document.querySelector('#email-draft').addEventListener('click',() => {
    status.textContent = 'Send the draft from your email app. If it did not open, copy or download your inquiry and email it to '+contactEmail+'.';
  });
  document.querySelector('#copy-inquiry').addEventListener('click',async () => {
    try { await navigator.clipboard.writeText(currentInquiry); status.textContent = 'Inquiry copied. Paste it into an email to '+contactEmail+'.'; }
    catch {
      const range = document.createRange();range.selectNodeContents(document.querySelector('#inquiry-preview'));
      const selection = window.getSelection();selection.removeAllRanges();selection.addRange(range);
      status.textContent = 'Select and copy the inquiry above, or use Download inquiry.';
    }
  });
  document.querySelector('#download-inquiry').addEventListener('click',() => {
    const url = URL.createObjectURL(new Blob([currentInquiry],{type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');link.href = url;link.download = 'sleep-jim-wholesale-inquiry.txt';
    document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
    status.textContent = 'Inquiry downloaded. Email it to '+contactEmail+' when you’re ready.';
  });
})();

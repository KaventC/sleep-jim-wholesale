(() => {
  'use strict';
  const contactEmail = 'kaventchou@gmail.com';
  const photos = [
    {src:'assets/model-y-rear.webp',caption:'In-car setup — a space for two.',alt:'sleep jim two-person mattress viewed through the open Model Y trunk'},
    {src:'assets/model-y-side.webp',caption:'A closer look at the sleeping surface.',alt:'Side view of the mattress over the folded rear seats'},
    {src:'assets/frunk-storage.webp',caption:'Packed away — shown in the front trunk.',alt:'Packed sleep jim mattress bag in a vehicle front trunk'},
    {src:'assets/carry-bag.webp',caption:'Together in one carry bag.',alt:'sleep jim branded carry bag with handles in a vehicle storage compartment'},
    {src:'assets/pump-detail.webp',caption:'An integrated pump design.',alt:'Close-up of the mattress pump and sidewall compartment'}
  ];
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
    document.querySelector('#lightbox-count').textContent = `${String(photoIndex+1).padStart(2,'0')} / 05`;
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
      `I’m interested in ${field('interest').toLowerCase()} for your Model Y two-person mattress.`, '',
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

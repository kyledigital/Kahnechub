// Keep the existing lead fields and use one plain-language choice for both.
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#contactForm');
  const service = form.elements.service;
  const project = form.elements.project_type;
  const message = form.elements.message;
  const undecided = 'Not sure yet';
  const incoming = new URLSearchParams(location.search);
  // Bookmarks for the original Content Shoot listing should select the same project.
  const legacyCapture = service.value === 'Content Shoot';
  const source = legacyCapture ? 'Creative & Digital Projects' : service.value;
  const type = legacyCapture ? 'Content Capture' : (incoming.get('project_type') || '').trim().slice(0, 160);
  const matching = [...project.options].find(option =>
    option.value === (type || source) && (source === undecided || option.dataset.service === source)
  );

  if (matching) {
    project.value = matching.value;
  } else if (type === undecided) {
    project.value = undecided;
  } else if (type || source !== undecided) {
    // Keep specific historic links, e.g. a Google Ads audit with "Need advice first".
    const genericType = ['', 'Need advice first', 'Project based work', 'Monthly support'].includes(type);
    const label = genericType && source !== undecided ? source : type;
    const shortNames = new Map([
      ['Creative Strategy & Concept Development', 'Creative strategy'],
      ['Website Design & Development', 'Website design and build'],
      ['Social Media Content Support', 'Social media support']
    ]);
    const title = shortNames.get(label) || label;
    const known = [...project.options].find(option =>
      option.label === title && option.dataset.service === source
    );
    const incomingOption = known || new Option(title, type);
    if (known) {
      incomingOption.value = type;
    } else {
      incomingOption.dataset.service = source;
      project.add(incomingOption, 1);
    }
    incomingOption.selected = true;
  }

  const prompts = new Map([
    ['Web game development', 'Who will play your game, and what will they do?'],
    ['Website or landing page', 'What should visitors do on your site?'],
    ['Website Design & Development', 'What do you offer, and what should visitors do on your site?'],
    ['Existing Website Review', 'Share the site address and where visitors seem to get stuck.'],
    ['Content Capture', 'What would you like me to capture, and where will you use the photos or videos?'],
    ['Graphics and video', 'What are you promoting, and where will people see it?'],
    ['AI video & animation', 'What should viewers understand by the end of the film?'],
    ['Social media management', 'Which channels do you use, and what would you like help with?'],
    ['Ongoing Marketing Support', 'What takes up most of your marketing time each month?'],
    ['Paid Advertising & Strategy', 'What are you advertising, and what counts as a good lead for you?'],
    ['Custom AI tool', 'Which task takes up your time? Walk me through how you do it now.'],
    ['Creative Strategy & Concept Development', 'Who are you trying to reach, and what do you want them to remember?'],
    ['Creative & Digital Projects', 'What would you like to make, and who is it for?'],
    ['Strategy Session', 'What decision would you like to make by the end of the session?'],
    ['Strategy Call', 'What decision would you like to make by the end of the session?'],
    ['Presentation Deck Design', 'Who will see your presentation, and what should they take away?']
  ]);

  function syncChoice() {
    const option = project.selectedOptions[0];
    service.value = option.dataset.service || undecided;
    message.placeholder = prompts.get(project.value) || prompts.get(service.value) || 'What are you working on?';
  }

  // Leave space for the visitor's own words. Never replace an edited draft.
  if (message.value === message.dataset.servicePrefill) {
    message.value = '';
    message.removeAttribute('aria-invalid');
    delete message.dataset.servicePrefill;
  }
  project.disabled = false;
  project.parentElement.hidden = false;
  document.querySelector('#service-fallback').hidden = true;
  syncChoice();
  project.addEventListener('change', syncChoice);
  form.addEventListener('reset', () => queueMicrotask(syncChoice));
  window.addEventListener('pageshow', syncChoice);
  // Return to this form without reloading the page or losing a draft.
  document.querySelectorAll('a[href="contact.html#contact"][aria-current="page"]').forEach(link => {
    link.href = '#contact';
  });

  // Show recoverable errors next to their fields, alongside native validation.
  for (const field of form.querySelectorAll('[required]')) {
    const error = document.createElement('span');
    error.id = field.id + '-error';
    error.className = 'enquiry-error';
    error.hidden = true;
    field.after(error);
    field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), error.id].filter(Boolean).join(' '));
    const help = {
      name: 'Enter your name.',
      email: 'Enter a valid email address.',
      message: 'Add a few words about your project.'
    }[field.name];
    function update(show) {
      if (field.type !== 'email') {
        field.setCustomValidity(field.value && !field.value.trim() ? help : '');
      }
      error.hidden = field.validity.valid || !show;
      error.textContent = error.hidden ? '' : help;
      field.setAttribute('aria-invalid', String(!error.hidden));
    }
    field.addEventListener('invalid', () => update(true));
    field.addEventListener('blur', () => update(true));
    field.addEventListener('input', () => update(!error.hidden && field.matches(':user-invalid')));
    form.addEventListener('reset', () => {
      field.setCustomValidity('');
      error.hidden = true;
    });
  }
});

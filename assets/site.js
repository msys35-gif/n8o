(function () {
  const path = window.location.pathname;
  let currentLanguage = path.startsWith('/ru') ? 'ru' : 'en';

  try {
    if (path === '/' && localStorage.getItem('lang') === 'ru') currentLanguage = 'ru';
    localStorage.setItem('lang', currentLanguage);
  } catch (error) {}

  function applyLanguage() {
    document.documentElement.lang = currentLanguage;
    document.querySelectorAll('[data-en][data-ru]').forEach(function (element) {
      element.textContent = element.getAttribute('data-' + currentLanguage);
    });
    document.querySelectorAll('[data-placeholder-en][data-placeholder-ru]').forEach(function (element) {
      element.placeholder = element.getAttribute('data-placeholder-' + currentLanguage);
    });
    const languageButton = document.getElementById('language-toggle');
    if (languageButton) languageButton.textContent = currentLanguage === 'en' ? 'RU / CIS' : 'EN / GCC';
  }

  window.toggleLanguage = function () {
    const nextLanguage = currentLanguage === 'en' ? 'ru' : 'en';
    try { localStorage.setItem('lang', nextLanguage); } catch (error) {}
    window.location.assign(nextLanguage === 'ru' ? '/ru/' : '/bh/');
  };

  function renderProjects(projects) {
    const grid = document.getElementById('project-grid');
    if (!grid) return;
    if (!Array.isArray(projects) || projects.length === 0) {
      grid.innerHTML = '<div class="empty-state">' + (currentLanguage === 'ru' ? 'Проекты скоро появятся.' : 'Project records are being prepared.') + '</div>';
      return;
    }
    grid.innerHTML = projects.map(function (project) {
      const title = project.title && project.title[currentLanguage] ? project.title[currentLanguage] : '';
      const description = project.desc && project.desc[currentLanguage] ? project.desc[currentLanguage] : '';
      const tags = Array.isArray(project.tags) ? project.tags.join(' · ') : '';
      return '<article class="project-card reveal">' +
        '<img src="' + escapeHtml(project.image) + '" alt="' + escapeHtml(title) + '" loading="lazy" width="900" height="620">' +
        '<div class="project-body"><div class="project-tags">' + escapeHtml(tags) + '</div>' +
        '<h3>' + escapeHtml(title) + '</h3><p>' + escapeHtml(description) + '</p></div></article>';
    }).join('');
    observeReveals();
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>'"]/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character];
    });
  }

  function observeReveals() {
    const elements = document.querySelectorAll('.reveal:not(.visible)');
    if (!('IntersectionObserver' in window)) {
      elements.forEach(function (element) { element.classList.add('visible'); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    elements.forEach(function (element) { observer.observe(element); });
  }

  function initializeForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const button = document.getElementById('submit-button');
      const status = document.getElementById('form-status');
      const formData = new FormData(form);
      button.disabled = true;
      button.textContent = currentLanguage === 'ru' ? 'Отправка…' : 'Transmitting…';
      status.textContent = '';
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString()
      }).then(function (response) {
        if (!response.ok) throw new Error('Submission failed');
        form.reset();
        status.textContent = currentLanguage === 'ru' ? 'Запрос получен. Скоро свяжемся с вами.' : 'Request received. We will respond shortly.';
      }).catch(function () {
        status.textContent = currentLanguage === 'ru' ? 'Не удалось отправить. Напишите на msys35@gmail.com.' : 'Transmission failed. Email msys35@gmail.com directly.';
      }).finally(function () {
        button.disabled = false;
        button.textContent = currentLanguage === 'ru' ? 'Отправить запрос' : 'Send project brief';
      });
    });
  }

  applyLanguage();
  observeReveals();
  initializeForm();
  fetch('/data/projects.json', { cache: 'no-cache' })
    .then(function (response) {
      if (!response.ok) throw new Error('Project data unavailable');
      return response.json();
    })
    .then(renderProjects)
    .catch(function () { renderProjects([]); });
})();

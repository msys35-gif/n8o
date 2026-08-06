(function () {
  'use strict';

  var root = document.documentElement;
  var header = document.querySelector('[data-header]');
  var languageToggle = document.getElementById('language-toggle');
  var menuToggle = document.querySelector('.menu-toggle');
  var navPanel = document.getElementById('nav-panel');
  var projectGrid = document.getElementById('project-grid');
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var currentLanguage = 'en';
  var projects = [];

  var skillCopy = {
    architecture: {
      en: 'Aligns technical decisions, business outcomes and delivery constraints into one accountable system blueprint.',
      ru: 'Объединяет технические решения, бизнес-результаты и ограничения реализации в единую ответственную архитектуру.'
    },
    iot: {
      en: 'Connects sensors, field assets and operational data with resilient local and cloud-based decision systems.',
      ru: 'Связывает датчики, полевые активы и операционные данные с надежными локальными и облачными системами принятия решений.'
    },
    integration: {
      en: 'Creates interoperability across hardware, controls, enterprise software and legacy platforms without isolated silos.',
      ru: 'Обеспечивает совместимость оборудования, автоматики, корпоративного ПО и legacy-платформ без изолированных контуров.'
    },
    virtualization: {
      en: 'Builds scalable compute foundations with clear continuity, resource and lifecycle strategies.',
      ru: 'Создает масштабируемую вычислительную основу с понятной стратегией непрерывности, ресурсов и жизненного цикла.'
    },
    elv: {
      en: 'Integrates life-safety, access, surveillance, structured cabling and building controls into coordinated operations.',
      ru: 'Интегрирует системы жизнеобеспечения, доступа, видеонаблюдения, СКС и автоматику зданий в единый операционный контур.'
    },
    defense: {
      en: 'Applies resilience, encryption, local processing and ruggedized deployment thinking to demanding environments.',
      ru: 'Применяет отказоустойчивость, шифрование, локальную обработку и защищенное исполнение в сложных средах.'
    }
  };

  function getInitialLanguage() {
    var queryLanguage = new URLSearchParams(window.location.search).get('lang');
    if (queryLanguage === 'ru' || queryLanguage === 'en') return queryLanguage;
    var savedLanguage = window.localStorage.getItem('n8o-language');
    if (savedLanguage === 'ru' || savedLanguage === 'en') return savedLanguage;
    return 'en';
  }

  function updateLocalizedFields() {
    document.querySelectorAll('[data-placeholder-en]').forEach(function (field) {
      field.placeholder = field.getAttribute('data-placeholder-' + currentLanguage);
    });

    document.querySelectorAll('option[data-en]').forEach(function (option) {
      option.textContent = option.getAttribute('data-' + currentLanguage);
    });
  }

  function applyLanguage(language) {
    currentLanguage = language;
    root.lang = language;
    root.setAttribute('data-language', language);
    window.localStorage.setItem('n8o-language', language);
    languageToggle.setAttribute('aria-label', language === 'en' ? 'Переключить на русский' : 'Switch to English');
    document.title = language === 'ru' ? 'N8O | Стратегическая архитектура систем' : 'N8O | Strategic Systems Architecture';
    updateLocalizedFields();
    var activeSkill = document.querySelector('[data-skill].active');
    if (activeSkill) {
      document.getElementById('skill-detail').textContent = skillCopy[activeSkill.getAttribute('data-skill')][currentLanguage];
    }
    if (projects.length) renderProjects(projects, getActiveFilter());
  }

  function getActiveFilter() {
    var active = document.querySelector('[data-filter].active');
    return active ? active.getAttribute('data-filter') : 'all';
  }

  function projectMarkup(project) {
    var tags = project.tags.map(function (tag) {
      return '<span>' + escapeHtml(tag) + '</span>';
    }).join('');
    var kpis = project.kpis.map(function (kpi) {
      return '<div class="project-kpi"><strong>' + escapeHtml(kpi.value) + '</strong><span>' + escapeHtml(kpi.label[currentLanguage]) + '</span></div>';
    }).join('');

    return '<article class="project-card" data-category="' + escapeHtml(project.category) + '">' +
      '<div class="project-media"><img src="' + escapeHtml(project.image) + '" alt="' + escapeHtml(project.title[currentLanguage]) + '" loading="lazy" width="800" height="440"><span class="project-index">' + escapeHtml(project.index) + '</span></div>' +
      '<div class="project-body"><div class="project-tags">' + tags + '</div><h3>' + escapeHtml(project.title[currentLanguage]) + '</h3><p class="project-description">' + escapeHtml(project.desc[currentLanguage]) + '</p><div class="project-kpis">' + kpis + '</div></div>' +
      '</article>';
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[character];
    });
  }

  function updateFilterAvailability() {
    filterButtons.forEach(function (button) {
      var filter = button.getAttribute('data-filter');
      var count = filter === 'all' ? projects.length : projects.filter(function (project) { return project.category === filter; }).length;
      var countElement = button.querySelector('[data-count]');
      if (countElement) countElement.textContent = String(count).padStart(2, '0');
      button.hidden = filter !== 'all' && count === 0;
    });
  }

  function renderProjects(projectData, filter) {
    if (!projectGrid || !projectData.length) {
      if (projectGrid) projectGrid.innerHTML = '<div class="empty-state">' + (currentLanguage === 'ru' ? 'Проекты временно недоступны.' : 'Project data is temporarily unavailable.') + '</div>';
      return;
    }

    var visibleProjects = filter === 'all' ? projectData : projectData.filter(function (project) {
      return project.category === filter;
    });

    projectGrid.innerHTML = visibleProjects.length
      ? visibleProjects.map(projectMarkup).join('')
      : '<div class="empty-state">' + (currentLanguage === 'ru' ? 'В этой категории пока нет проектов.' : 'No projects are available in this category yet.') + '</div>';
  }

  function initializeFilters() {
    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        filterButtons.forEach(function (item) { item.classList.remove('active'); });
        button.classList.add('active');
        renderProjects(projects, button.getAttribute('data-filter'));
      });
    });
  }

  function initializeSkills() {
    var skillButtons = Array.prototype.slice.call(document.querySelectorAll('[data-skill]'));
    var detail = document.getElementById('skill-detail');
    skillButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var skill = button.getAttribute('data-skill');
        skillButtons.forEach(function (item) { item.classList.remove('active'); });
        button.classList.add('active');
        detail.textContent = skillCopy[skill][currentLanguage];
      });
    });
  }

  function initializeNavigation() {
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 14);
    }, { passive: true });

    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      navPanel.classList.toggle('open', !isOpen);
    });

    navPanel.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menuToggle.setAttribute('aria-expanded', 'false');
        navPanel.classList.remove('open');
      });
    });
  }

  function initializeReveals() {
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var reveals = document.querySelectorAll('.reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(function (element) { element.classList.add('visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });

    reveals.forEach(function (element, index) {
      element.style.transitionDelay = Math.min(index % 4, 3) * 70 + 'ms';
      observer.observe(element);
    });
  }

  function setFieldValidity(field, isValid) {
    field.setAttribute('aria-invalid', String(!isValid));
  }

  function initializeForm() {
    var form = document.getElementById('contact-form');
    var status = document.getElementById('form-status');
    var submitButton = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var requiredFields = Array.prototype.slice.call(form.querySelectorAll('[required]'));
      var isValid = true;

      requiredFields.forEach(function (field) {
        var fieldIsValid = field.checkValidity();
        setFieldValidity(field, fieldIsValid);
        if (!fieldIsValid) isValid = false;
      });

      if (!isValid) {
        status.className = 'form-status error';
        status.textContent = currentLanguage === 'ru' ? 'Проверьте обязательные поля и рабочий email.' : 'Please check the required fields and professional email.';
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      submitButton.disabled = true;
      status.className = 'form-status';
      status.textContent = currentLanguage === 'ru' ? 'Отправка защищенного запроса…' : 'Sending secure inquiry…';

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (response) {
        if (!response.ok) throw new Error('Submission failed');
        form.reset();
        updateLocalizedFields();
        status.className = 'form-status success';
        status.textContent = currentLanguage === 'ru' ? 'Запрос получен. Мы свяжемся с вами в ближайшее время.' : 'Inquiry received. We will respond shortly.';
      }).catch(function () {
        status.className = 'form-status error';
        status.textContent = currentLanguage === 'ru' ? 'Не удалось отправить. Напишите напрямую: muhamed@n8o.nu' : 'Could not send. Email muhamed@n8o.nu directly.';
      }).finally(function () {
        submitButton.disabled = false;
      });
    });

    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.hasAttribute('aria-invalid')) setFieldValidity(field, field.checkValidity());
      });
    });
  }

  languageToggle.addEventListener('click', function () {
    applyLanguage(currentLanguage === 'en' ? 'ru' : 'en');
  });

  document.getElementById('current-year').textContent = String(new Date().getFullYear());
  initializeNavigation();
  initializeFilters();
  initializeSkills();
  initializeReveals();
  initializeForm();
  applyLanguage(getInitialLanguage());

  fetch('/data/projects.json', { cache: 'no-cache' })
    .then(function (response) {
      if (!response.ok) throw new Error('Project data unavailable');
      return response.json();
    })
    .then(function (data) {
      projects = data;
      updateFilterAvailability();
      renderProjects(projects, 'all');
    })
    .catch(function () {
      projects = [];
      updateFilterAvailability();
      renderProjects([], 'all');
    });
})();

/* ==========================================================================
   Общий скрипт для сайта «3D-Лаборатория „Опыт“»
   Управляет светлой/тёмной и сезонной темами, анимациями,
   сезонными эффектами, localStorage и мобильным меню
   ========================================================================== */

(function () {
  // Ключи для хранения настроек в localStorage
  var STORAGE_KEYS = {
    theme: 'opyt_theme',
    season: 'opyt_season',
    animations: 'opyt_animations'
  };

  // Все допустимые классы сезонных тем на body
  var SEASON_CLASSES = [
    'theme-default',
    'theme-newyear',
    'theme-halloween',
    'theme-spring',
    'theme-summer',
    'theme-autumn'
  ];

  /**
   * Безопасное чтение из localStorage
   */
  function getStoredValue(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value !== null ? value : fallback;
    } catch (e) {
      return fallback;
    }
  }

  /**
   * Безопасная запись в localStorage
   */
  function setStoredValue(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      // Игнорируем ошибки доступа к localStorage (например, в приватном режиме)
    }
  }

  /**
   * Определяет сезонную тему автоматически по текущей дате:
   * - декабрь–январь -> Новый год
   * - октябрь -> Хэллоуин
   * - март (и весенние месяцы март–май) -> Весна
   * - июнь–август -> Лето
   * - сентябрь–ноябрь (кроме октября) -> Осень
   * - февраль -> Обычное
   */
  function getSeasonByDate() {
    var month = new Date().getMonth(); // 0 = январь, 11 = декабрь

    if (month === 11 || month === 0) {
      return 'newyear';
    }
    if (month === 9) {
      return 'halloween';
    }
    if (month >= 2 && month <= 4) {
      return 'spring';
    }
    if (month >= 5 && month <= 7) {
      return 'summer';
    }
    if (month === 8 || month === 10) {
      return 'autumn';
    }
    return 'default';
  }

  /**
   * Возвращает фактическую тему ('default', 'newyear', ...) с учётом режима 'auto'
   */
  function resolveSeason(seasonSetting) {
    if (!seasonSetting || seasonSetting === 'auto') {
      return getSeasonByDate();
    }
    if (SEASON_CLASSES.indexOf('theme-' + seasonSetting) !== -1) {
      return seasonSetting;
    }
    return 'default';
  }

  /**
   * Применяет светлую или тёмную тему ('light' | 'dark')
   */
  function applyTheme(theme) {
    var isDark = theme === 'dark';
    document.body.classList.toggle('dark', isDark);

    var themeButtons = document.querySelectorAll('[data-theme-choice]');
    themeButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-theme-choice') === theme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  /**
   * Создаёт или находит контейнер для сезонных фоновых эффектов
   */
  function getEffectsContainer() {
    var container = document.getElementById('seasonalEffects');
    if (!container) {
      container = document.createElement('div');
      container.id = 'seasonalEffects';
      container.className = 'seasonal-effects';
      container.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(container, document.body.firstChild);
    }
    return container;
  }

  /**
   * Программно заполняет контейнер сезонными эффектами
   */
  function renderSeasonalEffects(resolvedSeason) {
    var container = getEffectsContainer();
    container.innerHTML = '';

    // Если анимации выключены, эффекты не создаём
    if (document.body.classList.contains('no-animations')) {
      return;
    }

    var i;

    // 1. Новый год: 18 плавно падающих векторных снежинок в .snowflakes
    if (resolvedSeason === 'newyear') {
      var snowLayer = document.createElement('div');
      snowLayer.className = 'snowflakes';
      var snowSvg =
        '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M12 2v20M4.9 6l14.2 12M19.1 6L4.9 18"/>' +
        '</svg>';

      for (i = 0; i < 18; i++) {
        var flake = document.createElement('span');
        flake.className = 'snowflake';
        flake.innerHTML = snowSvg;
        var flakeSize = 12 + (i % 4) * 3;
        flake.style.width = flakeSize + 'px';
        flake.style.height = flakeSize + 'px';
        flake.style.left = ((i * 5.5 + (i % 3) * 2) % 98) + '%';
        flake.style.animationDuration = (7 + (i % 5) * 2.2) + 's';
        flake.style.animationDelay = (-1 * (i * 0.9)) + 's';
        snowLayer.appendChild(flake);
      }

      container.appendChild(snowLayer);
      return;
    }

    // 2. Хэллоуин: лёгкие SVG-силуэты летучих мышей и тыкв с покачиванием
    if (resolvedSeason === 'halloween') {
      var hLayer = document.createElement('div');
      hLayer.className = 'seasonal-layer';

      var batSvg =
        '<svg viewBox="0 0 64 32" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M32 14c-2-4-6-4-8 0-6-5-16-6-22 2 6 0 10 3 12 8 3-4 8-5 12-2 2 2 4 4 6 6 2-2 4-4 6-6 4-3 9-2 12 2 2-5 6-8 12-8-6-8-16-7-22-2-2-4-6-4-8 0z"/>' +
        '</svg>';

      var pumpkinSvg =
        '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M22 6h4v6h-4z"/>' +
        '<path d="M24 12c-10 0-18 6-18 15s8 15 18 15 18-6 18-15-8-15-18-15zm-7 11l3 5h-6l3-5zm14 0l3 5h-6l3-5zm-14 11c3 2 11 2 14 0l-2 3c-3 2-7 2-10 0l-2-3z"/>' +
        '</svg>';

      var items = [
        { top: '14%', left: '4%', size: 54, type: 'bat', delay: '0s' },
        { top: '26%', right: '5%', size: 50, type: 'bat', delay: '1.2s' },
        { top: '62%', left: '3%', size: 46, type: 'pumpkin', delay: '0.6s' },
        { top: '74%', right: '4%', size: 52, type: 'pumpkin', delay: '2s' },
        { top: '44%', left: '8%', size: 38, type: 'bat', delay: '2.7s' },
        { top: '12%', right: '14%', size: 36, type: 'bat', delay: '1.8s' }
      ];

      items.forEach(function (cfg) {
        var el = document.createElement('div');
        el.className = 'halloween-item';
        el.style.top = cfg.top;
        if (cfg.left) el.style.left = cfg.left;
        if (cfg.right) el.style.right = cfg.right;
        el.style.width = cfg.size + 'px';
        el.style.height = cfg.size + 'px';
        el.style.animationDelay = cfg.delay;
        el.innerHTML = cfg.type === 'bat' ? batSvg : pumpkinSvg;
        hLayer.appendChild(el);
      });

      container.appendChild(hLayer);
      return;
    }

    // 3. Весна: плавно кружащиеся лепестки
    if (resolvedSeason === 'spring') {
      var springLayer = document.createElement('div');
      springLayer.className = 'seasonal-layer';

      for (i = 0; i < 16; i++) {
        var petal = document.createElement('span');
        petal.className = 'spring-petal';
        petal.style.left = ((i * 6.3 + 2) % 97) + '%';
        petal.style.animationDuration = (8 + (i % 4) * 2.5) + 's';
        petal.style.animationDelay = (-1 * (i * 1.1)) + 's';
        springLayer.appendChild(petal);
      }

      container.appendChild(springLayer);
      return;
    }

    // 4. Лето: лёгкие мерцающие солнечные блики
    if (resolvedSeason === 'summer') {
      var summerLayer = document.createElement('div');
      summerLayer.className = 'seasonal-layer';

      for (i = 0; i < 16; i++) {
        var spark = document.createElement('span');
        spark.className = 'summer-spark';
        spark.style.left = ((i * 6.2 + 3) % 96) + '%';
        spark.style.top = ((i * 13 + 8) % 90) + '%';
        spark.style.animationDuration = (3 + (i % 4) * 1.1) + 's';
        spark.style.animationDelay = (i * 0.4) + 's';
        summerLayer.appendChild(spark);
      }

      container.appendChild(summerLayer);
      return;
    }

    // 5. Осень: плавно падающие векторные листья
    if (resolvedSeason === 'autumn') {
      var autumnLayer = document.createElement('div');
      autumnLayer.className = 'seasonal-layer';
      var leafSvg =
        '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M18 4c-6 0-11 4-12 11 7-1 12-5 12-11z"/>' +
        '<path d="M6 15l-2 5M6 15c3-3 6-6 10-9"/>' +
        '</svg>';

      for (i = 0; i < 15; i++) {
        var leaf = document.createElement('span');
        leaf.className = 'autumn-leaf';
        leaf.innerHTML = leafSvg;
        var leafSize = 16 + (i % 3) * 4;
        leaf.style.width = leafSize + 'px';
        leaf.style.height = leafSize + 'px';
        leaf.style.left = ((i * 6.6 + 2) % 96) + '%';
        leaf.style.animationDuration = (8.5 + (i % 5) * 2.1) + 's';
        leaf.style.animationDelay = (-1 * (i * 1.2)) + 's';
        autumnLayer.appendChild(leaf);
      }

      container.appendChild(autumnLayer);
    }
  }

  /**
   * Применяет сезонную тему ('auto' | 'default' | 'newyear' | ...)
   */
  function applySeason(seasonSetting) {
    var resolved = resolveSeason(seasonSetting);

    SEASON_CLASSES.forEach(function (cls) {
      document.body.classList.remove(cls);
    });
    document.body.classList.add('theme-' + resolved);

    var seasonSelect = document.getElementById('seasonSelect');
    if (seasonSelect) {
      seasonSelect.value = seasonSetting || 'auto';
    }

    renderSeasonalEffects(resolved);
  }

  /**
   * Применяет настройку анимаций ('on' или 'off')
   */
  function applyAnimations(state) {
    var enabled = state !== 'off';
    document.body.classList.toggle('no-animations', !enabled);

    var animCheckbox = document.getElementById('animationsToggle');
    var animLabel = document.getElementById('animationsStatusLabel');

    if (animCheckbox) {
      animCheckbox.checked = enabled;
    }
    if (animLabel) {
      animLabel.textContent = enabled ? 'Вкл' : 'Выкл';
    }

    // Обновляем сезонные эффекты в соответствии с состоянием анимаций
    var currentSeason = getStoredValue(STORAGE_KEYS.season, 'auto');
    renderSeasonalEffects(resolveSeason(currentSeason));
  }

  // Немедленно применяем сохранённые настройки при загрузке скрипта
  var initialTheme = getStoredValue(STORAGE_KEYS.theme, 'light');
  var initialAnimations = getStoredValue(STORAGE_KEYS.animations, 'on');
  var initialSeason = getStoredValue(STORAGE_KEYS.season, 'auto');

  document.body.classList.toggle('dark', initialTheme === 'dark');
  document.body.classList.toggle('no-animations', initialAnimations === 'off');
  applySeason(initialSeason);

  /**
   * Инициализация интерактивных элементов после построения DOM
   */
  document.addEventListener('DOMContentLoaded', function () {
    // Синхронизируем состояние всех элементов управления на текущей странице
    applyTheme(getStoredValue(STORAGE_KEYS.theme, 'light'));
    applyAnimations(getStoredValue(STORAGE_KEYS.animations, 'on'));
    applySeason(getStoredValue(STORAGE_KEYS.season, 'auto'));

    // ----------------------------------------------------------------------
    // 1. Мобильное меню (бургер)
    // ----------------------------------------------------------------------
    var burgerBtn = document.getElementById('burgerBtn');
    var navMenu = document.getElementById('navMenu');

    if (burgerBtn && navMenu) {
      function closeMenu() {
        navMenu.classList.remove('is-open');
        burgerBtn.classList.remove('is-open');
        burgerBtn.setAttribute('aria-expanded', 'false');
      }

      burgerBtn.addEventListener('click', function () {
        var willOpen = !navMenu.classList.contains('is-open');
        navMenu.classList.toggle('is-open', willOpen);
        burgerBtn.classList.toggle('is-open', willOpen);
        burgerBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });

      navMenu.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', closeMenu);
      });

      document.addEventListener('click', function (event) {
        if (!navMenu.contains(event.target) && !burgerBtn.contains(event.target)) {
          closeMenu();
        }
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          closeMenu();
        }
      });
    }

    // ----------------------------------------------------------------------
    // 2. Переключение светлой/тёмной темы на странице settings.html
    // ----------------------------------------------------------------------
    var themeButtons = document.querySelectorAll('[data-theme-choice]');
    themeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var chosenTheme = btn.getAttribute('data-theme-choice');
        setStoredValue(STORAGE_KEYS.theme, chosenTheme);
        applyTheme(chosenTheme);
      });
    });

    // ----------------------------------------------------------------------
    // 3. Выбор сезонной темы на странице settings.html
    // ----------------------------------------------------------------------
    var seasonSelect = document.getElementById('seasonSelect');
    if (seasonSelect) {
      seasonSelect.addEventListener('change', function () {
        var chosenSeason = seasonSelect.value;
        setStoredValue(STORAGE_KEYS.season, chosenSeason);
        applySeason(chosenSeason);
      });
    }

    // ----------------------------------------------------------------------
    // 4. Переключение анимаций на странице settings.html
    // ----------------------------------------------------------------------
    var animCheckbox = document.getElementById('animationsToggle');
    if (animCheckbox) {
      animCheckbox.addEventListener('change', function () {
        var newState = animCheckbox.checked ? 'on' : 'off';
        setStoredValue(STORAGE_KEYS.animations, newState);
        applyAnimations(newState);
      });
    }

    // ----------------------------------------------------------------------
    // 5. Сброс прогресса (очистка localStorage + уведомление)
    // ----------------------------------------------------------------------
    var resetBtn = document.getElementById('resetProgressBtn');
    var noticeBox = document.getElementById('settingsNotice');

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        try {
          localStorage.clear();
        } catch (e) {
          // Игнорируем ошибки при очистке хранилища
        }

        // Возвращаем все настройки к значениям по умолчанию
        applyTheme('light');
        applyAnimations('on');
        applySeason('auto');

        if (noticeBox) {
          noticeBox.textContent = 'Прогресс и сохранённые настройки успешно сброшены.';
          noticeBox.classList.add('is-visible');
        }
      });
    }
  });
})();

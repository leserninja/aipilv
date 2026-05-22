
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');

if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
}

const animated = document.querySelectorAll('[data-animate]');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  animated.forEach((element) => observer.observe(element));
} else {
  animated.forEach((element) => element.classList.add('is-visible'));
}

const LANG_STORAGE_KEY = 'aipilv-lang';
const SUPPORTED_LANGS = ['it', 'pl', 'en', 'fr'];
const DEFAULT_LANG = 'it';
const I18N_PATH = 'assets/i18n';
const translationsCache = new Map();
const langButtons = document.querySelectorAll('.lang-option');

const isSupportedLang = (lang) => SUPPORTED_LANGS.includes(lang);

const getInitialLang = () => {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');

  if (isSupportedLang(urlLang)) {
    return urlLang;
  }

  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (isSupportedLang(stored)) {
      return stored;
    }
  } catch (error) {
    console.warn('i18n storage unavailable', error);
  }

  return DEFAULT_LANG;
};

const storeLang = (lang) => {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch (error) {
    console.warn('i18n storage unavailable', error);
  }
};

const loadTranslations = async (lang) => {
  if (lang === DEFAULT_LANG) {
    return {};
  }

  if (translationsCache.has(lang)) {
    return translationsCache.get(lang);
  }

  const response = await fetch(`${I18N_PATH}/${lang}.json`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Failed to load translations for ${lang}`);
  }

  const data = await response.json();
  translationsCache.set(lang, data);
  return data;
};

const getDefaultContent = (element, useHtml) => {
  const key = useHtml ? 'i18nDefaultHtml' : 'i18nDefaultText';

  if (!element.dataset[key]) {
    element.dataset[key] = useHtml ? element.innerHTML : element.textContent;
  }

  return element.dataset[key];
};

const getDefaultAttrs = (element, attrs) => {
  if (!element.dataset.i18nDefaultAttrs) {
    const defaults = {};
    attrs.forEach((attr) => {
      defaults[attr] = element.getAttribute(attr) || '';
    });
    element.dataset.i18nDefaultAttrs = JSON.stringify(defaults);
  }

  try {
    return JSON.parse(element.dataset.i18nDefaultAttrs);
  } catch (error) {
    console.warn('i18n default attrs parse failed', error);
    return {};
  }
};

const parseAttrMap = (attrValue) => attrValue
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean)
  .map((item) => {
    const [attr, key] = item.split(':').map((part) => part.trim());
    if (!attr || !key) {
      return null;
    }
    return { attr, key };
  })
  .filter(Boolean);

const applyTranslations = (translations) => {
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.dataset.i18n;
    const fallback = getDefaultContent(element, false);
    const value = translations[key];
    element.textContent = value ?? fallback;
  });

  document.querySelectorAll('[data-i18n-html]').forEach((element) => {
    const key = element.dataset.i18nHtml;
    const fallback = getDefaultContent(element, true);
    const value = translations[key];
    element.innerHTML = value ?? fallback;
  });

  document.querySelectorAll('[data-i18n-attr]').forEach((element) => {
    const mappings = parseAttrMap(element.dataset.i18nAttr || '');
    if (!mappings.length) {
      return;
    }

    const defaults = getDefaultAttrs(element, mappings.map((entry) => entry.attr));
    mappings.forEach(({ attr, key }) => {
      const value = translations[key] ?? defaults[attr];
      if (value !== undefined) {
        element.setAttribute(attr, value);
      }
    });
  });
};

const updateLangButtons = (lang) => {
  langButtons.forEach((button) => {
    const isActive = button.dataset.lang === lang;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
};

const updateHtmlLang = (lang) => {
  document.documentElement.lang = lang;
};

const setLangInUrl = (lang) => {
  const url = new URL(window.location.href);
  url.searchParams.set('lang', lang);
  window.history.replaceState({}, '', url.toString());
};

const withLangParam = (href, lang) => {
  const [pathAndQuery, hash] = href.split('#');
  const [path, query = ''] = pathAndQuery.split('?');

  if (!path) {
    return href;
  }

  const params = new URLSearchParams(query);
  params.set('lang', lang);
  const newQuery = params.toString();

  return `${path}?${newQuery}${hash ? `#${hash}` : ''}`;
};

const shouldRewriteLink = (href) => {
  if (!href) {
    return false;
  }

  if (href.startsWith('#')) {
    return false;
  }

  if (
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('javascript:')
  ) {
    return false;
  }

  return true;
};

const decorateLangLinks = (lang) => {
  document.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!shouldRewriteLink(href)) {
      return;
    }

    link.setAttribute('href', withLangParam(href, lang));
  });
};

const setLanguage = async (lang) => {
  if (!isSupportedLang(lang)) {
    return;
  }

  let translations = {};
  if (lang !== DEFAULT_LANG) {
    try {
      translations = await loadTranslations(lang);
    } catch (error) {
      console.error('i18n load failed', error);
      translations = {};
    }
  }

  applyTranslations(translations);
  updateHtmlLang(lang);
  updateLangButtons(lang);
  decorateLangLinks(lang);
  setLangInUrl(lang);
  storeLang(lang);
};

if (langButtons.length) {
  langButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const lang = button.dataset.lang;
      if (lang) {
        setLanguage(lang);
      }
    });
  });
}

setLanguage(getInitialLang());

import { getLang, tLang } from '../i18n';
import type { Lang } from '../i18n';
import { getCuChiHistory, type HistoryBlock, type HistorySection } from '../data/history/cuChiHistory';

const SCROLL_END_THRESHOLD = 24;

type ScrollAnchor =
  | { kind: 'section'; sectionId: string; offsetInSection: number }
  | { kind: 'ratio'; ratio: number };

let panelRoot: HTMLElement | null = null;
let scrollTarget: string | undefined;
let panelLang: Lang = 'vi';
let scrollListener: (() => void) | null = null;
let panelClickListener: ((e: Event) => void) | null = null;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pt(key: string): string {
  return tLang(panelLang, key);
}

function getScrollEl(): HTMLElement | null {
  return panelRoot?.querySelector('.hp-scroll') ?? null;
}

function elementTopInScroll(el: HTMLElement, scrollEl: HTMLElement): number {
  return el.getBoundingClientRect().top - scrollEl.getBoundingClientRect().top + scrollEl.scrollTop;
}

function renderBlock(block: HistoryBlock): string {
  switch (block.type) {
    case 'p':
      return `<p class="hp-p">${escapeHtml(block.text)}</p>`;
    case 'h3':
      return `<h3 class="hp-h3">${escapeHtml(block.text)}</h3>`;
    case 'ul':
      return `<ul class="hp-ul">${block.items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`;
    case 'ol':
      return `<ol class="hp-ol">${block.items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ol>`;
    case 'table':
      return `<table class="hp-table"><thead><tr>${block.headers
        .map((h) => `<th>${escapeHtml(h)}</th>`)
        .join('')}</tr></thead><tbody>${block.rows
        .map((row) => `<tr>${row.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table>`;
    case 'timeline':
      return `<div class="hp-timeline">${block.lines
        .map((line) => `<div class="hp-timeline-line">${escapeHtml(line)}</div>`)
        .join('')}</div>`;
    default:
      return '';
  }
}

function renderSection(section: HistorySection): string {
  return `<section class="hp-section" id="hp-${section.id}"><h2 class="hp-h2">${escapeHtml(section.title)}</h2>${section.blocks.map(renderBlock).join('')}</section>`;
}

function renderLangToggle(): string {
  return `
    <div class="hp-lang-toggle" role="group" aria-label="${escapeHtml(pt('history.langAria'))}">
      <button type="button" class="hp-lang-btn${panelLang === 'vi' ? ' active' : ''}" data-lang="vi">VI</button>
      <span class="hp-lang-sep">|</span>
      <button type="button" class="hp-lang-btn${panelLang === 'en' ? ' active' : ''}" data-lang="en">EN</button>
    </div>`;
}

function renderToolbar(): string {
  const doc = getCuChiHistory(panelLang);
  return `
    <div class="hp-header-text">
      <h1 class="hp-title">${escapeHtml(doc.title)}</h1>
      <p class="hp-subtitle">${escapeHtml(doc.subtitle)}</p>
    </div>
    <div class="hp-header-actions">
      ${renderLangToggle()}
      <button type="button" class="hp-close" aria-label="${escapeHtml(pt('history.close'))}">✕</button>
    </div>`;
}

function renderScrollBody(): string {
  const doc = getCuChiHistory(panelLang);
  const toc = doc.sections
    .map((s) => `<a class="hp-toc-link" href="#hp-${s.id}">${escapeHtml(s.title)}</a>`)
    .join('');

  return `
    <nav class="hp-toc">${toc}</nav>
    <p class="hp-disclaimer">${escapeHtml(doc.disclaimer)}</p>
    <div class="hp-body">${doc.sections.map(renderSection).join('')}</div>
    <footer class="hp-footer">${escapeHtml(pt('history.scrollHint'))}</footer>`;
}

function isAtScrollEnd(scrollEl: HTMLElement): boolean {
  if (scrollEl.scrollHeight <= scrollEl.clientHeight + 1) return true;
  return scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - SCROLL_END_THRESHOLD;
}

function updateFooterScrollState(): void {
  const scrollEl = getScrollEl();
  const footer = panelRoot?.querySelector('.hp-footer');
  if (!scrollEl || !footer) return;

  const atEnd = isAtScrollEnd(scrollEl);
  footer.textContent = atEnd ? pt('history.endHint') : pt('history.scrollHint');
  footer.classList.toggle('hp-footer-end', atEnd);
  scrollEl.classList.toggle('hp-scroll-at-end', atEnd);
}

function captureScrollAnchor(): ScrollAnchor {
  const scrollEl = getScrollEl();
  if (!scrollEl) return { kind: 'ratio', ratio: 0 };

  const scrollTop = scrollEl.scrollTop;
  const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight;
  if (maxScroll <= 0) return { kind: 'ratio', ratio: 0 };

  const sections = scrollEl.querySelectorAll<HTMLElement>('.hp-section');
  let activeSection: HTMLElement | undefined;

  sections.forEach((section) => {
    const top = elementTopInScroll(section, scrollEl);
    if (top <= scrollTop + 4) activeSection = section;
  });

  if (activeSection) {
    const sectionTop = elementTopInScroll(activeSection, scrollEl);
    return {
      kind: 'section',
      sectionId: activeSection.id.replace(/^hp-/, ''),
      offsetInSection: scrollTop - sectionTop,
    };
  }

  return { kind: 'ratio', ratio: scrollTop / maxScroll };
}

function restoreScrollAnchor(anchor: ScrollAnchor): void {
  const scrollEl = getScrollEl();
  if (!scrollEl) return;

  const apply = () => {
    const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight;
    if (anchor.kind === 'section') {
      const section = scrollEl.querySelector(`#hp-${anchor.sectionId}`) as HTMLElement | null;
      if (section) {
        const sectionTop = elementTopInScroll(section, scrollEl);
        scrollEl.scrollTop = Math.min(maxScroll, Math.max(0, sectionTop + anchor.offsetInSection));
        updateFooterScrollState();
        return;
      }
    }
    const ratio = anchor.kind === 'ratio' ? anchor.ratio : 0;
    scrollEl.scrollTop = maxScroll * ratio;
    updateFooterScrollState();
  };

  requestAnimationFrame(() => requestAnimationFrame(apply));
}

function updateToolbar(): void {
  const toolbar = panelRoot?.querySelector('.hp-toolbar');
  if (!toolbar) return;
  toolbar.innerHTML = renderToolbar();
  const panel = panelRoot?.querySelector('.hp-panel');
  panel?.setAttribute('aria-label', pt('history.open'));
}

function updateScrollBody(anchor?: ScrollAnchor): void {
  const parchment = panelRoot?.querySelector('.hp-parchment');
  if (!parchment) return;
  parchment.innerHTML = renderScrollBody();
  if (anchor) {
    restoreScrollAnchor(anchor);
  } else if (scrollTarget) {
    const scrollEl = getScrollEl();
    requestAnimationFrame(() => {
      scrollEl?.querySelector(`#hp-${scrollTarget}`)?.scrollIntoView({ block: 'start' });
      scrollTarget = undefined;
      updateFooterScrollState();
    });
  } else {
    updateFooterScrollState();
  }
}

function applyContent(anchor?: ScrollAnchor): void {
  updateToolbar();
  updateScrollBody(anchor);
}

function switchPanelLang(lang: Lang): void {
  if (lang === panelLang) return;
  const anchor = captureScrollAnchor();
  panelLang = lang;
  applyContent(anchor);
}

function mountPanel(): HTMLElement {
  if (panelRoot) return panelRoot;

  const backdrop = document.createElement('div');
  backdrop.className = 'hp-backdrop hp-hidden';
  backdrop.innerHTML = `
    <div class="hp-panel" role="dialog" aria-modal="true">
      <header class="hp-toolbar"></header>
      <div class="hp-scroll">
        <article class="hp-parchment"></article>
      </div>
    </div>`;

  const container = document.getElementById('game-container') ?? document.body;
  container.appendChild(backdrop);
  panelRoot = backdrop;

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) hideHistoryPanel();
  });

  const panel = backdrop.querySelector('.hp-panel') as HTMLElement;
  panel?.addEventListener('click', (e) => e.stopPropagation());

  const scrollEl = backdrop.querySelector('.hp-scroll') as HTMLElement;
  scrollListener = () => updateFooterScrollState();
  scrollEl?.addEventListener('scroll', scrollListener, { passive: true });

  panelClickListener = (e: Event) => {
    const target = e.target as HTMLElement;
    const langBtn = target.closest('.hp-lang-btn') as HTMLButtonElement | null;
    if (langBtn?.dataset.lang === 'vi' || langBtn?.dataset.lang === 'en') {
      switchPanelLang(langBtn.dataset.lang);
      return;
    }
    if (target.closest('.hp-close')) {
      hideHistoryPanel();
      return;
    }
    const tocLink = target.closest('.hp-toc-link') as HTMLAnchorElement | null;
    if (tocLink) {
      e.preventDefault();
      const href = tocLink.getAttribute('href');
      if (!href || !scrollEl) return;
      const section = scrollEl.querySelector(href) as HTMLElement | null;
      if (section) {
        scrollEl.scrollTop = elementTopInScroll(section, scrollEl);
        updateFooterScrollState();
      }
    }
  };
  panel?.addEventListener('click', panelClickListener);

  return backdrop;
}

export function showHistoryPanel(sectionId?: string): void {
  panelLang = getLang();
  scrollTarget = sectionId;
  const root = mountPanel();
  applyContent();
  root.classList.remove('hp-hidden');

  const onEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') hideHistoryPanel();
  };
  window.addEventListener('keydown', onEsc, { once: true });
}

export function hideHistoryPanel(): void {
  panelRoot?.classList.add('hp-hidden');
}

export function isHistoryPanelOpen(): boolean {
  return panelRoot !== null && !panelRoot.classList.contains('hp-hidden');
}

export function toggleHistoryPanel(sectionId?: string): void {
  if (isHistoryPanelOpen()) hideHistoryPanel();
  else showHistoryPanel(sectionId);
}

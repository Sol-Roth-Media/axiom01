export default {
  init(element) {
    if (!element) return null;

    const itemsContainer = element.querySelector('[data-feed-items]') || element.querySelector(':scope > div');
    if (!itemsContainer) return null;

    const items = Array.from(itemsContainer.querySelectorAll('article'));
    const searchInput = element.querySelector('[data-feed-search]');
    const sortSelect = element.querySelector('[data-feed-sort]');
    const tagNav = element.querySelector('[data-feed-tags]');
    const statusEl = element.querySelector('[data-feed-status]');
    const emptyEl = element.querySelector('[data-feed-empty]');
    const moreBtn = element.querySelector('[data-feed-more]');
    const syncUrl = element.getAttribute('data-sync-url') === 'true';
    const pageSize = parseInt(element.getAttribute('data-page-size') || '0', 10) || 0;
    const allLabel = element.getAttribute('data-feed-all-label') || 'All';

    const sortLabels = {
      order: 'recommended order',
      newest: 'newest first',
      oldest: 'oldest first',
      featured: 'featured first',
      'title-asc': 'title A to Z',
      'title-desc': 'title Z to A'
    };

    const isEvergreen = element.classList.contains('evergreen') || element.getAttribute('data-mode') === 'evergreen';
    const defaultSortMode = element.getAttribute('data-default-sort') || (isEvergreen ? 'order' : 'newest');
    const initialParams = syncUrl ? new URLSearchParams(window.location.search) : null;
    let currentTag = normalizeTag(
      (initialParams && initialParams.get('tag')) ||
      element.getAttribute('data-default-tag') ||
      'all'
    ) || 'all';
    let currentSort = (
      (initialParams && initialParams.get('sort')) ||
      (sortSelect && sortSelect.value) ||
      defaultSortMode
    );
    let currentQuery = normalize(
      (initialParams && initialParams.get('q')) ||
      (searchInput && searchInput.value) ||
      ''
    );
    let visibleLimit = pageSize > 0 ? pageSize : Infinity;

    const itemMeta = new Map();
    items.forEach((item, index) => {
      const timeAttr = item.getAttribute('data-date') || item.querySelector('time')?.getAttribute('datetime') || '';
      const timestamp = Date.parse(timeAttr) || 0;
      const orderAttr = parseInt(item.getAttribute('data-order') || '', 10);
      const order = Number.isFinite(orderAttr) ? orderAttr : index + 1;
      const featured = item.getAttribute('data-featured') === 'true' || item.getAttribute('data-featured') === '1';
      const titleText = normalize(item.querySelector('h2, h3, h4')?.textContent || '');
      const rawTags = splitTags(item.getAttribute('data-tags') || '');
      const cat = normalize(item.getAttribute('data-category') || '');
      const tagMap = new Map();
      rawTags.forEach((raw) => {
        const slug = normalizeTag(raw);
        if (slug && !tagMap.has(slug)) {
          tagMap.set(slug, raw.trim());
        }
      });
      const searchBlob = normalize([
        item.getAttribute('data-search') || '',
        rawTags.join(' '),
        cat,
        item.textContent || ''
      ].join(' '));
      itemMeta.set(item, {
        index,
        order,
        timestamp,
        featured,
        titleText,
        tags: tagMap,
        category: cat,
        searchBlob
      });
    });

    function normalize(value) {
      return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
    }

    function normalizeTag(value) {
      return String(value || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    function splitTags(value) {
      return String(value || '')
        .split(/[|,]+/)
        .map((part) => part.trim())
        .filter(Boolean);
    }

    function reorderNodes(orderedNodes) {
      const move = Object.hasOwn(Element.prototype, 'moveBefore')
        ? (node) => itemsContainer.moveBefore(node, null)
        : (node) => itemsContainer.append(node);
      for (const node of orderedNodes) {
        move(node);
      }
    }

    function runWithTransition(updateFn) {
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const shouldAnimate = element.getAttribute('data-animate') === 'true' && !reduced && items.length <= 200;
      if (!shouldAnimate) {
        updateFn();
        return;
      }
      if (typeof itemsContainer.startViewTransition === 'function') {
        itemsContainer.startViewTransition(updateFn);
      } else if (typeof document.startViewTransition === 'function') {
        document.startViewTransition(updateFn);
      } else {
        updateFn();
      }
    }

    function compareItems(a, b) {
      const ma = itemMeta.get(a);
      const mb = itemMeta.get(b);
      if (currentSort === 'order') {
        if (ma.order !== mb.order) return ma.order - mb.order;
        if (ma.featured !== mb.featured) return ma.featured ? -1 : 1;
        const cmp = ma.titleText.localeCompare(mb.titleText);
        return cmp !== 0 ? cmp : ma.index - mb.index;
      }
      if (currentSort === 'oldest') {
        if (ma.timestamp !== mb.timestamp) return ma.timestamp - mb.timestamp;
        return ma.index - mb.index;
      }
      if (currentSort === 'featured') {
        if (ma.featured !== mb.featured) return ma.featured ? -1 : 1;
        if (ma.timestamp !== mb.timestamp) return mb.timestamp - ma.timestamp;
        return ma.index - mb.index;
      }
      if (currentSort === 'title-asc') {
        const cmp = ma.titleText.localeCompare(mb.titleText);
        return cmp !== 0 ? cmp : ma.index - mb.index;
      }
      if (currentSort === 'title-desc') {
        const cmp = mb.titleText.localeCompare(ma.titleText);
        return cmp !== 0 ? cmp : ma.index - mb.index;
      }
      // Default: newest first, featured tie-break
      if (ma.timestamp !== mb.timestamp) return mb.timestamp - ma.timestamp;
      if (ma.featured !== mb.featured) return ma.featured ? -1 : 1;
      return ma.index - mb.index;
    }

    function updateUrl() {
      if (!syncUrl || !window.history || typeof window.history.replaceState !== 'function') return;
      const url = new URL(window.location.href);
      if (currentTag && currentTag !== 'all') {
        url.searchParams.set('tag', currentTag);
      } else {
        url.searchParams.delete('tag');
      }
      if (currentQuery) {
        url.searchParams.set('q', currentQuery);
      } else {
        url.searchParams.delete('q');
      }
      const cleanDefault = isEvergreen ? 'order' : 'newest';
      if (currentSort && currentSort !== cleanDefault) {
        url.searchParams.set('sort', currentSort);
      } else {
        url.searchParams.delete('sort');
      }
      window.history.replaceState({}, '', url.toString());
    }

    function renderAutoTags() {
      if (!tagNav) return;
      const shouldAuto = tagNav.getAttribute('data-auto-tags') === 'true' || tagNav.children.length === 0;
      if (!shouldAuto) return;

      const counts = new Map();
      itemMeta.forEach((meta) => {
        meta.tags.forEach((label, slug) => {
          const entry = counts.get(slug) || { slug, label, count: 0 };
          entry.count += 1;
          counts.set(slug, entry);
        });
      });

      const sortedTags = Array.from(counts.values()).sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        return a.label.localeCompare(b.label);
      });

      const fragment = document.createDocumentFragment();
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.setAttribute('data-feed-tag', 'all');
      allBtn.setAttribute('aria-pressed', currentTag === 'all' ? 'true' : 'false');
      allBtn.textContent = `${allLabel} (${items.length})`;
      fragment.appendChild(allBtn);

      sortedTags.forEach((tag) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-feed-tag', tag.slug);
        btn.setAttribute('aria-pressed', currentTag === tag.slug ? 'true' : 'false');
        btn.textContent = `${tag.label} (${tag.count})`;
        fragment.appendChild(btn);
      });

      tagNav.replaceChildren(fragment);
    }

    function updateTagControls() {
      if (!tagNav) return;
      tagNav.querySelectorAll('[data-feed-tag]').forEach((control) => {
        const slug = normalizeTag(control.getAttribute('data-feed-tag') || 'all') || 'all';
        control.setAttribute('aria-pressed', slug === currentTag ? 'true' : 'false');
      });
    }

    function apply(announce = true) {
      const sorted = [...items].sort(compareItems);
      const matched = [];
      const hidden = [];

      sorted.forEach((item) => {
        const meta = itemMeta.get(item);
        const matchesTag = currentTag === 'all' || meta.tags.has(currentTag) || normalizeTag(meta.category) === currentTag;
        const matchesQuery = !currentQuery || meta.searchBlob.includes(currentQuery);
        if (matchesTag && matchesQuery) {
          matched.push(item);
        } else {
          hidden.push(item);
        }
      });

      const orderedNodes = matched.concat(hidden);
      runWithTransition(() => {
        reorderNodes(orderedNodes);
        matched.forEach((item, idx) => {
          item.hidden = idx >= visibleLimit;
        });
        hidden.forEach((item) => {
          item.hidden = true;
        });
      });

      const shownCount = Math.min(matched.length, visibleLimit);
      const remaining = Math.max(0, matched.length - shownCount);

      if (moreBtn) {
        moreBtn.hidden = remaining === 0;
        if (remaining > 0) {
          moreBtn.textContent = `Load more (${remaining} remaining)`;
        }
      }

      if (emptyEl) {
        emptyEl.hidden = matched.length !== 0;
      }

      if (announce && statusEl) {
        if (matched.length === 0) {
          statusEl.textContent = 'No matching posts.';
        } else {
          const orderText = sortLabels[currentSort] || currentSort;
          const tagNote = currentTag !== 'all' ? `, tag ${currentTag}` : '';
          statusEl.textContent = `Showing ${shownCount} of ${matched.length} post${matched.length === 1 ? '' : 's'}, sorted ${orderText}${tagNote}.`;
        }
      }

      updateTagControls();
      updateUrl();
    }

    function setTag(nextTag) {
      currentTag = normalizeTag(nextTag || 'all') || 'all';
      if (pageSize > 0) visibleLimit = pageSize;
      apply(true);
    }

    function setSort(nextSort) {
      currentSort = sortLabels[nextSort] ? nextSort : (isEvergreen ? 'order' : 'newest');
      if (sortSelect && sortSelect.value !== currentSort) {
        sortSelect.value = currentSort;
      }
      apply(true);
    }

    function setQuery(nextQuery) {
      currentQuery = normalize(nextQuery);
      if (pageSize > 0) visibleLimit = pageSize;
      apply(true);
    }

    function refresh() {
      renderAutoTags();
      apply(true);
    }

    function onTagClick(event) {
      const control = event.target.closest('[data-feed-tag]');
      if (!control || !tagNav || !tagNav.contains(control)) return;
      event.preventDefault();
      setTag(control.getAttribute('data-feed-tag') || 'all');
    }

    function onSortChange(event) {
      setSort(event.target.value);
    }

    function onSearchInput(event) {
      setQuery(event.target.value);
    }

    function onMoreClick(event) {
      event.preventDefault();
      if (pageSize > 0) {
        visibleLimit += pageSize;
        apply(true);
      }
    }

    function onShareCopy(event) {
      const btn = event.target.closest('[data-copy-link]');
      if (!btn) return;
      event.preventDefault();
      const targetUrl = btn.getAttribute('data-copy-link') || window.location.href;
      const shareNav = btn.closest('nav.share') || btn.parentElement;
      const out = shareNav ? shareNav.querySelector('output[role="status"]') : null;
      const notify = (msg) => {
        if (out) {
          out.hidden = false;
          out.textContent = msg;
        }
        const orig = btn.getAttribute('data-orig-label') || btn.textContent;
        if (!btn.hasAttribute('data-orig-label')) {
          btn.setAttribute('data-orig-label', orig);
        }
        btn.textContent = msg;
        window.setTimeout(() => {
          btn.textContent = orig;
        }, 2000);
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(targetUrl).then(
          () => notify('Link copied'),
          () => notify('Copy unavailable')
        );
      } else {
        notify('Copy unavailable');
      }
    }

    if (searchInput && currentQuery) {
      searchInput.value = currentQuery;
    }
    if (sortSelect && sortLabels[currentSort]) {
      sortSelect.value = currentSort;
    }

    if (tagNav) tagNav.addEventListener('click', onTagClick);
    if (sortSelect) sortSelect.addEventListener('change', onSortChange);
    if (searchInput) searchInput.addEventListener('input', onSearchInput);
    if (moreBtn) moreBtn.addEventListener('click', onMoreClick);
    document.addEventListener('click', onShareCopy);

    renderAutoTags();
    apply(false);
    if (statusEl) {
      const shownCount = Math.min(items.length, visibleLimit);
      statusEl.textContent = `${shownCount} of ${items.length} post${items.length === 1 ? '' : 's'}, sorted ${sortLabels[currentSort] || currentSort}.`;
    }

    return {
      refresh,
      setTag,
      setSort,
      setQuery,
      destroy() {
        if (tagNav) tagNav.removeEventListener('click', onTagClick);
        if (sortSelect) sortSelect.removeEventListener('change', onSortChange);
        if (searchInput) searchInput.removeEventListener('input', onSearchInput);
        if (moreBtn) moreBtn.removeEventListener('click', onMoreClick);
        document.removeEventListener('click', onShareCopy);
      }
    };
  }
};

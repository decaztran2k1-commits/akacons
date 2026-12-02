/* Live-preview bridge. It is inactive on the public website unless ?builder=1. */
(function () {
  const STORAGE_KEY = 'akacons-live-preview-draft-v1';
  const isBuilder = new URLSearchParams(location.search).get('builder') === '1';
  const textSelector = 'h1,h2,h3,h4,p,span,a,button,label,small,strong,li,figcaption';
  const imageSelector = 'img,[style*="background-image"],.hs,.ph,.sec-bg,.mission-bg,.cta-bg,.stats-bg';
  let draft = {};
  try { draft = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (_) { draft = {}; }

  function apply(key, value) {
    if (/^menu-[a-z]+__visible$/.test(key)) {
      const navKey = key.slice(5, -9);
      const styleId = 'akacons-menu-visibility-' + navKey;
      let style = document.getElementById(styleId);
      if (value === 'false') {
        if (!style) { style = document.createElement('style'); style.id = styleId; document.head.appendChild(style); }
        style.textContent = '[data-nav="' + CSS.escape(navKey) + '"]{display:none !important}';
      } else style?.remove();
      document.querySelectorAll('[data-nav="' + CSS.escape(navKey) + '"]').forEach((element) => { element.hidden = value === 'false'; });
      return;
    }
    const isHref = key.endsWith('__href');
    const isBlur = key.endsWith('__blur');
    const isOpacity = key.endsWith('__opacity');
    const isPosition = key.endsWith('__position');
    const isZoom = key.endsWith('__zoom');
    const contentKey = isHref || isBlur ? key.slice(0, -6) : isOpacity ? key.slice(0, -9) : isPosition ? key.slice(0, -10) : isZoom ? key.slice(0, -6) : key;
    const element = document.querySelector('[data-live-key="' + CSS.escape(contentKey) + '"]');
    if (!element) return;
    if (isHref) {
      const link = element.closest('a');
      if (link) link.setAttribute('href', value);
      return;
    }
    if (isBlur) {
      const blur = Math.min(24, Math.max(0, Number.parseFloat(value) || 0));
      element.style.setProperty('--section-background-blur', blur + 'px');
      return;
    }
    if (isOpacity) {
      const opacity = Math.min(90, Math.max(0, Number.parseFloat(value) || 0));
      element.style.setProperty('--section-background-opacity', String(opacity / 100));
      return;
    }
    if (isPosition) {
      if (element.tagName === 'IMG') element.style.objectPosition = value;
      else element.style.backgroundPosition = value;
      element.dataset.livePosition = value;
      applyImageViewport(element);
      return;
    }
    if (isZoom) {
      const zoom = Math.min(2, Math.max(1, Number.parseFloat(value) || 1));
      if (element.tagName === 'IMG') {
        applyImageViewport(element);
      } else element.style.backgroundSize = (zoom * 100) + '%';
      element.dataset.liveZoom = String(zoom);
      return;
    }
    if (element.dataset.liveType === 'image') {
      if (element.tagName === 'IMG') element.src = value;
      else {
        element.dataset.liveImage = value;
        element.style.backgroundImage = 'url("' + value.replace(/"/g, '\\"') + '")';
      }
    } else element.textContent = value;
  }

  function markEditable() {
    let textIndex = 0, imageIndex = 0;
    const sectionBackgroundCounts = {};
    document.querySelectorAll(textSelector).forEach((element) => {
      // Explicit fields (for generated lists such as the six process steps)
      // must keep a stable key. Otherwise the surrounding section background
      // becomes the nearest editable element and is selected as an image.
      if (element.closest('script,style,.builder-ignore') || element.dataset.liveKey) return;
      const ownText = Array.from(element.childNodes).filter((node) => node.nodeType === Node.TEXT_NODE && node.textContent && node.textContent.trim());
      if (!ownText.length) return;
      ownText.forEach((node) => {
        let target = element;
        if (element.children.length) {
          target = document.createElement('span');
          target.textContent = node.textContent;
          node.replaceWith(target);
        }
        const key = 'text-' + textIndex++;
        target.dataset.liveKey = key;
        target.dataset.liveType = 'text';
        if (Object.prototype.hasOwnProperty.call(draft, key)) apply(key, draft[key]);
      });
    });
    document.querySelectorAll(imageSelector).forEach((element) => {
      if (element.closest('.builder-ignore') || element.dataset.liveKey) return;
      const isSectionBackground = element.classList.contains('sec-bg');
      const sectionClass = isSectionBackground && Array.from(element.classList).find((name) => name.indexOf('bg-') === 0);
      const sectionName = sectionClass || element.id || 'section';
      const occurrence = sectionBackgroundCounts[sectionName] || 0;
      sectionBackgroundCounts[sectionName] = occurrence + 1;
      // Sections need semantic, stable keys. Positional image keys change as the
      // page evolves and can apply a published background to the wrong section.
      const key = isSectionBackground ? 'section-background-' + sectionName + '-' + occurrence : 'image-' + imageIndex++;
      element.dataset.liveKey = key;
      element.dataset.liveType = 'image';
      if (isSectionBackground) element.dataset.liveLabel = 'Ảnh nền section: ' + sectionName.replace(/^bg-/, '').replace(/-/g, ' ');
      if (Object.prototype.hasOwnProperty.call(draft, key)) apply(key, draft[key]);
    });
  }

  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(draft)); }

  function readPosition(element) {
    const value = element.dataset.livePosition || (element.tagName === 'IMG' ? getComputedStyle(element).objectPosition : getComputedStyle(element).backgroundPosition) || '50% 50%';
    const parts = value.trim().split(/\s+/);
    return (parts[0] || '50%') + ' ' + (parts[1] || '50%');
  }

  function readZoom(element) {
    return Math.min(2, Math.max(1, Number.parseFloat(element.dataset.liveZoom || '1') || 1));
  }

  function applyImageViewport(element) {
    if (element.tagName !== 'IMG') return;
    const zoom = readZoom(element);
    const parts = readPosition(element).match(/-?\d+(?:\.\d+)?/g) || ['50', '50'];
    const x = Number(parts[0]) || 50, y = Number(parts[1]) || 50;
    const range = (zoom - 1) * 50;
    element.style.transform = 'translate(' + (((50 - x) / 50) * range) + '%, ' + (((50 - y) / 50) * range) + '%) scale(' + zoom + ')';
    element.style.transformOrigin = 'center';
  }

  function emitTransform(element, position, zoom) {
    window.parent.postMessage({ type: 'akacons-builder-transform', key: element.dataset.liveKey, position, zoom }, location.origin);
  }

  function enhanceHeroEditor() {
    const hero = document.querySelector('#hero-bgs');
    if (!hero) return;
    hero.querySelectorAll('.hs').forEach((element, index) => {
      const key = 'hero-image-' + (index + 1);
      element.dataset.liveKey = key;
      element.dataset.liveType = 'image';
      element.dataset.liveLabel = 'Ảnh nền Hero · Slide ' + (index + 1);
      if (Object.prototype.hasOwnProperty.call(draft, key)) apply(key, draft[key]);
      if (Object.prototype.hasOwnProperty.call(draft, key + '__position')) apply(key + '__position', draft[key + '__position']);
      if (Object.prototype.hasOwnProperty.call(draft, key + '__zoom')) apply(key + '__zoom', draft[key + '__zoom']);
    });
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'builder-hero-image-control builder-ignore';
    control.textContent = '↔ Chỉnh ảnh nền';
    control.setAttribute('aria-label', 'Chỉnh ảnh nền Hero');
    control.addEventListener('click', () => {
      const active = hero.querySelector('.hs.is-active') || hero.querySelector('.hs');
      active?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    });
    document.querySelector('.page[data-page="home"] > section:first-child')?.appendChild(control);
  }

  function setMeta(selector, value) {
    if (!value) return;
    const element = document.querySelector(selector);
    if (element) element.setAttribute('content', value);
  }

  function applySiteSettings(content, version) {
    if (!content) return;
    const title = content.site_title;
    const description = content.site_description;
    const ogTitle = content.site_og_title || title;
    const ogDescription = content.site_og_description || description;
    const ogImage = content.site_og_image;
    if (title) document.title = title;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', ogTitle);
    setMeta('meta[property="og:description"]', ogDescription);
    setMeta('meta[name="twitter:title"]', ogTitle);
    setMeta('meta[name="twitter:description"]', ogDescription);
    setMeta('meta[property="og:image"]', ogImage);
    setMeta('meta[name="twitter:image"]', ogImage);
    if (content.site_favicon) {
      // The server endpoint returns the CMS favicon before the page renders.
      // Refresh its version after settings load without replacing the image
      // source with a data URI (which made the tab icon visibly flicker).
      document.querySelectorAll('link[rel~="icon"]').forEach((node) => node.remove());
      const icon = document.createElement('link');
      const stamp = encodeURIComponent(version || Date.now().toString());
      icon.setAttribute('rel', 'icon');
      // New CMS uploads are CDN URLs. Legacy data URIs still use the
      // compatibility endpoint until the administrator re-uploads them.
      icon.setAttribute('href', /^https:\/\//i.test(content.site_favicon) ? content.site_favicon : '/api/favicon?v=' + stamp);
      icon.setAttribute('type', 'image/webp');
      document.head.appendChild(icon);
    }
  }

  function applyContent(content, version) {
    applySiteSettings(content, version);
    Object.entries(content || {}).forEach(([key, value]) => {
      // Older editor revisions addressed text by a running index. Once the
      // page structure changes, an empty legacy field can otherwise erase an
      // unrelated label (for example the two service names in the footer).
      // Empty text has no useful public rendering, so leave the source label
      // intact while retaining all non-empty CMS updates.
      if (/^text-\d+$/.test(key) && String(value).trim() === '') return;
      apply(key, String(value));
    });
  }

  function loadPublished() {
    return fetch('/api/site-content', { cache: 'no-store' })
      .then((response) => response.ok ? response.json() : { content: {} })
      .then((payload) => applyContent(payload.content, payload.updatedAt))
      .catch(() => undefined);
  }
  function loadMenuSettings() {
    return fetch('/api/site-menu', { cache: 'no-store' }).then((response) => response.ok ? response.json() : { visibility: {} }).then((payload) => {
      const visibility = payload.visibility || {};
      try { localStorage.setItem('akacons-menu-visibility-v1', JSON.stringify(visibility)); } catch (_) {}
      Object.entries(visibility).forEach(([key, visible]) => apply(`menu-${key}__visible`, String(visible)));
    }).catch(() => undefined);
  }

  if (!isBuilder) {
    window.addEventListener('DOMContentLoaded', () => {
      markEditable();
      loadMenuSettings();
      loadPublished();
    });
    return;
  }

  const style = document.createElement('style');
  style.textContent = '[data-live-key]{outline:1px solid transparent;outline-offset:3px;cursor:pointer!important}[data-live-key]:hover,[data-live-key].live-selected{outline:2px solid #3FB8B5!important;background-color:rgba(63,184,181,.10)!important}[data-live-type="image"].live-selected{cursor:grab!important}[data-live-type="image"].live-dragging{cursor:grabbing!important}.builder-hero-image-control{position:absolute;z-index:9;right:24px;top:108px;border:1px solid #3FB8B5;border-radius:4px;background:rgba(7,18,37,.88);padding:10px 14px;color:#fff;font:600 13px Kanit,system-ui,sans-serif;cursor:pointer}.builder-hero-image-control:hover{background:#0b8f8d}';
  document.head.appendChild(style);

  window.addEventListener('DOMContentLoaded', () => {
    markEditable();
    enhanceHeroEditor();
    loadPublished().then(() => {
      applyContent(draft);
      window.parent.postMessage({ type: 'akacons-builder-ready' }, location.origin);
    });
  });

  // Start with the closest editable item, rather than looking for any image
  // ancestor. A section background is itself editable, but it also wraps all
  // of that section's copy. Looking up an image directly made a pointer-down
  // on a heading capture the pointer on the section; the resulting click then
  // selected the background instead of the text.
  function editableFromTarget(target) {
    const node = target instanceof Element ? target : target?.parentElement;
    return node?.closest('[data-live-key]') || null;
  }

  document.addEventListener('click', (event) => {
    const element = editableFromTarget(event.target);
    if (!element) return;
    event.preventDefault();
    event.stopPropagation();
    document.querySelectorAll('.live-selected').forEach((node) => node.classList.remove('live-selected'));
    element.classList.add('live-selected');
    const type = element.dataset.liveType;
    const value = type === 'image'
      ? (element.tagName === 'IMG' ? element.currentSrc || element.src : getComputedStyle(element).backgroundImage.replace(/^url\(["']?|["']?\)$/g, ''))
      : element.textContent || '';
    const link = element.closest('a[href]');
    const supportsBackgroundBlur = element.classList.contains('sec-bg');
    const blur = Number.parseFloat(getComputedStyle(element).getPropertyValue('--section-background-blur')) || 0;
    const opacity = (Number.parseFloat(getComputedStyle(element).getPropertyValue('--section-background-opacity')) || 0) * 100;
    window.parent.postMessage({ type: 'akacons-builder-select', key: element.dataset.liveKey, value, fieldType: type, label: element.dataset.liveLabel || '', href: link?.getAttribute('href') || '', supportsBackgroundBlur, blur, opacity, position: type === 'image' ? readPosition(element) : undefined, zoom: type === 'image' ? readZoom(element) : undefined }, location.origin);
  }, true);

  let drag = null;
  document.addEventListener('pointerdown', (event) => {
    const element = editableFromTarget(event.target);
    if (!element || element.dataset.liveType !== 'image') return;
    const rect = element.getBoundingClientRect();
    const parts = readPosition(element).match(/-?\d+(?:\.\d+)?/g) || ['50', '50'];
    drag = { element, x: event.clientX, y: event.clientY, startX: Number(parts[0]) || 50, startY: Number(parts[1]) || 50, width: rect.width || 1, height: rect.height || 1 };
    element.classList.add('live-dragging');
    element.setPointerCapture?.(event.pointerId);
  }, true);
  document.addEventListener('pointermove', (event) => {
    if (!drag) return;
    event.preventDefault();
    const x = Math.min(100, Math.max(0, drag.startX + ((event.clientX - drag.x) / drag.width) * 100));
    const y = Math.min(100, Math.max(0, drag.startY + ((event.clientY - drag.y) / drag.height) * 100));
    const position = x.toFixed(1) + '% ' + y.toFixed(1) + '%';
    apply(drag.element.dataset.liveKey + '__position', position);
    emitTransform(drag.element, position, readZoom(drag.element));
  }, true);
  document.addEventListener('pointerup', () => {
    if (!drag) return;
    drag.element.classList.remove('live-dragging');
    drag = null;
  }, true);
  document.addEventListener('wheel', (event) => {
    const element = event.target.closest('[data-live-key][data-live-type="image"].live-selected');
    if (!element) return;
    event.preventDefault();
    const zoom = Math.min(2, Math.max(1, readZoom(element) + (event.deltaY < 0 ? 0.05 : -0.05)));
    apply(element.dataset.liveKey + '__zoom', String(zoom));
    emitTransform(element, readPosition(element), zoom);
  }, { capture: true, passive: false });
  document.addEventListener('keydown', (event) => {
    const element = document.querySelector('[data-live-key][data-live-type="image"].live-selected');
    if (!element || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const parts = readPosition(element).match(/-?\d+(?:\.\d+)?/g) || ['50', '50'];
    const x = Number(parts[0]) || 50, y = Number(parts[1]) || 50;
    const nextX = Math.min(100, Math.max(0, x + (event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0)));
    const nextY = Math.min(100, Math.max(0, y + (event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0)));
    const position = nextX + '% ' + nextY + '%';
    apply(element.dataset.liveKey + '__position', position);
    emitTransform(element, position, readZoom(element));
  });

  window.addEventListener('message', (event) => {
    if (event.origin !== location.origin || !event.data || event.data.type !== 'akacons-builder-update') return;
    if (typeof event.data.value === 'string') {
      draft[event.data.key] = event.data.value;
      apply(event.data.key, event.data.value);
    }
    if (typeof event.data.href === 'string') {
      const hrefKey = event.data.key + '__href';
      draft[hrefKey] = event.data.href;
      apply(hrefKey, event.data.href);
    }
    if (typeof event.data.position === 'string') {
      const positionKey = event.data.key + '__position';
      draft[positionKey] = event.data.position;
      apply(positionKey, event.data.position);
    }
    if (typeof event.data.zoom === 'number') {
      const zoomKey = event.data.key + '__zoom';
      draft[zoomKey] = String(event.data.zoom);
      apply(zoomKey, String(event.data.zoom));
    }
    save();
  });
})();

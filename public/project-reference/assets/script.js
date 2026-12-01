// AKACONS – Trang chi tiết dự án
(function () {
  // Keep the standalone project pages aligned with the public site's
  // navigation, favicon, and browser/social metadata.
  var isProjectList = !!document.querySelector('.list-head');
  var pageHeading = document.querySelector(isProjectList ? '.list-head h1' : '.pd-hero h1');
  var pageTitle = pageHeading ? pageHeading.textContent.trim() : 'Dự án';
  var documentTitle = isProjectList ? 'Dự án | AKACONS' : pageTitle + ' | AKACONS';
  var description = isProjectList
    ? 'Các công trình sơn hiệu ứng tiêu biểu do AKACONS hoàn thiện.'
    : pageTitle + ' – công trình sơn hiệu ứng do AKACONS thi công.';

  document.title = documentTitle;
  function setMeta(selector, attribute, value) {
    var node = document.querySelector(selector);
    if (!node) {
      node = document.createElement('meta');
      node.setAttribute(attribute, selector.indexOf('og:') > -1 ? selector.match(/"([^"]+)"/)[1] : 'description');
      document.head.appendChild(node);
    }
    node.setAttribute('content', value);
  }
  var favicon = document.querySelector('link[rel="icon"]') || document.createElement('link');
  favicon.setAttribute('rel', 'icon');
  favicon.setAttribute('href', '/api/favicon');
  favicon.setAttribute('type', 'image/webp');
  document.head.appendChild(favicon);
  var canonical = document.querySelector('link[rel="canonical"]') || document.createElement('link');
  canonical.setAttribute('rel', 'canonical');
  canonical.setAttribute('href', 'https://www.akacons.vn' + location.pathname);
  document.head.appendChild(canonical);
  setMeta('meta[name="description"]', 'name', description);
  setMeta('meta[property="og:title"]', 'property', documentTitle);
  setMeta('meta[property="og:description"]', 'property', description);
  setMeta('meta[property="og:url"]', 'property', 'https://www.akacons.vn' + location.pathname);

  var siteHead = document.querySelector('.site-head');
  var menuLoading = document.createElement('style');
  menuLoading.textContent = '.project-nav,.project-menu nav{visibility:hidden}';
  document.head.appendChild(menuLoading);
  if (siteHead) {
    var current = 'projects';
    var navItems = [
      ['/#ve-chung-toi', 'Về chúng tôi', 'about'],
      ['/#dich-vu', 'Dịch vụ', 'services'],
      ['/du-an', 'Dự án', 'projects'],
      ['/#quy-trinh', 'Quy trình', 'process'],
      ['/#kien-thuc', 'Kiến thức', 'knowledge'],
      ['/#du-lieu', 'Dữ liệu', 'data'],
      ['/#tuyen-dung', 'Tuyển dụng', 'careers'],
      ['/#lien-he', 'Liên hệ', 'contact']
    ];
    var nav = navItems.map(function (item) {
      return '<a data-nav="' + item[2] + '" href="' + item[0] + '"' + (item[2] === current ? ' class="on" aria-current="page"' : '') + '>' + item[1] + '</a>';
    }).join('');
    siteHead.innerHTML = '<div class="wrap head-in">' +
      '<a href="/" class="logo" aria-label="AKACONS – Trang chủ"><img src="/akacons-website-source/assets/img/logo.png" alt="AKACONS"></a>' +
      '<nav class="project-nav" aria-label="Điều hướng chính">' + nav + '</nav>' +
      '<div class="project-actions"><a href="/#tim-kiem" class="project-search" aria-label="Tìm kiếm"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></a><a href="/surface-studio" class="project-cta">Surface Studio</a></div>' +
      '<details class="project-menu"><summary aria-label="Mở menu"><span></span><span></span><span></span></summary><nav aria-label="Điều hướng chính">' + nav + '<a href="/surface-studio">Surface Studio</a></nav></details>' +
      '</div>';
  }
  fetch('/api/site-menu', { cache: 'no-store' }).then(function (response) { return response.ok ? response.json() : { visibility: {} }; }).then(function (payload) {
    Object.keys(payload.visibility || {}).forEach(function (navKey) {
      if (payload.visibility[navKey] !== false) return;
      document.querySelectorAll('[data-nav="' + navKey + '"]').forEach(function (element) { element.hidden = true; });
    });
  }).catch(function () {}).finally(function () { menuLoading.remove(); });
  document.querySelectorAll('a[href="../index.html"]').forEach(function (link) { link.setAttribute('href', '/du-an'); });
  // Thanh đầu trang chuyển nền khi cuộn
  var head = document.querySelector('.site-head');
  function onScroll() { if (head) head.classList.toggle('solid', window.scrollY > 80); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Hiện dần khi cuộn tới
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  // Xem ảnh lớn
  var lb = document.getElementById('lb');
  if (!lb) return;
  var items = Array.prototype.slice.call(document.querySelectorAll('.gal-item img'));
  var img = document.getElementById('lb-img'), count = document.getElementById('lb-count');
  var cur = 0, lastFocus = null;
  function show(i) {
    cur = (i + items.length) % items.length;
    img.src = items[cur].getAttribute('src');
    img.alt = items[cur].getAttribute('alt');
    count.textContent = (cur + 1) + ' / ' + items.length;
  }
  function open(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }
  function close() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  document.querySelectorAll('.gal-item').forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
  document.getElementById('lb-prev').addEventListener('click', function () { show(cur - 1); });
  document.getElementById('lb-next').addEventListener('click', function () { show(cur + 1); });
  lb.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
  });
  // Vuốt trên điện thoại
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();

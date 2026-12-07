/* AETHER — общий скрипт внутренних страниц: шапка, футер, toast, reveal, форма заявки. */
(function () {
    'use strict';

    var NAV = [
        ['/services.html', 'Услуги'],
        ['/portfolio.html', 'Портфолио'],
        ['/pricing.html', 'Цены'],
        ['/about.html', 'О студии'],
        ['/blog.html', 'Блог'],
        ['/contacts.html', 'Контакты']
    ];

    function el(tag, attrs, html) {
        var e = document.createElement(tag);
        if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
        if (html != null) e.innerHTML = html;
        return e;
    }

    function currentPath() {
        var p = location.pathname.replace(/\/index\.html$/, '/');
        return p === '' ? '/' : p;
    }

    function renderHeader() {
        var host = document.getElementById('site-header');
        if (!host) return;
        var cur = currentPath();
        var links = NAV.map(function (n) {
            var active = (cur === n[0] || (n[0] === '/portfolio.html' && cur.indexOf('/case-') === 0) ||
                          (n[0] === '/blog.html' && cur.indexOf('/blog-') === 0)) ? ' aria-current="page"' : '';
            return '<li><a href="' + n[0] + '"' + active + '>' + n[1] + '</a></li>';
        }).join('');
        host.className = 'site-header';
        host.innerHTML =
            '<div class="container nav-inner">' +
            '<a href="/" class="logo"><span class="logo-dot"></span> AETHER</a>' +
            '<ul class="nav-links">' + links + '</ul>' +
            '<div class="nav-right">' +
            '<a class="nav-link-quiet" href="/account.html">Кабинет</a>' +
            '<a class="pill-btn" href="/contacts.html#order">Заказать лендинг<span class="pill-btn-orb"></span></a>' +
            '</div></div>';
    }

    function renderFooter() {
        var host = document.getElementById('site-footer');
        if (!host) return;
        host.className = 'site-footer';
        host.innerHTML =
            '<div class="container">' +
            '<div class="footer-grid">' +
            '<div><a href="/" class="logo"><span class="logo-dot"></span> AETHER</a>' +
            '<p style="margin-top:10px">Студия дизайна лендингов, интерфейсов и 3D-визуализации.</p></div>' +
            '<div><h5>Услуги</h5><ul>' +
            '<li><a href="/services.html">Веб-дизайн</a></li>' +
            '<li><a href="/services.html#ux-ui">UX/UI-продукты</a></li>' +
            '<li><a href="/services.html#3d">3D-визуализация</a></li>' +
            '<li><a href="/pricing.html">Цены</a></li></ul></div>' +
            '<div><h5>Студия</h5><ul>' +
            '<li><a href="/about.html">О студии</a></li>' +
            '<li><a href="/process.html">Как мы работаем</a></li>' +
            '<li><a href="/portfolio.html">Портфолио</a></li>' +
            '<li><a href="/reviews.html">Отзывы</a></li>' +
            '<li><a href="/blog.html">Блог</a></li>' +
            '<li><a href="/faq.html">Вопросы и ответы</a></li></ul></div>' +
            '<div><h5>Контакты</h5><ul>' +
            '<li><a href="mailto:hello@aether.design">hello@aether.design</a></li>' +
            '<li><a href="/contacts.html">Все контакты</a></li>' +
            '<li><a href="/account.html">Личный кабинет</a></li></ul></div>' +
            '</div>' +
            '<div class="footer-bottom"><span>© 2026 AETHER Studio</span>' +
            '<span><a href="/privacy.html">Политика конфиденциальности</a> · ' +
            '<a href="/consent.html">Согласие на обработку данных</a> · ' +
            '<a href="/terms.html">Оферта</a></span></div>' +
            '</div>';
    }

    function ensureBackground() {
        if (document.querySelector('.bg-aura')) return;
        document.body.insertBefore(el('div', { 'class': 'bg-aura aura-1' }), document.body.firstChild);
        document.body.insertBefore(el('div', { 'class': 'bg-aura aura-2' }), document.body.firstChild);
    }

    function toastHost() {
        var h = document.getElementById('toastHost');
        if (!h) {
            h = el('div', { 'class': 'toast-host', id: 'toastHost', 'aria-live': 'polite', role: 'status' });
            document.body.appendChild(h);
        }
        return h;
    }

    function showToast(text, type) {
        var t = el('div', { 'class': 'toast' + (type === 'error' ? ' error' : '') });
        t.textContent = text;
        toastHost().appendChild(t);
        requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('show'); }); });
        setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 400); }, 4500);
    }

    function initReveal() {
        var items = document.querySelectorAll('.reveal');
        if (!('IntersectionObserver' in window)) { items.forEach(function (i) { i.classList.add('visible'); }); return; }
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
        }, { threshold: 0.08 });
        items.forEach(function (i) { io.observe(i); });
    }

    function detailToString(d) {
        if (d == null) return '';
        if (typeof d === 'string') return d;
        if (Array.isArray(d)) return d.map(detailToString).join('; ');
        if (typeof d === 'object') return d.msg ? String(d.msg) : JSON.stringify(d);
        return String(d);
    }

    function setErr(input, msg) {
        var err = input.parentNode.querySelector('.field-error[data-for="' + (input.name || input.id) + '"]');
        if (!msg) { if (err) err.remove(); input.classList.remove('invalid'); return; }
        if (!err) {
            err = el('div', { 'class': 'field-error', 'data-for': input.name || input.id });
            input.insertAdjacentElement('afterend', err);
        }
        err.textContent = msg;
        input.classList.add('invalid');
    }

    /*
     * Универсальная форма заявки. Разметка:
     * <form data-lead-form data-project-type="Лендинг" data-message-prefix="Страница: Цены"> ... </form>
     * Поля: name="name", name="contact", name="project_type" (необязательно), name="message" (необязательно),
     * name="honeypot" (скрытое), checkbox name="consent" (обязателен).
     * Отправляет POST /api/leads по контракту.
     */
    function initLeadForms() {
        document.querySelectorAll('form[data-lead-form]').forEach(function (form) {
            form.setAttribute('novalidate', '');
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                var f = function (n) { return form.querySelector('[name="' + n + '"]'); };
                var nameEl = f('name'), contactEl = f('contact'), consentEl = f('consent');
                var typeEl = f('project_type'), msgEl = f('message'), hpEl = f('honeypot');
                var btn = form.querySelector('button[type="submit"]');
                var message = msgEl ? msgEl.value.trim() : '';
                var prefix = form.getAttribute('data-message-prefix');
                if (prefix) message = (prefix + (message ? '. ' + message : '')).slice(0, 2000);
                var payload = {
                    name: nameEl.value.trim(),
                    contact: contactEl.value.trim(),
                    project_type: typeEl ? typeEl.value : (form.getAttribute('data-project-type') || ''),
                    message: message,
                    honeypot: hpEl ? hpEl.value : ''
                };
                var ok = true;
                setErr(nameEl, ''); setErr(contactEl, ''); if (consentEl) setErr(consentEl, '');
                if (!payload.name) { setErr(nameEl, 'Укажите имя'); ok = false; }
                if (payload.contact.length < 5) { setErr(contactEl, 'Контакт — минимум 5 символов'); ok = false; }
                if (consentEl && !consentEl.checked) { showToast('Нужно согласие на обработку персональных данных', 'error'); ok = false; }
                if (!ok) return;

                var label = btn ? Array.prototype.find.call(btn.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }) : null;
                var orig = label ? label.textContent : '';
                if (label) label.textContent = 'Отправка... ';
                if (btn) btn.disabled = true;

                fetch('/api/leads', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify(payload)
                }).then(function (res) {
                    return res.json().catch(function () { return null; }).then(function (data) { return { res: res, data: data }; });
                }).then(function (r) {
                    if (r.res.status === 201) {
                        form.reset();
                        var thanks = form.getAttribute('data-thanks');
                        if (thanks) { location.href = thanks; return; }
                        showToast((r.data && r.data.message) || 'Заявка принята');
                    } else {
                        showToast(detailToString(r.data && r.data.detail) || ('Ошибка отправки (' + r.res.status + ')'), 'error');
                    }
                }).catch(function () {
                    showToast('Не удалось отправить заявку. Проверьте соединение и попробуйте снова', 'error');
                }).then(function () {
                    if (btn) btn.disabled = false;
                    if (label) label.textContent = orig;
                });
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        ensureBackground();
        renderHeader();
        renderFooter();
        initReveal();
        initLeadForms();
    });

    window.AETHER = { showToast: showToast };
})();

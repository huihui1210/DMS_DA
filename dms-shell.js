/* ============================================================
   DMS Shell · 侧栏交互（仅界面行为，不影响业务逻辑）
   - 桌面：收起 / 展开，状态本地记忆
   - 移动端：抽屉式导航
   ============================================================ */

(function () {
    var shell = document.querySelector('.dms-shell');
    if (!shell) return;

    var toggle = document.getElementById('dmsSideToggle');
    var menuBtn = document.getElementById('dmsMenuBtn');
    var backdrop = document.getElementById('dmsBackdrop');
    var STORE_KEY = 'dms.sidebar.collapsed';

    function isMobile() {
        return window.matchMedia('(max-width: 980px)').matches;
    }

    function openDrawer() {
        shell.classList.add('dms-drawer-open');
        if (backdrop) backdrop.classList.add('show');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    }

    function closeDrawer() {
        shell.classList.remove('dms-drawer-open');
        if (backdrop) backdrop.classList.remove('show');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }

    // 恢复桌面端收起状态
    try {
        if (localStorage.getItem(STORE_KEY) === '1') {
            shell.classList.add('dms-collapsed');
        }
    } catch (e) { }

    if (toggle) {
        toggle.addEventListener('click', function () {
            if (isMobile()) {
                closeDrawer();
                return;
            }
            shell.classList.toggle('dms-collapsed');
            try {
                localStorage.setItem(STORE_KEY, shell.classList.contains('dms-collapsed') ? '1' : '0');
            } catch (e) { }
            // 通知图表/看板重新计算尺寸（侧栏宽度有过渡动画，结束后再补一次）
            window.dispatchEvent(new Event('resize'));
            setTimeout(function () {
                window.dispatchEvent(new Event('resize'));
            }, 300);
        });
    }

    if (menuBtn) {
        menuBtn.addEventListener('click', function () {
            // 桌面端：侧栏已收起时，点击顶部按钮恢复侧栏
            if (!isMobile() && shell.classList.contains('dms-collapsed')) {
                shell.classList.remove('dms-collapsed');
                try {
                    localStorage.setItem(STORE_KEY, '0');
                } catch (e) { }
                setTimeout(function () {
                    window.dispatchEvent(new Event('resize'));
                }, 300);
                return;
            }
            if (shell.classList.contains('dms-drawer-open')) {
                closeDrawer();
            } else {
                openDrawer();
            }
        });
    }

    if (backdrop) {
        backdrop.addEventListener('click', closeDrawer);
    }

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeDrawer();
    });

    // 侧栏「数据报告」分组展开 / 收起
    document.querySelectorAll('.dms-nav-toggle').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var group = btn.closest('.dms-nav-group');
            if (!group) return;
            // 收起态下点击先用完整侧栏展示
            if (shell.classList.contains('dms-collapsed')) {
                shell.classList.remove('dms-collapsed');
                try {
                    localStorage.setItem(STORE_KEY, '0');
                } catch (e) { }
                setTimeout(function () {
                    window.dispatchEvent(new Event('resize'));
                }, 300);
            }
            group.classList.toggle('open');
            btn.setAttribute('aria-expanded', group.classList.contains('open') ? 'true' : 'false');
        });
    });

    // 报告页：保留当前站点参数，切换本月 / 上月时不丢失站点
    (function () {
        var station = new URLSearchParams(window.location.search).get('station');
        if (!station) return;
        document.querySelectorAll('.dms-subnav-item[href^="report.html"]').forEach(function (link) {
            var href = link.getAttribute('href');
            if (href.indexOf('station=') === -1) {
                link.setAttribute('href', href + '&station=' + encodeURIComponent(station));
            }
        });
    })();

    window.addEventListener('resize', function () {
        if (!isMobile()) closeDrawer();
    });
})();

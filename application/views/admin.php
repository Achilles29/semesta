<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#101426">
    <?php $admin_page = $admin_page ?? 'overview'; ?>
    <?php $map_asset_root = 'public/map-assets/'; ?>
    <?php $avatar_preset_count = count(json_decode(file_get_contents(FCPATH . 'game-src/avatar-v15-presets.json'), TRUE) ?: array()); ?>
    <?php $admin_titles = array('overview'=>'Ringkasan','avatars'=>'Studio avatar','active-map'=>'Peta warga aktif','world'=>'Tata wilayah','shared-world'=>'Dunia bersama','development'=>'Hunian & ekonomi','production'=>'Produksi konten','objects'=>'Galeri objek','ideas'=>'Inbox warga','citizens'=>'Direktori warga','visitors'=>'Log pengunjung','settings'=>'Data server','settings/email'=>'Email & verifikasi','settings/google'=>'Google SSO'); ?>
    <?php if (!isset($admin_titles[$admin_page])) show_404(); ?>
    <title><?= html_escape($admin_titles[$admin_page]); ?> — Admin Republik Wkwkwk</title>
    <?php
    $manifest_path = FCPATH . 'assets/game/.vite/manifest.json';
    $manifest = is_file($manifest_path) ? json_decode(file_get_contents($manifest_path), TRUE) : array();
    $entry = isset($manifest['game-src/admin-main.js']) ? $manifest['game-src/admin-main.js'] : NULL;
    if ($entry && !empty($entry['css'])):
        foreach ($entry['css'] as $css): ?>
            <link rel="stylesheet" href="<?= base_url('assets/game/' . $css); ?>">
        <?php endforeach;
    else: ?>
        <link rel="stylesheet" href="<?= base_url('game-src/style.css?v=' . filemtime(FCPATH . 'game-src/style.css')); ?>">
    <?php endif; ?>
    <link rel="stylesheet" href="<?= base_url('game-src/admin.css?v=' . filemtime(FCPATH . 'game-src/admin.css')); ?>">
    <link rel="stylesheet" href="<?= base_url('game-src/admin-development.css?v=' . filemtime(FCPATH . 'game-src/admin-development.css')); ?>">
    <link rel="stylesheet" href="<?= base_url('game-src/admin-world-state.css?v=' . filemtime(FCPATH . 'game-src/admin-world-state.css')); ?>">
    <link rel="stylesheet" href="<?= base_url('game-src/production-studio.css?v=' . filemtime(FCPATH . 'game-src/production-studio.css')); ?>">
</head>
<body class="admin-body" data-admin-page="<?= html_escape($admin_page); ?>">
    <main class="editor-shell">
        <header class="editor-header">
            <a class="brand" href="<?= base_url(); ?>"><span class="brand-mark">✳</span><span><b>REPUBLIK</b><small>WKWKWK</small></span></a>
            <div class="editor-heading"><span class="eyebrow">PUSAT KENDALI REPUBLIK</span><h1><?= html_escape($admin_titles[$admin_page]); ?></h1></div>
            <button class="admin-menu-toggle" id="adminMenuToggle" type="button" aria-controls="adminSidebar" aria-expanded="false"><span aria-hidden="true">☰</span> Menu</button>
            <label class="admin-command-search"><span>⌕</span><input id="adminMenuSearch" type="search" placeholder="Cari menu admin…" aria-label="Cari menu admin"><kbd>CTRL K</kbd></label>
            <div class="editor-header-actions"><a class="back-link" href="<?= base_url(); ?>">Lihat dunia ↗</a><form method="post" action="<?= site_url('admin/logout/'); ?>"><button class="logout-button" type="submit">Keluar ↗</button></form></div>
        </header>
        <div class="local-banner"><span class="workspace-dot" aria-hidden="true"></span><strong>Ruang kerja admin</strong><span id="adminLocationLabel"><?= html_escape($admin_titles[$admin_page]); ?></span><small>Perubahan dunia publik hanya melalui Dunia bersama</small></div>
        <div class="admin-layout">
            <button class="admin-nav-backdrop" id="adminNavBackdrop" type="button" aria-label="Tutup menu"></button>
            <nav class="admin-nav" id="adminSidebar" aria-label="Menu panel admin">
                <div class="admin-nav-top"><span class="admin-nav-label">PANEL ADMIN</span><button id="adminMenuClose" type="button" aria-label="Tutup menu">✕</button></div>
                <a href="<?= site_url('admin/overview'); ?>" class="<?= $admin_page === 'overview' ? 'active' : ''; ?>" data-admin-view="overview"><span>⌂</span> Ringkasan</a>
                <span class="admin-nav-label">DUNIA &amp; WARGA</span>
                <a href="<?= site_url('admin/avatars'); ?>" class="<?= $admin_page === 'avatars' ? 'active' : ''; ?>" data-admin-view="avatars"><span>♙</span> Studio avatar</a>
                <a href="<?= site_url('admin/active-map'); ?>" class="<?= $admin_page === 'active-map' ? 'active' : ''; ?>" data-admin-view="active-map"><span>◉</span> Peta warga aktif</a>
                <a href="<?= site_url('admin/world'); ?>" class="<?= $admin_page === 'world' ? 'active' : ''; ?>" data-admin-view="world"><span>▧</span> Tata wilayah</a>
                <a href="<?= site_url('admin/shared-world'); ?>" class="<?= $admin_page === 'shared-world' ? 'active' : ''; ?>" data-admin-view="shared-world"><span>◎</span> Dunia bersama</a>
                <a href="<?= site_url('admin/development'); ?>" class="<?= $admin_page === 'development' ? 'active' : ''; ?>" data-admin-view="development"><span>+</span> Hunian &amp; ekonomi</a>
                <span class="admin-nav-label">CERITA &amp; ASET</span>
                <a href="<?= site_url('admin/production'); ?>" class="<?= $admin_page === 'production' ? 'active' : ''; ?>" data-admin-view="production"><span>▣</span> Produksi konten</a>
                <a href="<?= site_url('admin/objects'); ?>" class="<?= $admin_page === 'objects' ? 'active' : ''; ?>" data-admin-view="objects"><span>◇</span> Galeri objek</a>
                <span class="admin-nav-label">KOMUNITAS</span>
                <a href="<?= site_url('admin/ideas'); ?>" class="<?= $admin_page === 'ideas' ? 'active' : ''; ?>" data-admin-view="ideas"><span>✳</span> Inbox warga <b id="ideasNavCount">—</b></a>
                <a href="<?= site_url('admin/citizens'); ?>" class="<?= $admin_page === 'citizens' ? 'active' : ''; ?>" data-admin-view="citizens"><span>♙</span> Direktori warga <b id="citizenNavCount">—</b></a>
                <a href="<?= site_url('admin/visitors'); ?>" class="<?= $admin_page === 'visitors' ? 'active' : ''; ?>" data-admin-view="visitors"><span>◉</span> Log pengunjung <b id="visitorNavCount">—</b></a>
                <span class="admin-nav-label">DATA &amp; PENGATURAN</span>
                <a href="<?= site_url('admin/settings'); ?>" class="<?= $admin_page === 'settings' ? 'active' : ''; ?>" data-admin-view="settings"><span>⚙</span> Data server</a>
                <a href="<?= site_url('admin/settings/email'); ?>" class="<?= $admin_page === 'settings/email' ? 'active' : ''; ?>" data-admin-view="settings/email"><span>✉</span> Email &amp; verifikasi</a>
                <a href="<?= site_url('admin/settings/google'); ?>" class="<?= $admin_page === 'settings/google' ? 'active' : ''; ?>" data-admin-view="settings/google"><span>G</span> Google SSO</a>
                <div class="admin-nav-note"><b>AVATAR SYSTEM · V15</b><p>6 profil tubuh.<br><?= $avatar_preset_count ?> racikan siap pakai.<br>Satu sistem dengan game.</p><a href="<?= site_url('admin/avatars'); ?>" data-admin-view="avatars">Jelajahi koleksi ↗</a></div>
            </nav>
            <div class="admin-content">
                <?php include __DIR__ . '/admin_pages/' . $admin_page . '.php'; ?>
                            </div>
        </div>
    </main>
    <script>
    (function () {
        var current = <?= json_encode($admin_page, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); ?>;
        var adminRoot = new URL(<?= json_encode(site_url('admin/'), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); ?>, location.href);
        var validViews = ['overview','avatars','world','active-map','shared-world','development','production','objects','ideas','citizens','visitors','settings','settings/email','settings/google'];
        var navigate = function (name) {
            if (validViews.indexOf(name) < 0) return;
            location.assign(new URL(name, adminRoot).href);
        };
        window.semestaAdminNavigate = navigate;
        document.querySelectorAll('.admin-nav > a[data-admin-view]').forEach(function (link) {
            if (link.dataset.adminView === current) link.setAttribute('aria-current', 'page');
        });
        document.addEventListener('click', function (event) {
            var trigger = event.target.closest('button[data-admin-view]');
            if (!trigger || event.defaultPrevented) return;
            event.preventDefault(); navigate(trigger.dataset.adminView);
        });
        var search = document.getElementById('adminMenuSearch');
        var navItems = Array.prototype.slice.call(document.querySelectorAll('.admin-nav > a[data-admin-view]'));
        var matches = function () {
            var q = (search.value || '').trim().toLocaleLowerCase('id-ID');
            navItems.forEach(function (item) { item.hidden = !!q && !item.textContent.toLocaleLowerCase('id-ID').includes(q); });
            return navItems.filter(function (item) { return !item.hidden; });
        };
        search.addEventListener('input', matches);
        search.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') { var first = matches()[0]; if (first) navigate(first.dataset.adminView); }
            if (event.key === 'Escape') { search.value = ''; matches(); search.blur(); }
        });
        var toggle = document.getElementById('adminMenuToggle');
        var sidebar = document.getElementById('adminSidebar');
        var mobile = window.matchMedia('(max-width: 900px)');
        var syncSidebar = function () { sidebar.inert = mobile.matches && !document.body.classList.contains('admin-menu-open'); };
        var close = function () { document.body.classList.remove('admin-menu-open'); toggle.setAttribute('aria-expanded', 'false'); syncSidebar(); toggle.focus(); };
        toggle.addEventListener('click', function () {
            var open = document.body.classList.toggle('admin-menu-open');
            toggle.setAttribute('aria-expanded', String(open));
            syncSidebar();
            if (open) sidebar.querySelector('a.active')?.focus();
        });
        document.getElementById('adminMenuClose').addEventListener('click', close);
        document.getElementById('adminNavBackdrop').addEventListener('click', close);
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') close();
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); search.focus(); }
        });
        mobile.addEventListener('change', syncSidebar);
        syncSidebar();
    })();
    </script>
    <script>window.SEMESTA_AVATAR_V15_BASE = <?= json_encode(base_url('public/models/characters/v15/'), JSON_UNESCAPED_SLASHES); ?>;</script>
    <script>window.SEMESTA_API_URL = <?= json_encode(base_url('api'), JSON_UNESCAPED_SLASHES); ?>;</script>
    <script>window.SEMESTA_MAP_ASSET_ROOT = <?= json_encode(base_url($map_asset_root), JSON_UNESCAPED_SLASHES); ?>;</script>
    <script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/","mediabunny":"https://cdn.jsdelivr.net/npm/mediabunny@1.66.2/dist/bundles/mediabunny.mjs"}}</script>
    <?php if ($entry): ?><script type="module" src="<?= base_url('assets/game/' . $entry['file']); ?>"></script><?php else: ?><script type="module" src="<?= base_url('game-src/admin-main.js?v=' . filemtime(FCPATH . 'game-src/admin-main.js')); ?>"></script><?php endif; ?>
</body>
</html>

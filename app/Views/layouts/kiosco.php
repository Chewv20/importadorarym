<?php
/**
 * Layout del kiosco de visitas: pantalla completa, táctil, sin navegación.
 * Usa su propio manifest (app "RYM Visitas", scope /checador, fullscreen) para
 * que la tablet instale una app que abre directo en el registro y no pueda
 * navegar al resto del sitio.
 */
$manifest = 'checador.webmanifest';
?>
<!DOCTYPE html>
<html lang="es" data-base="<?= e(base_url('/')) ?>">
<head>
    <?php require APP_PATH . '/Views/partials/head_basic.php'; ?>
    <?= css_bundle('kiosco') ?>
</head>
<body class="kiosco" data-kiosco-inicio="<?= e(url('/checador')) ?>">
    <main class="kiosco__wrap">
        <?= $content ?? '' ?>
    </main>
    <script src="<?= asset('assets/js/kiosco.js') ?>" defer></script>
    <script src="<?= asset('assets/js/forms.js') ?>" defer></script>
    <script src="<?= asset('assets/js/pwa.js') ?>" defer></script>
</body>
</html>

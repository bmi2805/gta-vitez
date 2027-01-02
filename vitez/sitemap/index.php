<?php
// Mapa sajta za Google. Adresa se čita iz zahtjeva, pa nije zapisana u kodu.
const STRANA = 1; require __DIR__ . '/../strana_fn.php'; header('Content-Type: application/xml; charset=utf-8'); $a = st_e(st_adresa());
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'; foreach (['', 'o-igri/', 'privatnost/'] as $p) echo '<url><loc>' . $a . $p . '</loc></url>'; echo '</urlset>';

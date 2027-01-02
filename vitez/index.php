<?php
// Početna stranica. Uzima index.html i dopisuje punu adresu slike, jer Viber, WhatsApp i Facebook traže punu adresu.
// Adresa se čita iz zahtjeva, pa nije zapisana nigdje u kodu.
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
if (is_file(__DIR__ . '/podaci/zatvoreno.php')) { // vlasnik je u panelu zatvorio igru
    http_response_code(503); header('Retry-After: 600');
    exit('<!DOCTYPE html><html lang="bs"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Vitez 3D je privremeno zatvoren</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:linear-gradient(#14498f,#0b2247);color:#fff;font:19px/1.55 system-ui,sans-serif;text-align:center}main{max-width:430px;padding:24px}h1{font-size:46px;line-height:1.1;margin:0 0 18px}h2{font-size:25px;line-height:1.3;margin:0 0 14px;color:#ffd23e}p{margin:0 0 14px}</style><main><h1>Vitez 3D</h1><h2>Igra je privremeno zatvorena</h2><p>Nešto sređujemo. Dođite kasnije.</p><p>Marke, auta i nalozi su sačuvani.</p></main></html>');
}
$h = file_get_contents(__DIR__ . '/index.html');
$host = $_SERVER['HTTP_HOST'] ?? '';
if (preg_match('/^[a-z0-9.-]+(:\d+)?$/i', $host)) {
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
    $put = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/') . '/';
    $a = htmlspecialchars(($https ? 'https://' : 'http://') . $host . $put, ENT_QUOTES);
    $v = (int) @filemtime(__DIR__ . '/slika.jpg');
    $h = str_replace('<meta property="og:image" content="slika.jpg">', '<meta property="og:url" content="' . $a . '"><meta property="og:image" content="' . $a . 'slika.jpg?v=' . $v . '">', $h);
}
echo $h;

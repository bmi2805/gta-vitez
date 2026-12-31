<?php
// Početna stranica. Uzima index.html i dopisuje punu adresu slike, jer Viber, WhatsApp i Facebook traže punu adresu.
// Adresa se čita iz zahtjeva, pa nije zapisana nigdje u kodu.
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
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

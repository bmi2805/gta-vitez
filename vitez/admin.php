<?php
// Panel za vlasnika: igrači (marke, auta, stvari), posjete, izbacivanje, oglasna ploča i rang-lista. Lozinka je 'admin_lozinka' u podesavanja.php na serveru.
$pod = is_file(__DIR__ . '/podesavanja.php') ? require __DIR__ . '/podesavanja.php' : [];
$loz = is_array($pod) ? (string)($pod['admin_lozinka'] ?? '') : '';
const FOLDER = __DIR__ . '/podaci';
const ZAGLAVLJE = "<?php exit; ?>\n";
header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-store'); header('X-Frame-Options: DENY'); header('X-Robots-Tag: noindex'); header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'");
$e = fn($t) => htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8');
const STIL = '<style>:root{--p:#14498f;--c:#b5361f;--l:#dde4ee;--s:#5a6a80}*{box-sizing:border-box}body{font:16px/1.45 system-ui,sans-serif;color:#152238;background:#eef2f7;margin:0;padding:16px 14px 40px}main{max-width:820px;margin:auto}h1{font-size:24px;margin:4px 0 12px}h2{font-size:19px;margin:0 0 8px}h3{margin:14px 0 4px}a{color:var(--p)}section{background:#fff;border-radius:12px;padding:14px 16px;margin:12px 0}button,input,select{font:inherit;min-height:44px;border-radius:8px;border:1px solid #b9c5d6;padding:0 14px;background:#fff;max-width:100%}button{background:var(--p);color:#fff;border:0;cursor:pointer;font-weight:600}button.c{background:var(--c)}button.b{background:#e8edf4;color:#152238}nav{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}nav a{flex:none;padding:11px 14px;border-radius:8px;background:#fff;text-decoration:none;color:#152238;font-weight:600}nav a.on{background:var(--p);color:#fff}.r{display:flex;gap:8px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--l);padding:9px 0}.r>span{flex:1 1 180px}.m{color:var(--s);font-size:14px}form{display:inline-flex;gap:8px;flex-wrap:wrap;margin:0}.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}.k div{background:#fff;border-radius:12px;padding:12px 14px}.k b{display:block;font-size:26px;line-height:1.15}a.i{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:11px 0;border-top:1px solid var(--l);text-decoration:none;color:inherit}a.i .d{text-align:right;font-weight:600}.on1{display:inline-block;width:9px;height:9px;border-radius:9px;background:#2f8f4e;margin-right:6px}.g{display:flex;align-items:flex-end;gap:3px;height:150px;border-bottom:1px solid #b9c5d6}.g a,.g i{flex:1;background:var(--p);border-radius:3px 3px 0 0;min-height:2px;display:block}.g .iz{background:#e09a1f}.o{display:flex;gap:3px;font-size:11px;color:var(--s)}.o span{flex:1;text-align:center;overflow:hidden}.v{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}.v>div{display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid var(--l);border-radius:10px;padding:8px 10px}.ima{background:#e9f5ed}.obav{background:#fff6de;border-radius:10px;padding:10px 14px;margin:12px 0}</style>';
function strana($t, $nav = '') { echo '<!DOCTYPE html><html lang="bs"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vitez 3D – panel</title>' . STIL . '<main><h1>Vitez 3D – panel</h1>' . $nav . $t . '</main></html>'; exit; }
if (strlen($loz) < 10) { http_response_code(403); strana('<section>Admin stranica je isključena. Uključuje se lozinkom u fajlu s podešavanjima na serveru (najmanje 10 znakova).</section>'); }
session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS'])]); session_name('vitezadmin'); session_start();
$_SESSION['k'] ??= bin2hex(random_bytes(16));
if (!is_dir(FOLDER)) @mkdir(FOLDER, 0755, true);
$z = @fopen(FOLDER . '/zakljucaj.php', 'c'); if (!$z || !flock($z, LOCK_EX)) { http_response_code(500); strana('<section>Folder podaci nije upisiv.</section>'); }
$citaj = function ($f) { $p = FOLDER . '/' . $f; $d = is_file($p) ? json_decode(substr((string)file_get_contents($p), strlen(ZAGLAVLJE)), true) : null; return is_array($d) ? $d : []; };
$pisi = function ($f, $d) { $t = json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE); if ($t === false) return false; $t = ZAGLAVLJE . $t; $n = FOLDER . '/novo.tmp.php'; return file_put_contents($n, $t) === strlen($t) && rename($n, FOLDER . '/' . $f); };
$ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $loz); $post = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST'; $ok = $post && hash_equals($_SESSION['k'], (string)($_POST['k'] ?? ''));
$tajna = hash('sha256', $loz); $kljuc = '<input type="hidden" name="k" value="' . $_SESSION['k'] . '">';
if (!hash_equals($tajna, (string)($_SESSION['u'] ?? ''))) {
  $g = array_filter($citaj('pokusaji.php'), fn($x) => $x[1] > time() - 900); $por = '';
  if ($ok && isset($_POST['lozinka'])) {
    if (($g[$ip][0] ?? 0) >= 6) $por = 'Previše pokušaja. Sačekaj 15 minuta.';
    elseif (hash_equals($loz, (string)$_POST['lozinka'])) { unset($g[$ip]); $pisi('pokusaji.php', $g); session_regenerate_id(true); $_SESSION['u'] = $tajna; $_SESSION['k'] = bin2hex(random_bytes(16)); header('Location: admin.php'); exit; }
    else { $g[$ip] = [($g[$ip][0] ?? 0) + 1, time()]; $pisi('pokusaji.php', $g); $por = 'Pogrešna lozinka.'; }
  }
  strana('<section><form method="post">' . $kljuc . '<input type="password" name="lozinka" placeholder="Admin lozinka" autocomplete="current-password" required autofocus><button>Uđi</button></form><p>' . $e($por) . '</p></section>');
}
require __DIR__ . '/psovke_fn.php'; require __DIR__ . '/igraci.php';
$s = $citaj('stanje.php'); $s['i'] ??= []; $s['b'] ??= []; $s['bi'] ??= []; $sad = microtime(true);
$cuvajS = function () use (&$s, $pisi) { $x = $s; foreach (['i', 'b', 'bi'] as $q) $x[$q] = (object)$x[$q]; $pisi('stanje.php', $x); };
$kart = fn($k) => preg_match('/^[a-f0-9]{16}$/', (string)$k) ? $citaj('i_' . $k . '.php') : [];
$st = (string)($_GET['s'] ?? 'igraci');
if ($ok) {
  $a = $_POST['a'] ?? ''; $id = (string)($_POST['id'] ?? ''); $naz = 'admin.php?s=' . rawurlencode($st);
  if ($a === 'izlaz') { $_SESSION = []; session_destroy(); header('Location: admin.php'); exit; }
  if ($a === 'izbaci' && isset($s['i'][$id])) { $adr = $s['i'][$id]['a']; $s['b'][$adr] = $sad + (($_POST['d'] ?? '') === 'dan' ? 86400 : 900); foreach ($s['i'] as $k => $p) if ($p['a'] === $adr) unset($s['i'][$k]); $cuvajS(); }
  if ($a === 'pusti') { unset($s['b'][$id]); $cuvajS(); }
  if ($a === 'oglas') $pisi('oglasi.php', array_values(array_filter($citaj('oglasi.php'), fn($o) => $o['i'] !== $id)));
  if ($a === 'duh') $pisi('duh.php', []);
  if ($a === 'rez') { $r = $citaj('rez.php'); unset($r[(string)($_POST['g'] ?? '')][$id]); $pisi('rez.php', $r); }
  if ($i = $kart($id)) {
    $naz = 'admin.php?s=igrac&id=' . $id; $x = (string)($_POST['x'] ?? ''); $f = 'i_' . $id . '.php'; $br = str_replace(',', '.', trim($x)); $srv = isset($i['s']); if ($srv) $i['d'] = ig_pregled($i); $d = &$i['d']; $d = is_array($d) ? $d : []; $d['kup'] ??= [];
    if (($a === 'k' || $a === 'd') && is_numeric($br) && abs((float)$br) <= 1e6 && ($a === 'd' || (float)$br >= 0)) { $v = round((float)$br, 2); ig_naredba($i, $a, $v); $d['k'] = $a === 'k' ? $v : max(0, round(($d['k'] ?? 0) + $v, 2)); }
    if (($a === 'o' || $a === 'u') && isset(STVARI[$x])) { ig_naredba($i, $a, $x); $d['kup'] = array_values(array_diff($d['kup'], [$x])); if ($a === 'o') $d['kup'][] = $x; }
    if (($a === 'ao' || $a === 'au') && ctype_digit($x) && isset(AUTA_IME[(int)$x])) { $m = (int)$x; ig_naredba($i, $a, $m); $d['auto'] ??= ['m' => $m, 'ima' => [], 'fi' => [0], 'b' => '#c9ccd0', 't' => '']; $d['auto']['ima'] = array_values(array_diff($d['auto']['ima'], [$m])); if ($a === 'ao') $d['auto']['ima'][] = $m; elseif (!$d['auto']['ima']) unset($d['auto']); elseif ($d['auto']['m'] === $m) $d['auto']['m'] = $d['auto']['ima'][0]; }
    if (($a === 'fo' || $a === 'fu') && ctype_digit($x) && isset(FELGE_IME[(int)$x], $d['auto'])) { $m = (int)$x; ig_naredba($i, $a, $m); $d['auto']['fi'] = array_values(array_diff($d['auto']['fi'], [$m])); if ($a === 'fo') $d['auto']['fi'][] = $m; }
    if ($a === 'sve') { foreach (STVARI as $q => $_) if (!in_array($q, $d['kup'], true)) { ig_naredba($i, 'o', $q); $d['kup'][] = $q; } foreach (AUTA_IME as $m => $_) if (!in_array($m, $d['auto']['ima'] ?? [], true)) { ig_naredba($i, 'ao', $m); $d['auto'] ??= ['m' => $m, 'ima' => [], 'fi' => [0], 'b' => '#c9ccd0', 't' => '']; $d['auto']['ima'][] = $m; } foreach (FELGE_IME as $m => $_) if (!in_array($m, $d['auto']['fi'], true)) { ig_naredba($i, 'fo', $m); $d['auto']['fi'][] = $m; } }
    if ($a === 'm' && trim($x) !== '') ig_naredba($i, 'm', mb_substr(trim($x), 0, 300, 'UTF-8'));
    if ($a === 'ponisti') $i['c'] = [];
    if ($a === 'zabrani') { $i['z'] = $sad + ['h' => 3600, 'd' => 86400, 's' => 604800, 'z' => 3153600000][in_array($x, ['h', 'd', 's', 'z'], true) ? $x : 'h']; if (isset($i['ja'])) { $s['bi'][$i['ja']] = $i['z']; unset($s['i'][$i['ja']]); $cuvajS(); } }
    if ($a === 'dozvoli') { unset($i['z']); if (isset($i['ja'])) { unset($s['bi'][$i['ja']]); $cuvajS(); } }
    if ($a === 'prebaci' && $srv && $x !== $id && ($o = $kart($x))) { $o['s'] = $i['s']; unset($o['d'], $o['pon']); $o['c'] = []; ig_naredba($o, 'm', 'Vlasnik igre ti je vratio stanje: ' . number_format($o['s']['k'], 2, ',', '.') . ' KM, auta i stvari.'); $pisi('i_' . $x . '.php', $o); $i['s'] = ig_novo(); unset($i['pon']); }
    unset($d); if ($srv) unset($i['d']); if ($a === 'brisi') { @unlink(FOLDER . '/' . $f); foreach (glob(FOLDER . '/dan_*.php') ?: [] as $p) { $dn = $citaj(basename($p)); if (isset($dn[$id])) { unset($dn[$id]); $pisi(basename($p), $dn); } } $naz = 'admin.php'; } else $pisi($f, $i);
  }
  header('Location: ' . $naz); exit;
}
$d = fn($a, $id, $t, $c = '', $x = '') => '<form method="post">' . $kljuc . '<input type="hidden" name="a" value="' . $a . '"><input type="hidden" name="id" value="' . $e($id) . '">' . $x . '<button class="' . $c . '">' . $t . '</button></form>';
$hx = fn($v) => '<input type="hidden" name="x" value="' . $e($v) . '">';
$km = fn($v) => number_format((float)$v, 2, ',', '.') . ' KM'; $tr = fn($q) => $q >= 3600 ? floor($q / 3600) . ' h ' . floor($q % 3600 / 60) . ' min' : max(1, (int)round($q / 60)) . ' min';
$onl = fn($i) => isset($i['ja'], $s['i'][$i['ja']]) && $sad - $s['i'][$i['ja']]['t'] < 12;
$kad = function ($t) use ($sad) { if (!$t) return '–'; $q = $sad - $t; if ($q < 120) return 'upravo'; if ($q < 3600) return 'prije ' . floor($q / 60) . ' min'; return (date('Y-m-d', $t) === date('Y-m-d') ? 'danas' : (date('Y-m-d', $t) === date('Y-m-d', time() - 86400) ? 'jučer' : date('j.n.Y.', $t))) . ' u ' . date('H:i', $t); };
$nav = '<nav>'; foreach (['igraci' => 'Igrači', 'posjete' => 'Posjete', 'grad' => 'U gradu', 'ploca' => 'Ploča', 'lista' => 'Rang-lista'] as $k => $t) $nav .= '<a href="admin.php?s=' . $k . '"' . ($st === $k || $st === 'igrac' && $k === 'igraci' ? ' class="on"' : '') . '>' . $t . '</a>'; $nav .= '</nav>';
$kraj = '<p>' . $d('izlaz', '', 'Odjavi se', 'b') . '</p>';
// stare posjete (90 dana) i igrači kojih nema godinu dana brišu se sami
foreach (glob(FOLDER . '/dan_*.php') ?: [] as $p) if (substr(basename($p), 4, 10) < date('Y-m-d', time() - 90 * 86400)) @unlink($p);
$svi = []; if ($st !== 'ploca' && $st !== 'lista') foreach (glob(FOLDER . '/i_*.php') ?: [] as $p) { $i = $citaj(basename($p)); if (!$i) continue; if ($i['zad'] < $sad - 365 * 86400 && empty($i['z'])) { @unlink($p); continue; } $i['d'] = ig_pregled($i); $svi[substr(basename($p), 2, 16)] = $i; }

if ($st === 'igrac' && ($i = $svi[$_GET['id'] ?? ''] ?? null)) {
  $id = (string)$_GET['id']; $q = $i['d'] ?? []; $ima = $q['kup'] ?? []; $au = $q['auto'] ?? null; $zab = ($i['z'] ?? 0) > $sad;
  $h = '<section><h2>' . ($onl($i) ? '<i class="on1"></i>' : '') . $e($i['n']) . '</h2><span class="m">' . ($i['nal'] ?? '' ? 'Nalog: ' . $e($i['nal']) : 'Bez naloga. Stanje je kod tebe i vezano za njegov telefon') . '<br>Zadnji put: ' . $kad($i['zad']) . ($onl($i) && ($q['g'] ?? '') ? ', sad u: ' . $e($q['g']) : '') . '<br>Prvi put: ' . $kad($i['prvi']) . ' · posjeta: ' . (int)$i['pos'] . ' · ukupno: ' . $tr($i['sek']) . '</span></section>';
  $srv = isset($i['s']); if ($i['c'] ?? []) $h .= '<div class="obav">' . ($srv ? 'Upisano. Igrač će vidjeti ' : count($i['c']) . ' izmjena čeka. Primijenit će se ') . ($onl($i) ? 'za najviše minutu.' : 'kad uđe u igru.') . ($srv ? '' : ' ' . $d('ponisti', $id, 'Poništi čekanje', 'b')) . '</div>';
  if (!$srv) $h .= '<div class="obav">Ovaj igrač još nije ušao u najnoviju verziju, pa su podaci s njegovog telefona.</div>';
  $h .= '<section><h2>Marke: ' . $km($q['k'] ?? 0) . '</h2>' . (($i['z_d'][0] ?? '') === date('Y-m-d') ? '<p class="m">Danas zaradio/la u igrama: ' . $km($i['z_d'][1]) . '</p>' : '') . '<div class="r">' . $d('d', $id, 'Dodaj', '', '<input name="x" inputmode="text" size="7" placeholder="npr. 50 ili -20" aria-label="Koliko dodati" required>') . $d('k', $id, 'Postavi na', 'b', '<input name="x" inputmode="decimal" size="7" placeholder="npr. 100" aria-label="Postavi na" required>') . '</div></section>';
  $red = fn($t, $im, $da, $ne, $v, $dod = '') => '<div' . ($im ? ' class="ima"' : '') . '><span>' . $e($t) . $dod . '</span>' . ($im ? $d($ne, $id, 'Zaključaj', 'b', $hx($v)) : $d($da, $id, 'Otključaj', '', $hx($v))) . '</div>';
  $h .= '<section><h2>Auta</h2>' . ($au ? '<p class="m">Vozi: ' . $e(AUTA_IME[$au['m']]) . ', tablice ' . $e($au['t'] ?: '–') . ' <span style="display:inline-block;width:16px;height:16px;border-radius:4px;border:1px solid #888;vertical-align:-3px;background:' . $e($au['b']) . '"></span></p>' : '<p class="m">Još nema svoje auto.</p>') . '<div class="v">'; foreach (AUTA_IME as $m => $t) $h .= $red($t, in_array($m, $au['ima'] ?? [], true), 'ao', 'au', $m); $h .= '</div>';
  if ($au) { $h .= '<h3>Felge</h3><div class="v">'; foreach (FELGE_IME as $m => $t) $h .= $red($t, in_array($m, $au['fi'] ?? [], true), 'fo', 'fu', $m); $h .= '</div>'; }
  $h .= '</section><section><h2>Prodavnica</h2><div class="v">'; foreach (STVARI as $k => $t) $h .= $red($t, in_array($k, $ima, true), 'o', 'u', $k); $h .= '</div><p>' . $d('sve', $id, 'Otključaj sve, i auta') . '</p></section>';
  $h .= '<section><h2>Poruka igraču</h2>' . $d('m', $id, 'Pošalji', '', '<input name="x" maxlength="300" size="30" placeholder="Vidjet će je u igri" aria-label="Poruka" required>') . '</section>';
  $pv = ''; for ($n = 0; $n < 90; $n++) { $dan = date('Y-m-d', strtotime("-$n day")); foreach (array_reverse($citaj('dan_' . $dan . '.php')[$id] ?? []) as [$o, $do]) $pv .= '<div class="r"><span>' . date('j.n.Y.', $o) . '</span>' . date('H:i', $o) . ' – ' . date('H:i', $do) . ' <span class="m" style="flex:none">' . $tr($do - $o) . '</span></div>'; }
  $h .= '<section><h2>Kad je bio/la</h2>' . ($pv ?: 'Nema zapisa.') . '</section><section><h2>Zabrana</h2>' . ($zab ? '<p>Zabranjeno ' . ($i['z'] > $sad + 3e8 ? 'zauvijek' : 'do ' . date('j.n.Y. H:i', (int)$i['z'])) . '.</p>' . $d('dozvoli', $id, 'Pusti nazad') : $d('zabrani', $id, 'Zabrani ulaz', 'c', '<select name="x" aria-label="Koliko dugo"><option value="h">1 sat</option><option value="d">1 dan</option><option value="s">7 dana</option><option value="z">Zauvijek</option></select>')) . '<p class="m">Važi za uređaj ili nalog ovog igrača, ne za cijelu mrežu.</p></section>';
  if ($srv && count($svi) > 1) { $op = ''; $sv = $svi; uasort($sv, fn($a, $b) => $b['zad'] <=> $a['zad']); foreach (array_slice($sv, 0, 100, true) as $k => $o) if ($k !== $id) $op .= '<option value="' . $k . '">' . $e($o['n']) . ' (' . $kad($o['zad']) . ', ' . $km($o['d']['k'] ?? 0) . ')</option>'; $h .= '<section><details><summary>Prebaci sve na drugi telefon</summary><p class="m">Za igrača koji je promijenio ili izgubio telefon. Neka prvo uđe u igru na novom, pa ga izaberi ovdje. Marke, auta, stvari i stan prelaze tamo i zamjenjuju ono što tamo ima, a ovaj karton kreće ispočetka.</p>' . $d('prebaci', $id, 'Prebaci', '', '<select name="x" aria-label="Na koga">' . $op . '</select>') . '</details></section>'; }
  $h .= '<section><details><summary>Izbriši karton</summary><p class="m">Briše igraču marke, auta, stvari, stan i posjete. Kad opet uđe, kreće ispočetka.</p>' . $d('brisi', $id, 'Izbriši karton', 'c') . '</details></section>';
  strana('<p><a href="admin.php">← Svi igrači</a></p>' . $h . $kraj, $nav);
}
if ($st === 'posjete') {
  $dana = 14; $mx = 1; $po = []; $sat = array_fill(0, 24, 0); $uk = [];
  for ($n = 29; $n >= 0; $n--) { $dan = date('Y-m-d', strtotime("-$n day")); $dn = $citaj('dan_' . $dan . '.php'); $m = 0; foreach ($dn as $k => $L) { $uk[$k] = 1; $u = []; foreach ($L as [$o, $do]) { $m += max(60, $do - $o); for ($t = $o - $o % 3600; $t <= $do; $t += 3600) $u[(int)date('G', max($t, $o))] = 1; } foreach ($u as $c => $_) $sat[$c]++; } if ($n < $dana) { $po[$dan] = [count($dn), $m]; $mx = max($mx, count($dn)); } }
  $iz = (string)($_GET['d'] ?? date('Y-m-d')); if (!preg_match('/^\d{4}-\d\d-\d\d$/', $iz)) $iz = date('Y-m-d');
  $g = '<div class="g">'; $o = '<div class="o">'; foreach ($po as $dan => [$b, $m]) { $g .= '<a class="' . ($dan === $iz ? 'iz' : '') . '" href="admin.php?s=posjete&amp;d=' . $dan . '" style="height:' . round(100 * $b / $mx) . '%" title="' . date('j.n.', strtotime($dan)) . ': ' . $b . ' igrača, ' . $tr($m) . '" aria-label="' . date('j.n.', strtotime($dan)) . ': ' . $b . ' igrača"></a>'; $o .= '<span>' . $b . '<br>' . date('j.', strtotime($dan)) . '</span>'; } $g .= '</div>' . $o . '</div>';
  $ms = max(1, max($sat)); $c = '<div class="g" style="height:100px">'; $co = '<div class="o">'; foreach ($sat as $q => $b) { $c .= '<i style="height:' . round(100 * $b / $ms) . '%" title="' . $q . ' h: ' . $b . '"></i>'; $co .= '<span>' . ($q % 3 ? '' : $q) . '</span>'; } $c .= '</div>' . $co . '</div>';
  $dn = $citaj('dan_' . $iz . '.php'); uasort($dn, fn($a, $b) => end($b)[1] <=> end($a)[1]); $r = '';
  foreach ($dn as $k => $L) { $i = $svi[$k] ?? null; $r .= '<div class="r"><span>' . ($i && $onl($i) ? '<i class="on1"></i>' : '') . ($i ? '<a href="admin.php?s=igrac&amp;id=' . $k . '"><b>' . $e($i['n']) . '</b></a>' : 'Izbrisan igrač') . '</span><span>' . implode(', ', array_map(fn($x) => date('H:i', $x[0]) . '–' . date('H:i', $x[1]), $L)) . '</span><span class="m" style="flex:none">' . $tr(array_sum(array_map(fn($x) => $x[1] - $x[0], $L))) . '</span></div>'; }
  $dj = $po[date('Y-m-d')] ?? [0, 0]; $novi = count(array_filter($svi, fn($i) => $i['prvi'] > $sad - 7 * 86400));
  strana('<div class="k" style="margin-top:12px"><div><b>' . count(array_filter($svi, $onl)) . '</b>sad u igri</div><div><b>' . $dj[0] . '</b>danas</div><div><b>' . count($uk) . '</b>zadnjih 30 dana</div><div><b>' . $novi . '</b>novih u 7 dana</div></div><section><h2>Igrača po danu</h2>' . $g . '<p class="m">Dodirni dan da vidiš ko je bio.</p></section><section><h2>Ko je bio ' . date('j.n.Y.', strtotime($iz)) . '</h2>' . ($r ?: 'Niko.') . '</section><section><h2>U koje doba dana igraju</h2>' . $c . '<p class="m">Zadnjih 30 dana, po satima.</p></section>' . $kraj, $nav);
}
if ($st === 'grad') {
  $h = ''; $poj = []; foreach ($svi as $k => $i) if (isset($i['ja'])) $poj[$i['ja']] = $k;
  foreach ($s['i'] as $k => $p) if ($sad - $p['t'] < 12) $h .= '<div class="r"><span><i class="on1"></i>' . (isset($poj[$k]) ? '<a href="admin.php?s=igrac&amp;id=' . $poj[$k] . '"><b>' . $e($p['p']['n'] ?? 'Gost') . '</b></a>' : '<b>' . $e($p['p']['n'] ?? 'Gost') . '</b>') . '</span>' . $d('izbaci', $k, 'Izbaci 15 min', 'b', '<input type="hidden" name="d" value="kratko">') . $d('izbaci', $k, 'Zabrani 24 h', 'c', '<input type="hidden" name="d" value="dan">') . '</div>';
  $b = ''; foreach ($s['b'] as $k => $do) if ($do > $sad) $b .= '<div class="r"><span>Mreža, još ' . ceil(($do - $sad) / 60) . ' min</span>' . $d('pusti', $k, 'Pusti nazad') . '</div>'; foreach ($svi as $k => $i) if (($i['z'] ?? 0) > $sad) $b .= '<div class="r"><span><a href="admin.php?s=igrac&amp;id=' . $k . '"><b>' . $e($i['n']) . '</b></a></span>' . $d('dozvoli', $k, 'Pusti nazad') . '</div>';
  strana('<section><h2>U gradu</h2>' . ($h ?: 'Trenutno nema nikoga.') . '<p class="m">Ova dugmad važe za internet adresu, pa pogađaju i druge na istoj mreži (npr. isti kafić). Za jednog igrača otvori njegov karton.</p></section><section><h2>Izbačeni</h2>' . ($b ?: 'Nema.') . '</section>' . $kraj, $nav);
}
if ($st === 'ploca') {
  $o = ''; foreach ($citaj('oglasi.php') as $x) $o .= '<div class="r"><span><b>' . $e($x['n']) . '</b>: ' . $e($x['t']) . (count($x['p']) ? ' (prijava: ' . count($x['p']) . ')' : '') . '</span>' . $d('oglas', $x['i'], 'Izbriši', 'c') . '</div>'; strana('<section><h2>Oglasna ploča</h2>' . ($o ?: 'Prazna.') . '</section>' . $kraj, $nav);
}
if ($st === 'lista') {
  $l = ''; foreach ($citaj('rez.php') as $g => $L) { $l .= '<h3>' . $e($g) . '</h3>'; foreach (array_slice($L, 0, 20, true) as $k => $x) $l .= '<div class="r"><span>' . $e($x['n']) . ': ' . $e($x['v']) . '</span>' . $d('rez', $k, 'Izbriši', 'c', '<input type="hidden" name="g" value="' . $e($g) . '">') . '</div>'; }
  $dh = $citaj('duh.php'); if ($dh) $l .= '<div class="r"><span>Najbolja vožnja (duh): ' . $e($dh['n']) . ', ' . $e($dh['v']) . ' s</span>' . $d('duh', 'x', 'Izbriši', 'c') . '</div>'; strana('<section><h2>Rang-lista</h2>' . ($l ?: 'Još nema rezultata.') . '</section>' . $kraj, $nav);
}
// --- svi igrači
$po = in_array($_GET['po'] ?? '', ['k', 'sek', 'n'], true) ? $_GET['po'] : 'zad'; $tz = trim(mb_substr((string)($_GET['t'] ?? ''), 0, 20, 'UTF-8')); $uz = array_sum(array_map(fn($i) => $i['d']['k'] ?? 0, $svi)); $uku = count($svi);
if ($tz !== '') $svi = array_filter($svi, fn($i) => mb_stripos($i['n'] . ' ' . ($i['nal'] ?? ''), $tz, 0, 'UTF-8') !== false);
uasort($svi, fn($a, $b) => $po === 'n' ? strcasecmp($a['n'], $b['n']) : ($po === 'k' ? ($b['d']['k'] ?? 0) <=> ($a['d']['k'] ?? 0) : $b[$po] <=> $a[$po]));
$h = ''; foreach (array_slice($svi, 0, 200, true) as $k => $i) { $au = $i['d']['auto'] ?? null; $h .= '<a class="i" href="admin.php?s=igrac&amp;id=' . $k . '"><span>' . ($onl($i) ? '<i class="on1"></i>' : '') . '<b>' . $e($i['n']) . '</b>' . (($i['z'] ?? 0) > $sad ? ' (zabranjen)' : '') . '</span><span class="d">' . $km($i['d']['k'] ?? 0) . '</span><span class="m">' . ($au ? $e(implode(', ', array_map(fn($m) => AUTA_IME[$m], $au['ima']))) : 'Bez auta') . '</span><span class="m">' . $kad($i['zad']) . '</span></a>'; }
$op = ''; foreach (['zad' => 'Zadnji put', 'k' => 'Najviše maraka', 'sek' => 'Najviše vremena', 'n' => 'Ime'] as $k => $t) $op .= '<option value="' . $k . '"' . ($po === $k ? ' selected' : '') . '>' . $t . '</option>';
strana('<section><h2>Igrači (' . $uku . ')</h2><form method="get"><input name="t" value="' . $e($tz) . '" placeholder="Traži ime" size="12" aria-label="Traži ime"><select name="po" aria-label="Poredaj">' . $op . '</select><button>Prikaži</button></form><p class="m">Ukupno u opticaju: ' . $km($uz) . '. Dodirni igrača da mu mijenjaš marke, auta i stvari.</p>' . ($h ?: '<p>Još nema nikoga. Igrač se pojavi čim uđe u igru.</p>') . '</section>' . $kraj, $nav);

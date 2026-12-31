<?php
// Stranica za vlasnika: ko je u gradu, izbacivanje i brisanje rezultata. Lozinka je 'admin_lozinka' u podesavanja.php na serveru.
$pod = is_file(__DIR__ . '/podesavanja.php') ? require __DIR__ . '/podesavanja.php' : [];
$loz = is_array($pod) ? (string)($pod['admin_lozinka'] ?? '') : '';
const FOLDER = __DIR__ . '/podaci';
const ZAGLAVLJE = "<?php exit; ?>\n";
header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-store'); header('X-Frame-Options: DENY'); header('X-Robots-Tag: noindex'); header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'");
$e = fn($t) => htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8');
function strana($t) { echo '<!DOCTYPE html><html lang="bs"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vitez 3D – admin</title><style>body{font:16px/1.45 system-ui,sans-serif;color:#152238;background:#eef2f7;margin:0;padding:18px}main{max-width:720px;margin:auto}h1{font-size:26px}section{background:#fff;border-radius:12px;padding:14px 16px;margin:14px 0}button,input{font:inherit;min-height:44px;border-radius:8px;border:1px solid #b9c5d6;padding:0 14px;background:#fff}button{background:#14498f;color:#fff;border:0;cursor:pointer}button.c{background:#b5361f}.r{display:flex;gap:8px;align-items:center;flex-wrap:wrap;border-top:1px solid #dde4ee;padding:8px 0}.r span{flex:1 1 180px}form{display:inline-flex;gap:8px;flex-wrap:wrap;margin:0}</style><main><h1>Vitez 3D – admin</h1>' . $t . '</main></html>'; exit; }
if (strlen($loz) < 10) { http_response_code(403); strana('<section>Admin stranica je isključena. Uključuje se lozinkom u fajlu s podešavanjima na serveru (najmanje 10 znakova).</section>'); }
session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS'])]); session_name('vitezadmin'); session_start();
$_SESSION['k'] ??= bin2hex(random_bytes(16));
if (!is_dir(FOLDER)) @mkdir(FOLDER, 0755, true);
$z = @fopen(FOLDER . '/zakljucaj.php', 'c'); if (!$z || !flock($z, LOCK_EX)) { http_response_code(500); strana('<section>Folder podaci nije upisiv.</section>'); }
$citaj = function ($f) { $p = FOLDER . '/' . $f; $d = is_file($p) ? json_decode(substr((string)file_get_contents($p), strlen(ZAGLAVLJE)), true) : null; return is_array($d) ? $d : []; };
$pisi = fn($f, $d) => file_put_contents(FOLDER . '/' . $f, ZAGLAVLJE . json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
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
$s = $citaj('stanje.php'); $s['i'] ??= []; $s['b'] ??= []; $sad = microtime(true);
if ($ok) {
  $a = $_POST['a'] ?? ''; $id = (string)($_POST['id'] ?? '');
  if ($a === 'izlaz') { $_SESSION = []; session_destroy(); header('Location: admin.php'); exit; }
  if ($a === 'izbaci' && isset($s['i'][$id])) { $s['b'][$s['i'][$id]['a']] = $sad + (($_POST['d'] ?? '') === 'dan' ? 86400 : 900); $adr = $s['i'][$id]['a']; foreach ($s['i'] as $k => $p) if ($p['a'] === $adr) unset($s['i'][$k]); }
  if ($a === 'pusti') unset($s['b'][$id]);
  if ($a === 'izbaci' || $a === 'pusti') { $s['i'] = (object)$s['i']; $s['b'] = (object)$s['b']; $pisi('stanje.php', $s); }
  if ($a === 'oglas') $pisi('oglasi.php', array_values(array_filter($citaj('oglasi.php'), fn($o) => $o['i'] !== $id)));
  if ($a === 'duh') $pisi('duh.php', []);
  if ($a === 'rez') { $r = $citaj('rez.php'); unset($r[(string)($_POST['g'] ?? '')][$id]); $pisi('rez.php', $r); }
  header('Location: admin.php'); exit;
}
$d = fn($a, $id, $t, $c = '', $x = '') => '<form method="post">' . $kljuc . '<input type="hidden" name="a" value="' . $a . '"><input type="hidden" name="id" value="' . $e($id) . '">' . $x . '<button class="' . $c . '">' . $t . '</button></form>';
$h = ''; foreach ($s['i'] as $k => $p) if ($sad - $p['t'] < 12) $h .= '<div class="r"><span><b>' . $e($p['p']['n'] ?? 'Gost') . '</b></span>' . $d('izbaci', $k, 'Izbaci 15 min', '', '<input type="hidden" name="d" value="kratko">') . $d('izbaci', $k, 'Zabrani 24 h', 'c', '<input type="hidden" name="d" value="dan">') . '</div>';
$b = ''; foreach ($s['b'] as $k => $do) if ($do > $sad) $b .= '<div class="r"><span>Još ' . ceil(($do - $sad) / 60) . ' min</span>' . $d('pusti', $k, 'Pusti nazad') . '</div>';
$l = ''; foreach ($citaj('rez.php') as $g => $L) { $l .= '<h3>' . $e($g) . '</h3>'; foreach (array_slice($L, 0, 20, true) as $k => $x) $l .= '<div class="r"><span>' . $e($x['n']) . ': ' . $e($x['v']) . '</span>' . $d('rez', $k, 'Izbriši', 'c', '<input type="hidden" name="g" value="' . $e($g) . '">') . '</div>'; }
$o = ''; foreach ($citaj('oglasi.php') as $x) $o .= '<div class="r"><span><b>' . $e($x['n']) . '</b>: ' . $e($x['t']) . (count($x['p']) ? ' (prijava: ' . count($x['p']) . ')' : '') . '</span>' . $d('oglas', $x['i'], 'Izbriši', 'c') . '</div>';
$dh = $citaj('duh.php'); if ($dh) $o .= '<div class="r"><span>Najbolja vožnja (duh): ' . $e($dh['n']) . ', ' . $e($dh['v']) . ' s</span>' . $d('duh', 'x', 'Izbriši', 'c') . '</div>';
strana('<section><h2>Oglasna ploča</h2>' . ($o ?: 'Prazna.') . '</section><section><h2>U gradu</h2>' . ($h ?: 'Trenutno nema nikoga.') . '<p>Izbacivanje važi za internet adresu, pa pogađa i druge na istoj mreži (npr. isti kafić).</p></section><section><h2>Izbačeni</h2>' . ($b ?: 'Nema.') . '</section><section><h2>Rang-lista</h2>' . ($l ?: 'Još nema rezultata.') . '</section><form method="get"><button>Osvježi</button></form> ' . $d('izlaz', '', 'Odjavi se'));

<?php
$ru_ = function_exists('getrusage') ? getrusage() : []; // koliko je procesora ovaj PHP proces potrošio prije našeg koda
// Mali server za Vitez 3D: čuva ko je trenutno u gradu i kratko prenosi poruke i glas.
// Igrač nestaje nakon 12 s tišine, a poruka nakon 8 s. Tekst poruka vlasnik u panelu vidi još 7 dana. Trajno se čuvaju rang-lista, nalozi i kartoni igrača za vlasnikov panel (igraci.php).
// Podešavanja su u podesavanja.php (nije u Gitu, pravi se samo na serveru). Ovo su vrijednosti ako tog fajla nema.
$pod = is_file(__DIR__ . '/podesavanja.php') ? require __DIR__ . '/podesavanja.php' : [];
if (!is_array($pod)) $pod = [];
const MAX_IGRACA = 40; // ukupno u gradu, ko prije uđe. Po internet adresi se ništa ne ograničava, jer ih hosting prikazuje kao jednu.
define('LOZINKA', (string)($pod['lozinka'] ?? ''));
const FOLDER = __DIR__ . '/podaci';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function cpu_ms($r) { return (($r['ru_utime.tv_sec'] ?? 0) + ($r['ru_stime.tv_sec'] ?? 0)) * 1000 + (($r['ru_utime.tv_usec'] ?? 0) + ($r['ru_stime.tv_usec'] ?? 0)) / 1000; }
// ime i tablica se provjeravaju samo kad se promijene, ne u svakom zahtjevu
function cist_($t, &$P, $k) { $z = $P['c'][$k] ?? null; if ($z && $z[0] === $t) return $z[1]; require_once __DIR__ . '/psovke_fn.php'; $c = cisti($t); $P['c'][$k] = [$t, $c]; return $c; }
function kraj($c, $o) { http_response_code($c); echo json_encode($o, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') kraj(405, ['g' => 'samo POST']);
// vlasnik je u panelu zatvorio igru: odgovor odmah, bez čitanja podataka
if (is_file(FOLDER . '/zatvoreno.php')) kraj(503, ['g' => 'zatvoreno']);
$or = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($or !== '' && strcasecmp((string)parse_url($or, PHP_URL_HOST), explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]) !== 0) kraj(403, ['g' => 'druga stranica']);
$raw = file_get_contents('php://input', false, null, 0, 60001);
if (strlen($raw) > 60000) kraj(413, ['g' => 'preveliko']);
$u = json_decode($raw, true, 12);
$id = $u['id'] ?? '';
if (!is_array($u) || !is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id)) kraj(400, ['g' => 'neispravno']);
if (LOZINKA !== '' && !hash_equals(LOZINKA, is_string($u['lozinka'] ?? null) ? $u['lozinka'] : '')) kraj(401, ['g' => 'lozinka']);

if (!is_dir(FOLDER) && !@mkdir(FOLDER, 0755, true) && !is_dir(FOLDER)) kraj(500, ['g' => 'folder podaci nije upisiv']);
$zak = @fopen(FOLDER . '/zakljucaj.php', 'c');
if (!$zak) kraj(500, ['g' => 'folder podaci nije upisiv']);
$w0_ = microtime(true);
// čeka red najviše 1,2 s, da gomila zahtjeva ne zauzme cijeli hosting
for ($i = 0; !flock($zak, LOCK_EX | LOCK_NB); $i++) { if ($i > 80) { header('Retry-After: 2'); kraj(503, ['g' => 'zauzeto']); } usleep(random_int(8000, 22000)); }
const ZAGLAVLJE = "<?php exit; ?>\n";
$put = FOLDER . '/stanje.php';
$s = is_file($put) ? json_decode(substr((string)file_get_contents($put), strlen(ZAGLAVLJE)), true) : null;
if (!is_array($s) || !isset($s['so'])) $s = ['so' => bin2hex(random_bytes(16)), 'v' => 1, 'n' => 1, 'i' => [], 'm' => []];
// ključ od kojeg zavise svi kartoni i nalozi ima svoj fajl, da ne nestane ako se stanje.php pokvari
$kf = FOLDER . '/kljuc.php'; $kk = is_file($kf) ? trim(substr((string)file_get_contents($kf), strlen(ZAGLAVLJE))) : '';
if (preg_match('/^[a-f0-9]{32}$/', $kk)) $s['so'] = $kk; elseif (!upisi($kf, $s['so'])) kraj(500, ['g' => 'folder podaci nije upisiv']);
$sad = microtime(true);
$ja = substr(hash_hmac('sha256', $id, $s['so']), 0, 12);
foreach ($s['i'] as $k => $p) if ($sad - $p['t'] > 12) unset($s['i'][$k]);
unset($s['b']);
$s['bi'] = array_filter($s['bi'] ?? [], fn($d) => $d > $sad);
if (isset($s['bi'][$ja])) kraj(403, ['g' => 'izbačen', 'do' => (int)ceil(($s['bi'][$ja] - $sad) / 60)]);
$s['m'] = array_values(array_filter($s['m'], fn($m) => $sad - $m['t'] < 8));

// Kanta žetona: $n u sekundi, najviše $m odjednom. Vraća false kad je prazna.
function zeton(&$k, $n, $m, $sad) { $x = min($m, ($k[0] ?? $m) + ($sad - ($k[1] ?? $sad)) * $n); if ($x < 1) return false; $k = [round($x - 1, 2), $sad]; return true; }
// jedan telefon: najviše 10 zahtjeva u sekundi. Ko nije u gradu dijeli jednu kantu sa svima koji nisu.
$r_ = isset($u['r']) && is_array($u['r']);
if (isset($s['i'][$ja])) { if (!zeton($s['i'][$ja]['q'], 10, 40, $sad)) kraj(429, ['g' => 'sporije']); }
elseif (!zeton($s['zv'], 15, 120, $sad)) kraj(429, ['g' => 'zauzeto']);
if ($r_) snimi($put, $s);

// --- posebni zahtjevi: nalozi (nadimak i PIN), oglasna ploča i „duh“ najbolje vožnje
if (isset($u['r']) && is_array($u['r']) && ($u['r']['a'] ?? '') === 's_javi') { require_once __DIR__ . '/igraci.php'; ig_javi($u['r'], $ja, $sad, $s, $put); }
if (isset($u['r']) && is_array($u['r']) && ($u['r']['a'] ?? '') === 's_kupi') { require_once __DIR__ . '/igraci.php'; ig_kupi($u['r'], $ja, $sad, $s); }
if (isset($u['r']) && is_array($u['r']) && ($u['r']['a'] ?? '') === 's_prij') { require_once __DIR__ . '/psovke_fn.php'; require_once __DIR__ . '/igraci.php'; ig_prijedlog($u['r'], $sad, $s); }
if (isset($u['r']) && is_array($u['r'])) { require_once __DIR__ . '/psovke_fn.php'; require __DIR__ . '/dodatno.php'; dodatno($u['r'], $sad, $s['so'], (int)($s['re'] ?? 0)); }

// prvo novi fajl pa zamjena, da prekid usred upisa ne ostavi pola fajla
function upisi($p, $t) { $n = $p . '.novo.php'; return $t !== false && file_put_contents($n, ZAGLAVLJE . $t) === strlen(ZAGLAVLJE . $t) && rename($n, $p); }
function snimi($put, $s) { $s['i'] = (object)$s['i']; $s['bi'] = (object)($s['bi'] ?? []); upisi($put, json_encode($s, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE)); }
if (!empty($u['odlazi'])) { unset($s['i'][$ja]); snimi($put, $s); kraj(200, ['ok' => 1]); }

if (!isset($s['i'][$ja])) {
  // mjesto dobije samo pravi igrač: mora poslati ime i položaj
  if (!is_string($u['p']['n'] ?? null) || !is_array($u['p']['p'] ?? null)) kraj(400, ['g' => 'neispravno']);
  $uid = is_string($u['u'] ?? null) && preg_match('/^[a-f0-9]{32}$/', $u['u']) ? $u['u'] : ''; require_once __DIR__ . '/igraci.php';
  $kl = $uid === '' ? '' : substr(hash_hmac('sha256', 'i' . $uid, $s['so']), 0, 16); $kt = $kl === '' ? [] : ig_citaj('i_' . $kl . '.php');
  if (($kt['z'] ?? 0) > $sad) kraj(403, ['g' => 'izbačen', 'do' => (int)ceil(($kt['z'] - $sad) / 60)]);
  // zaštitni režim iz panela: ulaze samo oni koje igra već zna
  if (($s['re'] ?? 0) === 1 && ($kt['sek'] ?? 0) < POZNAT_SEK) kraj(503, ['g' => 'poznati']);
  if (count($s['i']) >= MAX_IGRACA) { // pun grad: mjesto gubi samo onaj ko se 5 minuta nije ni pomjerio
    $st = null; foreach ($s['i'] as $k => $p) if ($sad - ($p['tp'] ?? $sad) > 300 && ($st === null || $p['tp'] < $s['i'][$st]['tp'])) $st = $k;
    if ($st === null) kraj(503, ['g' => 'puno']); unset($s['i'][$st]);
  }
  $s['i'][$ja] = ['p' => [], 'v' => ++$s['v'], 't' => $sad, 'tp' => $sad, 'z' => 16, 'o' => $sad]; if ($kt) $s['i'][$ja]['kl'] = $kl;
}
$P = &$s['i'][$ja];
$P['t'] = $sad;
if (isset($u['p']['n'])) $u['p']['n'] = is_string($u['p']['n']) ? cist_(mb_substr($u['p']['n'], 0, 16, 'UTF-8'), $P, 'n') : 'Gost';
if (isset($u['p']) && is_array($u['p']) && strlen(json_encode($u['p'])) <= 2048 && json_encode($u['p']) !== json_encode($P['p'])) { if (isset($u['p']['ek'][0])) $u['p']['ek'][0] = is_string($u['p']['ek'][0]) ? cist_(mb_substr($u['p']['ek'][0], 0, 14, 'UTF-8'), $P, 'e') : ''; if (isset($u['p']['ga'][3])) $u['p']['ga'][3] = is_string($u['p']['ga'][3]) ? cist_(mb_substr($u['p']['ga'][3], 0, 9, 'UTF-8'), $P, 'g') : ''; if (($u['p']['p'] ?? null) !== ($P['p']['p'] ?? null)) $P['tp'] = $sad; $P['p'] = $u['p']; $P['v'] = ++$s['v']; }
// najviše oko 6 poruka u sekundi po igraču
$P['z'] = min(24, $P['z'] + ($sad - $P['o']) * 6); $P['o'] = $sad;
$pol = $P['p']['p'] ?? null;
$odb = 0; $opo = null;
foreach (array_slice(is_array($u['m'] ?? null) ? $u['m'] : [], 0, 12) as $m) {
  $t = $m['t'] ?? ''; $d = $m['d'] ?? null;
  if (!in_array($t, ['chat', 'glas'], true) || !is_array($d) || strlen(json_encode($d)) > 4096 || $P['z'] < 1) { $odb++; continue; }
  if ($t === 'chat') { if (!is_string($d['t'] ?? null)) { $odb++; continue; } $pun = mb_substr(mb_scrub($d['t'], 'UTF-8'), 0, 140, 'UTF-8'); require_once __DIR__ . '/psovke_fn.php'; require_once __DIR__ . '/igraci.php'; if ($q = ig_cuti($P, $ja, $sad)) { $opo = $q; continue; } [$vr, $d['t']] = provjeri($pun); ig_poruka($P, $ja, $pun, $d, $pol, $s['i'], $sad, $vr); if ($vr) $opo = ig_opomeni($P, $ja, $vr, $sad); if ($vr === 2) { $P['z'] -= 1; continue; } $P['z'] -= 2; }
  $P['z'] -= 1;
  $s['m'][] = ['n' => $s['n']++, 't' => $sad, 'o' => $ja, 'k' => $t, 'd' => $d, 'p' => $pol];
}
// --- rang-lista: vrijeme trke i bodovi se pamte kao najbolji, pobjede se sabiraju
// igra => [vrsta, najmanje, najviše]; 'min' = manje je bolje, 'max' = više je bolje, 'zbir' = sabira se po jedan
const IGRE = ['trka' => ['min', 45, 1200], 'kos' => ['max', 1, 90], 'penali' => ['zbir', 1, 1], 'pikado' => ['zbir', 1, 1], 'covjece' => ['zbir', 1, 1], 'skrivaca' => ['zbir', 1, 1], 'zadaci' => ['zbir', 1, 1], 'spust' => ['min', 15, 900], 'bilijar' => ['zbir', 1, 1], 'kviz' => ['zbir', 1, 1], 'blago' => ['zbir', 1, 1], 'taksi' => ['zbir', 1, 1], 'riba' => ['max', 0.1, 14], 'kuglanje' => ['max', 1, 150], 'sah' => ['zbir', 1, 1], 'posao' => ['zbir', 1, 1], 'sanke' => ['min', 12, 900], 'drift' => ['max', 50, 30000], 'radar' => ['max', 40, 210]];
$rez = null;
if (!empty($u['rez']) || !empty($u['lista'])) {
  $rp = FOLDER . '/rez.php';
  $rez = is_file($rp) ? json_decode(substr((string)file_get_contents($rp), strlen(ZAGLAVLJE)), true) : [];
  if (!is_array($rez)) $rez = [];
  $q = $u['rez'] ?? null; $uid = is_array($q) ? ($q['u'] ?? '') : '';
  if (is_array($q) && is_string($uid) && preg_match('/^[a-f0-9]{32}$/', $uid) && isset(IGRE[$q['g'] ?? '']) && is_numeric($q['v'] ?? null) && $sad - ($P['r'] ?? 0) > 4) {
    [$vr, $min, $max] = IGRE[$q['g']]; $v = round((float)$q['v'], 2); $kl = substr(hash_hmac('sha256', $uid, $s['so']), 0, 16);
    if ($v >= $min && $v <= $max) {
      $P['r'] = $sad; $L = $rez[$q['g']] ?? []; $st = $L[$kl]['v'] ?? null;
      $L[$kl] = ['n' => (string)($P['p']['n'] ?? 'Gost'), 'v' => $st === null ? $v : ($vr === 'min' ? min($st, $v) : ($vr === 'max' ? max($st, $v) : $st + 1)), 'd' => (int)$sad];
      uasort($L, fn($a, $b) => $vr === 'min' ? $a['v'] <=> $b['v'] : $b['v'] <=> $a['v']);
      $rez[$q['g']] = array_slice($L, 0, 100, true);
      file_put_contents($rp, ZAGLAVLJE . json_encode($rez, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }
  }
}
// obavijest vlasnika svima: šalje se dok je igrač ne potvrdi; 'vid' broji koliko ih je dobilo
$obv = null; $q = $s['ob'] ?? null;
if ($q && $q['do'] > $sad && isset($u['ob']) && (int)$u['ob'] < $q['i']) { $obv = [$q['i'], $q['t']]; if (($P['ob'] ?? 0) !== $q['i']) { $P['ob'] = $q['i']; $s['ob']['vid']++; } }
unset($P);
if (count($s['m']) > 400) $s['m'] = array_slice($s['m'], -400);
// koliko zahtjeva stiže u minuti, da vlasnik u panelu vidi navalu
$mi = (int)($sad / 60); if (($s['br'][0] ?? 0) !== $mi) { $s['br'] = [$mi, 0, ($s['br'][0] ?? 0) === $mi - 1 ? $s['br'][1] : 0]; } $s['br'][1]++;
// Mjerenje opterećenja. Kad server kasni (čeka procesor), $fk raste i svi se telefoni rjeđe javljaju; kad se odmori, vraća se na 1.
$op = $s['op'] ?? []; $wa = (microtime(true) - $w0_) * 1000; $op['w'] = round(($op['w'] ?? $wa) * .97 + min($wa, 600) * .03, 2);
$c0 = cpu_ms($ru_); $c1 = $ru_ ? cpu_ms(getrusage()) - $c0 : 0; $op['c'] = round(($op['c'] ?? $c1) * .97 + $c1 * .03, 2);
// n: udio svježe pokrenutih PHP procesa, p: koliko procesora pojede samo pokretanje
$pi = getmypid(); $nov = !in_array($pi, $op['d'] ?? [], true); if ($nov) { $op['d'] = array_slice([...($op['d'] ?? []), $pi], -60); $op['p'] = round(($op['p'] ?? $c0) * .95 + $c0 * .05, 2); } $op['n'] = round(($op['n'] ?? 0) * .99 + ($nov ? .01 : 0), 4);
if ($sad - ($op['t'] ?? 0) > 4) { $op['t'] = (int)$sad; $f = $op['f'] ?? 1; $op['f'] = round($op['w'] > 45 ? min(2.5, $f * 1.15) : ($op['w'] < 18 ? max(1, $f * .96) : $f), 2); }
$s['op'] = $op;
$kop = ($s['kd'] ?? '') !== date('Y-m-d'); if ($kop) $s['kd'] = date('Y-m-d');
snimi($put, $s);
if ($kop) { require_once __DIR__ . '/kopije.php'; require_once __DIR__ . '/igraci.php'; try { kop_dnevno($s); } catch (Throwable $q) {} } // jednom dnevno kopija svih podataka
flock($zak, LOCK_UN); fclose($zak);

// odgovor: samo ono što se promijenilo, i samo poruke koje ovaj igrač smije čuti
$v = (int)($u['v'] ?? 0); $n = (int)($u['n'] ?? -1); $lj = [];
foreach ($s['i'] as $k => $p) if ($p['v'] > $v && $k !== $ja) $lj[$k] = $p['p'];
$po = [];
if ($n >= 0) foreach ($s['m'] as $m) {
  if ($m['n'] < $n || $m['o'] === $ja) continue;
  $gl = $m['k'] === 'glas'; // glas se čuje do 30 m, a „cijeli grad“ važi samo za pisane poruke
  if ($gl || ($m['d']['all'] ?? false) !== true) {
    $a = $m['p']; if (!is_array($a) || !is_array($pol) || ($a[5] ?? 0) !== ($pol[5] ?? 0) || hypot((float)($a[0] ?? 0) - (float)($pol[0] ?? 0), (float)($a[1] ?? 0) - (float)($pol[1] ?? 0)) > ($gl ? 32 : 62)) continue;
  }
  $po[] = ['o' => $m['o'], 'k' => $m['k'], 'd' => $m['d']];
}
$od = ['ja' => $ja, 'vr' => (int)round(microtime(true) * 1000), 'v' => $s['v'], 'n' => $s['n'], 'svi' => array_map('strval', array_keys($s['i'])), 'lj' => (object)$lj, 'm' => $po, 'odb' => $odb];
$bi = count($s['i']); $ce = $bi > 42 ? 1100 : ($bi > 28 ? 900 : ($bi > 15 ? 700 : ($bi > 7 ? 480 : 330))); if ($bi > 7 || $op['f'] > 1) $od['ce'] = (int)($ce * $op['f']); // što je više ljudi, to se telefoni rjeđe javljaju
if ($opo) $od['opo'] = $opo; if ($obv) $od['ob'] = $obv;
if ($rez !== null) { $od['lista'] = new stdClass; foreach ($rez as $k => $L) $od['lista']->$k = array_map(fn($x) => [$x['n'], $x['v']], array_slice(array_values($L), 0, 10)); }
kraj(200, $od);

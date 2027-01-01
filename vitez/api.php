<?php
// Mali server za Vitez 3D: čuva ko je trenutno u gradu i kratko prenosi poruke i glas.
// Igrač nestaje nakon 12 s tišine, a poruka nakon 8 s. Tekst poruka vlasnik u panelu vidi još 7 dana. Trajno se čuvaju rang-lista, nalozi i kartoni igrača za vlasnikov panel (igraci.php).
// Podešavanja su u podesavanja.php (nije u Gitu, pravi se samo na serveru). Ovo su vrijednosti ako tog fajla nema.
$pod = is_file(__DIR__ . '/podesavanja.php') ? require __DIR__ . '/podesavanja.php' : [];
if (!is_array($pod)) $pod = [];
define('MAX_IGRACA', (int)($pod['max_igraca'] ?? 40));
define('MAX_PO_ADRESI', (int)($pod['max_po_adresi'] ?? 12));
define('DNEVNA_ZARADA', max(1, (int)($pod['dnevna_zarada'] ?? 200)));
define('LOZINKA', (string)($pod['lozinka'] ?? ''));
const FOLDER = __DIR__ . '/podaci';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
require __DIR__ . '/psovke_fn.php';
function kraj($c, $o) { http_response_code($c); echo json_encode($o, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') kraj(405, ['g' => 'samo POST']);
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
if (!$zak || !flock($zak, LOCK_EX)) kraj(500, ['g' => 'folder podaci nije upisiv']);
const ZAGLAVLJE = "<?php exit; ?>\n";
$put = FOLDER . '/stanje.php';
$s = is_file($put) ? json_decode(substr((string)file_get_contents($put), strlen(ZAGLAVLJE)), true) : null;
if (!is_array($s) || !isset($s['so'])) $s = ['so' => bin2hex(random_bytes(16)), 'v' => 1, 'n' => 1, 'i' => [], 'm' => []];
// ključ od kojeg zavise svi kartoni i nalozi ima svoj fajl, da ne nestane ako se stanje.php pokvari
$kf = FOLDER . '/kljuc.php'; $kk = is_file($kf) ? trim(substr((string)file_get_contents($kf), strlen(ZAGLAVLJE))) : '';
if (preg_match('/^[a-f0-9]{32}$/', $kk)) $s['so'] = $kk; elseif (!upisi($kf, $s['so'])) kraj(500, ['g' => 'folder podaci nije upisiv']);
$sad = microtime(true);
$ja = substr(hash_hmac('sha256', $id, $s['so']), 0, 12);
$adr = substr(hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', $s['so']), 0, 12);
foreach ($s['i'] as $k => $p) if ($sad - $p['t'] > 12) unset($s['i'][$k]);
$s['b'] = array_filter($s['b'] ?? [], fn($d) => $d > $sad);
if (isset($s['b'][$adr])) kraj(403, ['g' => 'izbačen', 'do' => (int)ceil(($s['b'][$adr] - $sad) / 60)]);
$s['bi'] = array_filter($s['bi'] ?? [], fn($d) => $d > $sad);
if (isset($s['bi'][$ja])) kraj(403, ['g' => 'izbačen', 'do' => (int)ceil(($s['bi'][$ja] - $sad) / 60)]);
$s['m'] = array_values(array_filter($s['m'], fn($m) => $sad - $m['t'] < 8));

// --- posebni zahtjevi: nalozi (nadimak i PIN), oglasna ploča i „duh“ najbolje vožnje
if (isset($u['r']) && is_array($u['r']) && ($u['r']['a'] ?? '') === 's_javi') { require_once __DIR__ . '/igraci.php'; ig_javi($u['r'], $ja, $adr, $sad, $s, $put); }
if (isset($u['r']) && is_array($u['r']) && ($u['r']['a'] ?? '') === 's_kupi') { require_once __DIR__ . '/igraci.php'; ig_kupi($u['r'], $ja, $sad, $s); }
if (isset($u['r']) && is_array($u['r']) && ($u['r']['a'] ?? '') === 's_prij') { require_once __DIR__ . '/igraci.php'; ig_prijedlog($u['r'], $adr, $sad, $s); }
if (isset($u['r']) && is_array($u['r'])) { require __DIR__ . '/dodatno.php'; dodatno($u['r'], $adr, $sad, $s['so']); }

// prvo novi fajl pa zamjena, da prekid usred upisa ne ostavi pola fajla
function upisi($p, $t) { $n = $p . '.novo.php'; return $t !== false && file_put_contents($n, ZAGLAVLJE . $t) === strlen(ZAGLAVLJE . $t) && rename($n, $p); }
function snimi($put, $s) { $s['i'] = (object)$s['i']; $s['b'] = (object)($s['b'] ?? []); $s['bi'] = (object)($s['bi'] ?? []); upisi($put, json_encode($s, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE)); }
if (!empty($u['odlazi'])) { unset($s['i'][$ja]); snimi($put, $s); kraj(200, ['ok' => 1]); }

if (!isset($s['i'][$ja])) {
  if (count($s['i']) >= MAX_IGRACA) kraj(503, ['g' => 'puno']);
  if (count(array_filter($s['i'], fn($p) => $p['a'] === $adr)) >= MAX_PO_ADRESI) kraj(429, ['g' => 'previše s iste adrese']);
  $s['i'][$ja] = ['p' => new stdClass, 'v' => ++$s['v'], 't' => $sad, 'a' => $adr, 'z' => 16, 'o' => $sad];
}
$P = &$s['i'][$ja];
$P['t'] = $sad;
if (isset($u['p']['n'])) $u['p']['n'] = is_string($u['p']['n']) ? cisti(mb_substr($u['p']['n'], 0, 16, 'UTF-8')) : 'Gost';
if (isset($u['p']) && is_array($u['p']) && strlen(json_encode($u['p'])) <= 2048 && json_encode($u['p']) !== json_encode($P['p'])) { if (isset($u['p']['ek'][0])) $u['p']['ek'][0] = is_string($u['p']['ek'][0]) ? cisti(mb_substr($u['p']['ek'][0], 0, 14, 'UTF-8')) : ''; if (isset($u['p']['ga'][3])) $u['p']['ga'][3] = is_string($u['p']['ga'][3]) ? cisti(mb_substr($u['p']['ga'][3], 0, 9, 'UTF-8')) : ''; $P['p'] = $u['p']; $P['v'] = ++$s['v']; }
// najviše oko 6 poruka u sekundi po igraču
$P['z'] = min(24, $P['z'] + ($sad - $P['o']) * 6); $P['o'] = $sad;
$pol = $P['p']['p'] ?? null;
$odb = 0; $opo = null;
foreach (array_slice(is_array($u['m'] ?? null) ? $u['m'] : [], 0, 12) as $m) {
  $t = $m['t'] ?? ''; $d = $m['d'] ?? null;
  if (!in_array($t, ['chat', 'glas'], true) || !is_array($d) || strlen(json_encode($d)) > 4096 || $P['z'] < 1) { $odb++; continue; }
  if ($t === 'chat') { if (!is_string($d['t'] ?? null)) { $odb++; continue; } $pun = mb_substr(mb_scrub($d['t'], 'UTF-8'), 0, 140, 'UTF-8'); require_once __DIR__ . '/igraci.php'; if ($q = ig_cuti($P, $ja, $sad)) { $opo = $q; continue; } [$vr, $d['t']] = provjeri($pun); ig_poruka($P, $ja, $pun, $d, $pol, $s['i'], $sad, $vr); if ($vr) $opo = ig_opomeni($P, $ja, $vr, $sad); if ($vr === 2) { $P['z'] -= 1; continue; } }
  $P['z'] -= 1;
  $s['m'][] = ['n' => $s['n']++, 't' => $sad, 'o' => $ja, 'k' => $t, 'd' => $d, 'p' => $pol];
}
// --- rang-lista: vrijeme trke i bodovi se pamte kao najbolji, pobjede se sabiraju
// igra => [vrsta, najmanje, najviše]; 'min' = manje je bolje, 'max' = više je bolje, 'zbir' = sabira se po jedan
const IGRE = ['trka' => ['min', 45, 1200], 'kos' => ['max', 1, 90], 'penali' => ['zbir', 1, 1], 'pikado' => ['zbir', 1, 1], 'covjece' => ['zbir', 1, 1], 'skrivaca' => ['zbir', 1, 1], 'zadaci' => ['zbir', 1, 1], 'spust' => ['min', 15, 900], 'bilijar' => ['zbir', 1, 1], 'kviz' => ['zbir', 1, 1], 'blago' => ['zbir', 1, 1], 'taksi' => ['zbir', 1, 1], 'riba' => ['max', 0.1, 14], 'kuglanje' => ['max', 1, 150], 'sah' => ['zbir', 1, 1], 'posao' => ['zbir', 1, 1], 'sanke' => ['min', 12, 900], 'drift' => ['max', 50, 30000], 'radar' => ['max', 40, 170]];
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
snimi($put, $s);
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
if ($opo) $od['opo'] = $opo; if ($obv) $od['ob'] = $obv;
if ($rez !== null) { $od['lista'] = new stdClass; foreach ($rez as $k => $L) $od['lista']->$k = array_map(fn($x) => [$x['n'], $x['v']], array_slice(array_values($L), 0, 10)); }
kraj(200, $od);

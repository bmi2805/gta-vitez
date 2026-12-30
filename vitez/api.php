<?php
// Mali server za Vitez 3D: čuva ko je trenutno u gradu i kratko prenosi poruke i glas.
// Ništa se ne čuva trajno: igrač nestaje nakon 12 s tišine, a poruka nakon 8 s.
// Podešavanja su u podesavanja.php (nije u Gitu, pravi se samo na serveru). Ovo su vrijednosti ako tog fajla nema.
$pod = is_file(__DIR__ . '/podesavanja.php') ? require __DIR__ . '/podesavanja.php' : [];
if (!is_array($pod)) $pod = [];
define('MAX_IGRACA', (int)($pod['max_igraca'] ?? 40));
define('MAX_PO_ADRESI', (int)($pod['max_po_adresi'] ?? 12));
define('LOZINKA', (string)($pod['lozinka'] ?? ''));
const FOLDER = __DIR__ . '/podaci';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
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
$sad = microtime(true);
$ja = substr(hash_hmac('sha256', $id, $s['so']), 0, 12);
$adr = substr(hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', $s['so']), 0, 12);
foreach ($s['i'] as $k => $p) if ($sad - $p['t'] > 12) unset($s['i'][$k]);
$s['m'] = array_values(array_filter($s['m'], fn($m) => $sad - $m['t'] < 8));

function snimi($put, $s) { $s['i'] = (object)$s['i']; file_put_contents($put, ZAGLAVLJE . json_encode($s, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)); }
if (!empty($u['odlazi'])) { unset($s['i'][$ja]); snimi($put, $s); kraj(200, ['ok' => 1]); }

if (!isset($s['i'][$ja])) {
  if (count($s['i']) >= MAX_IGRACA) kraj(503, ['g' => 'puno']);
  if (count(array_filter($s['i'], fn($p) => $p['a'] === $adr)) >= MAX_PO_ADRESI) kraj(429, ['g' => 'previše s iste adrese']);
  $s['i'][$ja] = ['p' => new stdClass, 'v' => ++$s['v'], 't' => $sad, 'a' => $adr, 'z' => 16, 'o' => $sad];
}
$P = &$s['i'][$ja];
$P['t'] = $sad;
if (isset($u['p']) && is_array($u['p']) && strlen(json_encode($u['p'])) <= 2048 && json_encode($u['p']) !== json_encode($P['p'])) { $P['p'] = $u['p']; $P['v'] = ++$s['v']; }
// najviše oko 6 poruka u sekundi po igraču
$P['z'] = min(24, $P['z'] + ($sad - $P['o']) * 6); $P['o'] = $sad;
$pol = $P['p']['p'] ?? null;
$odb = 0;
foreach (array_slice(is_array($u['m'] ?? null) ? $u['m'] : [], 0, 12) as $m) {
  $t = $m['t'] ?? ''; $d = $m['d'] ?? null;
  if (!in_array($t, ['chat', 'glas'], true) || !is_array($d) || strlen(json_encode($d)) > 4096 || $P['z'] < 1) { $odb++; continue; }
  $P['z'] -= 1;
  $s['m'][] = ['n' => $s['n']++, 't' => $sad, 'o' => $ja, 'k' => $t, 'd' => $d, 'p' => $pol];
}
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
  if (($m['d']['all'] ?? false) !== true) {
    $a = $m['p']; if (!is_array($a) || !is_array($pol) || ($a[5] ?? 0) !== ($pol[5] ?? 0) || hypot((float)($a[0] ?? 0) - (float)($pol[0] ?? 0), (float)($a[1] ?? 0) - (float)($pol[1] ?? 0)) > 62) continue;
  }
  $po[] = ['o' => $m['o'], 'k' => $m['k'], 'd' => $m['d']];
}
kraj(200, ['ja' => $ja, 'v' => $s['v'], 'n' => $s['n'], 'svi' => array_map('strval', array_keys($s['i'])), 'lj' => (object)$lj, 'm' => $po, 'odb' => $odb]);

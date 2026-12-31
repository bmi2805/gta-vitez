<?php
// Kartoni igrača za vlasnikov panel: nadimak, marke, auta i kad je ko igrao. Internet adresa se ne upisuje.
// Svaki igrač ima svoj fajl i_*.php, a posjete su po danima u dan_*.php. Koriste ga api.php i admin.php, koji drže zaključan folder.
if (!defined('ZAGLAVLJE')) { http_response_code(404); exit; }
date_default_timezone_set('Europe/Sarajevo');
const AUTA_IME = ['Kompakt', 'Sportska limuzina', 'Velika limuzina', 'Karavan', 'Terenac', 'Stari kompakt'];
const FELGE_IME = [1 => 'Krakovi', 2 => 'Pune crne', 3 => 'Mrežica', 4 => 'Zlatne'];
const STVARI = ['d5' => 'Kruna', 'd6' => 'Zimska kapa', 'd7' => 'Cilindar', 'd8' => 'Slušalice', 'r5' => 'Zlatni dres', 'r6' => 'Dugini dres', 'v1' => 'Kombi', 'v2' => 'Motor', 'v3' => 'Traktor', 'b0x1d5fae' => 'Farba plava', 'b0xc8412b' => 'Farba crvena', 'b0x2f7d4f' => 'Farba zelena', 'b0xe27aa0' => 'Farba roza', 'b0x15171b' => 'Farba crna', 'b0xd9a521' => 'Farba zlatna', 'p1' => 'Smeđi pas', 'p2' => 'Crni pas', 'p3' => 'Bijeli pas'];
function ig_citaj($f) { $p = FOLDER . '/' . $f; $d = is_file($p) ? json_decode(substr((string)file_get_contents($p), strlen(ZAGLAVLJE)), true) : null; return is_array($d) ? $d : []; }
function ig_pisi($f, $d) { return file_put_contents(FOLDER . '/' . $f, ZAGLAVLJE . json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) !== false; }
function ig_naredba(&$i, $v, $x) { $i['nk'] = ($i['nk'] ?? 0) + 1; $i['c'][] = [$i['nk'], $v, $x]; $i['c'] = array_slice($i['c'], -60); }
// samo ono što panel prikazuje, u granicama
function ig_stanje($d) {
  $cio = fn($x, $m) => is_int($x) && $x >= 0 && $x <= $m; $o = ['k' => is_numeric($d['k'] ?? null) ? round(max(0, min(1e7, (float)$d['k'])), 2) : 0];
  $o['kup'] = array_values(array_unique(array_filter(array_slice(is_array($d['kup'] ?? null) ? $d['kup'] : [], 0, 60), fn($x) => is_string($x) && isset(STVARI[$x]))));
  $a = $d['auto'] ?? null; if (is_array($a) && $cio($a['m'] ?? null, 5)) { $o['auto'] = ['m' => $a['m'], 'ima' => array_values(array_unique(array_filter(is_array($a['ima'] ?? null) ? $a['ima'] : [], fn($x) => $cio($x, 5)))), 'fi' => array_values(array_unique(array_filter(is_array($a['fi'] ?? null) ? $a['fi'] : [], fn($x) => $cio($x, 4)))), 'b' => preg_match('/^#[0-9a-f]{6}$/', (string)($a['b'] ?? '')) ? $a['b'] : '#888888', 't' => is_string($a['t'] ?? null) ? cisti(mb_substr($a['t'], 0, 9, 'UTF-8')) : '']; }
  $o['g'] = is_string($d['g'] ?? null) ? mb_substr($d['g'], 0, 40, 'UTF-8') : ''; return $o;
}
function ig_javi($r, $ja, $adr, $sad, &$s, $put) {
  $uid = $r['u'] ?? ''; if (!is_string($uid) || !preg_match('/^[a-f0-9]{32}$/', $uid)) kraj(400, ['g' => 'neispravno']);
  $kl = substr(hash_hmac('sha256', 'i' . $uid, $s['so']), 0, 16); $f = 'i_' . $kl . '.php'; $i = ig_citaj($f); $t = (int)$sad;
  if (!$i) {
    $l = array_filter(ig_citaj('limiti.php'), fn($x) => $x[1] > $sad); $x = $l['i' . $adr] ?? [0, $sad + 86400]; if ($x[0] >= 25 || count(glob(FOLDER . '/i_*.php') ?: []) >= 3000) kraj(429, ['g' => 'previše']);
    $x[0]++; $l['i' . $adr] = $x; ig_pisi('limiti.php', $l); $i = ['prvi' => $t, 'zad' => 0, 'sek' => 0, 'pos' => 0, 'c' => [], 'nk' => 0];
  }
  if (($i['z'] ?? 0) > $sad) { $s['bi'][$ja] = $i['z']; unset($s['i'][$ja]); snimi($put, $s); kraj(403, ['g' => 'izbačen', 'do' => (int)ceil(($i['z'] - $sad) / 60)]); }
  $i['n'] = is_string($r['n'] ?? null) && trim($r['n']) !== '' ? cisti(mb_substr(trim($r['n']), 0, 16, 'UTF-8')) : 'Gost'; $i['ja'] = $ja;
  // nalog se prikaže samo ako je igrač stvarno prijavljen
  $i['nal'] = ''; if (is_string($r['na'] ?? null) && is_string($r['t'] ?? null) && $r['na'] !== '') { $n = ig_citaj('n_' . substr(hash_hmac('sha256', mb_strtolower($r['na'], 'UTF-8'), $s['so']), 0, 32) . '.php'); $th = hash('sha256', $r['t']); foreach ($n['t'] ?? [] as $x) if (hash_equals($x, $th)) $i['nal'] = $n['ime']; }
  if (is_array($r['d'] ?? null)) $i['d'] = ig_stanje($r['d']);
  $raz = $t - $i['zad']; if ($raz > 0 && $raz < 150) $i['sek'] += $raz;
  // posjete po danu: ista posjeta traje dok nema pauze duže od 10 minuta
  $df = 'dan_' . date('Y-m-d', $t) . '.php'; $dn = ig_citaj($df); $L = $dn[$kl] ?? []; $z = count($L) - 1;
  if ($z >= 0 && $t - $L[$z][1] < 600) $L[$z][1] = $t; else { $L[] = [$t, $t]; if ($raz >= 600) $i['pos']++; } $dn[$kl] = array_slice($L, -40); ig_pisi($df, $dn);
  $i['zad'] = $t; $ack = (int)($r['ack'] ?? 0); $i['c'] = array_values(array_filter($i['c'] ?? [], fn($c) => $c[0] > $ack)); ig_pisi($f, $i); kraj(200, ['c' => $i['c']]);
}

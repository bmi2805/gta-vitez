<?php
require_once __DIR__ . '/psovke_fn.php';
// Kartoni igrača za vlasnikov panel: nadimak, marke, auta i kad je ko igrao. Internet adresa se ne upisuje.
// Svaki igrač ima svoj fajl i_*.php, a posjete su po danima u dan_*.php. Koriste ga api.php i admin.php, koji drže zaključan folder.
if (!defined('ZAGLAVLJE')) { http_response_code(404); exit; }
date_default_timezone_set('Europe/Sarajevo');
const AUTA_IME = ['Kompakt', 'Sportska limuzina', 'Velika limuzina', 'Karavan', 'Terenac', 'Stari kompakt', 'Kupe', 'Stara limuzina', 'Minibus', 'Pikap', 'Mališan'];
const FELGE_IME = [1 => 'Krakovi', 2 => 'Pune crne', 3 => 'Mrežica', 4 => 'Zlatne'];
const STVARI = ['d5' => 'Kruna', 'd6' => 'Zimska kapa', 'd7' => 'Cilindar', 'd8' => 'Slušalice', 'r5' => 'Zlatni dres', 'r6' => 'Dugini dres', 'v1' => 'Kombi', 'v2' => 'Motor', 'v3' => 'Traktor', 'b0x1d5fae' => 'Boja plava', 'b0xc8412b' => 'Boja crvena', 'b0x2f7d4f' => 'Boja zelena', 'b0xe27aa0' => 'Boja roza', 'b0x15171b' => 'Boja crna', 'b0xd9a521' => 'Boja zlatna', 'p1' => 'Smeđi pas', 'p2' => 'Crni pas', 'p3' => 'Bijeli pas', 'l1' => 'Metalik lak', 'l2' => 'Mat lak', 'u1' => 'Dvije pruge', 'u2' => 'Široka pruga', 'u3' => 'Bočna linija', 'm1' => 'Motor: čipovan', 'm2' => 'Motor: turbo', 'm3' => 'Motor: trkaći', 'x1' => 'Nitro', 'z1' => 'Spojler: mali', 'z2' => 'Spojler: sportski', 'z3' => 'Spojler: trkaće krilo', 'n1' => 'Neon plavi', 'n2' => 'Neon crveni', 'n3' => 'Neon zeleni', 'n4' => 'Neon ljubičasti'];
function ig_citaj($f) { $p = FOLDER . '/' . $f; $d = is_file($p) ? json_decode(substr((string)file_get_contents($p), strlen(ZAGLAVLJE)), true) : null; return is_array($d) ? $d : []; }
function ig_pisi($f, $d) { $t = json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE); if ($t === false) return false; $p = FOLDER . '/' . $f; $n = FOLDER . '/novo.tmp.php'; $t = ZAGLAVLJE . $t; return file_put_contents($n, $t) === strlen($t) && rename($n, $p); }
// Cijene iste kao u igri: ekonomija.js (ROBA), garaza.js (CIJ, FEL, LAK, PRU, MOT, NIT, SPO, NEO) i stan.js (NAM). Naplaćuje se po ovom spisku.
const CIJENE = ['d5' => 40, 'd6' => 10, 'd7' => 25, 'd8' => 15, 'r5' => 30, 'r6' => 20, 'v1' => 40, 'v2' => 60, 'v3' => 50, 'b0x1d5fae' => 10, 'b0xc8412b' => 10, 'b0x2f7d4f' => 10, 'b0xe27aa0' => 10, 'b0x15171b' => 15, 'b0xd9a521' => 50, 'p1' => 30, 'p2' => 30, 'p3' => 30,
  'a0' => 60, 'a1' => 140, 'a2' => 160, 'a3' => 70, 'a4' => 110, 'a5' => 25, 'a6' => 260, 'a7' => 55, 'a8' => 90, 'a9' => 120, 'a10' => 35, 'f1' => 10, 'f2' => 15, 'f3' => 20, 'f4' => 35, 'l1' => 20, 'l2' => 30, 'u1' => 10, 'u2' => 10, 'u3' => 8, 'm1' => 150, 'm2' => 300, 'm3' => 600, 'x1' => 400, 'z1' => 80, 'z2' => 120, 'z3' => 200, 'n1' => 100, 'n2' => 100, 'n3' => 100, 'n4' => 100,
  's0_1' => 3, 's0_2' => 3, 's0_3' => 3, 's1_1' => 15, 's2_1' => 12, 's2_2' => 25, 's3_1' => 10, 's3_2' => 30, 's4_1' => 6, 's4_2' => 6, 's5_1' => 8, 's6_1' => 5, 's7_1' => 10, 's8_1' => 12, 's9_1' => 20, 's10_1' => 5, 's11_1' => 10,
  's12_1' => 35, 's12_2' => 40, 's12_3' => 60, 's13_1' => 30, 's14_1' => 20, 's14_2' => 35, 's15_1' => 10, 's15_2' => 20, 's16_1' => 15, 's16_2' => 15, 's16_3' => 25, 's17_1' => 5, 's17_2' => 5, 's17_3' => 5, 's18_1' => 20, 's18_2' => 25, 's18_3' => 25, 's19_1' => 20, 's19_2' => 50, 's20_1' => 45, 's21_1' => 30, 's21_2' => 40, 's22_1' => 10, 's22_2' => 30, 's23_1' => 5];
const POZNAT_SEK = 300; // „poznat“ je igrač koji je do sada igrao bar 5 minuta
const BLAGO = 10; // marke za jedno blago, isto kao u ekonomija.js
const UVOZ_DO = '2027-01-31'; // do tada server jednom preuzima ono što je igrač već imao na telefonu
function ig_novo() { return ['k' => 5, 'im' => [], 'pas' => 0, 'boja' => null, 'l' => array_fill(0, 24, 0), 'po' => false, 'adr' => 0, 'm' => null, 'b' => '#c9ccd0', 'f' => 0, 't' => '', 'lk' => 0, 'pr' => 0, 'pb' => 0]; }
function ig_tab() { $s = 'AEJKMOT'; $r = fn() => random_int(0, 9); return $s[random_int(0, 6)] . $r() . $r() . '-' . $s[random_int(0, 6)] . '-' . $r() . $r() . $r(); }
function ig_dodaj(&$s, $id) { if (!isset(CIJENE[$id]) || in_array($id, $s['im'], true)) return false; $s['im'][] = $id; if ($id[0] === 'a' && $s['m'] === null) { $s['m'] = (int)substr($id, 1); if ($s['t'] === '') $s['t'] = ig_tab(); } return true; }
function ig_skini(&$s, $id) { $s['im'] = array_values(array_filter($s['im'], fn($x) => $x !== $id)); ig_sredi($s); }
// ništa ne može biti u upotrebi ako ga igrač nema
function ig_sredi(&$s) {
  $ima = fn($x) => in_array($x, $s['im'], true); if ($s['pas'] && !$ima('p' . $s['pas'])) $s['pas'] = 0; if ($s['boja'] !== null && !$ima('b0x' . sprintf('%06x', $s['boja']))) $s['boja'] = null;
  if ($s['m'] === null || !$ima('a' . $s['m'])) { $s['m'] = null; foreach ($s['im'] as $x) if ($x[0] === 'a') { $s['m'] = (int)substr($x, 1); break; } } if ($s['f'] && !$ima('f' . $s['f'])) $s['f'] = 0;
  if (($s['lk'] ?? 0) && !$ima('l' . $s['lk'])) $s['lk'] = 0; if (($s['pr'] ?? 0) && !$ima('u' . $s['pr'])) $s['pr'] = 0;
  foreach (['mt' => 'm', 'ni' => 'x', 'sp' => 'z', 'ne' => 'n'] as $q => $z) if (($s[$q] ?? 0) && !$ima($z . $s[$q])) $s[$q] = 0;
  foreach ($s['l'] as $i => $v) if ($v && !$ima('s' . $i . '_' . $v)) $s['l'][$i] = 0;
}
// izgled bira igrač, ali samo od onoga što ima
function ig_izgled(&$s, $o) {
  if (!is_array($o)) return; $cio = fn($x, $m) => is_int($x) && $x >= 0 && $x <= $m;
  if ($cio($o['pas'] ?? null, 3)) $s['pas'] = $o['pas']; if (array_key_exists('boja', $o)) $s['boja'] = $cio($o['boja'], 0xffffff) ? $o['boja'] : null;
  if (is_array($o['l'] ?? null)) for ($i = 0; $i < 24; $i++) if ($i < 12 || isset($o['l'][$i])) $s['l'][$i] = $cio($o['l'][$i] ?? null, 3) ? $o['l'][$i] : 0; // stara verzija igre šalje samo 12
  $s['po'] = ($o['po'] ?? false) === true; if ($cio($o['adr'] ?? null, 47)) $s['adr'] = $o['adr'];
  if ($cio($o['m'] ?? null, count(AUTA_IME) - 1) && in_array('a' . $o['m'], $s['im'], true)) $s['m'] = $o['m']; if ($cio($o['f'] ?? null, 4)) $s['f'] = $o['f'];
  foreach (['lk' => 2, 'pr' => 3, 'pb' => 3, 'mt' => 3, 'ni' => 1, 'sp' => 3, 'ne' => 4] as $q => $m) if ($cio($o[$q] ?? null, $m)) $s[$q] = $o[$q];
  if (is_string($o['b'] ?? null) && preg_match('/^#[0-9a-f]{6}$/', $o['b'])) $s['b'] = $o['b']; if (is_string($o['t'] ?? null) && $o['t'] !== '') $s['t'] = cisti(mb_substr($o['t'], 0, 9, 'UTF-8')); ig_sredi($s);
}
// naredbe iz panela; za igrača se čuvaju i kao obavijest
function ig_primijeni(&$s, $v, $x) {
  if ($v === 'k') $s['k'] = round(max(0, (float)$x), 2); if ($v === 'd') $s['k'] = round(max(0, $s['k'] + (float)$x), 2);
  $p = ['o' => '', 'ao' => 'a', 'fo' => 'f'][$v] ?? null; if ($p !== null) ig_dodaj($s, $p . $x); $p = ['u' => '', 'au' => 'a', 'fu' => 'f'][$v] ?? null; if ($p !== null) ig_skini($s, $p . $x);
}
function ig_naredba(&$i, $v, $x) { $i['nk'] = ($i['nk'] ?? 0) + 1; $i['c'][] = [$i['nk'], $v, $x]; $i['c'] = array_slice($i['c'], -60); if (isset($i['s'])) { ig_primijeni($i['s'], $v, $x); $i['sv'] = ($i['sv'] ?? 0) + 1; } }
function ig_uvoz($u, $staro) {
  $s = ig_novo(); if (!is_array($u) || date('Y-m-d') > UVOZ_DO) return $s; $s['k'] = is_numeric($u['k'] ?? null) ? round(max(0, min((float)$u['k'], max(500, (float)($staro['k'] ?? 0)))), 2) : 5;
  foreach (array_slice(is_array($u['im'] ?? null) ? $u['im'] : [], 0, 140) as $x) if (is_string($x)) ig_dodaj($s, $x); return $s;
}
// za panel: isti oblik i za stare i za nove kartone
function ig_pregled($i) {
  if (!isset($i['s'])) return $i['d'] ?? []; $s = $i['s']; $b = fn($p) => array_values(array_map(fn($x) => (int)substr($x, 1), array_filter($s['im'], fn($x) => $x[0] === $p)));
  return ['k' => $s['k'], 'kup' => array_values(array_filter($s['im'], fn($x) => isset(STVARI[$x]))), 'auto' => $s['m'] === null ? null : ['m' => $s['m'], 'ima' => $b('a'), 'fi' => $b('f'), 'b' => $s['b'], 't' => $s['t']], 'g' => $i['g'] ?? ''];
}
function ig_javi($r, $ja, $sad, &$s, $put) {
  $uid = $r['u'] ?? ''; if (!is_string($uid) || !preg_match('/^[a-f0-9]{32}$/', $uid)) kraj(400, ['g' => 'neispravno']);
  $kl = substr(hash_hmac('sha256', 'i' . $uid, $s['so']), 0, 16); $f = 'i_' . $kl . '.php'; $i = ig_citaj($f); $t = (int)$sad;
  if (!$i) {
    // novi karton dobija samo onaj ko je stvarno u gradu, a svi zajedno najviše 80 za 10 minuta
    if (!isset($s['i'][$ja]) || ($s['re'] ?? 0) === 1) kraj(409, ['g' => 'nije u gradu']);
    $l = array_filter(ig_citaj('limiti.php'), fn($x) => $x[1] > $sad); $x = $l['karton'] ?? [0, $sad + 600]; if ($x[0] >= 80 || count(glob(FOLDER . '/i_*.php') ?: []) >= 6000) kraj(429, ['g' => 'previše']);
    $x[0]++; $l['karton'] = $x; ig_pisi('limiti.php', $l); $i = ['prvi' => $t, 'zad' => 0, 'sek' => 0, 'pos' => 0, 'c' => [], 'nk' => 0];
  }
  if (($i['z'] ?? 0) > $sad) { $s['bi'][$ja] = $i['z']; unset($s['i'][$ja]); snimi($put, $s); kraj(403, ['g' => 'izbačen', 'do' => (int)ceil(($i['z'] - $sad) / 60)]); }
  if (isset($s['i'][$ja]) && ($s['i'][$ja]['kl'] ?? '') !== $kl) { $s['i'][$ja]['kl'] = $kl; snimi($put, $s); }
  $i['n'] = is_string($r['n'] ?? null) && trim($r['n']) !== '' ? cisti(mb_substr(trim($r['n']), 0, 16, 'UTF-8')) : 'Gost'; $i['ja'] = $ja;
  // nalog se prikaže samo ako je igrač stvarno prijavljen
  $i['nal'] = ''; if (is_string($r['na'] ?? null) && is_string($r['t'] ?? null) && $r['na'] !== '') { $n = ig_citaj('n_' . substr(hash_hmac('sha256', mb_strtolower($r['na'], 'UTF-8'), $s['so']), 0, 32) . '.php'); $th = hash('sha256', $r['t']); foreach ($n['t'] ?? [] as $x) if (hash_equals($x, $th)) $i['nal'] = $n['ime']; }
  $i['g'] = is_string($r['g'] ?? null) ? mb_substr($r['g'], 0, 40, 'UTF-8') : '';
  $dev = is_string($r['dev'] ?? null) && preg_match('/^[a-f0-9]{8}$/', $r['dev']) ? $r['dev'] : 'x'; $odb = []; $gran = false; $E = array_slice(is_array($r['e'] ?? null) ? $r['e'] : [], 0, 200);
  if (!isset($r['dev'])) kraj(200, ['c' => []]); // stara verzija igre u otvorenom prozoru
  $ack = (int)($r['ack'] ?? 0); $i['c'] = array_values(array_filter($i['c'] ?? [], fn($c) => $c[0] > $ack));
  // izgled s telefona važi samo ako je telefon već preuzeo zadnju izmjenu sa servera
  $isto = !isset($i['s']) || ($r['sv'] ?? -1) === ($i['sv'] ?? 0);
  if (!isset($i['s'])) {
    $i['s'] = ($r['srv'] ?? 0) === 1 && !isset($i['d']) ? ig_novo() : ig_uvoz($r['uvoz'] ?? null, $i['d'] ?? []); foreach ($i['c'] ?? [] as $c) ig_primijeni($i['s'], $c[1], $c[2]); unset($i['d']);
    foreach ($E as $x) if (is_int($x[0] ?? null)) $i['es'][$dev] = max($i['es'][$dev] ?? 0, $x[0]);
  }
  $S = &$i['s']; $dan = date('Y-m-d', $t); if (($i['z_d'][0] ?? '') !== $dan) $i['z_d'] = [$dan, 0]; $kredit = 0; $max = max(1, (int)($s['dz'] ?? 500)); // dnevna granica zarade, mijenja se u panelu
  foreach ($E as $x) {
    if (!is_array($x) || !is_int($x[0] ?? null) || $x[0] <= ($i['es'][$dev] ?? 0)) continue; $i['es'][$dev] = $x[0];
    if (($x[1] ?? '') === 'd' && is_numeric($x[2] ?? null)) {
      $v = round((float)$x[2], 2); if ($v < 0) { $v = min(-$v, $S['k']); $S['k'] = round($S['k'] - $v, 2); $kredit += $v; continue; }
      $v = min($v, 60); $sm = max(0, $max - $i['z_d'][1]); if ($v > $sm) { $v = $sm; $gran = true; } $i['z_d'][1] = round($i['z_d'][1] + $v, 2); $S['k'] = round($S['k'] + $v, 2);
    } elseif (($x[1] ?? '') === 'b' && is_int($x[2] ?? null) && $x[2] >= 0 && $x[2] < 10) { // blago: svako jednom dnevno, ne ulazi u dnevnu granicu
      if (($i['bl'][0] ?? '') !== $dan) $i['bl'] = [$dan, []]; if (!in_array($x[2], $i['bl'][1], true)) { $i['bl'][1][] = $x[2]; $S['k'] = round($S['k'] + BLAGO, 2); }
    } elseif (($x[1] ?? '') === '+' && is_string($x[2] ?? null) && isset(CIJENE[$x[2]]) && !in_array($x[2], $S['im'], true)) {
      $c = CIJENE[$x[2]]; $pl = min($kredit, $c); $kredit -= $pl; if ($c - $pl > $S['k'] + .001) { $S['k'] = round($S['k'] + $pl, 2); $odb[] = $x[2]; } else { $S['k'] = round($S['k'] - ($c - $pl), 2); ig_dodaj($S, $x[2]); }
    }
  }
  $i['es'] = array_slice($i['es'] ?? [], -10, null, true); if ($isto) ig_izgled($S, $r['iz'] ?? null); unset($S);
  $q = $r['pon'] ?? null; if (is_array($q) && is_string($q['g'] ?? null) && preg_match('/^[a-z0-9]{4,12}$/', $q['g']) && isset(STVARI[$q['r'] ?? '']) && is_int($q['c'] ?? null) && $q['c'] >= 1 && $q['c'] <= 500 && in_array($q['r'], $i['s']['im'], true)) $i['pon'] = ['g' => $q['g'], 'r' => $q['r'], 'c' => $q['c']]; else unset($i['pon']);
  $raz = $t - $i['zad']; if ($raz > 0 && $raz < 150) $i['sek'] += $raz;
  // posjete po danu: ista posjeta traje dok nema pauze duže od 10 minuta
  $df = 'dan_' . date('Y-m-d', $t) . '.php'; $dn = ig_citaj($df); $L = $dn[$kl] ?? []; $z = count($L) - 1;
  if ($z >= 0 && $t - $L[$z][1] < 600) $L[$z][1] = $t; else { $L[] = [$t, $t]; if ($raz >= 600) $i['pos']++; } $dn[$kl] = array_slice($L, -40); ig_pisi($df, $dn);
  $i['zad'] = $t; ig_pisi($f, $i); kraj(200, ['c' => $i['c'], 's' => $i['s'], 'sv' => $i['sv'] ?? 0, 'es' => $i['es'][$dev] ?? 0, 'odb' => $odb, 'gran' => $gran ? $max : 0]);
}
// kupovina na pijaci: stvar i marke mijenjaju vlasnika odjednom
function ig_kupi($r, $ja, $sad, $s) {
  $uid = $r['u'] ?? ''; if (!is_string($uid) || !preg_match('/^[a-f0-9]{32}$/', $uid)) kraj(400, ['g' => 'neispravno']);
  $f = 'i_' . substr(hash_hmac('sha256', 'i' . $uid, $s['so']), 0, 16) . '.php'; $k = ig_citaj($f); $o = is_string($r['o'] ?? null) ? $r['o'] : ''; $P = null; if (isset($s['i'][$ja], $s['i'][$o]['kl'])) { $P = 'i_' . $s['i'][$o]['kl'] . '.php'; $P = [$P, ig_citaj($P)]; }
  if (!isset($k['s']) || !$P || $P[0] === $f || !isset($P[1]['s'], $P[1]['pon']) || $P[1]['pon']['g'] !== ($r['g'] ?? '')) kraj(409, ['g' => 'Ta ponuda više ne važi.']);
  [$pf, $p] = $P; $q = $p['pon']; if (!in_array($q['r'], $p['s']['im'], true)) kraj(409, ['g' => 'Prodavač to više nema.']); if (in_array($q['r'], $k['s']['im'], true)) kraj(409, ['g' => 'To već imaš.']); if ($k['s']['k'] < $q['c']) kraj(409, ['g' => 'Nemaš dovoljno maraka.']);
  $k['s']['k'] = round($k['s']['k'] - $q['c'], 2); ig_dodaj($k['s'], $q['r']); $p['s']['k'] = round($p['s']['k'] + $q['c'], 2); ig_skini($p['s'], $q['r']); unset($p['pon']); ig_pisi($f, $k); ig_pisi($pf, $p); kraj(200, ['ok' => 1]);
}
// prijedlozi igrača: ime, email i poruka. Čita ih samo vlasnik u panelu; email se nikad ne vraća igri.
const PRIJ_NAJVISE = 500;
function ig_prijedlog($r, $sad, $s) {
  $uid = $r['u'] ?? ''; if (!is_string($uid) || !preg_match('/^[a-f0-9]{32}$/', $uid)) kraj(400, ['g' => 'neispravno']);
  $red = fn($x, $n) => trim(mb_substr(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', is_string($x) && mb_check_encoding($x, 'UTF-8') ? $x : ''), 0, $n, 'UTF-8'));
  $em = $red($r['e'] ?? '', 120); if (!filter_var($em, FILTER_VALIDATE_EMAIL)) kraj(422, ['g' => 'Provjeri email, nešto fali.']);
  $t = is_string($r['t'] ?? null) && mb_check_encoding($r['t'], 'UTF-8') ? $r['t'] : ''; $t = trim(preg_replace(['/[\x00-\x09\x0B-\x1F\x7F]+/', '/\n{3,}/'], [' ', "\n\n"], mb_substr($t, 0, 1000, 'UTF-8')));
  if (mb_strlen($t, 'UTF-8') < 5) kraj(422, ['g' => 'Napiši malo više.']);
  $L = ig_citaj('prijedlozi.php'); $g = ig_citaj('prijgr.php'); $kl = substr(hash_hmac('sha256', 'i' . $uid, $s['so']), 0, 16);
  foreach ($g as $k => $v) { $g[$k] = array_values(array_filter($v, fn($x) => $x > $sad - 86400)); if (!$g[$k]) unset($g[$k]); }
  foreach ([$kl => 5, 'sve' => 200] as $k => $n) if (count($g[$k] ?? []) >= $n) kraj(429, ['g' => 'Danas je poslano dovoljno prijedloga. Probaj sutra.']);
  if (count($L) >= PRIJ_NAJVISE) { $i = array_search(1, array_column($L, 'p'), true); if ($i === false) kraj(503, ['g' => 'Sanduče je puno. Probaj za koji dan.']); array_splice($L, $i, 1); }
  $L[] = ['i' => bin2hex(random_bytes(6)), 'k' => $kl, 'n' => $red($r['n'] ?? '', 16) ?: 'Gost', 'e' => $em, 't' => $t, 'v' => (int)$sad, 'p' => 0];
  foreach ([$kl, 'sve'] as $k) $g[$k][] = (int)$sad; if (!ig_pisi('prijedlozi.php', $L)) kraj(500, ['g' => 'Nije sačuvano, probaj ponovo.']); ig_pisi('prijgr.php', $g); kraj(200, ['ok' => 1]);
}

// poruke u gradu: čuvaju se 7 dana da vlasnik vidi ružne komentare. Jedan red po poruci; glas se ne čuva.
const POR_DANA = 7;
function ig_poruka(&$P, $ja, $pun, $d, $pol, $ljudi, $sad, $vr = 0) {
  if (trim($pun) === '') return;
  $svi = ($d['all'] ?? false) === true; $cu = []; $cj = []; $oz = fn($q) => substr(sha1((string)$q), 0, 10);
  if (!$svi && is_array($pol)) foreach ($ljudi as $k => $p) { $a = $p['p']['p'] ?? null; if ($k !== $ja && $sad - $p['t'] < 12 && is_array($a) && ($a[5] ?? 0) === ($pol[5] ?? 0) && hypot((float)($a[0] ?? 0) - (float)($pol[0] ?? 0), (float)($a[1] ?? 0) - (float)($pol[1] ?? 0)) <= 62) { $cu[] = (string)($p['p']['n'] ?? 'Gost'); $cj[] = $oz($k); } }
  $f = FOLDER . '/por_' . date('Y-m-d', (int)$sad) . '.php'; $ima = is_file($f); if ($ima && filesize($f) > 3e6) return;
  if (!$ima) ig_poruke_brisi();
  file_put_contents($f, ($ima ? '' : ZAGLAVLJE) . json_encode(['v' => (int)$sad, 'i' => bin2hex(random_bytes(4)), 'k' => $P['kl'] ?? '', 'n' => (string)($P['p']['n'] ?? 'Gost'), 't' => $pun, 'r' => $vr, 's' => $svi ? 1 : 0, 'c' => array_slice($cu, 0, 12), 'j' => $oz($ja), 'u' => array_slice($cj, 0, 12)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE) . "\n", FILE_APPEND);
}
function ig_poruke_brisi() { foreach (glob(FOLDER . '/por_*.php') ?: [] as $p) if (substr(basename($p), 4, 10) <= date('Y-m-d', time() - POR_DANA * 86400)) @unlink($p); }
function ig_poruke() { $o = []; foreach (glob(FOLDER . '/por_*.php') ?: [] as $p) foreach (array_slice(file($p, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [], 1) as $r) if (is_array($x = json_decode($r, true))) $o[] = $x; return array_reverse($o); }
// briše jednu poruku ($i) ili sve poruke jednog igrača ($k)
function ig_poruke_makni($i, $k = '') { foreach (glob(FOLDER . '/por_*.php') ?: [] as $p) { $L = file($p, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: []; $z = array_shift($L); $N = array_filter($L, function ($r) use ($i, $k) { $x = json_decode($r, true); return is_array($x) && !($i !== '' && $x['i'] === $i) && !($k !== '' && $x['k'] === $k); }); if (count($N) !== count($L)) file_put_contents($p, $z . "\n" . implode('', array_map(fn($r) => $r . "\n", $N))); } }
// slaže poruke u razgovore za panel: ko je koga čuo i odgovorio mu u roku od 10 minuta. $por je od najnovije, $svi su kartoni.
function ig_razgovori($por, $svi) {
  $H = []; $N = []; $ime = []; foreach ($svi as $k => $i) { if (isset($i['ja'])) $H[substr(sha1((string)$i['ja']), 0, 10)] = (string)$k; $N[$i['n']][$k] = 1; }
  foreach ($por as $x) if ($x['k'] !== '') { if (isset($x['j'])) $H[$x['j']] ??= $x['k']; $N[$x['n']][$x['k']] = 1; }
  $ko = function ($n, $j) use ($H, $N, &$ime) { $k = $H[$j] ?? (isset($N[$n]) && count($N[$n]) === 1 ? (string)array_key_first($N[$n]) : 'n:' . $n); $ime[$k] = $n; return $k; };
  $G = []; $ot = [];
  foreach (array_reverse($por) as $x) {
    $w = $x['k'] !== '' ? $x['k'] : $ko($x['n'], $x['j'] ?? ''); $ime[$w] = $x['n']; $bl = []; foreach ($x['c'] as $q => $n) $bl[$ko($n, $x['u'][$q] ?? '')] = 1; unset($bl[$w]);
    $naj = null; foreach ($ot as $q => $_) { $g = $G[$q]; if ($x['v'] - $g['zad'] > 600) { unset($ot[$q]); continue; }
      if (count($g['m']) >= 80) { unset($ot[$q]); continue; }
      if ($g['s'] !== $x['s']) continue;
      if ($x['s'] || $x['v'] - ($g['cuo'][$w] ?? 0) <= 600 || isset($g['pis'][$w]) && ($bl ? array_intersect_key($bl, $g['pis'] + $g['cuo']) : count($g['pis']) === 1 && !$g['cuo'])) if ($naj === null || $g['zad'] >= $G[$naj]['zad']) $naj = $q; }
    if ($naj === null) { $naj = count($G); $G[] = ['id' => $x['i'], 's' => $x['s'], 'od' => $x['v'], 'zad' => 0, 'pis' => [], 'cuo' => [], 'r' => 0, 'rz' => 0, 'm' => []]; $ot[$naj] = 1; }
    $x['w'] = $w; $x['bl'] = array_keys($bl); $G[$naj]['m'][] = $x; $G[$naj]['zad'] = $x['v']; $G[$naj]['pis'][$w] = ($G[$naj]['pis'][$w] ?? 0) + 1; foreach ($bl as $q => $_) $G[$naj]['cuo'][$q] = $x['v']; if ($x['r']) { $G[$naj]['r']++; $G[$naj]['rz'] = $x['v']; }
  }
  return [array_reverse($G), $ime];
}
// automatska opomena: vrsta 1 psovka, 2 nacionalizam. Svaka treća u 24 h isključi pisanje na 15 minuta, kasnije na sat.
function ig_karton(&$P, $ja) { return empty($P['kl']) ? [] : ig_citaj('i_' . $P['kl'] . '.php'); }
function ig_cuti(&$P, $ja, $sad) { $i = ig_karton($P, $ja); $do = (int)($i['mut'] ?? $P['mut'] ?? 0); return $do > $sad ? ['v' => 3, 'min' => (int)ceil(($do - $sad) / 60)] : null; }
function ig_opomeni(&$P, $ja, $vr, $sad) {
  $i = ig_karton($P, $ja); $A = array_values(array_filter($i['ao'] ?? $P['ao'] ?? [], fn($x) => $x[0] > $sad - 7 * 86400)); $A[] = [(int)$sad, $vr]; $A = array_slice($A, -60); $uk = $i['aou'] ?? [0, 0]; if (!isset($i['aou'])) foreach ($i['ao'] ?? [] as $x) $uk[$x[1] === 2 ? 1 : 0]++; $uk[$vr === 2 ? 1 : 0]++;
  $n = count(array_filter($A, fn($x) => $x[0] > $sad - 86400)); $min = $n % 3 ? 0 : ($n === 3 ? 15 : 60); $P['ao'] = $A; if ($min) $P['mut'] = (int)$sad + $min * 60;
  if ($i) { $i['ao'] = $A; $i['aou'] = $uk; if ($min) $i['mut'] = (int)$sad + $min * 60; ig_pisi('i_' . $P['kl'] . '.php', $i); }
  return ['v' => $vr, 'n' => $n, 'jos' => $n % 3 ? 3 - $n % 3 : 0, 'min' => $min];
}

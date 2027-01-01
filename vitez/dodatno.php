<?php
// Nalozi, oglasna ploča i duh trke. Poziva ga api.php, koji već drži zaključan folder „podaci“.
if (!defined('MAX_IGRACA')) { http_response_code(404); exit; }
function citaj_f($f) { $p = FOLDER . '/' . $f; $d = is_file($p) ? json_decode(substr((string)file_get_contents($p), strlen(ZAGLAVLJE)), true) : null; return is_array($d) ? $d : []; }
function pisi_f($f, $d) { return upisi(FOLDER . '/' . $f, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE)); }
function dodatno($r, $adr, $sad, $so) {
  $sta = $r['a'] ?? ''; $tx = fn($k, $n) => is_string($r[$k] ?? null) ? trim(mb_substr($r[$k], 0, $n, 'UTF-8')) : '';
  // brojač po adresi: najviše $n puta u $sek sekundi
  $lim = citaj_f('limiti.php'); $lim = array_filter($lim, fn($x) => $x[1] > $sad);
  $moze = function ($k, $n, $sek) use (&$lim, $sad) { $x = $lim[$k] ?? [0, $sad + $sek]; if ($x[0] >= $n) return false; $x[0]++; $lim[$k] = $x; pisi_f('limiti.php', $lim); return true; };
  if (strncmp((string)$sta, 'n_', 2) === 0) {
    $ime = $tx('ime', 16); if (!preg_match('/^[\p{L}\p{N} _.\-]{3,16}$/u', $ime)) kraj(400, ['g' => 'Nadimak mora imati od 3 do 16 slova ili brojeva.']);
    $f = 'n_' . substr(hash_hmac('sha256', mb_strtolower($ime, 'UTF-8'), $so), 0, 32) . '.php'; $n = citaj_f($f);
    $dat = $r['d'] ?? null; if ($dat !== null && (!is_array($dat) || strlen(json_encode($dat)) > 12000)) kraj(413, ['g' => 'Previše podataka.']);
    $token = $tx('t', 64); $th = hash('sha256', $token); $pin = is_string($r['pin'] ?? null) ? $r['pin'] : '';
    $novi = function () use (&$n) { $t = bin2hex(random_bytes(16)); $n['t'][] = hash('sha256', $t); $n['t'] = array_slice($n['t'], -5); return $t; };
    if ($sta === 'n_novi') {
      if (!preg_match('/^\d{4,8}$/', $pin)) kraj(400, ['g' => 'PIN mora imati od 4 do 8 cifara.']);
      if (cisti($ime) !== $ime) kraj(400, ['g' => 'Izaberi drugi nadimak.']);
      if ($n) kraj(409, ['g' => 'Taj nadimak je zauzet.']);
      if (!$moze('novi' . $adr, 5, 86400)) kraj(429, ['g' => 'Previše novih naloga danas.']);
      $n = ['ime' => $ime, 'p' => password_hash($pin, PASSWORD_DEFAULT), 't' => [], 'd' => $dat ?? new stdClass, 'v' => 1, 'k' => (int)$sad]; $t = $novi(); pisi_f($f, $n); kraj(200, ['t' => $t, 'ime' => $ime, 'v' => 1]);
    }
    if ($sta === 'n_prijava') {
      if (!$moze('pa' . $adr, 20, 900) || !$moze('pn' . $f, 8, 900) || !$moze('pd' . $f, 30, 86400)) kraj(429, ['g' => 'Previše pokušaja. Probaj kasnije.']);
      if (!$n || !password_verify($pin, $n['p'])) kraj(401, ['g' => 'Nadimak ili PIN nije tačan.']);
      unset($lim['pn' . $f], $lim['pd' . $f]); pisi_f('limiti.php', $lim); $t = $novi(); pisi_f($f, $n); kraj(200, ['t' => $t, 'ime' => $n['ime'], 'd' => $n['d'], 'v' => $n['v']]);
    }
    $ok = false; foreach ($n['t'] ?? [] as $x) if (hash_equals($x, $th)) $ok = true;
    if (!$ok) kraj(401, ['g' => 'odjavljen']);
    if ($sta === 'n_uzmi') kraj(200, (int)($r['v'] ?? 0) < $n['v'] ? ['v' => $n['v'], 'd' => $n['d']] : ['v' => $n['v']]);
    if ($sta === 'n_cuvaj') { if ($dat) { $n['d'] = $dat; $n['v']++; $n['k'] = (int)$sad; pisi_f($f, $n); } kraj(200, ['v' => $n['v']]); }
    if ($sta === 'n_odjava') { $n['t'] = array_values(array_filter($n['t'], fn($x) => !hash_equals($x, $th))); pisi_f($f, $n); kraj(200, ['ok' => 1]); }
    if ($sta === 'n_brisi') { @unlink(FOLDER . '/' . $f); kraj(200, ['ok' => 1]); }
  }
  if ($sta === 'o_lista' || $sta === 'o_novi' || $sta === 'o_prijavi' || $sta === 'o_skini') {
    $uid = $tx('u', 32); if (!preg_match('/^[a-f0-9]{32}$/', $uid)) kraj(400, ['g' => 'neispravno']); $ja = substr(hash_hmac('sha256', $uid, $so), 0, 16);
    $L = array_values(array_filter(citaj_f('oglasi.php'), fn($o) => $o['k'] > $sad - 3 * 86400)); $prom = false;
    if ($sta === 'o_novi') {
      [$vrs, $t] = provjeri(preg_replace('/\s+/u', ' ', $tx('t', 140))); if ($vrs === 2) kraj(400, ['g' => 'Nacionalizam ovdje ne ide. Napiši to drugačije.']); if (mb_strlen($t, 'UTF-8') < 3) kraj(400, ['g' => 'Napiši bar nekoliko slova.']);
      if (preg_match('~https?:|www\.|\.(com|net|org|ba|hr|rs)\b|\d[\d /.\-]{6,}\d~iu', $t)) kraj(400, ['g' => 'Linkovi i brojevi telefona ne idu na ploču.']);
      if (!$moze('og' . $adr, 6, 86400)) kraj(429, ['g' => 'Dosta oglasa za danas. Probaj sutra.']);
      array_unshift($L, ['i' => bin2hex(random_bytes(6)), 'n' => cisti($tx('n', 16)) ?: 'Gost', 't' => $t, 'k' => (int)$sad, 'o' => $ja, 'p' => []]); $L = array_slice($L, 0, 40); $prom = true;
    }
    if ($sta === 'o_skini') { $L = array_values(array_filter($L, fn($o) => $o['i'] !== ($r['i'] ?? '') || $o['o'] !== $ja)); $prom = true; }
    if ($sta === 'o_prijavi') { foreach ($L as &$o) if ($o['i'] === ($r['i'] ?? '') && !in_array($adr, $o['p'], true)) { $o['p'][] = $adr; $prom = true; } unset($o); }
    if ($prom) pisi_f('oglasi.php', $L);
    // tri prijave s različitih adresa skrivaju oglas dok ga vlasnik ne pogleda
    kraj(200, ['l' => array_values(array_map(fn($o) => ['i' => $o['i'], 'n' => $o['n'], 't' => $o['t'], 'k' => $o['k'], 'moj' => $o['o'] === $ja], array_filter($L, fn($o) => count($o['p']) < 3)))]);
  }
  if ($sta === 'd_uzmi') kraj(200, ['d' => citaj_f('duh.php') ?: null]);
  if ($sta === 'd_novi') {
    $v = $r['v'] ?? null; $p = $r['p'] ?? null; if (!is_numeric($v) || $v < 45 || $v > 600 || !is_array($p) || count($p) < 100 || count($p) > 3000 || count(array_filter($p, 'is_int')) !== count($p)) kraj(400, ['g' => 'neispravno']);
    if (!$moze('duh' . $adr, 20, 86400)) kraj(429, ['g' => 'previše']);
    $d = citaj_f('duh.php'); if (!$d || $v < $d['v']) pisi_f('duh.php', ['n' => cisti($tx('n', 16)) ?: 'Gost', 'v' => round((float)$v, 2), 'p' => array_values($p)]); kraj(200, ['ok' => 1]);
  }
  kraj(400, ['g' => 'neispravno']);
}

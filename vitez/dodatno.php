<?php
// Nalozi, oglasna ploča i duh trke. Poziva ga api.php, koji već drži zaključan folder „podaci“.
if (!defined('MAX_IGRACA')) { http_response_code(404); exit; }
function citaj_f($f) { $p = FOLDER . '/' . $f; $d = is_file($p) ? json_decode(substr((string)file_get_contents($p), strlen(ZAGLAVLJE)), true) : null; return is_array($d) ? $d : []; }
function pisi_f($f, $d) { return upisi(FOLDER . '/' . $f, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE)); }
// email se šalje tek kad se otključa folder, da slanje ne zaustavi igru ostalima
function posta($em, $nas, $tx) {
  $h = preg_replace('/[^a-z0-9.\-]/', '', explode(':', strtolower((string)($_SERVER['HTTP_HOST'] ?? '')))[0]); $h = preg_replace('/^www\./', '', $h) ?: 'localhost';
  if (is_resource($GLOBALS['zak'] ?? null)) flock($GLOBALS['zak'], LOCK_UN);
  return function_exists('mail') && @mail($em, '=?UTF-8?B?' . base64_encode($nas) . '?=', chunk_split(base64_encode($tx)), "From: Vitez 3D <noreply@$h>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64");
}
function n_email($e) { $e = trim($e); return $e !== '' && strlen($e) <= 120 && filter_var($e, FILTER_VALIDATE_EMAIL) && !preg_match('/[\r\n,;]/', $e) ? $e : null; }
// prelaki PIN-ovi: iste cifre i 1234… ili 4321…
function lakPin($p) { return preg_match('/^(\d)\1+$/', $p) || strpos('0123456789', $p) !== false || strpos('9876543210', $p) !== false; }
function dodatno($r, $sad, $so, $re = 0) {
  $sta = $r['a'] ?? ''; $tx = fn($k, $n) => is_string($r[$k] ?? null) ? trim(mb_substr($r[$k], 0, $n, 'UTF-8')) : '';
  // brojač: najviše $n puta u $sek sekundi. Ključ je nalog, igrač ili cijela igra, nikad internet adresa.
  $lim = citaj_f('limiti.php'); $lim = array_filter($lim, fn($x) => $x[1] > $sad);
  $moze = function ($k, $n, $sek) use (&$lim, $sad) { $x = $lim[$k] ?? [0, $sad + $sek]; if ($x[0] >= $n) return false; $x[0]++; $lim[$k] = $x; pisi_f('limiti.php', $lim); return true; };
  $puno = function ($k, $n) use (&$lim) { return ($lim[$k][0] ?? 0) >= $n; };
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
      if (lakPin($pin)) kraj(400, ['g' => 'Taj PIN je prelako pogoditi. Izaberi drugi.']);
      if ($re === 1) kraj(503, ['g' => 'Novi nalozi su trenutno isključeni. Probaj kasnije.']);
      if (!$moze('novi', 60, 600)) kraj(429, ['g' => 'Previše novih naloga odjednom. Probaj za 10 minuta.']);
      $em = $tx('em', 121); if ($em !== '' && !($em = n_email($em))) kraj(422, ['g' => 'Provjeri email, nešto fali.']);
      $n = ['ime' => $ime, 'p' => password_hash($pin, PASSWORD_DEFAULT), 't' => [], 'd' => $dat ?? new stdClass, 'v' => 1, 'k' => (int)$sad, 'od' => (int)$sad]; if ($em) $n['em'] = $em; $t = $novi(); pisi_f($f, $n); kraj(200, ['t' => $t, 'ime' => $ime, 'v' => 1]);
    }
    if ($sta === 'n_prijava') {
      if ($puno('pa', 150) || !$moze('pn' . $f, 8, 900) || !$moze('pd' . $f, 30, 86400)) kraj(429, ['g' => 'Previše pokušaja. Probaj kasnije.']);
      if (!$n || !password_verify($pin, $n['p'])) { $moze('pa', 150, 900); kraj(401, ['g' => 'Nadimak ili PIN nije tačan.']); }
      unset($lim['pn' . $f], $lim['pd' . $f]); pisi_f('limiti.php', $lim); $t = $novi(); pisi_f($f, $n); kraj(200, ['t' => $t, 'ime' => $n['ime'], 'd' => $n['d'], 'v' => $n['v']]);
    }
    // zaboravljen PIN: kod stiže na email iz naloga. Odgovor je isti i kad nalog ili email ne postoje.
    if ($sta === 'n_zab') {
      if (!$moze('zn' . $f, 3, 86400) || !$moze('za', 60, 86400)) kraj(429, ['g' => 'Previše pokušaja za danas. Probaj sutra ili se javi vlasniku igre.']);
      if ($n && !empty($n['em'])) { $kod = (string)random_int(100000, 999999); $n['rk'] = [password_hash($kod, PASSWORD_DEFAULT), (int)$sad + 1200, 0]; pisi_f($f, $n);
        if (!posta($n['em'], 'Kod za novi PIN', "Zdravo, " . $n['ime'] . "!\n\nTvoj kod za novi PIN u igri Vitez 3D je: $kod\n\nVrijedi 20 minuta. Ako ga nisi ti tražio/la, samo zanemari ovu poruku.")) kraj(502, ['g' => 'Email trenutno ne može da se pošalje. Javi se vlasniku igre za novi PIN.']); }
      kraj(200, ['ok' => 1]);
    }
    if ($sta === 'n_reset') {
      if (!$moze('ra', 150, 900)) kraj(429, ['g' => 'Previše pokušaja. Probaj kasnije.']); if (!preg_match('/^\d{4,8}$/', $pin)) kraj(400, ['g' => 'PIN mora imati od 4 do 8 cifara.']); if (lakPin($pin)) kraj(400, ['g' => 'Taj PIN je prelako pogoditi. Izaberi drugi.']);
      $k = $n['rk'] ?? null; if (!$k || $k[1] < $sad || $k[2] >= 5) kraj(401, ['g' => 'Kod nije tačan ili više ne važi.']);
      if (!password_verify($tx('kod', 6), $k[0])) { $n['rk'][2]++; pisi_f($f, $n); kraj(401, ['g' => 'Kod nije tačan ili više ne važi.']); }
      unset($n['rk'], $lim['pn' . $f], $lim['pd' . $f]); pisi_f('limiti.php', $lim); $n['p'] = password_hash($pin, PASSWORD_DEFAULT); $n['t'] = []; $t = $novi(); pisi_f($f, $n); kraj(200, ['t' => $t, 'ime' => $n['ime'], 'd' => $n['d'], 'v' => $n['v']]);
    }
    $ok = false; foreach ($n['t'] ?? [] as $x) if (hash_equals($x, $th)) $ok = true;
    if (!$ok) kraj(401, ['g' => 'odjavljen']);
    if ($sta === 'n_uzmi') kraj(200, (int)($r['v'] ?? 0) < $n['v'] ? ['v' => $n['v'], 'd' => $n['d']] : ['v' => $n['v']]);
    if ($sta === 'n_cuvaj') { if ($dat) { $n['d'] = $dat; $n['v']++; $n['k'] = (int)$sad; pisi_f($f, $n); } kraj(200, ['v' => $n['v']]); }
    if ($sta === 'n_info') kraj(200, ['em' => $n['em'] ?? '', 'od' => $n['od'] ?? 0, 'tel' => count($n['t'])]);
    if ($sta === 'n_ime') {
      $no = $tx('novo', 16); if (!preg_match('/^[\p{L}\p{N} _.\-]{3,16}$/u', $no)) kraj(400, ['g' => 'Nadimak mora imati od 3 do 16 slova ili brojeva.']); if (cisti($no) !== $no || provjeri($no)[0]) kraj(400, ['g' => 'Izaberi drugi nadimak.']);
      if ($no === $n['ime']) kraj(400, ['g' => 'To je već tvoj nadimak.']); $nf = 'n_' . substr(hash_hmac('sha256', mb_strtolower($no, 'UTF-8'), $so), 0, 32) . '.php'; if ($nf !== $f && citaj_f($nf)) kraj(409, ['g' => 'Taj nadimak je zauzet.']);
      if (!$moze('im' . $th, 3, 86400)) kraj(429, ['g' => 'Nadimak možeš promijeniti tri puta dnevno.']);
      $n['ime'] = $no; if (!pisi_f($nf, $n)) kraj(500, ['g' => 'Nije sačuvano. Probaj ponovo.']); if ($nf !== $f) @unlink(FOLDER . '/' . $f); kraj(200, ['ime' => $no]);
    }
    if ($sta === 'n_email' || $sta === 'n_pin') { // za ovo treba i trenutni PIN
      if (!$moze('pn' . $f, 8, 900)) kraj(429, ['g' => 'Previše pokušaja. Probaj kasnije.']); if (!password_verify($pin, $n['p'])) kraj(403, ['g' => 'Trenutni PIN nije tačan.']); unset($lim['pn' . $f]); pisi_f('limiti.php', $lim);
      if ($sta === 'n_email') { $em = $tx('em', 121); if ($em === '') unset($n['em']); elseif ($em = n_email($em)) $n['em'] = $em; else kraj(422, ['g' => 'Provjeri email, nešto fali.']); unset($n['rk']); pisi_f($f, $n); kraj(200, ['em' => $n['em'] ?? '']); }
      $np = $tx('npin', 9); if (!preg_match('/^\d{4,8}$/', $np)) kraj(400, ['g' => 'Novi PIN mora imati od 4 do 8 cifara.']); if (lakPin($np)) kraj(400, ['g' => 'Taj PIN je prelako pogoditi. Izaberi drugi.']); $n['p'] = password_hash($np, PASSWORD_DEFAULT); $n['t'] = [$th]; unset($n['rk']); pisi_f($f, $n); kraj(200, ['ok' => 1]);
    }
    if ($sta === 'n_ostali') { $n['t'] = [$th]; pisi_f($f, $n); kraj(200, ['ok' => 1]); }
    if ($sta === 'n_odjava') { $n['t'] = array_values(array_filter($n['t'], fn($x) => !hash_equals($x, $th))); pisi_f($f, $n); kraj(200, ['ok' => 1]); }
    if ($sta === 'n_brisi') { @unlink(FOLDER . '/' . $f); kraj(200, ['ok' => 1]); }
  }
  if ($sta === 'o_lista' || $sta === 'o_novi' || $sta === 'o_skini') {
    $uid = $tx('u', 32); if (!preg_match('/^[a-f0-9]{32}$/', $uid)) kraj(400, ['g' => 'neispravno']); $ja = substr(hash_hmac('sha256', $uid, $so), 0, 16);
    $L = array_values(array_filter(citaj_f('oglasi.php'), fn($o) => $o['k'] > $sad - 3 * 86400)); $prom = false;
    if ($sta === 'o_novi') {
      [$vrs, $t] = provjeri(preg_replace('/\s+/u', ' ', $tx('t', 140))); if ($vrs === 2) kraj(400, ['g' => 'Nacionalizam ovdje ne ide. Napiši to drugačije.']); if (mb_strlen($t, 'UTF-8') < 3) kraj(400, ['g' => 'Napiši bar nekoliko slova.']);
      if (preg_match('~https?:|www\.|\.(com|net|org|ba|hr|rs)\b|\d[\d /.\-]{6,}\d~iu', $t)) kraj(400, ['g' => 'Linkovi i brojevi telefona ne idu na ploču.']);
      if (!$moze('og' . $ja, 6, 86400) || !$moze('og', 150, 86400)) kraj(429, ['g' => 'Dosta oglasa za danas. Probaj sutra.']);
      array_unshift($L, ['i' => bin2hex(random_bytes(6)), 'n' => cisti($tx('n', 16)) ?: 'Gost', 't' => $t, 'k' => (int)$sad, 'o' => $ja, 'p' => []]); $L = array_slice($L, 0, 40); $prom = true;
    }
    if ($sta === 'o_skini') { $L = array_values(array_filter($L, fn($o) => $o['i'] !== ($r['i'] ?? '') || $o['o'] !== $ja)); $prom = true; }
    if ($prom) pisi_f('oglasi.php', $L);
    kraj(200, ['l' => array_values(array_map(fn($o) => ['i' => $o['i'], 'n' => $o['n'], 't' => $o['t'], 'k' => $o['k'], 'moj' => $o['o'] === $ja], array_filter($L, fn($o) => count($o['p']) < 3)))]);
  }
  if ($sta === 'd_uzmi') kraj(200, ['d' => citaj_f('duh.php') ?: null]);
  if ($sta === 'd_novi') {
    $v = $r['v'] ?? null; $p = $r['p'] ?? null; if (!is_numeric($v) || $v < 45 || $v > 600 || !is_array($p) || count($p) < 100 || count($p) > 3000 || count(array_filter($p, 'is_int')) !== count($p)) kraj(400, ['g' => 'neispravno']);
    if (!$moze('duh', 300, 86400)) kraj(429, ['g' => 'previše']);
    $d = citaj_f('duh.php'); if (!$d || $v < $d['v']) pisi_f('duh.php', ['n' => cisti($tx('n', 16)) ?: 'Gost', 'v' => round((float)$v, 2), 'p' => array_values($p)]); kraj(200, ['ok' => 1]);
  }
  kraj(400, ['g' => 'neispravno']);
}

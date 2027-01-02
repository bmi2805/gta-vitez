<?php
// Kopije podataka igrača: jednom dnevno sve iz foldera „podaci“ ide u jedan fajl, a čuva se zadnjih 7. Koriste ga api.php i admin.php, koji drže zaključan folder.
if (!defined('ZAGLAVLJE')) { http_response_code(404); exit; }
const KOP = FOLDER . '/kopije';
const KOP_NE = ['zakljucaj.php', 'stanje.php', 'limiti.php', 'pokusaji.php', 'zatvoreno.php', 'novo.tmp.php'];
const KOP_IME = '/^[a-z]+(_[A-Za-z0-9-]+)?\.php$/';
function kop_put($d) { return KOP . '/k_' . $d . '.php'; }
function kop_lista() { $o = []; foreach (glob(KOP . '/k_*.php') ?: [] as $p) if (preg_match('/^k_([a-z0-9-]{4,20})\.php$/', basename($p), $m)) $o[$m[1]] = [filemtime($p), filesize($p)]; uasort($o, fn($a, $b) => $b[0] <=> $a[0]); return $o; }
function kop_napravi($d) {
  if (!is_dir(KOP) && !@mkdir(KOP, 0755, true) && !is_dir(KOP)) return false;
  $f = []; foreach (glob(FOLDER . '/*.php') ?: [] as $p) { $n = basename($p); if (!in_array($n, KOP_NE, true) && preg_match(KOP_IME, $n)) $f[$n] = base64_encode((string)file_get_contents($p)); }
  $t = json_encode(['v' => 1, 't' => time(), 'f' => $f]); if (function_exists('gzencode')) $t = 'gz:' . base64_encode(gzencode($t, 6));
  $t = ZAGLAVLJE . $t; $n = KOP . '/novo.tmp.php'; return file_put_contents($n, $t) === strlen($t) && rename($n, kop_put($d));
}
function kop_citaj($d) {
  $p = kop_put($d); if (!preg_match('/^[a-z0-9-]{4,20}$/', $d) || !is_file($p)) return null; $t = trim(substr((string)file_get_contents($p), strlen(ZAGLAVLJE)));
  if (strncmp($t, 'gz:', 3) === 0) $t = (string)@gzdecode((string)base64_decode(substr($t, 3))); $o = json_decode($t, true); return is_array($o['f'] ?? null) ? $o['f'] : null;
}
// Vraća fajlove iz kopije. Ko se pojavio poslije kopije ostaje kakav jeste. Prije toga se sačuva sadašnje stanje.
function kop_vrati($d) {
  $f = kop_citaj($d); if (!$f || !isset($f['kljuc.php']) || !kop_napravi('prije-vracanja')) return false; $b = 0;
  foreach ($f as $n => $t) { $t = base64_decode($t, true); if ($t === false || !preg_match(KOP_IME, (string)$n) || in_array($n, KOP_NE, true) || strncmp($t, ZAGLAVLJE, strlen(ZAGLAVLJE)) !== 0) continue; $x = FOLDER . '/novo.tmp.php'; if (file_put_contents($x, $t) === strlen($t) && rename($x, FOLDER . '/' . $n)) $b++; }
  return $b;
}
function kop_dnevno($s) {
  if (!kop_napravi(date('Y-m-d'))) return; $i = 0; foreach (kop_lista() as $d => $_) if (preg_match('/^\d{4}-\d\d-\d\d$/', $d) && ++$i > 7) @unlink(kop_put($d));
  // kad se nakupi previše kartona, brišu se samo prazni: bez naloga, igrali manje od 5 minuta, a nema ih 30 dana
  $L = glob(FOLDER . '/i_*.php') ?: []; if (count($L) > 4000) foreach ($L as $p) { $k = ig_citaj(basename($p)); if (($k['nal'] ?? '') === '' && ($k['sek'] ?? 0) < 300 && ($k['zad'] ?? 0) < time() - 30 * 86400 && !isset($k['z'])) @unlink($p); }
}

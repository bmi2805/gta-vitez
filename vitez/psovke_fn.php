<?php
// zvjezdice umjesto psovki i nacionalnih uvreda; spiskovi su u psovke.php i nacionalno.php
function rijec($w) {
  $w = strtr(mb_strtolower($w, 'UTF-8'), ['љ' => 'lj', 'њ' => 'nj', 'џ' => 'dz', 'а' => 'a', 'б' => 'b', 'в' => 'v', 'г' => 'g', 'д' => 'd', 'ђ' => 'dj', 'е' => 'e', 'ж' => 'z', 'з' => 'z', 'и' => 'i', 'ј' => 'j', 'к' => 'k', 'л' => 'l', 'м' => 'm', 'н' => 'n', 'о' => 'o', 'п' => 'p', 'р' => 'r', 'с' => 's', 'т' => 't', 'ћ' => 'c', 'у' => 'u', 'ф' => 'f', 'х' => 'h', 'ц' => 'c', 'ч' => 'c', 'ш' => 's',
    'č' => 'c', 'ć' => 'c', 'š' => 's', 'ž' => 'z', 'đ' => 'dj', '0' => 'o', '1' => 'i', '3' => 'e', '4' => 'a', '@' => 'a', '$' => 's']);
  return preg_replace('/(.)\1{2,}/u', '$1', $w);
}
function spiskovi() {
  static $s = null; if ($s) return $s; $u = function ($f) { $a = is_file(__DIR__ . '/' . $f) ? (require __DIR__ . '/' . $f) : []; return is_array($a) ? $a : []; };
  $n = $u('nacionalno.php'); $rx = fn($q) => '~^(?:' . implode('|', array_map(fn($x) => $x[0] === '=' ? substr($x, 1) . '$' : $x, explode('|', $q))) . ')~';
  return $s = [$u('psovke.php'), $n['rijeci'] ?? [], $n['parole'] ?? [], $rx($n['narodi'] ?? '=-'), $rx($n['prijetnje'] ?? '=-'), $rx($n['pogrde'] ?? '=-')];
}
// vraća [vrsta, tekst sa zvjezdicama]; vrsta: 0 u redu, 1 psovka, 2 nacionalizam
function provjeri($t) {
  [$ps, $na, $pa, $nar, $pri, $pog] = spiskovi();
  // „u s t a š a“ i „u.s.t.a.š.a“ su jedna riječ
  if (!preg_match_all('/(?<![\p{L}\p{N}])\p{L}(?:[\s.,_*\-]{1,3}\p{L}(?![\p{L}\p{N}])){3,}|[\p{L}\p{N}@$]+/u', $t, $M, PREG_OFFSET_CAPTURE)) return [0, $t];
  $R = []; foreach ($M[0] as [$x, $o]) { $w = rijec(preg_replace('/[\s.,_*\-]+/u', '', $x)); $v = 0;
    foreach ($na as $k) if ($k[0] === '=' ? $w === substr($k, 1) : strncmp($w, $k, strlen($k)) === 0) { $v = 2; break; }
    if (!$v) foreach ($ps as $k) if (strncmp($w, $k, strlen($k)) === 0) { $v = 1; break; }
    $R[] = [$x, $o, $w, $v]; }
  $n = count($R); $sve = ' '; $poc = []; foreach ($R as $i => $r) { $poc[$i] = strlen($sve); $sve .= $r[2] . ' '; }
  foreach ($pa as $k) if (($a = strpos($sve, ' ' . $k)) !== false) foreach ($poc as $i => $p) if ($p > $a && $p <= $a + strlen($k)) $R[$i][3] = 2;
  foreach ($R as $i => $r) if (preg_match($nar, $r[2])) for ($q = max(0, $i - 3); $q <= min($n - 1, $i + 2); $q++) { if ($q === $i) continue; $w = $R[$q][2]; $dal = abs($q - $i);
    if (preg_match($pri, $w) && $q < $i || $dal < 2 && preg_match($pog, $w) || $R[$q][3] === 1 && $dal < 4 && !preg_match('/^jeb(ot|ig|en[oa]$)/', $w) && ($q < $i || $dal < 2)) $R[$i][3] = $R[$q][3] = 2; }
  $o = ''; $z = 0; $naj = 0; foreach ($R as $r) { $naj = max($naj, $r[3]); $o .= substr($t, $z, $r[1] - $z) . ($r[3] ? str_repeat('*', mb_strlen($r[0], 'UTF-8')) : $r[0]); $z = $r[1] + strlen($r[0]); }
  return [$naj, $o . substr($t, $z)];
}
function cisti($t) { return provjeri($t)[1]; }

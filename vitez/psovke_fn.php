<?php
// zvjezdice umjesto psovki; spisak je u psovke.php
function cisti($t) {
  static $p = null;
  if ($p === null) { $p = is_file(__DIR__ . '/psovke.php') ? (require __DIR__ . '/psovke.php') : []; if (!is_array($p)) $p = []; }
  return (string)preg_replace_callback('/[\p{L}\p{N}@$]+/u', function ($m) use ($p) {
    $w = strtr(mb_strtolower($m[0], 'UTF-8'), ['č' => 'c', 'ć' => 'c', 'š' => 's', 'ž' => 'z', 'đ' => 'dj', '0' => 'o', '1' => 'i', '3' => 'e', '4' => 'a', '@' => 'a', '$' => 's']);
    $w = preg_replace('/(.)\1{2,}/u', '$1', $w);
    foreach ($p as $k) if (strncmp($w, $k, strlen($k)) === 0) return str_repeat('*', mb_strlen($m[0], 'UTF-8'));
    return $m[0];
  }, $t);
}

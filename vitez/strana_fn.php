<?php
// Zajednički izgled stranica „O igri“ i „Privatnost“. Ko vodi igru i email upisuju se u panelu (tab Stranice), pa nisu u Gitu.
if (!defined('STRANA')) { http_response_code(404); exit; }
function st_adresa() {
  $h = $_SERVER['HTTP_HOST'] ?? ''; if (!preg_match('/^[a-z0-9.-]+(:\d+)?$/i', $h)) $h = 'localhost';
  $s = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
  $p = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/', 2)), '/') . '/'; return ($s ? 'https://' : 'http://') . $h . $p;
}
function st_kontakt() { $p = __DIR__ . '/podaci/kontakt.php'; $d = is_file($p) ? json_decode(substr((string)file_get_contents($p), strlen("<?php exit; ?>\n")), true) : null; $em = (string)($d['em'] ?? '');
  // dok u panelu nije upisan drugi email, važi vitez3d@ na adresi na kojoj igra stoji
  if ($em === '') { $h = preg_replace('/^www\./', '', strtolower(explode(':', (string)($_SERVER['HTTP_HOST'] ?? ''))[0])); if (preg_match('/^([a-z0-9-]+\.)+[a-z]{2,}$/', $h)) $em = 'vitez3d@' . $h; }
  return ['ime' => (string)($d['ime'] ?? '') ?: 'Ivan', 'em' => $em]; }
function st_e($t) { return htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8'); }
function st_email() { $k = st_kontakt(); return $k['em'] !== '' ? '<a href="mailto:' . st_e($k['em']) . '">' . st_e($k['em']) . '</a>' : 'poruka kroz igru: Meni, pa „Pošalji prijedlog“'; }
function st_glava($nas, $opis, $put) {
  header('Content-Type: text/html; charset=utf-8'); header('Cache-Control: no-cache'); header('X-Frame-Options: SAMEORIGIN'); $a = st_e(st_adresa());
  echo '<!DOCTYPE html><html lang="bs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . st_e($nas) . '</title><meta name="description" content="' . st_e($opis) . '"><link rel="canonical" href="' . $a . $put . '"><meta property="og:title" content="' . st_e($nas) . '"><meta property="og:description" content="' . st_e($opis) . '"><meta property="og:image" content="' . $a . 'slika.jpg"><meta property="og:type" content="website"><meta property="og:locale" content="bs_BA"><meta name="theme-color" content="#14498f"><link rel="icon" type="image/png" href="../ikona.png"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&amp;family=Barlow+Condensed:wght@600;700&amp;display=swap"><style>
:root{--plava:#14498f;--tinta:#152238;--krov:#c0391f;--crta:#dbe3ee;--tiho:#4a586e}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;color:var(--tinta);background:#fff;font:400 18px/1.6 Barlow,system-ui,sans-serif;color-scheme:light}
h1,h2,h3{font-family:"Barlow Condensed",sans-serif;font-weight:700;line-height:1.1;text-wrap:balance;margin:0}a{color:var(--plava)}:focus-visible{outline:3px solid #ffb703;outline-offset:2px}
.vrh{background:var(--plava);color:#fff}.vrh>div,main,footer>div{max-width:760px;margin:auto;padding:0 20px}.vrh nav{display:flex;flex-wrap:wrap;gap:4px 18px;padding:12px 0;font-weight:600}.vrh nav a{color:#fff;text-decoration:none;padding:8px 0}.vrh nav a[aria-current]{box-shadow:inset 0 -3px #ffd23e}
.vrh h1{font-size:clamp(42px,11vw,68px);padding:22px 0 10px}.vrh p{margin:0;padding:0 0 30px;font-size:20px;max-width:36em}.uvod{display:inline-block;background:var(--krov);color:#fff;text-decoration:none;font-weight:600;font-size:19px;padding:13px 26px;border-radius:8px;margin:0 0 32px}
main{padding-top:14px;padding-bottom:40px}h2{font-size:32px;margin:38px 0 8px}h3{font-size:23px;margin:24px 0 2px}p{margin:8px 0 14px}ul{padding-left:22px;margin:8px 0 14px}li{margin:5px 0}.m{color:var(--tiho);font-size:16px}
.sl{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:18px 0}.sl figure{margin:0}.sl img{display:block;width:100%;height:auto;border-radius:8px}.sl figcaption{font-size:14px;color:var(--tiho);padding-top:5px;line-height:1.35}
.tb{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:17px;line-height:1.45}th,td{text-align:left;vertical-align:top;padding:10px 12px 10px 0;border-top:1px solid var(--crta)}th{font-weight:600;min-width:130px}thead th{border:0;color:var(--tiho);font-size:15px}
/* na telefonu svaki red tabele postaje mali blok */@media(max-width:600px){table,tbody,tr,th,td{display:block}thead{display:none}tr{border-top:1px solid var(--crta);padding:12px 0}th,td{border:0;padding:0 0 2px}td::before{content:attr(data-n) ": ";color:var(--tiho)}}
footer{border-top:1px solid var(--crta);font-size:16px;color:var(--tiho)}footer>div{padding-top:20px;padding-bottom:40px}</style></head><body><header class="vrh"><div><nav aria-label="Stranice">';
  foreach (['' => 'Igra', 'o-igri/' => 'O igri', 'privatnost/' => 'Privatnost'] as $p => $t) echo '<a href="../' . $p . '"' . ($p === $put ? ' aria-current="page"' : '') . '>' . $t . '</a>'; echo '</nav>';
}
function st_noga() { $k = st_kontakt(); echo '</main><footer><div>Vitez 3D' . ($k['ime'] !== '' ? ', vodi ' . st_e($k['ime']) : '') . '. Kontakt: ' . st_email() . '.<br>Ulice i zgrade: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</div></footer></body></html>'; }

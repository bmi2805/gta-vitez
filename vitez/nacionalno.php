<?php
// Nacionalne uvrede i parole. Takva poruka se ne pušta drugima, a igrač odmah dobije opomenu. Bez kvačica, ćirilica se sama prevodi.
// 'rijeci': početak riječi; sa = ispred mora biti cijela riječ. 'narodi' se računaju samo uz psovku, prijetnju ili pogrdu.
return [
  'rijeci' => ['ustas', 'cetni', 'srbocetni', 'balij', 'siptar', 'poturic', 'mudzahed', 'cigan', 'hitler', 'nacist', 'nigg', '=ndh', '=vlah', '=vlahu', '=vlahe', '=vlasina'],
  'parole' => ['za dom spremn', 'noz zica', 'na vrbe', 'sieg heil', 'bog i hrvati', 'ubi zaklat'],
  'narodi' => 'srb|srpsk|hrvat|hrvac|rvat|bosnjak|bosnjac|musliman|katoli[kc]|pravoslav|jevrej|zidov|albanc|romkinj|romsk|=romi|=rome|=rom',
  'prijetnje' => 'ubi[jt](?!ed)|pobi[jt](?!ed)|kolj|zakolj|zakla|pokolj|pokla|klat$|protjera|istrijeb|objesi|smrt',
  'pogrde' => 'prljav|smrdlj|glup|stok|gamad|djubr',
];

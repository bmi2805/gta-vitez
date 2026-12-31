<?php
// Kopiraj ovaj fajl na serveru kao podesavanja.php pa promijeni vrijednosti.
// podesavanja.php se namjerno ne čuva u Gitu, da lozinka ne bi bila javna.
return [
  'max_igraca'    => 40,  // najviše igrača odjednom (na slabijem hostingu stavi 15)
  'max_po_adresi' => 12,  // najviše igrača s iste internet adrese
  'dnevna_zarada' => 200, // koliko maraka igrač najviše može zaraditi u jednom danu
  'lozinka'       => '',  // npr. 'lasva' ako smiju ući samo oni koji je znaju
  'admin_lozinka' => '',  // najmanje 10 znakova; otključava stranicu admin.php na kojoj možeš izbaciti igrača
];

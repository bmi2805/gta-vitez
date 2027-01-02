<?php
const STRANA = 1; require __DIR__ . '/../strana_fn.php'; $k = st_kontakt();
st_glava('Privatnost: Vitez 3D', 'Šta igra Vitez 3D pamti o igračima, koliko dugo, ko to vidi i kako da tražiš brisanje.', 'privatnost/'); ?>
<h1>Privatnost</h1><p>Šta igra pamti o tebi, zašto, koliko dugo i kako da to obrišeš. Vrijedi od 2. siječnja 2027.</p></div></header><main>
<h2>Ukratko</h2><ul><li>Za igru ti treba samo nadimak. Ne moraš upisati pravo ime.</li><li>Poruke koje pišeš u gradu čuvaju se 7 dana i vlasnik igre ih može pročitati.</li><li>Glas se ne snima.</li><li>Podatke ne prodajemo.</li><li>U svakom trenutku možeš tražiti da sve obrišemo.</li></ul>
<h2>Ko vodi igru</h2><p><?= $k['ime'] !== '' ? 'Igru vodi ' . st_e($k['ime']) . '. ' : '' ?>Za sva pitanja o podacima: <?= st_email() ?>.</p>
<h2>Šta pamtimo i koliko dugo</h2>
<div class="tb"><table><thead><tr><th>Podatak</th><th>Zašto</th><th>Koliko dugo</th></tr></thead><tbody>
<tr><th>Nadimak, izgled lika, marke, auta i stvari</th><td data-n="Zašto">Da te igra prepozna i da ti ostane što si zaradio/la</td><td data-n="Koliko dugo">Dok ne zatražiš brisanje</td></tr>
<tr><th>Kad si igrao/la</th><td data-n="Zašto">Da vlasnik vidi koliko ljudi igra</td><td data-n="Koliko dugo">Posjete po danima 90 dana. Prva i zadnja posjeta i ukupno vrijeme, dok ne zatražiš brisanje</td></tr>
<tr><th>Poruke u gradu i ko ih je čuo</th><td data-n="Zašto">Zbog uvreda i prijetnji</td><td data-n="Koliko dugo">7 dana</td></tr>
<tr><th>Opomene</th><td data-n="Zašto">Da se pravila poštuju</td><td data-n="Koliko dugo">Detalji se koriste 7 dana, a ukupan broj ostaje uz igrača</td></tr>
<tr><th>Nalog: nadimak, PIN i email</th><td data-n="Zašto">Da igraš na više telefona i vratiš zaboravljen PIN. Email nije obavezan, a PIN čuvamo tako da ga ni mi ne možemo pročitati</td><td data-n="Koliko dugo">Dok ne izbrišeš nalog</td></tr>
<tr><th>Prijedlozi: email i poruka</th><td data-n="Zašto">Da ti možemo odgovoriti</td><td data-n="Koliko dugo">Dok ih vlasnik ne izbriše ili ti to ne zatražiš</td></tr>
<tr><th>Oglasna ploča</th><td data-n="Zašto">Vide je svi igrači</td><td data-n="Koliko dugo">3 dana</td></tr>
<tr><th>Rang-lista: nadimak i rezultat</th><td data-n="Zašto">Vide je svi igrači</td><td data-n="Koliko dugo">Dok te bolji ne istisnu ili ne zatražiš brisanje</td></tr></tbody></table></div>
<p>Dok si u gradu, drugi igrači vide tvoj nadimak, lik, gdje se u igri nalaziš i šta pišeš. Tvoju stvarnu lokaciju igra ne traži i ne zna.</p>
<p>Svaki dan se pravi kopija podataka za slučaj kvara. Na serveru se čuva zadnjih 7 kopija, a vlasnik povremeno sačuva i jednu kod sebe. Zato ono što obrišeš može u kopijama ostati još netko vrijeme.</p>
<h2>Glas i mikrofon</h2><p>Mikrofon radi samo dok držiš dugme i samo ako si ga dozvolio/la. Glas se odmah prosljeđuje igračima u blizini, na serveru stoji nekoliko sekundi i ne snima se.</p>
<h2>Internet adresa</h2><p>Igra ne upisuje tvoju internet adresu (IP). Kao i na svakoj stranici, hosting na kojem igra stoji vodi svoj zapis posjeta u kojem ona može pisati, a služi za sigurnost.</p>
<h2>Šta ostaje na tvom telefonu</h2><p>Igra u pregledaču čuva oznaku po kojoj te prepoznaje, prijavu na nalog, postavke zvuka i grafike i napredak. To obrišeš kad u pregledaču obrišeš podatke stranice. Ako nemaš nalog, time gubiš i marke i auta. Kolačiće igra ne koristi za igrače.</p>
<h2>Drugi servisi</h2><p>Kad igraš, tvoj pregledač se javlja i ovim servisima, pa oni mogu vidjeti tvoju internet adresu:</p><ul><li>Google Fonts, zbog slova na stranici</li><li>Open-Meteo, zbog vremenske prognoze za Vitez</li><li>radio stanica, samo ako uključiš radio</li></ul>
<h2>Reklame</h2><p>U igri trenutno nema reklama. Ako ih uvedemo, koristit ćemo Google, a ovdje ćemo upisati od kad.</p><p>Tada će Google i njegovi partneri moći koristiti kolačiće da prikažu reklame na osnovu tvojih ranijih posjeta ovoj i drugim stranicama. Prilagođene reklame možeš isključiti u <a href="https://adssettings.google.com/" rel="noopener">postavkama Google reklama</a>, a kako Google koristi podatke piše <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">na njegovoj stranici</a>.</p>
<h2>Djeca</h2><p>Ako imaš manje od 16 godina, pitaj roditelje prije nego što napraviš nalog ili upišeš email. Roditelji se mogu javiti da pogledamo ili obrišemo podatke djeteta.</p>
<h2>Tvoja prava</h2><ul><li><b>Nalog</b> sam/a obrišeš: Meni, Nalog, „Izbriši nalog“.</li><li><b>Sve ostalo</b> brišemo na zahtjev. Napiši nam svoj nadimak i kad si zadnji put igrao/la, da budemo sigurni da si to ti.</li><li>Možeš tražiti i da ti kažemo šta imamo o tebi ili da nešto ispravimo.</li><li>Ako misliš da s tvojim podacima ne postupamo kako treba, možeš se žaliti Agenciji za zaštitu ličnih podataka u BiH.</li></ul><p>Javi se ovdje: <?= st_email() ?>.</p>
<h2>Izmjene</h2><p>Ako promijenimo šta pamtimo, promijenit ćemo i ovu stranicu i datum na vrhu.</p>
<?php st_noga();

# Kako razvijamo zajedno

- `razvoj` je grana na kojoj svi radimo.
- `main` je ono što je na webu. Na njoj se ne radi direktno.

## Prvi put

```
git clone https://github.com/bmi2805/gta-vitez.git
cd gta-vitez
git switch razvoj
```

## Svaki put kad radiš

1. Uzmi šta su drugi uradili:

   ```
   git switch razvoj
   git pull
   ```

2. Promijeni šta želiš i probaj kod sebe:

   ```
   php -S localhost:8000
   ```

   Otvori `http://localhost:8000/vitez/` i uđi u grad.

3. Pošalji:

   ```
   git add -A
   git commit -m "Dodani farovi na auto"
   git pull --rebase
   git push
   ```

## Puštanje na web

1. Na GitHubu otvori **Pull requests**. Poslije pusha tu čeka „Nova verzija igre“. Ako ga nema, klikni **New pull request** i izaberi `razvoj` u `main`.
2. Sačekaj zelenu kvačicu. Ako je crvena, popravi grešku i opet pushaj na `razvoj`.
3. Klikni **Merge pull request**. Biraj običan *Create a merge commit*, ne *Squash*.
4. Skripta se sama pokrene i igra na webu dobije novu verziju. Tok vidiš pod **Actions**.

Ne klikći **Delete branch** nakon spajanja, jer `razvoj` koristimo stalno.

## Ako nešto pođe po zlu

- **Git javi `CONFLICT`:** dvoje je mijenjalo isti red. Otvori fajl, ostavi ispravnu verziju i obriši oznake `<<<<`, `====` i `>>>>`, pa `git add -A`, `git rebase --continue` i `git push`.
- **Nova verzija ne radi:** otvori spojeni pull request, klikni **Revert** i spoji. Vrati se stara verzija. Prije popravke na grani `razvoj` pokreni `git pull origin main`.

## Dogovor

- Svaka ideja ili greška je *Issue*. Ko je uzme, dodijeli je sebi, da dvoje ne rade isto.
- Jedan commit, jedna stvar. Tako se lakše pregleda i vrati.
- `igra.js` je velik, pa javi ko na njemu radi. Veće nove stvari stavljaj u novi fajl.

| Oblast | Fajlovi |
| --- | --- |
| Auta: modeli, boje, promet i sudar | `auta.js` |
| Tvoje auto: kupovina, boja, felge, tablice, motor, nitro, spojler, neon (cijene upiši i u `igraci.php`) | `garaza.js` |
| Farovi, noćna svjetla, mokra cesta | `svjetla.js` |
| Zvuk grada | `zvuk.js` |
| Dugmad za vožnju, drift, radari, put na karti | `voznja.js` |
| Prijedlozi igrača (obrazac) | `prijedlog.js`, server `igraci.php` |
| Kiosk, bašte, živica i druge sitnice s ulica | `sitnice.js` |
| Grad: zgrade, kafići, znamenitosti | `svijet.js`, `kafici.js` |
| Unutrašnjost lokala po slikama (Ganga, City, Tropico, Bagdad, Maccao) | `lokali.js` |
| Radio stanice | `radio.js` |
| Košarka, penali, trka, skrivača | `sport.js` |
| Meni, svoj lik, pokreti, suvozač, slika, rang-lista, zadatak dana, vrijeme | `dodaci.js` |
| Marke, prodavnica, vozila, pas, blago, taksi, Fićo, priče o mjestima | `ekonomija.js` |
| Sedmični događaji (dan, vrijeme, naziv) | `dogadjaji.js` |
| Kviz (pitanja su na vrhu) i bilijar | `kviz.js` |
| Adrese, stan, zvono i namještaj | `stan.js` |
| Nalozi s PIN-om (nadimak, email, zaboravljen PIN), prijatelji i ekipe | `nalog.js`, na serveru `dodatno.php` |
| Škola, dom zdravlja, prodavnica, kuglana, Maestral, Isoje (prostorije) | `sobe.js` |
| Bazen, tobogani, slap i pecanje | `bazen.js` |
| Prelazi, breze i pano | `ulice.js` |
| Šah | `sah.js` |
| Kuglanje | `kuglanje.js` |
| Poslovi (dostava, poštar, konobar), pijaca, oglasna ploča, karaoke, autobus, sanke, duh trke | `zivot.js` |
| Doček Nove godine i vatromet | `docek.js` (za probu van sezone dodaj `?docek` na adresu) |
| Etno selo Čardaci | `cardaci.js` |
| Riječi koje se kriju u porukama | `psovke.php` |
| Nacionalne uvrede (poruka se ne pušta, stiže opomena) | `nacionalno.php` |
| Vlasnikov panel: igrači, marke, auta, posjete, poruke (7 dana) | `admin.php`, `igraci.php`, u igri `stanje.js` (lozinka je samo na serveru) |
| Stanje igrača vodi server: marke, stvari, kupovina, pijaca | `igraci.php`, u igri `stanje.js`. Kad mijenjaš ili dodaješ cijenu u igri, promijeni je i u `CIJENE` u `igraci.php` |
| Igra: auto, likovi, pikado | `igra.js` |
| Čovječe, ne ljuti se i turnir u pikadu | `igre.js` |
| Izgled: meni, dugmad, tekstovi | `index.html` |
| Server: broj igrača, poruke, glas | `api.php`, `mreza.js` |

## Pravila

- Lozinke i pristupne podatke nikad ne stavljaj u Git, Issue ni pull request. Ako se desi, odmah javi vlasniku.
- Promjene u `.php` fajlovima i u `.github/` dogovori s vlasnikom prije spajanja.
- Slike i muzika samo ako imamo pravo da ih koristimo.
- Ime kafića ili firme mijenja se na zahtjev vlasnika.

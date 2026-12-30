# Kako razvijamo zajedno

Glavno pravilo: **uvijek radiš u svojoj grani, nikad u `main`.** Kad se tvoja grana spoji u `main`, igra na webu se sama ažurira.

## Prvi put

```
git clone https://github.com/bmi2805/gta-vitez.git
cd gta-vitez
```

Ako nisi član projekta, prvo klikni **Fork** i kloniraj svoju kopiju.

## Svaka promjena, korak po korak

1. Uzmi najnoviju verziju:

   ```
   git switch main
   git pull
   ```

2. Napravi granu i nazovi je po onome što radiš:

   ```
   git switch -c auto-farovi
   ```

3. Uradi promjenu i probaj je kod sebe:

   ```
   php -S localhost:8000
   ```

   Otvori `http://localhost:8000/vitez/` i uđi u grad.

4. Spremi i pošalji svoju granu:

   ```
   git add -A
   git commit -m "Dodani farovi na auto"
   git push -u origin auto-farovi
   ```

5. Na GitHubu klikni **Compare & pull request**, napiši šta si promijenio/la i dodaj sliku ako se vidi razlika.
6. Sačekaj zelenu kvačicu. Ako je crvena, otvori je, popravi grešku i opet uradi korak 4. Pull request se sam dopuni.
7. Vlasnik pregleda i spoji. Web se ažurira sam, ti ne radiš ništa više.

Za sljedeću promjenu kreni opet od koraka 1, s novom granom.

## Bez komandi

Za male izmjene otvori fajl na GitHubu, klikni olovku, promijeni tekst i izaberi **Create a new branch for this commit and start a pull request**.

## Dogovor

- Svaka ideja ili greška je *Issue*. Ko je uzme, dodijeli je sebi, da dvoje ne rade isto.
- Jedna grana, jedna stvar. Tako se lakše pregleda i vrati.
- `igra.js` je velik, pa javi ko na njemu radi. Veće nove stvari stavljaj u novi fajl.

| Oblast | Fajlovi |
| --- | --- |
| Grad: zgrade, kafići, znamenitosti | `svijet.js`, `kafici.js` |
| Igra: auto, likovi, pikado | `igra.js` |
| Izgled: meni, dugmad, tekstovi | `index.html` |
| Server: broj igrača, poruke, glas | `api.php`, `mreza.js` |

## Pravila

- Lozinke i pristupne podatke nikad ne stavljaj u Git, Issue ni pull request. Ako se desi, odmah javi vlasniku.
- Promjene u `.php` fajlovima i u `.github/` uvijek pregleda vlasnik.
- Slike i muzika samo ako imamo pravo da ih koristimo.
- Ime kafića ili firme mijenja se na zahtjev vlasnika.

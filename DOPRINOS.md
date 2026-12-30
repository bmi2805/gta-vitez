# Kako razvijamo zajedno

1. **Dogovor:** svaka ideja ili greška je *Issue*. Ko je uzme, dodijeli je sebi, da dvoje ne rade isto.
2. **Nova grana:** `git switch -c auto-farovi`. Ne radi se direktno na `main`.
3. **Mala promjena:** jedna stvar po grani. Tako se lakše pregleda i vrati.
4. **Proba:** `php -S localhost:8000`, pa uđi u grad.
5. **Slanje:** `git add -A`, `git commit -m "Dodani farovi na auto"`, `git push -u origin auto-farovi`.
6. **Pull request:** otvori ga na GitHubu. Neko drugi pregleda i odobri.
7. **Spajanje:** kad se spoji u `main`, igra se sama objavi na webu.

Prije novog posla uvijek: `git switch main` pa `git pull`.

## Ko šta može

- **Grad:** zgrade, kafići, znamenitosti (`svijet.js`, `kafici.js`)
- **Igra:** auto, likovi, pikado (`igra.js`)
- **Izgled:** meni, dugmad, tekstovi (`index.html`)
- **Server:** broj igrača, prijave i zabrane (`api.php`, `mreza.js`)

`igra.js` je velik, pa dogovorite ko na njemu radi. Veće nove stvari stavljajte u novi fajl.

## Pravila

- Lozinke nikad u Git. Ako se desi, odmah je promijenite u cPanelu.
- Promjene u `api.php` i `.github/` uvijek pregleda vlasnik: taj kod se izvršava na serveru ili ima pristup FTP lozinki.
- Slike i muzika samo ako imamo pravo da ih koristimo.
- Ime kafića ili firme mijenja se na zahtjev vlasnika.

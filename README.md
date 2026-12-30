# Vitez 3D

Otvoreni 3D grad u pregledaču: hodanje, bicikl, auto, kafići, pikado, dopisivanje i glas.
Čist JavaScript i PHP. Nema instalacije paketa, nema bildanja i nema baze.

## Pokretanje kod sebe

Treba ti samo PHP (na Windowsu je najlakše kroz XAMPP).

```
git clone https://github.com/bmi2805/gta-vitez.git
cd gta-vitez
php -S localhost:8000
```

Otvori `http://localhost:8000/vitez/`. Za probu s dva igrača otvori isti link u još jednom pregledaču.

## Gdje je šta

| Fajl | Šta radi |
| --- | --- |
| `vitez/index.html` | Izgled menija, dugmad i prozori |
| `vitez/svijet.js` | Grad: teren, zgrade, drveće, rasvjeta, znamenitosti |
| `vitez/kafici.js` | Spisak kafića (na vrhu), terase i unutrašnjost |
| `vitez/igra.js` | Lik, kretanje, auto, kamera, stanovnici, chat, glas, pikado |
| `vitez/mreza.js` | Veza pregledača sa serverom |
| `vitez/api.php` | Mali server: ko je u gradu, poruke i glas |
| `vitez/grad.json` | Zgrade i ulice; `g1.png`, `g2.png`, `g3.png`, `h.png` su podloga i visine |

Laki prvi zadaci: nove rečenice stanovnika (`REC` i `ODG` u `igra.js`), brzi pozdravi (`BRZ`), boje odjeće (`JJ`, `PP`), novi kafić (`KAF` u `kafici.js`), nova mjesta (`MJESTA` u `svijet.js`).

Pravu gangu dodaješ tako što snimak nazoveš `ganga.mp3` i staviš u folder `vitez`. Koristi samo snimak za koji imaš dozvolu.

## Automatsko prebacivanje na cPanel (jednom se podesi)

1. **cPanel > FTP Accounts:** napravi novi nalog samo za ovo. Za *Directory* upiši `public_html/vitez`. Tako taj nalog ne može dirati ostatak weba.
2. **GitHub > Settings > Environments > New environment:** nazovi ga `cpanel`. Pod *Deployment branches and tags* izaberi *Selected branches and tags* i dodaj samo `main`. Zatim pod *Environment secrets* dodaj
   - `FTP_SERVER`: npr. `ftp.tvoj-domen.ba`
   - `FTP_USERNAME`: cijelo ime naloga, npr. `git@tvoj-domen.ba`
   - `FTP_PASSWORD`: njegova lozinka
   Ne dodaj ih kao obične *Repository secrets*: njih može iskoristiti svako ko smije pushati bilo koju granu. Okruženja rade u javnom repozitoriju, a u privatnom uz GitHub Pro ili Team.
3. **GitHub > Settings > Branches** (ili *Rules*): zaštiti granu `main` i uključi *Require a pull request before merging*, jedno odobrenje i provjeru `provjera`.
4. Pošalji bilo koju promjenu na `main` i prati karticu **Actions**.

Od tada svaka promjena na `main` prvo prođe provjeru, pa se prebace samo promijenjeni fajlovi.

Podešavanja servera: na serveru kopiraj `podesavanja.primjer.php` u `podesavanja.php`. Taj fajl i folder `podaci` ne idu u Git, a objava ih ne briše.

### Ako objava ne uspije

- `530 Login`: provjeri korisničko ime (mora imati i `@domen`) i lozinku.
- `ECONNREFUSED` ili `Timeout`: hosting možda blokira FTP izvana. Pitaj podršku za FTPS pristup s GitHub Actions.
- Fajlovi završe u `vitez/vitez`: FTP nalog nije vezan za pravi folder (korak 1).
- Loša promjena je objavljena: na GitHubu otvori taj pull request, klikni **Revert** i spoji. Stara verzija se sama vrati.

## Karta i prava

Ulice i zgrade: © OpenStreetMap contributors (ODbL). Natpis na početnom ekranu mora ostati.

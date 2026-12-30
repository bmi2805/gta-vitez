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

## Kako promjena dođe na web

Niko ne mijenja `main` direktno. Uvijek ide ovim redom:

1. napraviš svoju granu
2. otvoriš pull request
3. GitHub sam provjeri ima li grešaka u kodu
4. vlasnik pregleda i klikne **Merge**
5. igra na webu se sama ažurira, obično za minut-dva

Dok pull request nije spojen, na webu se ništa ne mijenja. Komande korak po korak su u [DOPRINOS.md](DOPRINOS.md).

Objavu podešava samo vlasnik. Za razvoj ti ne trebaju nikakve lozinke ni pristup serveru: sve probaš kod sebe.

## Karta i prava

Ulice i zgrade: © OpenStreetMap contributors (ODbL). Natpis na početnom ekranu mora ostati.

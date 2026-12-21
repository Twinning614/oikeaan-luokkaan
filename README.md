# Opiskelijan polku

**[Avaa simulaattori selaimessa](https://twinning614.github.io/oikeaan-luokkaan/)**

**Järjestelmäasiantuntijan simulaattori · 12 tukitapausta koulutushausta valmistumiseen**

Miksi hyväksytty opiskelija ei pääse kurssille? Voiko 24 opiskelijan hyppytuntia lyhentää kahdella tunnilla viemättä toiselta ryhmältä luokkaa?

Tässä työnäytteessä järjestelmäasiantuntija kysyy käyttäjältä lisätietoja, selvittää ongelman syyn ja testaa korjauksen. Lopuksi käyttäjä vahvistaa, että korjaus auttoi. Kaikki tilanteet ja vastaukset ovat kuvitteellisia.

![Kartan 12 pysäkkiä Opintopolusta Theseukseen. Ensimmäisessä tukipyynnössä hakija etsii verkossa suoritettavaa koulutusta.](./kuvat/opiskelijan-polku.png)

## Moodle · Opettaja näkee tehtävän, opiskelija ei

> ”Sain hyväksymisviestin. Muut kurssini näkyvät, mutta tämän päivän tehtävää en löydä mistään.”

**Tarkennus.** Mitä ryhmää hyväksymisviesti koskee ja mitä linkistä tapahtuu? Opiskelija kertoo kuuluvansa ryhmään I2. Linkki vie kurssille, mutta ruudulla lukee, ettei kurssi ole opiskelijoiden käytettävissä.

**Syy ja korjaus.** Opiskelija löytyy osallistujaluettelosta. Opettaja näkee tehtävän, mutta kurssi on jäänyt opiskelijoilta piiloon. Opettajan viestistä varmistuu, että tänään saa avata vain I2:n. Simulaattorissa asiantuntija vaihtaa juuri sen kurssin näkyvyyttä.

![Moodle-harjoituksen vasemmalla puolella näkyvät tukipyyntö, opiskelijan vastaus ja opettajan lupa. Oikealla testi osoittaa, että I2:n tehtävä avautuu ja I3 pysyy piilossa.](./kuvat/moodle-kurssin-avaus.png)

**Hyväksymistesti.** Alkuperäisen linkin pitää avata tehtävä 1 opiskelijan roolissa. Ensi kuun keskeneräisen I3-kurssin pitää samalla pysyä piilossa. Molemmat ehdot täyttyvät, ja opiskelija vahvistaa tuloksen.

> ”Avasin saman linkin uudestaan. Nyt näen oman kurssini ja pääsen aloittamaan tehtävän 1.”

Saman ongelman voi ehkäistä testaamalla linkin opiskelijan roolissa jo ennen aloitusviestin lähettämistä.

## Lukujärjestys · Kaksi tuntia lyhyempi tauko 24 opiskelijalle

Kello 9 suunnittelija etsii harjoitukselle aikaisempaa aikaa. Kello 10 toinen ryhmä varaa luokan A24. Kello 11 laskenta ehdottaa juuri sitä luokkaa. **Simulaattori pysäyttää vanhentuneen ehdotuksen** ja näyttää, mikä ehti muuttua.

| Ennen · tauko 150 min | Julkaisun jälkeen · tauko 30 min |
| --- | --- |
| ![Vanha ehdotus pysähtyy. Luokka A24 on varattu klo 12, joten opiskelijalla näkyy edelleen klo 14 alkava harjoitus.](./kuvat/lukujarjestys-ristiriita.png) | ![Uusi aika on julkaistu. Edellinen tunti päättyy klo 11.30 ja harjoitus alkaa luokassa B28 klo 12.](./kuvat/lukujarjestys-julkaistu.png) |
| Harjoitus klo 14.00–15.30 luokassa A24 | Harjoitus klo 12.00–13.30 luokassa B28 |

**Miksi B28?** Kaikille riittää konepaikka. Opettaja ehtii vaihtaa luokkaa ja valmistautua vielä 20 minuuttia. Toisen ryhmän varaus säilyy. Kun suunnittelija julkaisee muutoksen, opiskelija ja opettaja näkevät kumpikin yhden harjoituksen samaan aikaan samassa luokassa.

<details>
<summary><strong>Katso vaihtoehtojen vertailu ja pisteytys</strong></summary>

![Suunnittelija vertailee kahta mahdollista aikaa. B28 klo 12 saa kolme pistettä ja nykyinen aika viisi pistettä.](./kuvat/lukujarjestys-vertailu.png)

Simulaattori tarkistaa kuusi luokan ja ajan yhdistelmää. Varattu tai liian pieni luokka ei käy. Jokainen puolituntinen ryhmän taukoa maksaa yhden pisteen. Opettajan luokanvaihto lisää valitun painon. Pienin pistemäärä voittaa.

| Luokka | Klo 12 | Klo 14 |
| --- | --- | --- |
| A24 | Varattu | 5 pistettä, nykyinen aika |
| B28 | 1 + 2 = **3 pistettä** | 5 + 2 = 7 pistettä |
| C18 | 6 konepaikkaa puuttuu | 6 konepaikkaa puuttuu |

Luokanvaihdon painolla 4 syntyy tasapeli, jolloin nykyinen aika säilyy. Painolla 5 saman luokan säilyttäminen voittaa. Jos opettaja ei voi vaihtaa tilaa, estä vaihto kokonaan. B28:n valinnassa opettajalle jää puolen tunnin välistä kymmenen minuutin siirtymän jälkeen 20 minuuttia valmistautumiseen.

</details>

## Kokeile itse

**Verkossa** voit aloittaa kartalta tai [avata suoraan Moodle-tapauksen](https://twinning614.github.io/oikeaan-luokkaan/#tapaus-6). Käyttö ei vaadi kirjautumista.

**Ilman verkkoyhteyttä** avaa GitHubissa [Oikeaan_luokkaan.html](./Oikeaan_luokkaan.html), valitse **Download raw file** ja avaa ladattu tiedosto Chromessa tai Edgessä. Voit myös [ladata koko lähdekoodipaketin](https://github.com/Twinning614/oikeaan-luokkaan/archive/refs/heads/main.zip) ja avata saman tiedoston puretusta kansiosta. Käyttöön riittää yksi HTML-tiedosto. Julkisten lähteiden avaamiseen tarvitaan verkkoyhteys.

<details>
<summary><strong>Ratkaise ensimmäinen tapaus kartalla</strong></summary>

Valitse kartalta **6 · Moodle**. Yhden tukitapauksen voi esitellä 2–3 minuutissa.

1. **Kuuntele opiskelijaa.** Valitse **Kysy käyttäjältä**. Selvitä, mitä ryhmää ilmoitus koskee ja mitä opiskelija näkee käyttäessään omaa linkkiään.
2. **Tutki havaintoja.** Avaa Moodlessa kaikki kolme lähdettä, myös opettajan viesti avaamisajasta. Muilla pysäkeillä vertaa vähintään kahta lähdettä. Kerro, mikä havainto rajaa yhden mahdollisen syyn pois.
3. **Kokeile muutosta.** Valitse todennäköinen syy ja käytä tapauksen omaa työkalua. Muuta yhtä asiaa kerrallaan ja seuraa vaikutusta.
4. **Testaa tulos.** Valitse **Testaa korjaus**. Jos testi epäonnistuu, korjaa valintaa ja testaa uudelleen. Tarkista myös, mitä piti säilyä ennallaan.
5. **Pyydä vahvistus.** Valitse **Pyydä käyttäjän vahvistus** ja lue simuloitu vastaus. Miten estäisit saman tilanteen ensi kerralla?

Jos kaipaat apua, avaa **Esitysvihje**. Valinnalla **Aloita tapaus alusta** voit harjoitella samaa tilannetta uudelleen. **Palaa opiskelijan polulle** vie karttaan.

Kokeile seuraavaksi Teamsia ja vertaa ryhmäläisen sekä ulkopuolisen oikeuksia. Jos haluat vertailla useita tila- ja aikavaihtoehtoja, avaa kartalta pitkä lukujärjestysdemo.

</details>

<details>
<summary><strong>Kokeile laajaa lukujärjestysdemoa</strong></summary>

Valitse **Lukujärjestys**. Suunnittelijan työpäivä ja opiskelijan lukujärjestyksessä näkyvä opetuspäivä ovat eri päiviä.

- **Klo 9** suunnittelija aloittaa laskennan.
- **Klo 10** luokka A24 varataan muuhun opetukseen maanantaiksi klo 12–13.30.
- **Klo 11** vanhaan tietoon perustuva ehdotus pysähtyy. Vertaa ratkaisuja uusilla tiedoilla.
- **Hyväksy ja tarkista.** Valitse B28 klo 12. Ennen julkaisua opiskelijan kalenterissa pitää yhä näkyä klo 14.
- **Julkaise demossa.** Molemmilla tulee nyt olla yksi harjoitus B28:ssa klo 12–13.30. Tarkista erikseen opettajan kirjoittama kurssiohje.

</details>

## Pysäkit ja lähteet

Harjoitukset perustuvat palvelujen julkisiin käyttötarkoituksiin. Esimerkkien tiedot, käyttöliittymät ja toimintatavat on luotu tätä simulaattoria varten. Sovellus toimii paikallisesti, erillään oppilaitosten järjestelmistä.

| Nro | Palvelu | Tukitapaus | Mitä tutkit | Julkinen tausta |
| ---: | --- | --- | --- | --- |
| 1 | **Opintopolku** | Koulutus katosi hausta | Hakuehtojen vertailu | [Opintopolku](https://opintopolku.fi/konfo/fi/sivu/vinkkeja-opintopolun-hakutoiminnon-kayttoon) · [TAMK](https://www.tuni.fi/fi/tamk/hae/haku-amk-tutkintoihin/yhteishaku-suomenkielisiin-amk-tutkintoihin) |
| 2 | **Peppi** | Kaikille ei riitä konetta | Tilan varustelu ja saatavuus | [Opettaja](https://www.peppi-konsortio.fi/opettajalle/) · [Suunnittelija](https://www.peppi-konsortio.fi/suunnittelijalle/) |
| 3 | **Pakki** | Paikkaa ei tullutkaan | Opintosuunnitelma ja ilmoittautuminen | [Pakki](https://opiskelijanopas.tuni.fi/fi/tamk/opintojen-suorittaminen/opiskelijan-tyopoyta-pakki?targeting_set=tamk_student) |
| 4 | **Lukkarikone** | Aamun ehdotus ei enää kelpaa | Ehdotuksen ja julkaistun ajan vertailu | [Pakki](https://opiskelijanopas.tuni.fi/fi/tamk/opintojen-suorittaminen/opiskelijan-tyopoyta-pakki?targeting_set=tamk_student) · [Opiskelijan opas](https://opiskelijanopas.tuni.fi/fi/tamk/uudelle-opiskelijalle/opiskelijan-it-palvelut-lyhyesti) |
| 5 | **Tuudo** | Puhelin näyttää kahta tuntia | Oman ryhmän kalenterin rajaus | [Opiskelijan opas](https://opiskelijanopas.tuni.fi/fi/tamk/uudelle-opiskelijalle/opiskelijan-it-palvelut-lyhyesti) |
| 6 | **Moodle** | Hyväksytty kurssille, mutta kurssi puuttuu | Osallistuminen ja kurssin näkyvyys | [Moodle-ohje](https://moodle.tuni.fi/mod/book/tool/print/index.php?id=229) · [Opiskelijan opas](https://opiskelijanopas.tuni.fi/fi/tamk/uudelle-opiskelijalle/opiskelijan-it-palvelut-lyhyesti) |
| 7 | **Teams** | Raporttia voi vain lukea | Ryhmän yhteisen tiedoston käyttöoikeudet | [Teams opetuksessa](https://www.tuni.fi/fi/it-palvelut/kasikirja/opetuksen-digityokalut/koulutuksen-tietojarjestelmat/microsoft-365-pilvipalvelu-opetuksessa) |
| 8 | **Zoom** | Puhe ei kuulu etätunnilla | Äänitulo ja kokouksen mykistys | [Videopalvelut](https://www.tuni.fi/fi/it-palvelut/kasikirja/videopalvelut/esittely-videopalveluista-0/esittely-videopalveluista) · [Opetusesimerkki](https://blogs.tuni.fi/tamkblogi/tamk-blogi/viiden-minuutin-muistilista-sujuvaan-videomeininkiin-opintojaksoilla/) |
| 9 | **Panopto** | Ohje katoaa ilman ääntä | Tallenteen ja tekstityksen vastaavuus | [Videopalvelut](https://www.tuni.fi/fi/it-palvelut/kasikirja/videopalvelut/esittely-videopalveluista-0/esittely-videopalveluista) · [Opetusesimerkki](https://blogs.tuni.fi/tamkblogi/tamk-blogi/viiden-minuutin-muistilista-sujuvaan-videomeininkiin-opintojaksoilla/) |
| 10 | **EXAM** | Tenttilaite ei sovikaan | Ohjelmistovaatimus ja vapaa tenttiaika | [Tenttivaraus](https://sites.tuni.fi/exam/ohjeet/opiskelijan-ohjeet/) |
| 11 | **Wihi** | Palaute koskee vanhaa versiota | Dokumentin versio ja palautepyyntö | [Wihi-ohje (EN)](https://opiskelijanopas.tuni.fi/en/tamk/studying-0/thesis/wihi-student-guide) · [Opinnäytetyöohje](https://opiskelijanopas.tuni.fi/fi/tamk/opintojen-suorittaminen/opinnaytetyot/opinnaytetyoohje) |
| 12 | **Theseus** | Julkaisulinkki vie väärään työhön | Julkaisun tunnistaminen ja pysyvä osoite | [Opinnäytetyöohje](https://opiskelijanopas.tuni.fi/fi/tamk/opintojen-suorittaminen/opinnaytetyot/opinnaytetyoohje) |

Laajan lukujärjestysdemon taustalla on [julkisessa hankintailmoituksessa](https://www.tarjouspalvelu.fi/UX/TP/SiirryTarjouspyyntoon?p=2198&tpId=635138) kuvattu lukujärjestysten suunnittelu ja optimointi. [Ilmoituksen rinnakkaisjulkaisu](https://tenders.tendium.com/fi/hankinta/lukujarjestysten-suunnittelu-ja-optimointipalvelu-71836801-0bb4-522c-8441-5c06b84f672a/) kuvaa tavoitetta. Aikataulu, huoneet, sääntöpainot ja virhetilanteet ovat tämän sovelluksen omia esimerkkejä.

## Kehittäjälle

- [Oikeaan_luokkaan.html](./Oikeaan_luokkaan.html) on itsenäinen offline-versio. [docs/index.html](./docs/index.html) on sama koonti GitHub Pagesiin. Pages käyttää `main`-haaran `/docs`-kansiota.
- [data/kohteet.json](./data/kohteet.json) kuvaa kartan pysäkit ja julkiset lähteet.
- [data/tapaukset.json](./data/tapaukset.json) sisältää 12 kuvitteellista tapausta, työkalujen asetukset, testiehdot ja käyttäjien vastaukset. Tiedostosta näkee myös ratkaisut.
- [src](./src/) sisältää käyttöliittymän ja toiminnallisuuden lähteet. Tee muutokset lähteisiin ja kokoa HTML-tiedosto uudelleen.
- [rakenna.mjs](./rakenna.mjs) kokoaa sovelluksen ja [testaa.mjs](./testaa.mjs) ajaa selaintestit.

Käytä Node.js 22:ta tai uudempaa. Testaamiseen tarvitaan myös Chrome tai Edge. Aja repon juuressa seuraavat komennot.

```sh
node rakenna.mjs
node testaa.mjs
```

Selaimen ohjelmapolun voi antaa komennon `node testaa.mjs` ensimmäisenä argumenttina. Testi vertaa koontitiedostoja tavulleen, ajaa harjoitukset offline-tiedostosta ja tarkistaa kartan sekä suorat tapaus- ja lukujärjestyslinkit paikallisen HTTP-palvelimen kautta. Kuvakaappaukset tallentuvat paikalliseen `qa/`-kansioon.

Värivalinnat perustuvat [Tampereen korkeakouluyhteisön julkiseen graafiseen ohjeeseen](https://markkinointipankki.tuni.fi/wp-content/uploads/2023/02/TUNI_Graafinenohjeistus_022023.pdf#page=14). Kartan viivapiirrokset ovat omia tulkintoja [TAMKin pääkampuksesta](https://blogs.tuni.fi/tamk-international/education/tamks-60-year-old-main-campus-is-a-unique-combination-of-history-and-future/) ja [pääsisäänkäynnistä](https://blogs.tuni.fi/tamkblogi/jatkuva-oppiminen/minun-polkuni-taokin-ammatillisten-opettajien-kouluttajana-vuosina-2000-2023/). Kyseessä on itsenäinen työnäyte.

# Oikeaan luokkaan

Voisiko 24 opiskelijan ryhmä päästä harjoitukseen kaksi tuntia aiemmin? Kokeile, mikä ratkaisu jää jäljelle, kun luokka varataan kesken laskennan. Seuraa samaa opetuskertaa suunnittelijan päätöksestä opiskelijan ja opettajan kalentereihin.

**Avaa [Oikeaan_luokkaan.html](./Oikeaan_luokkaan.html) omalta koneeltasi Chromessa tai Edgessä.** Jos luet tätä koodipalvelussa, lataa ensin HTML-tiedosto. Yksi tiedosto riittää. Käyttöön ei tarvita asennusta, palvelinta, tunnuksia tai verkkoyhteyttä.

Itsenäinen työnäyte käyttää kuvitteellisia opetustietoja. Kaikki päätökset, julkaisut ja häiriötilanteet tapahtuvat omassa selainvälilehdessä. Demo ei ole korkeakoulun palvelu. Palvelunimet havainnollistavat eri järjestelmien tehtäviä.

## Kokeile kahdessa ja puolessa minuutissa

1. **Katso maanantaita.** Opetus päättyy klo 11.30. Kirjaamisen harjoitus alkaa A24:ssä klo 14. Kysy, olisiko opettajan mahdollista vaihtaa luokkaa.
2. **Käynnistä laskenta.** Tiistain suunnittelukello näyttää klo 9. Varaa A24 klo 10 toiseen käyttöön maanantaiksi klo 12–13.30. Avaa klo 11 palautuva ehdotus. Se perustuu vanhaan tietoon ja pysähtyy.
3. **Vertaa vaihtoehtoja.** Päivitä lähtötiedot. Kokeile, miten luokanvaihdon paino muuttaa suositusta. Palaa lopuksi lyhyttä taukoa suosivaan ratkaisuun ja valitse B28 klo 12.
4. **Hyväksy ja tarkista.** Katso opiskelijan aikaa ennen julkaisua. Sen pitää olla yhä klo 14. Julkaise muutos demossa.
5. **Tarkista vaikutus.** Opiskelijalla ja opettajalla pitäisi nyt olla sama harjoitus kerran, B28:ssa klo 12–13.30. Tarkista myös opettajan kirjoittama Moodle-ohje. Avaa tietovirta, jos haluat seurata tietoa palveluittain.

**Esitysvihjeet** näyttää kuhunkin vaiheeseen sopivan kysymyksen tai havainnon. **Alkuun** palauttaa lähtötilanteen. Myös tiedoston uudelleenavaus aloittaa uuden kierroksen.

### Mistä lisätiedot löytyvät?

- **Mitä käyttäjät näkevät?** näyttää voimassa olevan tiedon jo ennen uuden ajan julkaisua. Vertaa sitä katkoviivalla merkittyyn ehdotukseen.
- **Tietovirta** näyttää, mikä muuttuu, mikä pitää tarkistaa ja mikä säilyy. Lopussa voit kokeilla poikkeuksia ja tutkia yhden opetuskerran tietoja JSON-muodossa.
- **Kuitin poikkeuskokeet** avautuu tallennusvaiheessa. Kokeile, miten kadonneen vastauksen voi selvittää ilman toista kirjausta.
- **Muutosloki** kokoaa tapahtumat aikajärjestykseen. Voit ladata lokin JSON-tiedostona. Kalenterivienti tuottaa julkaistusta harjoituksesta yhden ICS-tapahtuman.

## Miten vaihtoehto valitaan?

Toteutuksella T7 on opetuskerta E42. Sen kesto on 90 minuuttia. Laskenta tarkistaa kolmen luokan ja kahden aloitusajan yhdistelmät. Ratkaisu koskee vain tätä opetuskertaa, ja muu opetus pysyy paikallaan.

Ensin suljetaan pois esteelliset vaihtoehdot. Pienempi pistemäärä on parempi. Jokainen puolituntinen ryhmän taukoa maksaa yhden pisteen. Opettajan luokanvaihto lisää valitun painon.

| Maanantai | Tauko | Vaihto | Tulos uuden varauksen jälkeen, paino 2 |
| --- | ---: | ---: | --- |
| A24 klo 12 | 30 min | Ei | Pysäytetty, toinen varaus koko 90 minuutin ajan |
| B28 klo 12 | 30 min | Kyllä | 1 + 2 = **3**, suositus |
| C18 klo 12 | 30 min | Kyllä | Kuusi konepaikkaa puuttuu |
| A24 klo 14 | 150 min | Ei | 5, nykyinen aika |
| B28 klo 14 | 150 min | Kyllä | 5 + 2 = 7 |
| C18 klo 14 | 150 min | Kyllä | Kuusi konepaikkaa puuttuu |

Painolla 4 syntyy tasapeli, jolloin nykyinen aika säilyy. Painolla 5 luokanvaihdon sisältävä vaihtoehto saa kuusi pistettä. Jos luokanvaihto on mahdoton, se pitää rajata pois ennen pisteytystä. B28:n valinnassa opettajalle jää puolen tunnin välistä kymmenen minuutin siirtymän jälkeen 20 minuuttia valmistautumiseen.

## Mitä kannattaa yrittää rikkoa?

| Kokeile | Odotettu tulos |
| --- | --- |
| Muuta lähtötietoa laskennan tai tarkistuksen aikana. | Uutta varausta ei ylikirjoiteta. Valinta on tarkistettava uudelleen. |
| Kasvata ryhmä 29 opiskelijaan. | Yksikään luokka ei riitä. Opetuskerta jää näkyviin ja syy kerrotaan. |
| Kadota tallennuksen kuittaus. | Erän tila voidaan tarkistaa. Saman erän toisto ei luo toista opetuskertaa. |
| Yritä käyttää samaa erätunnusta eri muutokseen. | Ristiriitainen pyyntö hylätään. |
| Julkaise uudelleen tai kokeile paluuta vanhaan aikaan. | Opetus ei kahdennu. Paluu vaatii uuden tarkistuksen ja vapaan tilan. |
| Näytä vanha mobiilitieto. | Vertaa puhelinta julkaistuun aikaan ja varmista korjaus ennen häiriön sulkemista. |

## Rakenne ja rajat

- HTML, CSS, JavaScript ja esimerkkiaineisto ovat samassa tiedostossa. Tämä mahdollistaa käytön suoraan levyltä.
- Laskenta, vaihtoehtojen vertailu ja käyttöliittymän tilamuutokset suoritetaan selaimessa. Palvelujen lukeminen, kirjoittaminen ja viiveet on mallinnettu paikallisesti.
- Rajapintojen esimerkit, versiot, kuittaukset, virhetilanteet ja pisteytys kuuluvat tähän malliin. Yhden välilehden koe ei todista monen käyttäjän tietokantatapahtumien, käyttöoikeuksien tai oikeiden integraatioiden toimivuutta.
- Jokainen uusi esittely alkaa samoista lähtötiedoista. Mahdolliset erikseen ladatut tiedostot jäävät käyttäjän omalle koneelle.

## Toistettava selaintesti

Testaamiseen tarvitset Node.js 22:n tai uudemman sekä Chrome- tai Edge-selaimen. Aja lähdekoodikansiossa seuraava komento. npm-paketteja ei tarvitse asentaa.

```sh
node testaa.mjs
```

Voit myös antaa Chromium-pohjaisen selaimen ohjelmapolun ensimmäisenä argumenttina.

```sh
node testaa.mjs "/polku/selaimeen"
```

Testi avaa paikallisen HTML-tiedoston ja tarkistaa käyttöpolun ilman verkkoyhteyttä. Kuvakaappaukset tallennetaan paikalliseen `qa/`-kansioon, joka on rajattu versionhallinnan ulkopuolelle.

## Julkinen tausta

- [TAMK/7187/2026, hankintailmoitus 20.11.2026](https://www.tarjouspalvelu.fi/UX/TP/SiirryTarjouspyyntoon?p=2198&tpId=635138) ja [rinnakkaisjulkaisu](https://tenders.tendium.com/fi/hankinta/lukujarjestysten-suunnittelu-ja-optimointipalvelu-71836801-0bb4-522c-8441-5c06b84f672a/) kuvaavat tavoiteltua optimointia, käyttäjän hyväksyntää ja tiedon palauttamista Peppiin jatkokäsittelyä varten.
- Peppi-konsortion kuvaukset [suunnittelijan](https://www.peppi-konsortio.fi/suunnittelijalle/) ja [opettajan](https://www.peppi-konsortio.fi/opettajalle/) työstä sekä [integraatioista](https://www.peppi-konsortio.fi/integraatiot-ja-liitannaiset/) taustoittavat rooleja.
- TAMKin [Pakki-ohje](https://opiskelijanopas.tuni.fi/fi/tamk/opintojen-suorittaminen/opiskelijan-tyopoyta-pakki?targeting_set=tamk_student) ja [opiskelijan IT-palvelut](https://opiskelijanopas.tuni.fi/fi/tamk/uudelle-opiskelijalle/opiskelijan-it-palvelut-lyhyesti) kuvaavat Lukkarikoneen ja Tuudon käyttöä.
- [Peppi ja TUNI Moodle](https://moodle.tuni.fi/mod/book/view.php?chapterid=7830&id=229) kuvaa toteutuksen, opettajien ja opiskelijoiden tietojen käyttöä Moodle-kurssilla.
- [Opinto-oppaan esimerkkitoteutuksessa](https://tamk-study-guide.tuni.fi/realization/76550?lang=en) mainitaan Docca-ohjeet ja FinCC. Harjoituksen ryhmä, luokat ja konepaikkavaatimus on keksitty tätä demoa varten.
- [Moodle-ohjeen luku 7.1](https://moodle.tuni.fi/mod/book/tool/print/index.php?id=229), [TAMKin video-opetuksen esimerkki](https://blogs.tuni.fi/tamkblogi/tamk-blogi/viiden-minuutin-muistilista-sujuvaan-videomeininkiin-opintojaksoilla/) ja [Microsoft 365 opetuksessa](https://www.tuni.fi/fi/it-palvelut/kasikirja/opetuksen-digityokalut/koulutuksen-tietojarjestelmat/microsoft-365-pilvipalvelu-opetuksessa) taustoittavat oppimateriaalien ja työtilojen rooleja.
- [TUNI EXAMin ohje](https://sites.tuni.fi/exam/ohjeet/opiskelijan-ohjeet/) ja [TAMKin koulutuspalautteet](https://opiskelijanopas.tuni.fi/fi/tamk/korkeakoulussa/vaikuta-korkeakouluyhteisossa/koulutuksen-palautteet) kuvaavat erillisiä tentti- ja palauteprosesseja.
- [Korkeakouluyhteisön graafisen ohjeen väripaletti](https://markkinointipankki.tuni.fi/wp-content/uploads/2023/02/TUNI_Graafinenohjeistus_022023.pdf#page=14) on visuaalisen ilmeen lähtökohta.

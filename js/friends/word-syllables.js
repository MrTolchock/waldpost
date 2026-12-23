/* How the words of the Rätsel are clapped: A-mei-se, Schne-cke, Was-ser. A word that the child touches shows these syllables
   (js/screens/puzzle-touch.js). tests/word-syllables.test.cjs reports every word that is still missing here. */
(function(){
'use strict';
const FK=window.FK,words=`
 A-bend al-le als am A-mei-se A-mei-sen an Ap-fel Ap-fel-blü-te Ast Äs-ten auf Au-gen aus
 Bach Ball Ba-na-ne Bank Bau-e Baum Bäu-men baut Bee-re Bee-ren bei Bein Bei-ne be-kom-men be-kommt Ber-gen Bi-ber Bie-ne Bild
 Birn-baum Bir-ne Blatt Blät-ter blau Blau-mei-se blei-ben blüht Blu-me Boh-ne Boot braucht Brü-cke Brust brü-tet Buch Buch-sta-be
 Dach Dachs Damm da-nach dan-ke dann das da-vor dem den der die dir dop-pelt Do-se drei du durch-sich-ti-ge
 Ei Ei-che Ei-chel Ei-cheln Eich-hörn-chen ein ei-ne ei-nen ei-ner eins En-te ent-steht er Erd-beer-pflan-ze Er-de er-gän-ze ern-ten es
 Kä-fer fällt falsch fängt Fe-der feh-len fehlt Fel-sen Fisch Fi-sche Flie-gen fliegt Flos-sen Flü-gel Fra-ge fres-sen frisst Frosch
 Früh-ling Fuchs füh-re Ga-bel Gän-ge Ge-gen-stand Ge-gen-stän-de geh gelb ge-nau ge-recht gern ge-zählt gibt gies-sen gleich Glo-cke
 gräbt gros-se ha-be halb Hals Hand hängt Ha-se hat Haus hel-len Herbst hier Him-mel hol holt Ho-nig Ho-se Hund Hut
 ich I-gel im in ist Ju-hui Ka-me-ra Kan-ne Ka-rot-te Kat-ze Kir-sche kla-rem klet-tert knab-bert kom-men kommt Kopf Ku-chen Kuh
 lan-ge läuft legt le-se lie-gen lies li-la Lu-pe macht man Ma-ri-en-kä-fer Maus mehr mer-ke Milch mir mit Mund Mus-ter
 nach Nacht Na-del Na-deln Na-se Nek-tar Nest Netz nicht noch noch-mals Nuss o-ben oh Pan-zer passt pfeift Pflan-ze Pflan-zen Pilz
 pla-ne Punk-te Rau-pe rechts Re-gen Reh reimt rennt rich-tig ro-sa Ro-se rot ro-te Satz Schal schau Schau-fel schaut schläft schlüpft
 Schmet-ter-ling Schnau-ze Schne-cke Schnee schützt schwar-ze schwimmt se-hen Seil set-ze sich sie siehst Sil-ben sind sitzt so Son-ne
 Spie-gel-bild springt Stäm-men steht stei-le Stern still stimmt Tan-ne Tas-se tei-le Tisch To-ma-te Topf trägt trin-ken Turm
 und uns un-ter un-ter-geht ver-ges-sen ver-tei-le vie-le vier Vo-gel Vö-gel vom vor wach-sen wächst Wald Wald-bo-den Wald-kauz war was
 Was-ser Weg wei-che weiss wei-ter wel-che wel-chen wel-cher wel-ches wen we-ni-ger wenn wer wes-sen wie Wie-se Win-ter wir wird wo
 woh-nen wohnt Wol-ke Wol-le wo-mit wo-raus Wort wühlt Wurm Zahl zäh-le Zah-len zeig Zie-ge Zi-tro-ne zu zu-erst zum zur zu-sam-men zwei`;
const low=text=>text.toLocaleLowerCase('de-CH'),lengths=new Map(words.trim().split(/\s+/).map(w=>[low(w.replaceAll('-','')),w.split('-').map(part=>part.length)]));
// The syllables of a word as it is written there, also in capitals; null when it is not in the list.
FK.syllablesOf=word=>{let at=0;return lengths.get(low(word))?.map(n=>word.slice(at,at+=n))||null;};
})();

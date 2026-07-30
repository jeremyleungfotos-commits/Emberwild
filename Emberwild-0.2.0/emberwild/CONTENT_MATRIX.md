# Inhaltsmatrix 0.2.0

Statuswerte: **fertig** = im aktuellen Build spielbar; **teilweise** = funktionsfähig, aber noch nicht im langfristigen Endumfang; **geplant** = noch nicht implementiert.

## Blockregister

49 Definitionen einschliesslich Luft; 46 davon erscheinen als platzierbare Inventargegenstände.

| Gruppe | Inhalte | Verhalten / Asset | Status |
| --- | --- | --- | --- |
| Weltbasis und Gelände | Luft, Grundstein, Dämmerschiefer, Nährerde, Sonnensode, Glutsand, Reiflehm, Tintenmoos, Aestrawasser, Bruchstein, Hellstein, Pulverschnee, Klareis, Blauerde, Dschungelrasen, Nachtbasalt, Ascheboden, Azurstrand | Kollision, Härte, Wasser, Biomoberflächen; prozedurale 64×64-Texturen | fertig |
| Vegetation und Holz | Glutstamm, Bernsteinlaub, Urwaldlaub, Urwaldstamm, Glutkaktus, Reifstamm, Reifnadeln, Schilfdach | Axtbonus, Transparenz, Baumarten, Bonusbeute | fertig |
| Adern und Kristalle | Prismader, Glutader, Lumenprisma, Kupferader, Eisenader, Goldader, Himmelsader, Kohlenstein | höhen- und biomabhängige Verteilung, eigene Beute | fertig |
| Gebaute Materialien | Runenquader, Glutdiele, Glaslicht, Aestralstahlblock, Hellsteinziegel, Dunkelziegel, Bernsteinsandstein, Moorziegel, Laternenstein, Feldesse, Archivstein, Sternenmosaik, Nachtglas, Kristallziegel, Pfadstein | Bauwerke, Fertigung, transparente und emissive Varianten | fertig |
| Blockzustände | feste ID, Kollision, Transparenz, Emission, Härte, Werkzeugklasse, Beute | zentral datengetrieben | teilweise; Ausrichtung und komplexe Zustände fehlen |

## Gegenstände

| Kategorie | Anzahl | Beispiele | Status |
| --- | ---: | --- | --- |
| platzierbare Blöcke | 46 | Oberflächen, Holz, Glas, Ziegel, Leuchtblöcke | fertig |
| Rohstoffe und Beute | 24 | Barren, Rohmetalle, Fasern, Leder, Wolle, Knochen, Gelee, Schuppen | fertig |
| Nahrung | 12 | Sonnenbeere, Feldbrot, Embereintopf, Flussfilet, Kristallapfel | fertig |
| Werkzeuge und Waffen | 22 | 5× Hacke/Axt/Schaufel/Klinge sowie 2 Bögen | fertig |
| Rüstung | 12 | Wildleder-, Stahl- und Prismaset mit je 4 Slots | fertig |
| Gesamt | **116** | Inventarsuche und Kategorien | fertig |

## Fertigung

| Gruppe | Anzahl | Verhalten | Status |
| --- | ---: | --- | --- |
| Baumaterialien und Verarbeitung | 22 | Blöcke, Barren, Staub, Glas, Feldesse | fertig |
| Werkzeuge und Waffen | 22 | fünf Materialstufen und zwei Fernkampfwaffen | fertig |
| Rüstung | 12 | vier Slots pro Materialset | fertig |
| Nahrung | 7 | verarbeitete Mahlzeiten | fertig |
| Gesamt | **63** | Zutatenprüfung, Verbrauch, Ausgabe, Kreativmodus | fertig |

## Welt

| Gruppe | Inhalte | Status |
| --- | --- | --- |
| Biome | Sonnenhain, Bernsteinweite, Reifschleier, Glutmoor, Smaragdwildnis, Kristallhochland, Aschenmark, Azurküste | fertig |
| Gelände | Hügel, Bergrücken, Senken, Küsten, Hochland und gefrorene Gewässer | fertig |
| Untergrund | Höhlen und sieben Aderfamilien | fertig |
| Vegetation | drei Baumfamilien, Kakteen, Gras und Wildblumen | fertig |
| Landmarken | Sonnenhof, Bernsteintempel, Reifwacht, Schilfhütte, Rankentempel, Sternwarte, Aschenbastion, Azurleuchtturm | fertig |
| Wetter | Biomnebel, Wolken, Tag/Nacht | teilweise; Niederschlag fehlt |
| weitere Reiche | Aschentiefe, Spiegelsaum | geplant |

## Kreaturen

| Kategorie | Kreaturen | KI / Beute | Status |
| --- | --- | --- | --- |
| friedlich | Mooshüpfer, Sonnenhorn, Gluthuhn, Dünenspringer, Moorfrosch, Flussglanz, Schuppenwühler, Himmelsfink | Wandern, Flucht, Land/Wasser/Flug, individuelle Beute | fertig |
| neutral | Dornkeiler, Reifrücken, Lumenfalter, Schmiedewächter | friedlich bis provoziert, eigener Schaden und Beute | fertig |
| feindlich | Gloamling, Knochenwächter, Netzschleicher, Knallkappe, Moorschleim, Aschengeist, Nachtflügel, Gezeitenläufer | Nahkampf, Fernkampf, Explosion, Flug, Wasser und Nachtregeln | fertig |
| Bosse | Unterwelt- und Endspielboss | – | geplant |

## Fortschritt und UI

| Gruppe | Inhalt | Status |
| --- | --- | --- |
| Expeditionen | 11 lineare Ziele von Holz bis Prismaausrüstung | fertig |
| Hauptpfad | Boot, Hauptmenü, Welterstellung, Weltenliste, Einstellungen | fertig |
| Spiel-HUD | Biom/Struktur, Koordinaten, Tag, Ziel, Gesundheit, Hunger, Ausdauer, Rüstung, Schnellleiste | fertig |
| Rucksack | Suche, fünf Filter, Ausrüstung, Vorräte, Fertigung, Bestiarium | fertig |
| System | Pause, Tod, Respawn, Autosave, manuelles Speichern | fertig |
| Multiplayer | Serverliste, Lobby, Chat | geplant |

## Langfristige Zielwerte

Die langfristigen Ziele von mindestens 450 Blöcken, 250 Nicht-Block-Gegenständen, 50 Biomen, 60 Kreaturen, 25 Strukturgruppen, 600 Fertigungsvorgängen und 75 Herausforderungen sind noch nicht erreicht. Varianten werden nicht künstlich als getrennte Inhalte gezählt.

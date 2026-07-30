# Asset-Manifest

Alle visuellen und akustischen Inhalte dieses Builds wurden für Emberwild neu erzeugt. Es wurden keine Originaldateien, Screenshots, Resource Packs, Sounds oder Modelle anderer Spiele verwendet.

| Asset / Quelle | Zweck | Erstellungsart | Lizenzstatus |
| --- | --- | --- | --- |
| `public/embermark.svg` | App-Icon und Flammensignet | manuell als eigenständige SVG-Geometrie erstellt | projektintern erstellt |
| CSS-Wortmarke `EMBERWILD` | Hauptmenü-Logo | HTML/CSS, keine Bildvorlage | projektintern erstellt |
| 49 Blockmaterialien | Weltmaterialien | zur Laufzeit in `textures.ts` auf 64×64-Canvas generiert | projektintern erstellt |
| Ober-/Unter-/Seitentexturen | Grasflächen und Stämme | separate prozedurale Canvas-Varianten | projektintern erstellt |
| Blockvariationen | sichtbare Wiederholungsreduktion | Seed-abhängige Instanzfarbvariation | projektintern erstellt |
| 20 Kreaturenmodelle | Bestiarium | acht eigene blockgeometrische Modellfamilien mit individuellen Farben und Details | projektintern erstellt |
| Handmodelle | gehaltene Blöcke, Werkzeuge, Bögen, Nahrung und Rüstung | laufzeitgenerierte Boxgeometrien | projektintern erstellt |
| Gras und Wildblumen | Bodendetails | selbst erzeugte 16×16-Alpha-Texturen auf Kreuzflächen | projektintern erstellt |
| Sonne, Mond, Sterne, Wolken | Himmel | Three.js-Geometrien und eigene Laufzeitparameter | projektintern erstellt |
| Abbau-/Trefferpartikel | Feedback | prozedurale Würfelpartikel | projektintern erstellt |
| UI-Icons | Menüs, Items, Status | Unicode-Grundzeichen in eigenem UI-System | Systemglyphen; keine fremden Spielicons |
| Schritte, Abbau, Platzierung, Treffer | Soundeffekte | Web-Audio-Oszillatoren und gefiltertes Rauschen | zur Laufzeit eigenständig synthetisiert |
| Ambienttöne | Biomstimmung | prozedurale Tonfolgen aus eigenen Skalen | zur Laufzeit eigenständig synthetisiert |
| Schrift | UI | lokal vorhandene Systemschriften; keine Schriftdatei verteilt | Betriebssystemressource |

## Technische Regeln

- Blocktexturen nutzen 64×64; Vegetationsmasken nutzen 16×16 und sind eigenständig gezeichnet.
- Pixelmuster, Erzadern, Runen, Holzlinien und Transparenz werden im Code erzeugt.
- Kein Laufzeitabruf externer Bild-, Audio- oder Fontdateien.
- Materialdateien und fremde KI-Ausgaben sind nicht Bestandteil des Builds.

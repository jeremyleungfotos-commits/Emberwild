# Emberwild – Shards of Aestra

Emberwild ist ein eigenständiges, prozedurales 3D‑Voxel‑Survival-Spiel. Version **0.2.0 – Expanded Expedition** erweitert die erste spielbare Fassung um eine hellere und dichtere Welt, grosse Bauwerke, ein datengetriebenes Bestiarium, Werkzeugstufen, Fernkampf, Rüstung und einen wesentlich grösseren Inhaltskatalog.

Es werden keine Originaldateien, Texturen, Modelle, Namen, Sounds, Quelltexte oder Netzwerkprotokolle anderer Spiele verwendet.

## Sofort spielen

Voraussetzung: Node.js 20 oder neuer und ein moderner Browser mit WebGL 2.

### Windows

1. Den Ordner vollständig entpacken.
2. `start-windows.bat` doppelklicken.
3. Falls der Browser nicht automatisch startet, `http://127.0.0.1:4173` öffnen.
4. Das Konsolenfenster während des Spielens geöffnet lassen.

### Linux

```bash
chmod +x start-linux.sh
./start-linux.sh
```

### Entwicklung

```bash
npm install
npm run dev
```

## Steuerung

| Aktion | Eingabe |
| --- | --- |
| Bewegen | `W`, `A`, `S`, `D` |
| Springen / im Wasser aufsteigen | `Leertaste` |
| Sprinten | `Umschalt links` |
| Schleichen / im Flug sinken | `Strg links` oder `C` |
| Abbauen / angreifen / Bogen abfeuern | linke Maustaste halten |
| Platzieren / essen / Rüstung anlegen | rechte Maustaste |
| Rucksack, Suche, Fertigung und Bestiarium | `E` |
| Schnellleiste | `1`–`9` oder Mausrad |
| Perspektive | `V` |
| Flug im freien Modus | `F` |
| Pause | `Esc` |

Im Rucksack legt ein Klick auf einen Gegenstand ihn auf den aktuell markierten Schnellleistenplatz. Ein Klick auf ein Rüstungsteil legt es direkt an.

## Inhalt von Version 0.2.0

- 8 Biome mit eigenen Oberflächen, Vegetation, Ressourcen, Farben, Musikgrundtönen und Kreaturen
- 8 grosse, seed-reproduzierbare Bauwerktypen: Sonnenhof, Bernsteintempel, Reifwacht, Schilfhütte, Rankentempel, Sternwarte, Aschenbastion und Azurleuchtturm
- 49 Blockdefinitionen, davon 46 im Inventar platzierbar
- prozedurale 64×64-Seitentexturen, eigene Ober-/Unterseiten, transparente Materialien und Instanzvariationen
- 116 Gegenstände in fünf Kategorien sowie Inventarsuche und Filter
- 63 Fertigungsrezepte
- 5 vollständige Werkzeugstufen mit Hacke, Axt, Schaufel und Klinge
- 2 Bögen mit echtem erweitertem Zielbereich
- 3 vollständige Rüstungssets mit vier Slots, Haltbarkeit und Schadensreduktion
- 20 modellierte Kreaturentypen mit friedlichen, neutralen und feindlichen Verhaltensweisen
- Nahkampf, Fernkampf, Verfolgung, Flucht, Flug, Schwimmen, Distanzangriffe und Explosionsangriffe
- sichtbarer Block beziehungsweise sichtbares Werkzeug in der Spielerhand
- dichteres Gras und Wildblumen als performante Kreuzflächen-Instanzen
- deutlich hellere Tages-, Dämmerungs- und Nachtbeleuchtung plus einstellbare Helligkeit
- Höhlen, Seen, gefrorene Wasserflächen und sieben unterirdische Ressourcentypen
- Überleben, freies Formen, Ein-Leben- und Zuschauermodus
- Gesundheit, Hunger, Ausdauer, Sauerstoff, Fallschaden, Regeneration und Rüstungsschutz
- 11 aufeinanderfolgende Expeditionsziele
- Autosave, manuelles Speichern, Weltarchiv und versionierte Spielstände
- installierbare PWA mit Offline-Grundgerüst

## Qualität

```bash
npm test
npm run build
```

Die automatisierte Suite prüft unter anderem Seeds, alle acht Biome, Landmarken-Geometrie, Inhaltsreferenzen, Beutetabellen, Rezepte, Inventar, Rüstung, Spielstände und UI-IDs. Der Produktions-Build wird vollständig typgeprüft.

## Ehrlicher Projektstatus

Version 0.2.0 ist eine grosse spielbare Alpha, aber noch kein vollständiges kommerzielles Sandbox-Spiel. Es fehlen unter anderem Landwirtschaft, Behälter, Handel, echte Voxel-Lichtausbreitung, fliessende Flüssigkeiten, weitere Reiche, Bosse und Multiplayer. Die exakten Grenzen stehen in `KNOWN_LIMITATIONS.md`; der langfristige Umfang steht in `MASTER_SCOPE.md`.

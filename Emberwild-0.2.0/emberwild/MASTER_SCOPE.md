# Master Scope

## Produktvision

Emberwild soll ein eigenständiges, langlebiges Voxel-Survival-Spiel werden: freie prozedurale Welten, Bau und Automatisierung, Erkundung, mehrere Reiche, kooperativer Mehrspieler und ein offenes Endgame. Die Vergleichsversion 1.21.1 dient nur als Grössenordnung für Systembreite. Namen, Welt, Regeln, Ästhetik, Inhalte, Code und Assets von Emberwild sind eigenständig.

## Aktueller freigegebener Meilenstein

**Version 0.2.0 – Expanded Expedition / Phase 2.5.**

Dieser Meilenstein beweist die zusammenhängende Kernschleife:

1. Welt per Seed erzeugen.
2. Ressourcen finden und abbauen.
3. Materialien im Inventar sammeln.
4. Blöcke platzieren und Schutz bauen.
5. Werkzeuge fertigen.
6. Hunger, Sauerstoff, Sturz und Nachtgefahren überleben.
7. Aufgaben abschliessen.
8. Welt zuverlässig speichern und wieder laden.

## Status der Hauptbereiche

| Bereich | Ziel | 0.2.0 |
| --- | --- | --- |
| Voxel-Engine | unbegrenzte Chunks, Meshing, Licht, Flüssigkeiten | Chunk-Streaming und Instancing umgesetzt; Licht/Flüssigkeiten vereinfacht |
| Weltgeneration | viele Biome, Höhlen, Strukturen, drei Reiche | 8 Biome, Höhlen, Bäume, Vegetationsdetails, 7 Adertypen, 8 Landmarkfamilien; 1 Reich |
| Spieler | präzise Bewegung, mehrere Perspektiven, Fahrzeuge | Ego/Drittperson, Sprint, Schleichen, Schwimmen, Kreativflug |
| Überleben | Gesundheit, Nahrung, Sauerstoff, Effekte | Kernwerte, Regeneration, Fall-, Hunger-, Ertrinkungs- und Gegnerschaden |
| Inhalte | 450+ Blöcke, 250+ Items, 60+ Kreaturen | 49 Blockdefinitionen, 116 Items, 20 Kreaturen |
| Fertigung | viele Stationen und 600+ Vorgänge | Feldfertigung mit 63 Rezepten |
| Automatisierung | eigenes Logik- und Transportsystem | noch nicht begonnen |
| Kampf | Nah-/Fernkampf, Rüstung, Bosse | Nah- und Fernkampf, 5 Werkzeugstufen, 2 Bögen, 3 Rüstungssets, 20 Beutetabellen; keine Bosse |
| UI | vollständige Menüs und Barrierefreiheit | Hauptpfad und wesentliche Einstellungen umgesetzt |
| Speicherung | robust, versioniert, migrierbar | versioniert, Autosave, temporäre Schreibsicherung; keine Chunkdateien |
| Mehrspieler | LAN und Dedicated Server | noch nicht begonnen |
| Mod-Inhalte | validierte Datenpakete | zentraler TypeScript-Inhaltskatalog; externes Paketformat fehlt |

## Phasenplan

### Phase 3 – vollständige Kernsysteme

- echtes Flüssigkeits- und Lichtsystem
- Landwirtschaft, Behälter und Verarbeitungsstationen
- Rüstung, Fernkampf, Effekte und modulare KI
- eigenes Aestra-Logiknetz, Transport und Fabrikator
- Untergrund-Prüfungskomplex mit skalierenden Begegnungen

### Phase 4 – Inhaltsproduktion

- datengetriebene Inhaltsdateien mit Schema und Validierung
- vollständige Block-, Item-, Biom-, Kreatur-, Rezept- und Strukturmatrix
- Animationen, adaptive Musik, Umgebungsklänge und Fortschritte
- zweites und drittes Reich, Bosse und Endgame

### Phase 5 – Mehrspieler

- serverautoritative Simulation
- LAN und Headless Dedicated Server
- Chunk- und Entity-Synchronisierung
- Administration, Sicherheit, Last- und Manipulationstests

### Phase 6 – Release

- Controller, vollständige Tastenbelegung und weitere Barrierefreiheit
- Performanceprofiling auf mehreren Rechnerklassen
- Soak-Tests, Migrationstests und Crash-Recovery
- Desktop-Paketierung und signierte Installer

## Definition of Done

Die vollständige Definition of Done aus dem Auftrag ist für 0.2.0 **nicht** erfüllt. Insbesondere fehlen zwei Reiche, Automatisierung, Landwirtschaft, Bosse, LAN/Dedicated Server und der langfristig geforderte Inhaltsumfang. Dieses Projekt darf erst nach Abschluss der Phasen 3–6 als vollständiges Spiel bezeichnet werden.

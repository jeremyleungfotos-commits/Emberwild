# Architektur

## ADR-001: TypeScript, Three.js und installierbare PWA

**Entscheidung:** Für den ersten spielbaren Meilenstein wird TypeScript 7 mit Three.js 0.185 und Vite 8 eingesetzt.

**Begründung:**

- Der vorhandene Arbeitsraum stellt Node.js bereit, aber keine native 3D-Engine.
- Three.js bietet eine stabile WebGL-Abstraktion, Instancing, Material-, Licht- und Kamerasysteme.
- Eine PWA lässt sich auf Windows und Linux aus demselben Build installieren.
- Sämtliche Spiellogik bleibt im Projekt kontrollierbar und testbar.

**Konsequenz:** Version 0.2.0 ist im Browser/PWA spielbar. Ein nativer signierter Installer und ein Headless-Multiplayer-Server bleiben spätere Meilensteine.

## Modulübersicht

```mermaid
flowchart TD
    UI["Menüs und HUD"] --> Game["Spielorchestrierung"]
    Game --> Player["Spieler und Physik"]
    Game --> World["Voxelwelt und Chunks"]
    Game --> Creatures["Kreaturen-KI"]
    Game --> Inventory["Inventar und Fertigung"]
    Game --> Audio["Synthese-Audio"]
    World --> Generator["Seed-Weltgeneration"]
    Game --> Saves["Versionierte Spielstände"]
```

## Verantwortlichkeiten

| Modul | Verantwortung |
| --- | --- |
| `main.ts` | Menünavigation, Dialoge, Weltenliste, Einstellungen, HUD-Rendering |
| `game.ts` | Spielschleife, Tageszeit, Beleuchtung, Überlebenswerte, Abbau, Platzierung, Kampf, Rüstung, Handmodell und Autosave |
| `player.ts` | Pointer-Lock-Kamera, Bewegung, Flug, Wasserbewegung und Blockkollision |
| `voxelWorld.ts` | Blockzugriff, Overrides, Chunk-Lebenszyklus, Instanced Rendering, Vegetationsinstanzen und Voxel-Raycasts |
| `worldgen.ts` | acht Biome, Höhen, Höhlen, Adern, Bäume und acht Landmarkfamilien aus einem Seed |
| `noise.ts` | reproduzierbare Hash-, Value-Noise-, FBM- und Ridge-Funktionen |
| `content.ts` | zentraler Katalog für Blöcke, Items, Rezepte, Biome und Aufgaben |
| `entities.ts` | zentraler Kreaturenkatalog, Modellbau, Spawnregeln, Bewegung, Wahrnehmung, Angriff und Beute |
| `inventory.ts` | Bestände, Schnellleiste, Haltbarkeit, vier Rüstungsslots und Fertigung |
| `saveStore.ts` | validiertes Format, Weltindex und temporär gesicherte Schreibfolge |
| `textures.ts` | prozedurale 64×64-Seitentexturen, Ober-/Unterseiten und Materialien |
| `audio.ts` | Web-Audio-Synthese und Untertitelereignisse |

## Weltmodell

- Horizontale Koordinaten sind ganzzahlige Voxels.
- Chunks sind 16×16 Spalten und werden um die aktuelle Spielerposition geladen.
- Natürliche Blöcke werden deterministisch aus Seed und Koordinate berechnet.
- Nur Änderungen werden als `Koordinate → Block-ID` gespeichert.
- Identische Seeds und identische Generatorversionen erzeugen dieselbe Grundwelt.
- Ein Chunk baut pro Blockmaterial ein `InstancedMesh`; vollständig verdeckte Blöcke werden nicht gerendert.
- Gras und Wildblumen werden als zwei gekreuzte, instanzierte Ebenen pro Vegetationsgruppe gerendert.
- Landmarkzellen glätten lokal den Baugrund, bevor die jeweilige Struktur deterministisch eingesetzt wird.

## Speichern

Das Format trägt Kennung und Version. Beim Speichern wird zuerst ein temporärer Datensatz geschrieben, danach der Hauptdatensatz ersetzt und erst zuletzt der temporäre Datensatz entfernt. Beim Laden kann auf die temporäre Fassung zurückgefallen werden. Für grosse Welten muss dies später durch partitionierte Binärdateien beziehungsweise IndexedDB-Chunkobjekte ersetzt werden.

## Sicherheitsgrenzen

- Keine Ausführung externer Inhaltsdateien.
- Keine proprietären Spieldateien oder fremden Netzwerkprotokolle.
- Der lokale Server normalisiert Pfade und blockiert Directory Traversal.
- Inhalte werden beim Laden auf Format und Version geprüft.

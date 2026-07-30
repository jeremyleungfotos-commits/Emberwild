# Testplan

## Automatisierte Tests

Ausführung:

```bash
npm test
```

Aktueller Stand: **17 Tests, 17 bestanden**.

| Bereich | Abdeckung |
| --- | --- |
| Seed | gleicher Text ergibt dieselbe Zahl; verschiedene Texte unterscheiden sich |
| Noise | identische Koordinaten und Seeds bleiben stabil |
| Weltgeneration | Biome und Höhen reproduzierbar; alle acht Biome verteilt; Grundstein/Oberfläche/Luftraum plausibel |
| Landmarken | reproduzierbare Position und tatsächlich erzeugte Strukturgeometrie |
| Inhaltskatalog | Mindestumfang; eindeutige Rezept-IDs; gültige Zutaten, Ausgaben, Kreaturenbeute und Bonusbeute |
| Inventar | Hinzufügen, Entfernen, unbegrenzter Kreativbestand, Schnellleiste |
| Rüstung | Slots, Schutzwert und Speicherrundlauf |
| Fertigung | Zutatenverbrauch, Ausgabe, Abweisung bei fehlenden Zutaten |
| Speicherung | Roundtrip, Index, Löschung, Ablehnung beschädigter/fremder Formate |
| UI | alle statisch abgefragten HTML-ID-Selektoren existieren |

Typ- und Produktionsprüfung:

```bash
npm run build
```

Dieser Befehl führt die strikte TypeScript-Prüfung aus und erzeugt den optimierten Vite-Build.

## Manuelle Abnahme 0.2.0

- neue Welt in allen drei sichtbaren Modi erstellen
- denselben Seed zweimal erstellen und Startlandschaft vergleichen
- laufen, sprinten, springen, schwimmen, tauchen, Perspektive wechseln
- in „Freies Formen“ Flug umschalten
- alle Blockgruppen abbauen und platzieren; Bonusbeute prüfen
- Kollision an Chunkgrenzen prüfen
- Werkzeuge aller fünf Stufen, beide Bögen und drei Rüstungssets herstellen
- Inventarsuche, Kategorien, Schnellleistenbelegung und Ausrüstungsanzeige prüfen
- Nahrung bei reduziertem Hunger benutzen
- alle acht Landmarkfamilien mit passenden Test-Seeds prüfen
- Tag/Nacht abwarten; friedliche, neutrale, fliegende, schwimmende, Distanz- und Explosions-KI prüfen
- Tod, Respawn und „Letzte Glut“ prüfen
- manuell speichern, Seite neu laden, fortsetzen
- Sichtweite, FOV, Helligkeit, Lautstärke und Barrierefreiheit ändern
- PWA installieren und Offline-Start nach erstem vollständigem Laden prüfen

## Noch erforderliche Tests für den Vollumfang

- echte Flüssigkeits- und Lichtsimulation
- Blockzustände, Behälter, Landwirtschaft, Effekte und Automatisierung
- Struktur-Schnittstellen und grosse Weltreisen
- Speicherquota, Migration, Chunkkorruption und Recovery
- Controller und vollständige Tastenneubelegung
- Multiplayer-Synchronität, Rechte, ungültige Pakete, Latenz und Paketverlust
- mehrstündige Soak-Tests und Speicherleckanalyse

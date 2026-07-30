# Testbericht 0.2.0

Datum: 30. Juli 2026  
Umgebung: Node.js 24.14.0, npm 11.9.0

## Ergebnis

| Prüfung | Ergebnis |
| --- | --- |
| strikte TypeScript-Prüfung | bestanden |
| Produktions-Build mit Vite | bestanden |
| automatisierte Testdateien | 1 bestanden |
| automatisierte Einzeltests | 17 von 17 bestanden |
| deterministische Landmark-Geometrie | bestanden |
| Verteilung aller acht Biome in grosser Stichprobenregion | bestanden |
| Referenzintegrität für 116 Items und 63 Rezepte | bestanden |
| Referenzintegrität für Kreaturen- und Blockbeute | bestanden |
| Rüstung: Anlegen, Schutzwert, Speicherrundlauf | bestanden |
| statische UI-ID-Prüfung | bestanden |
| Startseite über Produktionsserver | HTTP 200 |
| gebündeltes CSS und JavaScript | jeweils HTTP 200 |
| Webmanifest | HTTP 200 |
| Service Worker | HTTP 200, Cachekennung `emberwild-v0.2.0` |
| SPA-Fallback | HTTP 200 |
| rohe Pfad-Traversal | blockiert mit HTTP 403 |
| URL-codierte Pfad-Traversal | blockiert mit HTTP 403 |
| ungültige URL-Codierung | HTTP 400 |

## Produktionsartefakte

- `dist/index.html`
- `dist/assets/index-*.css`
- `dist/assets/index-*.js`
- `dist/manifest.webmanifest`
- `dist/sw.js`

Die Hashes der Assetnamen ändern sich bei einem neuen Build.

## Nicht ausgeführte Prüfungen

Die Arbeitsumgebung stellt keinen grafischen Browser und keinen GPU-Kontext bereit. Eine automatisierte WebGL-Bildprüfung, verlässliche FPS-/VRAM-Messung und mehrstündige Spielsitzung waren deshalb nicht möglich. Diese Punkte sind nicht als bestanden markiert und müssen auf einem Windows- oder Linux-PC manuell geprüft werden.

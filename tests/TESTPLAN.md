# V1.3.7 – Test- und Freigabeplan

Alle Tests mit synthetischen Anlagen, Firmenangaben, Logos, Prüfernamen und Messwerten durchführen. Keine privaten Daten im Repository, in Actions-Logs oder öffentlichen Testartefakten hinterlegen.

## Automatisierte Prüfungen

`node --test tests/static.test.cjs`

GitHub Actions prüft Syntax, Offline-Dateiliste, Stammdatenvalidierung und die lokale QR-Bibliothek. Ergebnisse des konkreten Commits im Actions-Status kontrollieren. Die folgenden Funktionsprüfungen sind nicht automatisch durch diese statischen Tests abgedeckt.

## iPhone-Abnahme (HTTPS, Safari und installierte PWA)

| Bereich | Prüfschritt / erwartetes Ergebnis |
| --- | --- |
| Erstinstallation | Leerer Anlagenbestand und leere private Firmen-/Prüferfelder; Import gültiger Stammdaten; doppelte und ungültige IDs ablehnen. |
| Einstellungen | Alle Felder auf einer Seite bearbeiten. Ein gemeinsamer Speichern-Button am Ende. Ungültigen Grenzwert ablehnen; keine Teiländerungen speichern. |
| Firmenlogo | PNG und JPEG auswählen, Vorschau, Seitenverhältnis, Entfernen; nach Speichern und Neustart kontrollieren. |
| Private JSON | Anlagen, Firmenname, Abteilung, Logo, Prüfgrundlagen und Prüfername exportieren und auf separatem Testgerät importieren. Alte Datei ohne optionale Felder darf lokale Angaben nicht löschen. |
| Import/Export | Bei ungespeicherten Einstellungen muss vor Import/Export auf Speichern hingewiesen werden. |
| Messung | Entwurf anlegen, Wert übernehmen, App beenden und neu öffnen; Daten bleiben erhalten. |
| Prüfdatum | Zwei unterschiedliche Einzelprüfdaten speichern, am Folgetag fortsetzen; frühere Daten bleiben unverändert. |
| Timer 30 s | 3 s Vorlauf, 30 s Messzeit, Start-/Endsignal; 26 l ergeben 52 l/min. |
| Timer 60 s | 3 s Vorlauf, 60 s Messzeit, Start-/Endsignal; 52 l ergeben 52 l/min. |
| Timer-Standard | Wechsel 30/60, Dialog schließen, nächste Anlage öffnen, App neu starten; zuletzt gewählte Dauer bleibt Standard. Alte Messwerte unverändert. |
| Timer-Sicherheit | Dauerwahl während Lauf gesperrt; Abbruch, Hintergrundwechsel und längere Ausführungspause führen nicht zu bestätigter Messung. Wake Lock und Ton testen. |
| NOK | Wert unter Grenzwert ohne Bemerkung ablehnen; mit Bemerkung speichern. |
| Kalender | Navigation beginnt 2027; vorheriges Jahr gesperrt. Aktuellen/vergangenen offenen Monat direkt starten; Zukunftsmonat startet keine Prüfung. |
| Monatszuordnung | Entwurf aus Kalender fortsetzen; fremden offenen Entwurf nicht überschreiben. Januarprüfung mit Februar-Messdatum bleibt Januar zugeordnet. |
| Entwurf löschen | Backup erstellen, Abbruch der Sicherheitsabfrage prüfen; danach Löschen bestätigen. Nur der laufende Entwurf verschwindet, Archiv und Einstellungen bleiben erhalten. Monat erneut öffnen und aktuelle Anlagen-IDs kontrollieren. |
| Historie | Archivierte Einzelprüfdaten, Volumenströme und historische Grenzwerte mit Originaldatensätzen vergleichen. |
| Stammdateneditor | Hinzufügen, Umbenennen, Verschieben, Entfernen. ID unveränderlich; Entwurf und Archiv behalten Anlagenlisten. |
| QR-Button | Im Prüfprotokoll unmittelbar ohne Scrollen erreichbar; beim Scrollen sichtbar, ohne Kopfzeile oder Inhalte unbrauchbar zu überdecken. |
| QR-PNG | Etikett erzeugen, PNG exportieren; fremder Scanner liest ausschließlich die Anlagen-ID. |
| QR-Scanner | Neuen Code, alten NDM:1:-Code und manuelle vollständige ID (auch Eingabetaste) testen; unbekannte ID ablehnen; Auswahl gültiger IDs aus dem Entwurf prüfen (auch bei abweichenden Stammdaten); Kamera beim Schließen beenden. |
| QR → Timer | Anlage über manuelle ID (Button und Eingabetaste), Auswahlliste und Kamerascan öffnen; Timer jeweils starten, 3 s Vorlauf und vollständigen Lauf prüfen. Abbruch, Schließen und erneutes Öffnen sowie direkten Einstieg über die Etagenübersicht prüfen. |
| Timer-Regressionsprüfung | Start zeigt sofort 00:03; 30/60 s vollständig ablaufen lassen; während Vorlauf und Messung abbrechen, erneut starten; alte Callback-Aufrufe dürfen neuen Lauf nicht beeinflussen. Bei Audio-/Wake-Lock-Fehler muss der Countdown weiterlaufen. Version im Kopf kontrollieren. |
| Signierung | Keine Abfrage zu Prüfungsbeginn; beim Entwurf-PDF/Abschluss vorausgefüllten Namen prüfen und unterschreiben. Name bleibt als Standard erhalten. Messwertänderung entfernt alte Entwurfssignatur. |
| Archivierung | Unvollständige Prüfung nicht abschließen; vollständige Prüfung signieren, archivieren und PDF erstellen; Archiv erneut exportieren ohne neue Unterschrift. |
| PDF | Richtige Kopfzeile, Monatstitel, Prüfzeitraum, Abteilung, Prüfgrundlagen in eigener Folgezeile vor Mindestvolumenstrom, Logofeld rechts, ID/Standort/Prüfdatum/l/min/Status. Keine Spalten Rohvolumen/Timer und keine Messdauer im Kopf. |
| PDF-Umbruch | Lange IDs, Raumbezeichnungen, Firmenangaben und Prüfgrundlagen; mehrere Seiten, Bemerkungen, Hinweise auf manuelle Messungen, Unterschrift und Fußzeile kontrollieren. |
| Historische Daten | Firmenangaben/Grenzwert später ändern; archivierte Werte und gespeicherte Protokollgestaltung bleiben erhalten. |
| Teilen | PDF, private JSON und Backup über iOS-Teilen an berechtigten Testempfänger übergeben; Outlook/Teams sowie manuellen Dateianhang testen. |
| Offline | Nach „Offline bereit“ Flugmodus und WLAN aus, App beenden/neu öffnen; Prüfung, Timer, QR, Historie, Kalender, PDF und lokale Exporte testen. |
| Vollbackup | Einstellungen, 60-s-Messungen, Prüfmonat, individuelle Daten, Entwurf und Archive exportieren/wiederherstellen; ungültige Dateien ablehnen. |
| Upgrade | Backup vor Update; V1.3.6 → V1.3.7 unter gleicher URL, Daten erhalten, neuer Cache aktiv. Ältere Backups ohne duration/month/brand weiterhin testen. |

## Freigabestatus

Die Tabelle ist eine Abnahme-Checkliste, keine Bestätigung bestandener Tests. Einzelne Nutzer-Rückmeldungen zu früheren Versionen sind vorhanden; eine vollständige dokumentierte Abnahme von V1.3.7 liegt noch nicht vor. Insbesondere reale iPhone-Bedienung, Kamera, Timer/Audio, PDF-Layout, IndexedDB und Offline-Neustart vor produktiver Nutzung prüfen. Ergebnisse mit Datum, iOS-Version, App-Version und Testgerät dokumentieren.

# V1.3 – Test- und Freigabeplan

Alle Tests ausschließlich mit synthetischen Anlagen und Messwerten durchführen.

Automatisiert: `node --test tests/static.test.cjs`. GitHub Actions führt diese Prüfungen im Entwicklungsbranch aus.

Vor Freigabe auf einem iPhone mit HTTPS prüfen:

- Erststart ohne Stammdaten; gültiger Import; doppelte und ungültige IDs ablehnen.
- Entwurf anlegen, Messwert übernehmen, App beenden und neu öffnen; Daten müssen erhalten bleiben.
- NOK ohne Bemerkung ablehnen; Grenzwert und Unterschrift im Archiv prüfen.
- Stammdaten umbenennen und verschieben; bestehende Entwürfe und Archive unverändert.
- Archivierte Messwerte in Historie und Kalender mit Originalprotokollen vergleichen.
- QR-PNG erzeugen und mit Kamera scannen; falschen Code ablehnen; Kamerazugriff bei Schließen beenden.
- Timer: 3 s Vorlauf, 30 s Messzeit, Start-/Endsignal, Abbruch, Hintergrundwechsel.
- PDF mit langen Bezeichnungen, mehreren Seiten und Unterschrift kontrollieren.
- PDF und Backup über iOS-Teilen an Outlook/Teams übergeben.
- Flugmodus nach erfolgreichem Cache-Aufbau: App neu öffnen, messen, QR scannen, PDF erzeugen.
- Backup exportieren und auf einem separaten Testgerät wiederherstellen.
- Upgrade von V1.2 mit bestehender IndexedDB prüfen.

Status: Browser-, Kamera-, PDF- und IndexedDB-End-to-End-Tests sind noch nicht ausgeführt. Keine Freigabe für produktive Prüfungen vor erfolgreichem Praxistest. Keine realen Stammdaten oder Prüfprotokolle in das Repository aufnehmen.

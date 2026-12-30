# Not-Duschen Manager 1.2

Installierbare iPhone-PWA. Kein Build-Schritt, keine CDN-Abhängigkeiten, kein Benutzerkonto. Das öffentliche Paket enthält keine betrieblichen Anlagenstammdaten. Der Grenzwert 30 l/min ist eine konfigurierbare Annahme.

## Installation

1. Nur die Dateien dieses öffentlichen Pakets in GitHub Pages (main / root) oder einen HTTPS-Webserver kopieren. Die App muss über HTTPS erreichbar sein (z. B. interner Server mit vom iPhone vertrauenswürdigem Zertifikat). `file://` oder normales HTTP über eine LAN-IP funktionieren nicht vollständig.
2. Die URL in Safari auf dem iPhone öffnen. Teilen → Zum Home-Bildschirm → Hinzufügen. Falls verfügbar „Als Web-App öffnen“ aktiviert lassen.
3. Die installierte App einmal bei bestehender Verbindung öffnen und warten, bis oben „Offline bereit“ steht. Danach Flugmodus einschalten und WLAN deaktivieren, die App beenden und neu öffnen. Prüfen, ob ein Entwurf, Timer, Export und Archiv weiterhin funktionieren.
4. In Einstellungen die private Stammdatendatei importieren und den Bestand prüfen. Bei Wechsel der URL sind alte lokale Daten nur über ein Backup übertragbar.
5. Regelmäßig in Einstellungen ein JSON-Backup in Dateien oder auf einen freigegebenen Server exportieren. Der PDF-Export kann über das iOS-Teilen-Menü in Dateien gespeichert werden.

Für einen lokalen Desktop-Test: `python -m http.server 8000` im Projektordner starten und `http://localhost:8000` öffnen. Localhost gilt als sicherer Kontext, eine andere LAN-IP ohne HTTPS nicht.

## Daten

IndexedDB speichert jeden übernommenen Messwert, Entwurf, Grenzwert, Namen, Unterschrift und abgeschlossene Protokolle transaktional. Der Datensatz enthält Rohvolumen und umgerechneten Durchfluss, Status aus dem archivierten Grenzwert, Zeitstempel, Timerbestätigung und Bemerkung. Eine Änderung eines Messwerts entfernt die bisherige Unterschrift. Erst wenn alle Duschen geprüft und Name und Unterschrift eingetragen sind, kann archiviert werden. Archivierte Protokolle sind über die App nicht editierbar, aber kein manipulationssicheres oder revisionssicheres Archiv. JSON-Wiederherstellung ersetzt nach Bestätigung sämtliche aktuellen Daten.

## Offline und PDF

Service Worker speichert alle App-Dateien. Nach erfolgreicher Erstinstallation funktionieren sämtliche lokalen Kernfunktionen ohne Internet. PDF 1.4 wird lokal als hochauflösendes A4-Bild-PDF generiert (Text nicht durchsuchbar), inklusive Messwerttabelle, Prüfer, Grenzwert, Bemerkungen, Unterschrift und Protokoll-ID. Keine externen Bibliotheken. Bei App-Updates Cache-Versionsnummer im Service Worker erhöhen.

## Grenzen

- Browser- oder Betriebssystembereinigung, Geräteverlust und App-Löschung können Daten entfernen. Speicherschutz ist eine Anfrage, keine Garantie. Keine Cloud-Synchronisation, keine Verschlüsselung auf Anwendungsebene. Mehrere gleichzeitig geöffnete Instanzen können konkurrierende Daten überschreiben; nur eine Instanz verwenden.
- Timer im Vordergrund nutzen. Wird die App verborgen, wird der Timer abgebrochen. Wake Lock und Ton hängen vom Betriebssystem ab; iOS kann automatische Tastaturöffnung verhindern. Signaltöne vor Einsatz testen.
- Die Signatur ist eine handschriftliche Abbildung, keine kryptografische digitale Signatur. OK/NOK prüft nur den Volumenstrom, keine vollständige Funktionsprüfung.
- Stammdaten werden unter Einstellungen → Private Stammdaten importieren aus einer separaten JSON-Datei lokal in IndexedDB geladen. Format: `{"format":"notduschen-master","version":1,"assets":[{"id":"ND-001","floor":"EG","name":"Beispiel"}]}`. Beispiel ist fiktiv. Keine privaten JSON-Dateien oder Backups in das öffentliche Repository hochladen. Import ändert nur neue Protokolle; Archiv und Entwurf behalten ihre eigene Anlagenliste. Alte Backups ohne separates Anlagenfeld übernehmen die Liste aus dem Entwurf bzw. neuesten Archiv. Ohne vorhandene Protokolle ist ein Stammdatenimport erforderlich.
- Keine Prüfung auf realem iPhone erfolgt. Vor produktivem Einsatz insbesondere Timer, Akustik, Offline-Neustart, Sicherung und Wiederherstellung sowie PDF-Teilen testen.

## Outlook und Teams (Version 1.1)

Im Archiv „PDF / Teilen“ oder im geöffneten Protokoll „PDF exportieren / Teilen“ wählen. Nach lokaler PDF-Erstellung erscheint ein eigenes Dialogfenster. „Teilen – Outlook / Teams“ öffnet das native Teilen-Menü mit der tatsächlichen PDF-Datei als Anhang. Outlook oder Teams auswählen, Empfänger bzw. Chat auswählen und den Versand dort bestätigen. Die Ziel-App muss installiert sein und Dateifreigaben unterstützen; Unternehmensrichtlinien können die Freigabe einschränken. Falls die App nicht erscheint, „In Dateien speichern / Download“ wählen und die PDF dort manuell anhängen. Das gleiche Verfahren gilt für JSON-Backups; diese enthalten sämtliche Prüfungen und Signaturen und sollten nur an berechtigte Empfänger weitergegeben werden. PDF-Erstellung und lokale Speicherung sind offline möglich, der tatsächliche Versand erfordert eine Verbindung.

Update: alle Dateien unter derselben HTTPS-Adresse ersetzen. Die Datenbank und ihr Schema bleiben unverändert. Vor Updates ein Backup erstellen. App mit Internetverbindung öffnen, schließen und erneut öffnen, damit der neue Service Worker aktiv wird.

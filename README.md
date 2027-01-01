# Not-Duschen Manager V1.3.7

Installierbare iPhone-Web-App (PWA) zur monatlichen Dokumentation von Körpernotduschen. Die App arbeitet clientseitig, ohne Benutzerkonto, Backend, CDN oder Build-Schritt. Diese Dokumentation beschreibt den Entwicklungsstand V1.3.7; der tatsächlich veröffentlichte Stand ist im GitHub-Pages-Deployment ersichtlich.

**App:** https://mabo3d.github.io/Not-Duschen-Manager/

## Installation und Aktualisierung

1. App-Adresse in Safari auf dem iPhone öffnen (HTTPS).
2. Teilen → Zum Home-Bildschirm → Hinzufügen; falls angeboten „Als Web-App öffnen“ aktivieren.
3. App über das neue Symbol mit Internetverbindung starten, bis „Offline bereit“ angezeigt wird.
4. Unter Einstellungen die private Stammdatendatei oder ein vorhandenes vollständiges JSON-Backup importieren.
5. Firmenangaben, Prüfername und Mindestvolumenstrom kontrollieren und am Seitenende speichern.
6. Offline-Neustart im Flugmodus mit deaktiviertem WLAN testen.

Vor Updates und vor einem Wechsel von Safari zur installierten PWA ein vollständiges JSON-Backup exportieren. Die installierte App kann einen separaten Speicher verwenden. Updates erfolgen unter derselben HTTPS-Adresse über den Service Worker: App online öffnen, vollständig schließen und erneut öffnen. Keine App oder Website-Daten löschen, um ein Update zu erzwingen. Die Datenbank soll bei regulären Updates erhalten bleiben.

Für Entwickler: im Projektordner `python -m http.server 8000` ausführen und `http://localhost:8000` öffnen. Eine gewöhnliche HTTP-LAN-Adresse ist kein sicherer Kontext für alle PWA-Funktionen. GitHub Pages veröffentlicht den Branch main aus dem Hauptverzeichnis.

## Startbildschirm und Navigation

- Protokoll erstellen bzw. Prüfung fortsetzen: aktuelle Prüfung mit Fortschritt und Etagenübersicht.
- Archivierte Protokolle: abgeschlossene Prüfungen ansehen, PDF erstellen und teilen.
- Einstellungen & Datensicherung: Stammdaten, Prüfer, Protokollgestaltung, Grenzwert, Backup.
- Messwert-Historie: Verlauf pro Anlagen-ID mit historischem Grenzwert.
- Prüfkalender: Monatsübersicht ab Januar 2027.
- Stammdateneditor: Anlagen hinzufügen, bearbeiten, entfernen und QR-Etiketten erstellen.
- QR-Code scannen: Identifikation per Kamera oder manueller Anlagen-ID.

## Monatliche Prüfung

1. Neues Protokoll vom Startbildschirm oder über einen offenen Monat im Prüfkalender öffnen. Die App legt einen lokalen Entwurf mit einer Kopie des aktuellen Anlagenbestands und des geltenden Grenzwerts an.
2. Aktuelles Prüfdatum kontrollieren; es kann über „Datum ändern“ für kommende Messungen eingestellt werden.
3. Notdusche in der Etagenübersicht antippen oder QR-Code scannen. Der blaue Scanner-Button steht direkt unter der Überschrift des Prüfprotokolls und bleibt beim Scrollen oben sichtbar (Sticky).
4. Im Einzelprüfungsfenster das Prüfdatum kontrollieren, die Messdauer auswählen und den Timer starten.
5. Nach 3 Sekunden Vorlauf ertönt das Startsignal. Es folgen 30 oder 60 Sekunden Messzeit und ein Endsignal. Danach wird das Eingabefeld für die aufgefangene Wassermenge fokussiert; iOS kann das automatische Öffnen der Tastatur verhindern.
6. Wassermenge in Litern eingeben. Volumenstrom in l/min = Liter × 60 / Messdauer in Sekunden. Bei 30 s wird mit 2 multipliziert; bei 60 s entspricht der Zahlenwert direkt l/min.
7. Bei NOK eine Bemerkung eingeben. „Übernehmen“ speichert Messwert, Datum und Messdauer unmittelbar lokal und kehrt zur Übersicht zurück. Manuelle Messungen ohne bestätigten Timerlauf sind nach Bestätigung möglich und werden entsprechend dokumentiert.
8. Nach der letzten Notdusche „Protokoll abschließen“ auswählen, den vorausgefüllten Prüfernamen kontrollieren, mit dem Finger unterschreiben und „Archivieren & PDF erstellen“ wählen.

Die zuletzt ausgewählte Messdauer (30 oder 60 s) ist sofort der dauerhafte Standard für weitere Messungen, bis sie geändert wird. Während der Messung ist die Auswahl gesperrt. Ein Wechsel der Messdauer ändert keine alten Messwerte. Bereits eingegebene Mengen werden bei einem Wechsel der Messdauer geleert.

Bei Fortsetzung eines Entwurfs an einem neuen Tag wird das aktuelle Datum für weitere Messungen vorgeschlagen. Jede gespeicherte Messung besitzt ihr individuelles Prüfdatum; frühere Werte behalten ihr Datum. Bei erneutem Bearbeiten einer Messung wird zunächst deren bisheriges Datum angeboten.

Status: Offen (noch nicht geprüft), OK (Volumenstrom mindestens so hoch wie der im Protokoll gespeicherte Grenzwert), NOK (Grenzwert unterschritten). OK/NOK beurteilt ausschließlich den Volumenstrom und bescheinigt keine vollständige Funktions- oder Normkonformitätsprüfung.

Beim Timerstart muss sofort 00:03 mit der Phase Vorbereitung erscheinen. Bei einer Timerfehlermeldung neu starten; eine unterbrochene Messung zählt nicht als vollständig bestätigter Timerlauf. Die App-Version steht oben neben dem Offline-Status. Timer im Vordergrund betreiben. Hintergrundwechsel oder größere Ausführungsunterbrechungen führen zum Abbruch; Messung neu starten. Bildschirm-Wachhaltung (Wake Lock) und Töne sind abhängig von Browser, iOS und Geräteeinstellungen und vor Einsatz zu testen.

### Prüfentwurf löschen und neu beginnen

Am Ende des laufenden Prüfprotokolls „Prüfentwurf löschen“ wählen. Vorher ein vollständiges JSON-Backup erstellen. Die Sicherheitsabfrage nennt die Zahl der gespeicherten Messungen. Erst nach Bestätigung wird der Entwurf lokal gelöscht; Messungen und Signatur des Entwurfs gehen verloren. Archiv, Anlagenstammdaten und Einstellungen bleiben erhalten. Anschließend öffnet sich der Prüfkalender. Den offenen Monat erneut wählen, um ein neues Protokoll mit dem aktuellen Anlagenbestand anzulegen. Archivierte Protokolle können mit dieser Funktion nicht gelöscht werden. Ist der Monat bereits archiviert, öffnet der Kalender weiterhin das Archiv.

## Prüfkalender und Messwert-Historie

Der Kalender beginnt am 01.01.2027, öffnet das aktuelle Jahr (mindestens 2027) und erlaubt Navigation in spätere Jahre. Das Zurückblättern vor 2027 ist gesperrt; ältere archivierte Daten werden nicht gelöscht.

- Offen · Start: aktuellen oder vergangenen Monat direkt als neue Prüfung öffnen.
- Entwurf fortsetzen: laufende Prüfung des betreffenden Monats öffnen.
- Archiviert: gespeicherte Monatsprotokolle anzeigen.
- Geplant: zukünftiger Monat; kein direkter Prüfstart.

Es kann jeweils ein Entwurf gleichzeitig bearbeitet werden. Ein offener Entwurf eines anderen Monats wird nicht überschrieben; zuerst abschließen oder bewusst löschen. Neue Protokolle speichern den Prüfmonat (YYYY-MM) unabhängig vom tatsächlichen Einzelprüfdatum. Auch bei einer späteren Durchführung bleibt die Zuordnung zum vorgesehenen Monat und der PDF-Monatstitel erhalten. Ältere Protokolle ohne expliziten Prüfmonat werden anhand ihrer Prüfdaten eingeordnet.

Die Messwert-Historie zeigt archivierte Volumenströme und den jeweils gespeicherten Grenzwert pro stabiler Anlagen-ID in Diagramm und Tabelle. Sie verwendet das jeweilige Einzelprüfdatum. Änderungen von Raumname oder Etage unter derselben ID unterbrechen die Historie nicht.

## QR-Codes und Stammdateneditor

Im Stammdateneditor eine Anlage auswählen bzw. den QR-Button neben „Bearbeiten“ antippen. Das QR-Etikett kann als PNG gespeichert oder geteilt werden. Der QR-Code enthält nur die Anlagen-ID, beispielsweise TEST-ND-01 (fiktiv). Ältere Codes mit dem Präfix NDM:1: bleiben im App-Scanner lesbar, müssen für die reine Textanzeige in fremden Scannern aber neu erzeugt werden.

Im Prüfprotokoll den stets zugänglichen Scanner-Button wählen. „Kamera starten“ aktiviert die Kamera nach Freigabe. Alternativ die vollständige Anlagen-ID direkt in das Feld „Anlagen-ID manuell eingeben“ eintragen und mit „Anlage öffnen“ oder der Eingabetaste bestätigen. Alternativ unter „Gültige Anlagen-ID auswählen“ eine ID aus der Anlagenliste des aktuellen Entwurfs wählen; sie wird ins Eingabefeld übertragen. Unbekannte IDs werden mit einem Hinweis auf den aktuellen Bestand abgelehnt. Nach einem Stammdatenimport kann ein alter Entwurf weiterhin alte IDs enthalten. Eine laufende Prüfung ist erforderlich, um direkt das Messfenster zu öffnen. Die Kameraauswertung erfolgt lokal; keine Bildübertragung. Nach erfolgreicher QR-Erkennung oder manueller Auswahl wird der bestehende Dialog direkt zum Messfenster umgebaut. Der Timer wird wie bei der direkten Auswahl über die Etagenübersicht über „Timer starten“ gestartet.

Stammdateneditor: Anlagen-ID beim Hinzufügen eindeutig vergeben. Bestehende IDs sind im Editor unveränderlich; Bezeichnung und Etage sind editierbar. Entfernen betrifft nur zukünftige Prüfungen. Entwürfe und Archive behalten ihre Anlagenlisten. Ein Import mit anderen IDs stellt keine automatische Migration historischer Messwerte dar.

QR-Erzeugung und -Erkennung nutzen die lokal mitgelieferten Bibliotheken in vendor/ (qrcode.js und jsQR inklusive Lizenzdateien). Beide sind im Offline-Cache enthalten.

## Einstellungen – eine gemeinsame Seite

Alle konfigurierbaren Felder werden über **Einstellungen speichern** am Seitenende in einer gemeinsamen lokalen Datenbanktransaktion gespeichert:

- Standard-Prüfername (beim Abschluss vorausgefüllt und dort änderbar).
- Firmenname.
- Abteilung (kein fest vorgegebener privater Wert).
- Normen und Prüfgrundlagen (konfigurierbar).
- Firmenlogo als PNG/JPEG auswählen oder entfernen, mit Vorschau.
- Mindestvolumenstrom neuer Protokolle, Standard 30 l/min; betriebliche Vorgabe und Anwendbarkeit vor Einsatz prüfen.

Firmenname, Abteilung und Prüfername sind bei einer neuen Installation leer. Das Logo wird lokal verkleinert und als Bilddaten-URL gespeichert. Die voreingestellten Prüfgrundlagen lauten TRGS 526; DIN EN 15154-1; DGUV Information 213-850. Auswahl, gültige Ausgabe und Anwendbarkeit sind betrieblich zu bestätigen.

Anlagenstammdatenimport, -export, vollständiges Backup, Wiederherstellung und Speicherschutz sind separate Aktionen. Vor Import oder Export müssen offene Einstellungsänderungen gespeichert werden; die App weist darauf hin. Der Grenzwert wird bei Erstellung eines Protokolls übernommen. Spätere Änderungen des Standard-Grenzwerts ändern keine laufenden oder archivierten Protokolle.

## PDF und Unterschrift

Name und Unterschrift werden beim Abschluss bzw. beim PDF-Export eines Entwurfs abgefragt, nicht bei jeder Einzelprüfung. Der zuletzt bestätigte Name wird als Standard gespeichert. Jedes neue Protokoll ist separat zu unterschreiben. Änderungen an Messungen machen die bisherige Entwurfssignatur ungültig. Eine Änderung der Protokollgestaltung kann ebenfalls eine erneute Signatur erforderlich machen. Bei Archivierung werden Name, Signatur und Protokollgestaltung zusammen mit dem Protokoll gespeichert. Ein erneuter Export aus dem Archiv erfordert keine neue Unterschrift.

Das PDF ist ein lokal erzeugtes, hochauflösendes A4-Bild-PDF (PDF 1.4, Text nicht durchsuchbar). Es enthält:

- Kopfzeile „NOT-DUSCHEN PRÜFDOKUMENTATION“.
- Titel „Prüfprotokoll [Monat]“; unfertige Protokolle zusätzlich als ENTWURF gekennzeichnet.
- Prüfzeitraum, Unternehmen, Abteilung, Prüfgrundlagen (Normen in einer eigenen Folgezeile), danach Mindestvolumenstrom und Prüfer.
- Separates Logofeld rechts neben den Angaben, oberhalb der Tabelle.
- Anzahl geprüft, OK, NOK und offen.
- Etagenweise Tabelle: ID | Standort | Prüfdatum | l/min | Status.
- Bemerkungen, Hinweise auf manuelle Messungen ohne bestätigten Timerlauf, ggf. Altdatumskennzeichnung.
- Unterschrift, Signierdatum soweit vorhanden, Protokoll-ID und Seitenzahlen.

Die Spalten für Rohvolumen und Timer sowie die Messdauer im Kopf wurden entfernt. Rohvolumen, Messdauer und Timerbestätigung bleiben intern gespeichert. Bei alten Messungen ohne individuelles Datum wird das bisherige Protokolldatum als Ersatz verwendet und im PDF gekennzeichnet; das tatsächliche frühere Einzelprüfdatum ist nicht rekonstruierbar.

Archivierte Protokolle sind über die App nicht editierbar. Die Unterschrift ist eine handschriftliche Abbildung, keine kryptografische digitale Signatur. Es handelt sich nicht um ein manipulationssicheres oder revisionssicheres Archiv. Die Darstellung bei erneutem PDF-Export folgt dem aktuellen PDF-Layout; historische Daten bleiben erhalten.

## Private JSON-Dateien

**Private Stammdaten** enthalten den Anlagenbestand und optional die lokale Protokollgestaltung sowie den Standard-Prüfernamen. Import/Export über Einstellungen → Anlagenstammdaten. Ältere Dateien ohne diese optionalen Felder bleiben kompatibel und löschen vorhandene Firmen- oder Prüferangaben nicht.

Fiktives Formatbeispiel (keine echten Betriebsdaten):

```json
{
  "format": "notduschen-master",
  "version": 1,
  "assets": [
    {"id": "TEST-ND-01", "floor": "EG", "name": "Beispielanlage"}
  ],
  "brand": {
    "name": "",
    "department": "",
    "logo": "",
    "standards": "TRGS 526; DIN EN 15154-1; DGUV Information 213-850"
  },
  "lastPerson": ""
}
```

Das Logo ist bei Auswahl als PNG- oder JPEG-Base64-Daten-URL eingebettet. Eine separate Bilddatei ist zum Import nicht nötig. Ein Stammdatenimport übernimmt die Anlagen und die vorhandenen optionalen Angaben für zukünftige Protokolle. Bereits gespeicherte Messwerte und Archivdatensätze werden nicht geändert. Es wird keine automatische ID-Migration durchgeführt.

**Vollständiges JSON-Backup** (notduschen-backup, version 1) enthält den gesamten lokalen Zustand: Anlagen, Firmenangaben, Logo, Prüfgrundlagen, Standard-Prüfername, Grenzwert, Timer-Standard, Entwurf, Archive, Signaturen und Messdaten. Wiederherstellung ersetzt nach Bestätigung den gesamten aktuellen Zustand. Alte Backups ohne separates Anlagenfeld verwenden soweit vorhanden die Anlagenliste des Entwurfs bzw. eines archivierten Protokolls. Alte Messungen ohne Dauer gelten als 30-Sekunden-Messungen. Neue Messungen speichern duration (30/60), volume, flow, date, at, note und timerCompleted.

IndexedDB: Datenbank notduschen-manager, Schema-Version 1, Object Store state. Neue optionale Felder erweitern das gespeicherte Objekt ohne Änderung der Datenbankversion.

## Offline, Dateifreigabe und Datenschutz

Service Worker speichert die App-Dateien inklusive QR-Bibliotheken. Nach erfolgreichem Cache-Aufbau sind lokale Kernfunktionen einschließlich PDF und QR offline vorgesehen. Beim Update muss die Cache-Version erhöht werden (aktuell notduschen-manager-v1.3.7).

Nach PDF- oder JSON-Erzeugung zeigt die App einen Dateidialog. „Teilen – Outlook / Teams“ öffnet das native Teilen-Menü mit der tatsächlichen Datei, sofern Web Share API und Ziel-App dies unterstützen. Empfänger/Chat auswählen und Versand selbst bestätigen. Alternativ „In Dateien speichern / Download“ und manuell anhängen. Der tatsächliche Versand erfordert eine Verbindung; Unternehmensrichtlinien können die Freigabe einschränken.

Keine echten Anlagenstammdaten, Firmenlogos, Prüfernamen, Signaturen, Messungen oder Backups in das öffentliche Repository aufnehmen. Alle privaten Inhalte werden lokal gespeichert, ohne Cloud-Synchronisation oder Verschlüsselung auf Anwendungsebene. Private JSON-Dateien nur berechtigten Personen zugänglich machen.

Geräteverlust, Browser-/OS-Bereinigung und App-Löschung können Daten entfernen. Speicherschutz ist eine Anfrage, keine Garantie. Regelmäßige externe Backups sind erforderlich. Nur eine App-Instanz gleichzeitig bearbeiten, da konkurrierende Instanzen Daten überschreiben können.

## Entwicklungsstand und Versionshistorie

| Version | Wesentliche Änderungen |
| --- | --- |
| 1.0 | Lokale IndexedDB, Prüfablauf, Timer, Offline-PWA, PDF, Archiv und Backup |
| 1.1 | Native Dateifreigabe an Outlook/Teams |
| 1.2 | Trennung öffentlicher App und privater Stammdaten, lokaler Import/Export |
| 1.3 | Historie, QR-System, Stammdateneditor, Prüfkalender, Timer-Schutz, PDF- und Bedienungsverbesserungen, Regressionstests |
| 1.3.1 | Einzelprüfdatum, Abschlussdialog, persistenter Prüfername, Firmenlogo und Prüfgrundlagen im PDF/Backup |
| 1.3.2 | PDF-Logofeld, vereinfachte Tabelle und Monatstitel, QR-ID ohne Präfix, 30/60-s-Messdauer als Standard |
| 1.3.3 | Kalenderbeginn 2027, direkter Monatsstart, eigenständiger Prüfmonat |
| 1.3.4 | Abteilung statt Standort/Abteilung, private JSON mit Firmenangaben und Prüfername, gemeinsame Einstellungsseite mit einem Speichern-Button, QR-Scanner oben und sticky |

| 1.3.5 | Prüfgrundlagen in Folgezeile, Auswahl gültiger Anlagen-IDs im QR-Dialog, laufenden Prüfentwurf mit Sicherheitsabfrage löschen |

| 1.3.6 | Fehlerkorrektur: Timer nach QR-Eingabe, ID-Auswahl oder Kamerascan; direkter Dialogwechsel ohne verzögertes Schließereignis |

| 1.3.7 | Robuste Timerzustände, sofort sichtbarer Vorlauf, Abbruch und Fehlerbehandlung, Versionsanzeige und frischer Offline-Cache |

Die Historie dient der Versionsnachvollziehbarkeit; maßgeblich für die Bedienung sind die obigen aktuellen Abschnitte.

## Tests und Freigabe

Automatisierte statische Regressionstests: `node --test tests/static.test.cjs`. GitHub Actions führt sie für den vorgesehenen Entwicklungsbranch und Pull Requests nach main aus. Sie ersetzen keine vollständigen Browser-, IndexedDB-, Offline-, Kamera-, PDF- oder iPhone-End-to-End-Tests.

Für den aktuellen Stand siehe [Test- und Freigabeplan](tests/TESTPLAN.md). Vor produktiver Nutzung die dort aufgeführten Prüfungen mit synthetischen Testdaten erfolgreich durchführen. Die vom Nutzer bereits gemeldeten iPhone-Erfahrungen ersetzen keinen vollständigen dokumentierten Abnahmetest.

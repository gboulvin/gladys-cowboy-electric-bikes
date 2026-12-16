# Cowboy (electric bikes)

Akku, Reichweite, Standort und Fahrten Ihres Cowboy E-Bikes, gelesen aus der Cowboy-Cloud (derselbe Dienst wie die Cowboy-App).

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Cowboy (electric bikes)** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und tragen Sie ein:

- **E-Mail** und **Passwort** Ihres Cowboy-Kontos. Ein Konto pro Fahrrad: Für ein weiteres Fahrrad verwenden Sie dessen Konto.
- **Aktualisierungsintervall**: wie oft die Cowboy-Cloud gelesen wird (mindestens 60 s, standardmäßig 300 s).
- **Schwelle für niedrigen Akku**: Stand (%), unter dem der Auslöser „Akku niedrig“ ausgelöst wird (standardmäßig 20).

Speichern Sie: Die Integration meldet sich an und zeigt ihren Verbindungsstatus. Das Passwort dient nur zur Anmeldung bei Cowboy und wird nie in die Logs geschrieben.

Die Schaltfläche **Verbindung testen** meldet sich mit dem gespeicherten Konto an und zeigt, ob das Fahrrad gefunden wurde.

## Geräte

Im Tab **Erkennung** erscheint das Fahrrad als ein Gerät mit:

- Akku (%), geschätzter Restreichweite (km) und Akkuzustand (%);
- Gesamtstrecke (km) und gesamter Fahrzeit (s);
- letzter Fahrt (Titel, Strecke, Dauer).

Standort und letzte Meldung des Fahrrads werden im Dashboard-Widget angezeigt.

## Szenen und Dashboards

- **Auslöser**: _Akku niedrig_ (der Stand ist unter die Schwelle gefallen, nur einmal, bis er wieder darüber liegt) und _Fahrt beendet_ (eine neue Fahrt wurde aufgezeichnet: Strecke, Dauer und Titel stehen als Variablen bereit).
- **Aktion**: _Fahrraddaten aktualisieren_ liest die Cloud sofort und liefert Akku, Reichweite und die heutige Strecke.
- **Widget** _Cowboy-Fahrrad_: Akku und Reichweite live, letzte Fahrt, heutige Strecke, Standort und eine Aktualisieren-Taste.

## Hinweise

Die Cowboy-API ist nicht offiziell: Sie kann sich ohne Vorankündigung ändern. Der Dienst funktioniert weltweit.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-cowboy-electric-bikes/issues).

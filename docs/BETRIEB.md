# Betrieb: Konten, Datenbank, geteilte Ansicht

Bis hierher war das Kampagnen-Logbuch eine statische Seite ohne Server. Mit
Konten ist es ein **betriebener Dienst**, und dieses Dokument ist die
Betriebsanleitung dazu: was hochgeladen wird, was konfiguriert werden muss, was
schiefgeht und welche Pflichten daran hängen.

> Der Rest des Projekts bleibt, wie er war. Ohne Konto liegt jeder Bogen
> weiterhin nur im Browser, die App läuft weiterhin offline und über `file://`,
> und `#log=` funktioniert unverändert. Das Backend ist **eine Ergänzung**, kein
> Ersatz — `sync.js` blendet seinen ganzen Menüabschnitt aus, wenn kein Server
> antwortet.

---

## 0. Von null auf laufend

Die Kurzfassung für die erste Inbetriebnahme. Jeder Schritt verweist nach unten,
wo er genauer steht.

**Du brauchst keine Datenbank im üblichen Sinn.** Kein MySQL, kein
Datenbankbenutzer, kein phpMyAdmin. SQLite ist eine Datei, die PHP beim ersten
Aufruf selbst anlegt. Gebraucht wird nur ein **beschreibbares Verzeichnis
außerhalb des Document Root**.

### Was der Hoster können muss

| | |
|---|---|
| PHP | **8.1 oder neuer** |
| Erweiterungen | `pdo_sqlite`, `mbstring` (beide praktisch immer dabei) |
| Webserver | Apache mit erlaubtem `.htaccess` (`AllowOverride All`) — oder nginx, siehe unten |
| Verzeichnis | eines **oberhalb** des Document Root, in das PHP schreiben darf |
| TLS | Pflicht. Das Sitzungs-Cookie heißt `__Host-mcclog`, und Browser nehmen diesen Präfix nur über HTTPS an |
| Mailversand | eine Absenderadresse auf derselben Domain, sonst frisst SPF die Reset-Mails |

Ein gewöhnliches Webhosting-Paket für ein paar Euro erfüllt das. Nimm einen
Anbieter in der EU — dann entfällt die ganze Drittlandsprüfung, die du bei
GitHub Pages hattest.

### Die sieben Schritte

1. **Hosting und Domain bestellen**, TLS einschalten.
2. **Die vier Platzhalter in `legal.html` ausfüllen** — `[[NAME]]`,
   `[[HOSTER]]`, `[[LOGFRIST]]`, `[[STAND]]`. Ohne das weigern sich sowohl
   `node test/lint.js` als auch das Packskript. Siehe [Abschnitt 6](#6-dsgvo--die-kurze-fassung).
3. **`api/config.php` anlegen:**
   ```bash
   cp api/config.sample.php api/config.php
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Den Zufallswert als `pepper` eintragen, dazu `db`, `origin`, `mail_from` und
   fürs erste ein `selftest_token`. Die Datei ist gitignoriert und bleibt lokal.
   Siehe [Konfiguration](#konfiguration).
4. **Packen:**
   ```bash
   node tools/build-deploy.js
   ```
   Schreibt `deploy/` mit genau den Dateien, die auf den Server gehören — ohne
   Tests, ohne PDFs, ohne diese Dokumentation. Es baut nichts um; jede Datei
   geht Byte für Byte so hinaus, wie sie im Repo liegt. Und es **weigert sich**,
   solange Platzhalter offen sind oder `config.php` noch auf `example.de` zeigt.
5. **Das Datenverzeichnis anlegen**, z. B. `~/mcclog-data/`, außerhalb des
   Document Root und für PHP beschreibbar. Es muss zu dem passen, was unter
   `db` in `config.php` steht.
6. **Den Inhalt von `deploy/` in den Document Root hochladen** — per FTP, SFTP
   oder rsync, das ist ein reiner Dateikopiervorgang.
7. **Einmal prüfen:** `https://deine-adresse.de/api/selftest.php?t=<dein Token>`,
   dann noch einmal mit `&mail=1`. Danach **`selftest_token` wieder aus
   `config.php` entfernen** und die Datei neu hochladen.

Dann: Konto anlegen, einen Bogen eintragen, auf dem Handy anmelden und sehen,
ob er ankommt.

### Und die Bögen, die schon da sind?

Die liegen im Browser unter der **alten** Adresse und ziehen nicht von selbst
mit — `localStorage` gehört zur Origin. Der bequemste Weg ist inzwischen das
Konto selbst: an der alten Adresse anmelden, hochladen lassen, an der neuen
anmelden. [Abschnitt 2](#2-der-umzug-von-github-pages) nennt alle drei Wege und
die Reihenfolge, die dabei zählt.

---

## 1. Was wo hingehört

Ein gewöhnliches PHP-Webhosting reicht: PHP 8.1 oder neuer, `pdo_sqlite`,
Apache mit `.htaccess`. Kein Composer, kein Build-Schritt, keine Abhängigkeit.

```
~/mcclog-data/                 ← außerhalb des Document Root!
   mcclog.sqlite               (legt PHP beim ersten Aufruf selbst an)

~/www/                         ← Document Root
   index.html  styles.css  core.js  sync.js  i18n.js  widgets.js …
   campaigns/  fonts/  de/  en/
   .htaccess                   (Kurzlink /s/… und die CSP)
   api/
      index.php  selftest.php  schema.sql
      config.php               ← selbst anlegen, siehe unten
      .htaccess
      lib/
```

Was in den Document Root gehört, packt `node tools/build-deploy.js` nach
`deploy/` zusammen — das Repo selbst gehört **nicht** vollständig dorthin:
`test/` würde eine Seite veröffentlichen, die den `localStorage` leert, `docs/`
sind deine Betriebsnotizen, und die PDFs des Herausgebers dürfen ohnehin
nirgends hin. Umgebaut wird dabei nichts, es ist ein gefilterter Kopiervorgang.

Die Dateiliste ist **abgeleitet**, nicht aufgeschrieben: das Skript liest, welche
Skripte `index.html` lädt, welche Schriften `styles.css` nennt und was in
`campaigns/` liegt. Eine gepflegte Liste wäre an dem Tag falsch, an dem eine
zwölfte Kampagne dazukommt — und das Symptom wäre eine Kampagne, die in der
Produktion einfach nicht auftaucht.

**Die Datenbank gehört nicht in den Document Root.** `api/.htaccess` verweigert
`*.sqlite` zusätzlich, aber das hilft nur unter Apache und nur solange
`.htaccess` gelesen wird. Das Verzeichnis ist der eigentliche Schutz.

### Konfiguration

```bash
cp api/config.sample.php api/config.php
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Der zweite Befehl erzeugt den Wert für `pepper`. Mit `node`, nicht mit
`php -r` — auf dem Entwicklungsrechner dieses Projekts ist kein PHP
installiert, node aber schon, weil die Tests darauf laufen.

Dann in `api/config.php` mindestens `db`, `origin`, `pepper` und `mail_from`
setzen. Die Datei ist gitignoriert; die Kommentare darin sind die eigentliche
Dokumentation der einzelnen Werte.

### Nach dem Hochladen einmal prüfen

In `config.php` `'selftest_token' => '<irgendetwas Zufälliges>'` setzen, dann:

```
https://deine-adresse.de/api/selftest.php?t=<dasselbe>
https://deine-adresse.de/api/selftest.php?t=<dasselbe>&mail=1
```

Der zweite Aufruf schickt eine Testmail an `mail_from`. **Danach die Zeile
`selftest_token` wieder aus `config.php` entfernen** — der Selbsttest ist kein
Monitoring-Endpunkt.

### nginx statt Apache

`.htaccess` wird dort nicht gelesen. Das Äquivalent:

```nginx
location /api/ {
    try_files $uri /api/index.php$is_args$args;
}
location ~ ^/api/(lib/|config|schema\.sql) { return 404; }
location ~ \.(sqlite|sqlite3)(-wal|-shm)?$ { return 404; }
location ~ ^/s/([0-9a-z]{8})$ { try_files /index.html =404; }
```

Beim Kurzlink ist der Unterschied wichtig: die Apache-Regel schreibt auf
`index.html?s=<id>` um, nginx liefert `index.html` direkt aus. Damit steht die
Kennung **nicht** mehr in `location.search`, und `core.js` findet sie nicht.
Wer nginx nimmt, muss also die Umschreibung mit dem Query-Parameter
nachbauen (`rewrite ^/s/([0-9a-z]{8})$ /index.html?s=$1 last;`) — sonst öffnet
der Kurzlink die leere App statt des geteilten Bogens.

---

## 2. Der Umzug von GitHub Pages

**Erst umziehen, dann umleiten.** Eine Weiterleitung von der alten Adresse macht
die dort gespeicherten Bögen unerreichbar, weil sich unter der alten Origin
keine Seite mehr laden lässt, die den `localStorage` lesen könnte. Der Weg
steht schon im Projekt und ändert sich nicht:

1. Die neue Adresse aufsetzen und prüfen.
2. Die Bögen herüberholen. Es gibt zwei Wege, und der zweite ist noch zu bauen:
   * **Einzeln.** Auf der alten Adresse je Bogen „Exportieren“, auf der neuen
     „Importieren“. Umständlich, aber es funktioniert heute schon.
   * **`#migrate=`.** Die App *liest* einen Container mit allen Bögen darin
     (`{ "mcclog": 1, "exportedAt": …, "logs": { … } }`) — geschrieben wird
     hier keiner mehr, seit „Alle exportieren“ entfallen ist. Für diesen Weg
     fehlt also die **sendende Hälfte**: eine kleine Seite, die an der alten
     Adresse zurückbleibt, den dortigen `localStorage` in genau diese Form
     bringt und auf `…/#migrate=<nutzlast>` weiterleitet. Die Kodierung ist
     dieselbe wie bei `#log=` (deflate-raw, base64url, Flag-Byte `d`); der
     Kommentar über `looksLikeBundle()` in `core.js` beschreibt die Form.
   * Wer bis dahin wartet, hat einen dritten Weg: **erst das Konto**. Sobald
     der Server steht, meldet man sich auf der alten Adresse an, lässt
     hochladen, meldet sich auf der neuen an — und der Abgleich holt alles.
     Das ist inzwischen der bequemste Weg und braucht gar keinen Umzugspfad.
3. Erst wenn nichts mehr fehlt, auf der alten Adresse einen Hinweis mit Link
   setzen — und auch dann noch monatelang stehen lassen.

Ein `<iframe>` der alten Origin ist **kein** Weg: alle drei Browserfamilien
partitionieren den Speicher eingebetteter Drittanbieter-Frames, das iframe
bekommt einen leeren eigenen.

---

## 3. Wie der Abgleich entscheidet

Es gibt genau eine Regel, und sie ist dieselbe, die `importBundle()` seit jeher
für Dateien anwendet: **die jüngere Fassung nach `updatedAt` gewinnt.**

* Der Bogen wird immer **zuerst** lokal gespeichert und danach hochgeladen. Ein
  Netzfehler kostet nie eine Eintragung.
* Zusammengeführt wird **nichts**. Wer gleichzeitig auf zwei Geräten am selben
  Bogen tippt, verliert die ältere Eingabe. Das ist Absicht: die beiden Geräte
  stehen am selben Tisch, die Fassungen liegen Sekunden auseinander, und eine
  feldweise Verschmelzung erfände einen dritten Stand, den niemand eingetragen
  hat.
* Der Server **normalisiert nie**. Er liest aus einem Bogen genau zwei Felder
  (`id`, `updatedAt`) und speichert den Rest Byte für Byte — dieselbe Doktrin
  wie bei „Bögen, die diese Version nicht lesen kann“ in der README. Ein Server,
  der aufräumt, gibt die aufgeräumte Fassung an das Gerät zurück, das sie noch
  richtig lesen konnte.
* Ein gelöschter Bogen hinterlässt **zwei Grabsteine**. Auf dem Server (Spalte
  `deleted_at`, Inhalt weggeworfen), damit ein Gerät, das eine Woche offline
  war, „woanders gelöscht“ von „hier noch nicht hochgeladen“ unterscheiden
  kann. Und im Browser (`localStorage`, Schlüssel `mcclog:deleted`), damit die
  Löschung den Server überhaupt erreicht: ohne sie sieht der nächste Abgleich
  einen Bogen, den der Server hat und der Browser nicht, und holt ihn zurück.
  Der lokale Grabstein wird erst gelöscht, wenn der Server die Löschung
  bestätigt hat — offline bleibt er stehen und wird beim nächsten Mal erneut
  geschickt.
* Abgeglichen wird beim Öffnen, nach dem Anmelden, zwei Sekunden nach der
  letzten Änderung und auf Knopfdruck. **Kein Polling** — ein Kampagnenbogen
  wird drei Stunden am Stück bearbeitet und dann vierzehn Tage nicht.

---

## 4. Der Teilen-Link

Angemeldet gibt der Teilen-Knopf einen kurzen Link heraus:
`https://deine-adresse.de/s/ab3kd9mn`.

* Acht Zeichen aus einem Alphabet ohne `0/O` und `1/l/I` — der Link wird vom
  Handydisplay abgelesen und abgetippt.
* **Eine Kennung je Bogen**, dauerhaft. Ein zweites Mal „Teilen“ gibt denselben
  Link zurück, nicht einen weiteren; die Gruppe behält die ganze Kampagne über
  dieselbe Adresse.
* Die Ansicht zeigt **den aktuellen Stand**, nicht eine Kopie von damals.
* Wer den Link hat, sieht den Bogen. Es gibt keine Anmeldung davor und keine
  Rechteverwaltung — 40 Bit Zufall sind der ganze Schutz. Das ist für einen
  Kampagnenbogen angemessen und wäre es für alles andere nicht.
* Zurückziehen löscht die Zeile. Der nächste Teilen-Klick vergibt eine **neue**
  Kennung, nicht die alte wieder.
* Einen Bogen zu löschen zieht seinen Link mit zurück.

Ohne Konto bleibt alles wie bisher: der ganze Bogen steckt komprimiert in
`#log=`. Das ist die einzige Form, die auch von der Festplatte funktioniert.

---

## 5. Was der Server speichert

| Tabelle | Inhalt | Warum |
|---|---|---|
| `users` | Benutzername, E-Mail, Passwort-Hash (Argon2id), zwei Zeitstempel | Das Konto |
| `sessions` | SHA-256 des Cookie-Werts, Nutzer, Ablauf | Angemeldet bleiben |
| `resets` | SHA-256 des Token, Nutzer, Ablauf | Passwort vergessen |
| `logs` | Bogen als **undurchsichtiger Text**, `updatedAt`, ggf. Grabstein | Der Abgleich |
| `shares` | Kurz-Kennung → Bogen | Der Teilen-Link |
| `throttle` | Route + **gehashte** Absenderadresse, Zähler | Bremse gegen Durchprobieren |

Was **nicht** gespeichert wird: keine IP-Spalte, keine User-Agent-Spalte, kein
Zugriffsprotokoll in der Datenbank. Die einzige Stelle, an der eine Adresse
überhaupt gebraucht wird — die Bremse —, hält einen mit dem Pepper geschlüsselten
Hash. Der lässt sich nicht durch Durchprobieren aller IPv4-Adressen zurückrechnen,
wie es bei einem ungeschlüsselten SHA-256 ginge.

Das macht die Zeile nicht zu einem Nicht-Datum, solange sie existiert: sie ist
ein Zähler je Absender. Sie lebt Minuten bis eine Stunde und wird weggeräumt.

**Der Webserver selbst protokolliert weiterhin IP-Adressen** — das ist die
Voreinstellung jedes Hosters und hat mit diesem Code nichts zu tun. Wer die
Aufbewahrung kürzen will, tut das beim Hoster, nicht hier.

---

## 6. DSGVO — die kurze Fassung

Kein Rechtsrat, sondern die Liste dessen, was dieser Aufbau nötig macht:

* **Datenschutzerklärung: liegt als `legal.html` bei.** Zweisprachig in einer
  Datei, verlinkt aus dem Seitenfuß und aus dem Registrierungsbereich. Sie
  beschreibt, was der Code tatsächlich tut — Argon2id, gehashte Session-Token,
  die geschlüsselte Adresse in der Bremse, den undurchsichtigen Bogen, das
  kaskadierende Löschen.

  **Vier Werte fehlen und müssen von Hand hinein**, sie stehen als
  `[[NAME]]`, `[[HOSTER]]`, `[[LOGFRIST]]` und `[[STAND]]` im Text:

  | Platzhalter | Was hinein muss |
  |---|---|
  | `[[NAME]]` | Name des Verantwortlichen. Art. 13 DSGVO verlangt Name **und** Kontaktdaten; die E-Mail steht schon da. |
  | `[[HOSTER]]` | Firma und Sitz des Hosters — er ist Auftragsverarbeiter und muss benannt werden. Steht zweimal im Text (Logfiles und Mailversand). |
  | `[[LOGFRIST]]` | Wie lange der Hoster seine Access-Logs aufbewahrt. Steht in dessen AVV; sieben Tage sind üblich. |
  | `[[STAND]]` | Datum der Fassung. |

  Solange auch nur einer davon drinsteht, **schlägt `node test/lint.js` fehl**
  und die Seite trägt oben ein rotes Band. Beides ist Absicht: eine
  Datenschutzerklärung, die fertig aussieht und `[[NAME]]` sagt, ist schlimmer
  als keine.
* **Impressum** — bewusst nicht dabei. Falls das Projekt je geschäftsmäßig
  wird (§ 5 DDG), kommt es dazu; der Ko-fi-Knopf macht das zu einer Frage, die
  sich lohnt, einmal geprüft zu haben.
* **AVV mit dem Hoster.** Nimm einen in der EU, dann entfällt die
  Drittlandsprüfung. Bei GitHub Pages hattest du sie schon; mit eigenem Hosting
  in Deutschland ist sie weg.
* **Verzeichnis von Verarbeitungstätigkeiten** — eine Seite.
* **TOM** — ein Absatz: TLS, Argon2id, Datenbank außerhalb des Document Root,
  gehashte Session-Token.
* **Auskunft und Löschung.** Löschen ist vollständig eingebaut: „Konto löschen“
  im Kontodialog entfernt Konto, Bögen, Sitzungen und Teilen-Links sofort
  (`ON DELETE CASCADE`). Die Datenkopie nach Art. 20 ist es nur zur Hälfte:
  „Exportieren“ gibt den geöffneten Bogen heraus, je Bogen einzeln. Für „alles
  auf einmal“ gibt es keinen Knopf mehr — die Datenschutzerklärung sagt das
  auch so und verweist auf deine Adresse. Wenn danach jemand fragt, kommst du
  am schnellsten über die SQLite-Datei an die Antwort.
* **Kein Cookie-Banner.** Das Session-Cookie ist für den ausdrücklich
  gewünschten Dienst unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG), und
  Tracking gibt es keines.

Zwei bewusste Abwägungen, die anders getroffen werden könnten:

* **Registrierung verrät, ob eine Adresse schon ein Konto hat.** Die saubere
  Variante wäre, immer „schau in dein Postfach“ zu antworten und stattdessen
  eine „jemand wollte sich mit deiner Adresse anmelden“-Mail zu schicken. Für
  ein Kampagnenlogbuch eines Brettspiels ist die Auskunft harmlos; wenn das
  hier je etwas anderes wird, ist das die Änderung. `auth/forgot` verrät es
  übrigens **nicht** — dort ist die Antwort immer dieselbe.
* **Keine E-Mail-Bestätigung.** Wer sich vertippt, hat ein Konto ohne Weg zurück.
  Der Preis dafür ist eine Registrierung ohne Wartezeit.

---

## 7. Was schiefgeht

**„api/config.php is missing“** — genau das. Vorlage kopieren.

**Alles antwortet 404.** `mod_rewrite` ist aus oder `AllowOverride` steht auf
`None`. Ohne Rewrite erreicht nur `api/index.php` selbst den Front Controller.

**Die Registrierung meldet `no_db_dir`.** Das Verzeichnis aus `config.php['db']`
existiert nicht. Absichtlich wird es nicht angelegt: ein Tippfehler im Pfad
erzeugte sonst still eine leere Datenbank irgendwo, und der Schaden fiele erst
Tage später auf.

**Anmelden geht, nach dem Neuladen ist man wieder abgemeldet.** Das
Session-Cookie heißt `__Host-mcclog`, und Browser nehmen diesen Präfix nur über
HTTPS an. Entweder TLS einschalten oder — nur für einen lokalen Test —
`cookie_secure` auf `false`.

**Der Kontoabschnitt taucht im Menü gar nicht auf.** `sync.js` fragt beim Start
`api/auth/me`. Kommt dort HTML statt JSON (weil PHP nicht läuft) oder gar
nichts, blendet es sich aus. Die Adresse direkt im Browser aufrufen: sie muss
`{"error":"not_logged_in",…}` mit Status 401 liefern.

**Die Reset-Mail kommt nicht an.** Fast immer SPF: `mail_from` muss eine Adresse
auf einer Domain sein, für die dieser Host senden darf. Der Selbsttest mit
`&mail=1` sagt nur, ob der Host die Mail *angenommen* hat.

**Speichern funktioniert, Hochladen nicht.** Genau so ist es gedacht. `sync.js`
meldet einen Fehlschlag nicht mitten im Spiel; der Bogen ist im Browser
gespeichert, und der nächste Abgleich holt es nach. Im Kontodialog steht, wann
zuletzt abgeglichen wurde.

---

## 8. Was hier bewusst fehlt

* **Kein Polling, kein WebSocket.** Zwei Leute sehen einen geteilten Bogen nicht
  live mitwachsen; die Ansicht zeigt den Stand beim Laden.
* **Keine Rollen, keine Freigaben, kein Mitschreiben.** Ein Bogen gehört einem
  Konto. Wer mitschreiben will, nimmt eine Kopie („Als eigenen Bogen
  übernehmen“) und teilt seine eigene.
* **Kein Backup.** Die SQLite-Datei ist eine Datei — sie gehört in das
  Sicherungskonzept des Hosters oder in einen `cp` per Cron. Ohne Backup ist der
  Server *weniger* verlässlich als der Browser-Speicher, nicht mehr.
* **Keine Verschlüsselung der Bögen.** Das war die andere Bauform (Ende-zu-Ende,
  kein Login, Schlüsselsatz statt Passwort), und sie wurde zugunsten des
  klassischen Kontos verworfen. Wer sie doch will, braucht kein
  Passwort-Zurücksetzen mehr — und kann es auch nicht mehr anbieten.

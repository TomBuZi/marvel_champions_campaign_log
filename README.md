# Marvel Champions – Kampagnen-Logbuch

Digitaler Ersatz für den gedruckten Kampagnenbogen von *Marvel Champions: The Card Game*.
Eintippen statt ausdrucken: automatisch gespeichert, zweisprachig, teilbar, druckbar.

**Live:** https://tombuzi.github.io/marvel_champions_campaign_log/

Umgesetzt sind die Kampagnen **Fear No Evil (MC60)**,
**The Rise of Red Skull (MC10)**, **The Galaxy's Most Wanted (MC16)**,
**The Mad Titan's Shadow (MC21)**, **Sinister Motives (MC27)**,
**Mutant Genesis (MC32)**, **MojoMania (MC39)**, **NeXt Evolution (MC40)**,
**Age of Apocalypse (MC45)**, **Agents of S.H.I.E.L.D. (MC50)** und
**Shadowland (MC65)** — dazu
die **Grundspiel Kampagne (MC01)**, die einzige, deren Bogen nicht vom
Herausgeber stammt.
Die Kampagne wird beim Anlegen eines Bogens gewählt
und bleibt danach fest. Weitere kommen als jeweils eigenes Modul dazu — siehe
[Eine Kampagne hinzufügen](#eine-kampagne-hinzufügen).

> Inoffizielles Fan-Projekt. Siehe [Rechtliches](#rechtliches).

---

## Was die App kann

* **Der ganze Bogen, je Kampagne der ihre.** Jedes Modul folgt seiner Vorlage Feld
  für Feld, und die Vorlagen sind sehr verschieden:
  * *Fear No Evil (MC60)* — Spielerplätze mit Identität und verbleibenden
    Lebenspunkten, die fünf Szenarien mit Schurken-Zuordnung und Fortschritt, die
    aus der Kampagne entfernten Verbündeten und Persona-Unterstützungen, und die
    beiden Kampagnen-Marken.
  * *The Rise of Red Skull (MC10)* — je Spieler Identität, Lebenspunkte,
    Verpflichtungen, Tech- und Basis-Upgrade und gerettete Verbündete; dazu die
    drei Felder, nach denen spätere Szenarien fragen, und die entfernten
    Verbündeten. **Keine** Szenario-Tabelle, kein Fortschritt, kein Würfel — der
    gedruckte MC10-Bogen hat das alles nicht, weil die fünf Szenarien in fester
    Reihenfolge gespielt werden.
  * *The Galaxy's Most Wanted (MC16)* — ein Bogen, dessen Spielerbereich eine
    Einkaufsliste ist: je Spieler Identität, Lebenspunkte und **verdiente
    Units**, daneben die **übrigen Units** als einzige gerechnete Zahl dieses
    Projekts, darunter „Marktkarten im Spielerdeck“ und „Karten in der Sammlung“
    als je **eine** Überschrift über allen vier Spielerspalten, so wie das
    Papier sie druckt. Dann die vier *Galaktische Artefakte*-Nebenpläne als
    Kästchen über dem Satz, und zuletzt Kontrolle des Machtsteins,
    Ausweichmarker und die vier Kästchen unter „Kopfgeldjäger besiegt?“. **Kein**
    Szenario 5: Ronan der Ankläger kommt auf dem gedruckten Bogen kein einziges
    Mal vor, die Kästchen tragen die Unterzeile „Sieg-Anweisung für Szenarien
    #1 – 4“, und im Finale gibt es nichts festzuhalten außer dem Sieg.
  * *MojoMania (MC39)* — die erste Verlagskampagne ohne eigenen Bogen im
    Handel: ihr Kampagnenlogbuch steht auf der **Rückseite des Regelhefts**, in
    beiden Ausgaben. Je Spieler Identität, Lebenspunkte und zwei numerierte
    Freitextzeilen für einen Vorteil oder ein Upgrade — die Nummer sagt, aus
    welchem Szenario die Karte stammt. Dazu zwei Longshot-Kästchen und die
    sechs modularen Begegnungssets. Die beiden Drucke ordnen diese sechs
    verschieden an, deshalb folgt die Anzeige je Sprache ihrem eigenen Druck.
  * *Shadowland (MC65)* — die zweite Kampagne, deren Logbuch die **Rückseite
    des Regelhefts** ist, und dieselbe Vorlage wie MC39: die vier
    Spielerblöcke sind Feld für Feld die von MojoMania. Darunter ein Gitter
    „War deine Schleichende Korruption Überwältigend?“ — je Spieler eine Zeile,
    je Szenario 1 und 2 eine Spalte — und die sechs aus der Kampagne
    entfernten Dunklen Schützlinge. Wo der Bogen neben jeden Namen ein
    Kästchen druckt, ist hier der **Name selbst der Schalter**: ein Klick
    streicht ihn durch, ein zweiter nimmt es zurück; der Druck zeigt ihn
    durchgestrichen mit „[x]“. Die Zeilen des Gitters gehören
    zu den Spielern: sie kommen und gehen mit ihnen. Die farbigen
    Spielerblöcke des Papiers übernimmt die App bewusst nicht — MC65 trägt
    sein Farbschema wie jede andere Kampagne. Steht Daredevil oder Elektra in
    einer Identität, ist dieser Schützling **durchgestrichen und gesperrt**,
    denn der Aufbau von Szenario 1 streicht ihn; ein Hinweis darunter sagt,
    warum. Gespeichert wird dieser Strich nicht: ändert sich die Identität, ist
    er wieder weg, außer er war schon von Hand gesetzt.
    Welcher Schützling Schurke wird, entscheidet der Zufall; dafür sitzt ein
    **🎲** im Kopf des Abschnitts. Er zieht nur aus den Namen, die noch nicht
    durchgestrichen sind — von Hand oder durch eine Identität —, zeigt den
    gezogenen in einem Dialog und streicht ihn erst, wenn das bestätigt wird.
    Gefragt statt sofort gestrichen, weil das Regelheft den Schützling erst
    beim Sieg in Szenario 1 abhakt; wann das geschieht, bleibt den Spielern.
    Sind alle sechs durchgestrichen, ist der Würfel gesperrt.
  * *The Mad Titan's Shadow (MC21)* — der schlankeste Verlagsbogen: je Spieler
    Identität und Lebenspunkte, dazu neun benannte Kästchen in vier
    Szenario-Abschnitten. Sieben von ihnen sagen auf Papier denselben Satz
    („… was added to campaign pool“), deshalb stehen sie hier als eine
    Überschrift über benannten Kästchen. Das fünfte Szenario gegen Loki fehlt
    auch auf dem gedruckten Bogen — im Finale gibt es nichts festzuhalten.
  * *Sinister Motives (MC27)* — der einzige Bogen ohne ein einziges gedrucktes
    Kästchen: alles sind Schreibfelder. Je Spieler Identität, Lebenspunkte und
    die drei Belohnungen der Reputationsleiste (S.H.I.E.L.D. Tech, Aspect
    Advantage, Planning Ahead) direkt in der Spielerkarte; dazu Community
    Service und Last Ones Standing als Kästchen über dem jeweiligen Kartensatz,
    Osborn Tech als eine Zelle je Stufe der Leiste, und Waking Nightmare sowie
    Final Reputation Score als Zahlen. Und die Reputationsleiste selbst: sie
    steht auf dem Logbuchblatt gar nicht, sondern auf der ersten Seite des
    gedruckten Bogens, und ohne sie ließe sich nicht sagen, welche Belohnungen
    gerade gelten. Deshalb ein Zahlenfeld 0–35 und daneben die sieben Stufen
    (1, 5, 9, 13, 17, 21, 25) mit Belohnung und Strafe; erreichte Stufen sind
    hervorgehoben, die offenen abgeblendet. Das „pro Spieler"-Symbol, das der
    gedruckte Bogen an drei Stellen im Regeltext setzt, steht auch hier —
    gezeichnet statt aus der Icon-Schrift des Herausgebers, und mit seiner
    Bedeutung als Name, damit Screenreader „pro Spieler" sagen.
  * *Mutant Genesis (MC32)* — der kästchenreichste, und keine seiner
    Schreibflächen hat gedruckte Zeilen. Je Spieler Identität, Lebenspunkte,
    **Rolle** und darunter die fünf Verbesserungen dieser Rolle als Kästchen;
    dazu die vier Kampagnen-Nebenpläne in je einer Szenariospalte, die fünf
    Future-Past-Karten einmal als Menge („Victory Display“, denn Entfernen ist
    endgültig) und einmal als Gitter aus fünf Karten × vier Szenarien
    („Encounter Deck“, denn die Karten werden wieder eingemischt), die drei
    Jubilee-Spalten genau so, wie der Bogen sie druckt — Szenario 2 ein
    Kästchen, Szenario 3 und 4 je zwei —, die vier CAPTIVE-Verbündeten aus
    *Abduction Protocols* als Kästchen und die Verbündeten unter *Rescue
    Captives* oder *Find the Prisoners* als Freitextliste. Das fünfte Szenario
    gegen Magneto fehlt auch auf dem gedruckten Bogen: im Finale gibt es nichts
    mehr festzuhalten.
  * *NeXt Evolution (MC40)* — der tabellenlastigste: je Spieler Identität und
    Lebenspunkte, darunter drei kleine Kästen nebeneinander, wie der Bogen sie
    druckt — *Besiegte Marauders* als drei numerierte Auswahlfelder über den
    sieben Marauder-Schurken, *Gerettete Morlocks* als eine Zahl und *Schaden
    auf Hope Summers* als zwei, für Szenario 3 und 4. Darunter das Gitter der
    sechs **Spieler-Nebenpläne der Kampagne**: drei seiner fünf Spalten sind
    gedruckter Text — der Nebenplan, die Begegnungskarte, die für den Rest der
    Kampagne ins Begegnungsdeck kommt, und die Umgebung, die die Zeile auszahlt
    —, eingetragen werden nur *Szenarionummer* und *Verdient?*. Sechs Zeilen
    stehen fünf Szenarien gegenüber, eine Zeile bleibt am Ende also
    zwangsläufig leer.
  * *Age of Apocalypse (MC45)* — sehr schlank, wenn auch nicht ganz so knapp wie
    MC21 und MC01: je Spieler Identität und Lebenspunkte, darunter die Tabelle
    der vier **Mission-Nebenpläne** und darunter fünf benannte Kästchen. Drei
    der vier Spalten sind gedruckter
    Regeltext — *Spielaufbau*, *Besiegt* und *Nicht besiegt* —, und in den
    beiden Ergebnisspalten sitzt je ein Kästchen: sie schließen einander aus,
    und beide streichen den Missionsnamen durch, denn die Regel streicht ihn
    unabhängig vom Ergebnis. Das Papier druckt dort kein Kästchen, sondern
    verlangt einen Stift; dass hier zusätzlich festgehalten wird, *welcher* der
    beiden Zweige gilt, ist Absicht — alles in diesen Spalten gilt „für den Rest
    der Kampagne“. Die fünf Namen darunter sind die **Aufseher-Schergen**, und
    jeder ist selbst ein Schalter wie bei MC65: ein Klick streicht ihn durch.
    Achtung auf die Leserichtung: die Überschrift heißt „Verfügbare
    Aufseher-Schergen“, durchgestrichen heißt aber besiegt und nicht mehr
    verfügbar. Es gibt keine Szenario-Tabelle: die fünf Szenarien von
    Unus bis En Sabah Nur kommen auf dem gedruckten Bogen nicht ein einziges Mal
    vor, und der fünfte Mission-Nebenplan *Den Professor beschützen* fehlt auch
    dort, weil er für Szenario 5 reserviert und nie zur Wahl ist.
  * *Agents of S.H.I.E.L.D. (MC50)* — der vollste Bogen, und der einzige bisher,
    dessen größter Abschnitt gar nicht eingetragen wird. Oben Identität und
    Lebenspunkte, darunter unter dem Abzeichen *Notizen* die Tabelle
    **Verbleibende Geheimnismarker nach Szenario**: drei Direktoriumsmitglieder
    mal vier Szenarien, zwölf Zahlen, und jede davon legt der Spielaufbau des
    nächsten Szenarios wieder aus. Ein leeres Feld ist deshalb etwas anderes als
    eine eingetragene Null, und der Druck zeigt es als Strich. Dann je ein
    Szenariokasten: *Schergen und Nebenpläne im Spiel* (Szenario 1, die
    Alarmstufe von Szenario 2), *Befreite Gefangene* (Szenario 2, die
    Schlossmarker von Szenario 3), die vier **Adaptoid-Umgebungen** als benannte
    Kästchen (Szenario 3 — das Häkchen heißt „war am Ende noch im Spiel“, und
    genau die legt Szenario 5 wieder aus) und die **Überlebenden Thunderbolts**
    als wachsende, alphabetisch sortierte Auswahlliste, in der kein Scherge
    zweimal vorkommen kann. Sie führt Namen, keine Karten: „Atlas“ steht auf
    zwei verschiedenen Karten, und der Bogen verlangt den Namen.
    Zuletzt die **Beweiskombinationen**: 27 gedruckte Zeilen, neun je
    Direktoriumsmitglied, und zusammen alle 27 Kombinationen aus drei Mitteln,
    drei Motiven und drei Gelegenheiten. Das Regelheft sagt, wie gestrichen
    wird — „zieht jede Kombination durch, die das Symbol auf der neuen
    Beweiskarte zeigt“ —, also hängt jede Durchstreichung allein an den
    erhaltenen Beweiskarten. Eingetragen werden deshalb die neun Karten, und die
    Tabelle darunter wird daraus gerechnet: ein gedrucktes Feld, das nicht
    abgefragt, sondern hergeleitet wird, wie MC16s übrige Units. Und daraus
    fällt die Pointe der Kampagne: je Gruppe liegt genau eine der drei Karten im
    A.I.M.-Umschlag, sind also zwei erhalten, ist die dritte die des Maulwurfs.
    Ihr Kästchen wird zugemacht — es gibt dort nichts mehr einzutragen — und ihr
    Name steht rot da. Das Zumachen ist einseitig: geschlossen wird nur ein
    Kästchen **ohne** Häkchen, ein Bogen aus einem Import oder einem alten Link
    mit allen drei Karten einer Gruppe friert also nicht ein; die Tabelle
    streicht sich dann vollständig durch und sagt das von selbst. Die neun
    Symbole des Bogens sind
    hier gezeichnet, nicht die Kunst des Herausgebers, und jedes trägt seinen
    Kartennamen als Namen für Screenreader und in der Legende darüber.
  * *Grundspiel Kampagne (MC01)* — der schlankeste Bogen von allen, und der
    einzige, der nicht vom Herausgeber stammt. Für das Grundspiel gibt es keine
    offizielle Kampagne; diese hier verknüpft seine drei Szenarien — Rhino,
    Klaw, Ultron — und kommt vom Podcast *Die Abteilung für übermenschliches
    Recht* ([MarvelChampionsPodcast.de](http://www.MarvelChampionsPodcast.de/)),
    der sie als PDF in beiden Sprachen herausgibt. Der Bogen ist eine Seite und
    druckt vier Spielerblöcke mit je vier Zeilen: Identität, verbleibende
    Lebenspunkte und zwei numerierte Freitextzeilen für einen Vorteil oder ein
    Upgrade. Sonst **nichts** — keine Szenario-Tabelle, kein einziges gedrucktes
    Kästchen, keine Notizen. Die Nummer der beiden Zeilen ist Teil der
    Eintragung: #1 wurde nach Szenario 1 notiert, #2 nach Szenario 2, und der
    Aufbau von Szenario 2 bringt #1 wieder ins Spiel, der von Szenario 3 beide.
    Damit ist er baugleich mit dem Spielerbereich von MC39 — bis auf die
    Wortlaute der beiden Zeilen, in denen die zwei Drucke unabhängig zur selben
    Wahl kommen.
* **Standard- oder Expertenstufe** — der Haken „Expertenmodus“ oben im
  Spielerbereich, in jeder Kampagne an derselben Stelle. Auf Standardstufe
  blendet der Bogen aus, was es dort nicht gibt, statt danach zu fragen:
  * *Fear No Evil (MC60)* — die verbleibenden Lebenspunkte.
  * *The Rise of Red Skull (MC10)* — die verbleibenden Lebenspunkte **und** die
    Verpflichtungen; das MC10-Regelheft nennt beides ausdrücklich als Sache der
    Expertenstufe.
  * *The Galaxy's Most Wanted (MC16)* — die verbleibenden Lebenspunkte, und hier
    kennzeichnet der gedruckte Bogen sie ausnahmsweise selbst, indem er
    „(Experte)“ unter das Feld setzt. Die **Units** bleiben ausdrücklich stehen:
    sie werden auf beiden Stufen verdient und ausgegeben, die Expertenregeln
    geben ihnen nur eine weitere Verwendung. Genau die ist auch das Einzige, was
    die gerechneten „übrigen Units“ nicht sehen können — deshalb sagt der
    Spielerbereich es, solange der Haken gesetzt ist.
  * *The Mad Titan's Shadow (MC21)* — die verbleibenden Lebenspunkte. Die neun
    Kästchen bleiben auf beiden Stufen stehen.
  * *Sinister Motives (MC27)* — die verbleibenden Lebenspunkte; das ist auch das
    einzige Feld, das der gedruckte MC27-Bogen mit „Expert Mode Only“
    kennzeichnet. Alles andere bleibt auf beiden Stufen stehen.
  * *Mutant Genesis (MC32)* — die verbleibenden Lebenspunkte, und nur die: der
    gedruckte Bogen setzt „(expert)“ unter dieses eine Feld. Rolle und
    Rollenverbesserungen bleiben auf beiden Stufen stehen.
  * *MojoMania (MC39)* — die verbleibenden Lebenspunkte. Wie bei MC40 kennzeichnet
    der gedruckte Bogen sie **nicht**, das Regelheft aber schon, unter
    „Bleibender Schaden“. Die beiden Vorteil/Upgrade-Zeilen bleiben auf beiden
    Stufen stehen: sie werden nach jedem gewonnenen Szenario notiert, ganz
    unabhängig von der Stufe.
  * *Shadowland (MC65)* — die verbleibenden Lebenspunkte, genau wie bei MC39 und
    aus demselben Grund: der Bogen kennzeichnet sie nicht, das Regelheft unter
    „Bleibender Schaden“ schon. Gitter und Schützlinge bleiben auf beiden Stufen
    stehen.
  * *NeXt Evolution (MC40)* — die verbleibenden Lebenspunkte. Hier kennzeichnet
    der gedruckte Bogen sie **nicht**, das Regelheft aber schon, unter
    „Bleibender Schaden“: „Während einer Experten-Kampagne von NeXt Evolution
    muss jeder Spieler seine verbleibenden Lebenspunkte im Kampagnenlogbuch
    notieren, nachdem ihr ein Szenario gewonnen habt.“ Alles andere bleibt auf
    beiden Stufen stehen.
  * *Age of Apocalypse (MC45)* — die verbleibenden Lebenspunkte, und wie bei MC40
    kennzeichnet der gedruckte Bogen sie **nicht**, das Regelheft aber schon,
    unter „Bleibender Schaden“: „Während einer Experten-Kampagne von Age of
    Apocalypse muss jeder Spieler seine verbleibenden Lebenspunkte im
    Kampagnenlogbuch notieren, nachdem ihr ein Szenario gewonnen habt.“ Die
    Missionstabelle und die Schergen-Kästchen bleiben auf beiden Stufen stehen.
  * *Agents of S.H.I.E.L.D. (MC50)* — die verbleibenden Lebenspunkte, und wie bei
    MC40 und MC45 kennzeichnet der gedruckte Bogen sie **nicht**, das Regelheft
    aber schon, unter „Bleibender Schaden“ und in jeder Siegliste als „Nur
    Experten-Kampagne“. Die Geheimnismarker, die Szenariozahlen, die
    Adaptoid-Umgebungen, die Thunderbolts und die Beweiskarten bleiben auf beiden
    Stufen stehen.
  * *Grundspiel Kampagne (MC01)* — die verbleibenden Lebenspunkte. Hier steht es
    ausdrücklich im Dokument selbst, unter „Bleibender Schaden“: „Während einer
    Experten-Kampagne muss jeder Spieler seine verbleibenden Lebenspunkte im
    Kampagnenlogbuch notieren, nachdem ihr ein Szenario gewonnen habt.“ Die
    beiden Vorteil/Upgrade-Zeilen bleiben auf beiden Stufen stehen: sie werden
    nach jedem gewonnenen Szenario notiert, ganz unabhängig von der Stufe.

  **Ausblenden ist nicht Löschen**: wer versehentlich umschaltet, findet nach dem
  Zurückschalten alles wieder vor. Gedruckt wird der Haken mit, weil er
  entscheidet, was der Bogen überhaupt bedeutet.
* **Freischaltung durch Reputation** (MC27) — dieselbe Zahl, die die Stufen der
  Leiste hervorhebt, öffnet auch die Felder: S.H.I.E.L.D. Tech ab 1, Aspect
  Advantage ab 9, Planning Ahead ab 17, die drei Osborn-Tech-Zellen ab 1, 13 und
  21. Ein noch nicht freigeschaltetes Feld ist gesperrt und sagt, ab welcher
  Stufe es aufgeht — samt dem Würfel daneben. **Gesperrt ist nicht versteckt und nicht geleert**: wer die
  Reputation nach einem Zahlendreher zurückstellt, verliert keine Eintragung —
  und ein importierter Bogen darf Eintragungen tragen, die die aktuelle Zahl
  noch nicht erreicht. Was freigeschaltet ist, wird aus der einen Zahl
  abgeleitet und nie gespeichert.
* **Karten statt Freitext** (MC10, MC16, MC27, MC32, MC40) — wo auf Papier eine leere Zeile steht, stehen
  hier die tatsächlichen Karten. Bei MC10 hat jedes dieser Felder genau vier gedruckte
  Möglichkeiten, und jedes trägt seine eigene Regel aus der Kampagne:
  * *Verpflichtungen* — jeder Spieler hat seinen eigenen Satz aller vier, zwei
    Spieler können also dieselbe haben.
  * *Tech- und Basis-Verbesserung* — jede Karte gibt es einmal in der Kampagne, eine
    gewählte verschwindet daher aus den Feldern der anderen Spieler.
  * *Gerettete Verbündete* — auch jeder nur einmal, aber ein Spieler kann mehrere
    haben; deshalb Kästchen statt Auswahlfeld, und bei den übrigen Spielern gesperrt
    statt verschwunden, mit dem Namen des Besitzers als Sperrgrund.
  * *Experimentalwaffen* — der Bogen will die Namen, nicht die Anzahl: Szenario 2
    mischt genau die aufgeschriebenen wieder ins Begegnungsdeck.

  Bei MC27 sind es die vier Kartensätze der Kampagne, und die Form folgt der Frage,
  die der Bogen stellt. *Community Service* und *Last Ones Standing* fragen, **welche**
  Karten — deshalb Kästchen über dem ganzen Satz. *Osborn Tech* fragt, welche Karte auf
  **welcher Stufe** der Leiste hereinkam — deshalb eine Zelle je Stufe, und deshalb wird
  diese eine Liste nicht sortiert: die Position ist Teil der Eintragung. *S.H.I.E.L.D.
  Tech* gibt es einmal je Kampagne, eine gewählte Karte verschwindet daher aus den
  Feldern der anderen Spieler. Aspect Advantage und Planning Ahead bleiben Freitext,
  weil die Karte aus der eigenen Sammlung beziehungsweise dem eigenen Deck kommt und
  keine endliche gedruckte Liste ist.

  Bei MC32 sind es fünf gedruckte Sätze, und jeder bekommt die Form der Frage,
  die der Bogen stellt. Die vier **Kampagnen-Nebenpläne** und die vier
  **CAPTIVE-Verbündeten** fragen, welche — Kästchen. Die fünf
  **Future-Past-Karten** fragen es zweimal: einmal für die ganze Kampagne, denn
  eine Karte im Victory Display ist endgültig entfernt, und einmal je Szenario,
  denn eine im Begegnungsdeck eingetragene Karte wird im nächsten Setup wieder
  eingemischt und darf in mehreren Spalten stehen. Genau das ist der Unterschied
  zwischen den beiden Abschnitten, und der Bogen sagt es selbst: der obere druckt
  keine Spalten, der untere vier. Die **Rollenverbesserungen** fragen, welche der
  fünf einer Rolle — Kästchen, deren Beschriftungen aus der gewählten Rolle
  fallen. Nur die Verbündeten unter *Rescue Captives* oder *Find the Prisoners*
  bleiben Freitext: sie kommen aus den eigenen Decks der Spieler.

  Bei MC40 ist es der Satz der sieben Marauder-Schurken, und die Form folgt
  wieder der Frage: *Besiegte Marauders* druckt drei **numerierte** Zeilen, also
  drei Auswahlfelder statt Kästchen über dem ganzen Satz — die Position ist Teil
  der Eintragung, wie bei MC27s Osborn Tech. Derselbe Schurke zweimal ist kein
  Eintrag, sondern ein Tippfehler, deshalb ist eine belegte Zeile bei den
  anderen abgeblendet. Dass es drei sind, sagen zwei unabhängige Lesungen: der
  Bogen druckt drei Zeilen, und Szenario 1 ist gewonnen, wenn drei der sieben
  Schurken besiegt sind.

  Bei MC16 ist es **der Markt**, und er ist der einzige Pool, dessen Regel über
  die Spieler hinweg gilt: „von jeder Marktkarte darf die Gruppe während einer
  Kampagne nur ein Exemplar verwenden“. Das Papier druckt dort eine leere
  Fläche, hier steht je Spieler eine **wachsende** Liste von Auswahlfeldern über
  den 28 gedruckten Marktkarten, gruppiert nach ihren Unit-Kosten von 1 bis 7 —
  und weil der Bogen diese Kosten kennt, rechnet er mit ihnen (siehe unten).
  Eine Karte, die irgendein Spieler gekauft hat, ist bei allen anderen
  abgeblendet; ein Spieler selbst darf beliebig viele halten. Dazu kommt eine
  zweite Sperre, die es sonst nirgends gibt: eine Karte, die **mehr kostet als
  die übrigen Units** des Spielers, steht rot und kursiv in seiner Liste und ist
  nicht wählbar. Gerechnet wird je **Zeile**, nicht je Spieler — eine Zeile, die
  schon eine Karte hält, bekommt deren Kosten hinzugerechnet, denn eine 4 gegen
  eine 6 zu tauschen kostet 2. Beide Sperren sind einseitig: die eigene Karte
  einer Zeile bleibt wählbar, der Leereintrag auch, und die verdienten Units
  sind nie gesperrt — ein überzogener Bogen aus einem Import friert also nicht
  fest. Ohne eingetragene Units wird gar nichts wegen des Preises gesperrt. Die vier
  **Galaktische-Artefakte-Nebenpläne** dagegen sind Kästchen über dem Satz,
  obwohl der Bogen vier **numerierte** Zeilen druckt: anders als bei MC27s
  Osborn Tech und MC40s Marauders trägt die Nummer hier nichts — das Set hat
  genau vier Nebenpläne, und Szenario 4 liest sie als Menge zurück, einen
  Spielaufbau-Effekt je notiertem Nebenplan. Freitext bleiben allein die
  **Karten in der Sammlung**: die Sammlung füllt sich mit dem, was die Spieler
  gerade auf der Hand hatten, und ist keine gedruckte Liste. Ihre Einträge
  lassen sich zwischen den Spielerspalten ziehen, weil Szenario 3 jeden Spieler
  genau seine eigenen notierten Karten aus dem Spiel entfernen lässt.

  Hinter jeder gewählten Marktkarte stehen ihre **Unit-Kosten** — außerhalb des
  Auswahlfelds, denn zugeklappt zeigt das nur den Namen, und ohne die Zahl
  daneben ließe sich der Kontostand oben nicht gegen die Karten prüfen, aus
  denen er fällt. Sichtbar ist nur die Ziffer, weil vier Spielerspalten für die
  Worte keinen Platz haben; die Worte bekommt der Screenreader.

  Alle 28 Marktkarten tragen einen deutschen Namen, und keiner davon kam aus
  einer maschinenlesbaren Quelle: marvelsdb führt für dieses Pack nur englische
  Kopien. Fünf sind auf den Kartenabbildungen des deutschen Regelhefts lesbar,
  die übrigen 23 stammen von den Karten selbst. MC16 ist deshalb das erste
  Modul **ohne ein einziges `de: null`** — wer die Konvention aus MC10 oder MC27
  kennt, findet hier weder die eine noch die andere Lesart, weil keine
  zutrifft.
* **Ein gedrucktes Feld, das gerechnet statt gefragt wird** (MC16) — und das
  einzige im ganzen Projekt. Der Bogen druckt „Übrige Units“, ein Feld für den
  Bleistift: man schreibt den Kontostand hinein und radiert ihn bei jedem Kauf
  wieder aus. Eingetragen werden hier stattdessen die **verdienten** Units, und
  „Übrige Units“ fällt daraus — verdient minus die Unit-Kosten der Marktkarten,
  die danebenstehen. Der Grund ist, dass der Bogen jede dieser Kosten ohnehin
  kennt: ein zweites Mal danach zu fragen hieße, den Leser rechnen zu lassen,
  was die Datei rechnen kann, und eine „übrige“ Zahl, die den Karten daneben
  still widerspricht, ist ein Fehler, den niemand sieht. Wer mehr ausgibt als er
  verdient hat, sieht die Zahl **rot**, statt bei null zu stoppen — Überziehen
  ist ein Fehler, auf den man zeigen will, und welches Ende davon falsch ist,
  kann der Bogen nicht wissen. Die Farbe ist dabei nie das einzige Signal: die
  Zeile trägt den Grund auch als Text. Eines sieht die Rechnung nicht, und das
  steht auf dem Bildschirm: auf Expertenstufe darf beim Spielaufbau der
  Szenarien 2 bis 5 jeder Spieler eine Unit fürs Heilen ausgeben, und das hält
  der Bogen nirgends fest.
* **Abgeleitete Beschriftungen** (MC32) — welche fünf Verbesserungen ein Spieler
  überhaupt sieht, entscheidet seine Rolle; ohne Rolle steht dort der Hinweis,
  erst eine zu wählen. Jeder Spieler muss eine andere Rolle nehmen, eine
  vergebene ist bei den anderen also abgeblendet. Ein Rollenwechsel **löscht
  nichts**: Eintragungen der alten Rolle bleiben gespeichert und werden nur
  nicht mehr als Kästchen gezeigt. Das ist kein Detail — beim Tausch zweier
  Rollen geht zwangsläufig einer der beiden kurz ohne Rolle durch, und ein
  Fehlklick im Auswahlfeld darf keine fünf Häkchen kosten. Gesagt wird darüber
  nichts, und gedruckt auch nicht: es ist Buchführung, kein Hinweis, den jemand
  braucht, und die Eintragungen stehen im JSON-Export und im Share-Link.
* **Was aus der Kampagne heraus ist, wird gesperrt** (MC32) — und zwar
  **einseitig**: ein bereits gesetztes Kästchen bleibt immer bedienbar, denn
  `normalize()` entscheidet einen Widerspruch nicht, also muss der Ausweg auf
  dem Bildschirm liegen. Ein importierter oder von Hand bearbeiteter Bogen darf
  nie festgefroren ankommen.
  * *Jubilee* — „in play“ und „removed from campaign“ eines Szenarios sind zwei
    Zustände eines Ergebnisses („im Spiel eintragen, **sonst** aus dem Logbuch
    entfernen“) und sperren sich gegenseitig, wie MC60s „Abgeschlossen“ und
    „Gescheitert“. Die Szenarien hängen außerdem aneinander: die Kästchen eines
    Szenarios sind erst offen, wenn das **vorige** „in play“ trägt — Szenario 3
    fragt nur nach ihr, weil der Sieg-Schritt von Szenario 2 sie ins Logbuch
    geschrieben hat und das Setup von Szenario 3 sie ins Spiel bringt.
    Szenario 2 hat nichts davor und ist immer offen. Und sobald sie entfernt
    ist, sind die Kästchen **aller späteren Szenarien** zu: sie kommt nicht
    zurück. Ein trotzdem vorhandener Widerspruch wird zusätzlich benannt — das
    noch offene Kästchen ist das, das korrigiert werden muss.
  * *Future Past* — eine Karte im Victory Display ist aus der Kampagne
    entfernt, also ist ihre ganze Zeile im Begegnungsdeck-Gitter durchgestrichen
    und zu. Hier zählt die Einseitigkeit am meisten: eine Karte kann in einem
    frühen Szenario im Begegnungsdeck gestanden haben und zwei Szenarien später
    im Victory Display landen, und dieser Abschnitt druckt keine Spalten, kann
    also nicht sagen, *wann* sie entfernt wurde. Die leeren Zellen zu schließen
    verhindert den nächsten falschen Eintrag; die gesetzten zu schließen würde
    eine richtige Eintragung für einen Fehler erklären.
  * *Kampagnen-Nebenpläne* (MC40) — jedes Szenario wählt einen Nebenplan, „der
    noch nicht gewählt wurde“, also ist ein in einer Zeile eingetragenes
    Szenario bei den übrigen abgeblendet. Und *Verdient?* ist zu, solange die
    Zeile kein Szenario trägt: verdient wird eine Umgebung, indem der **gewählte**
    Nebenplan besiegt wird, und ein nie gewählter war nie im Spiel. Auch das
    einseitig — verliert eine Zeile ihr Szenario, weil zwei dasselbe trugen,
    bleibt ihr Häkchen bedienbar, und der Widerspruch wird unter der Tabelle
    benannt. **Nicht** markiert wird eine Zeile mit Szenario ohne Häkchen: nach
    dem Regelheft ist dieser Nebenplan aus der Kampagne heraus, aber erst
    *nachdem* das Szenario gewonnen ist, und dieser Bogen hält keinen
    Fortschritt fest — er kann „noch nicht“ und „endgültig“ nicht
    auseinanderhalten und behauptet es deshalb auch nicht.
  * *Mission-Nebenpläne* (MC45) — eine Mission ist entweder besiegt oder nicht,
    also schließt ein gesetztes Häkchen das andere; beide streichen den
    Missionsnamen durch, weil die Regel ihn unabhängig vom Ergebnis streicht.
    Auch das einseitig: kommt ein Bogen aus einem Import, einer von Hand
    bearbeiteten Datei oder einem alten `#log=`-Link mit **beiden** Häkchen an,
    kürt `normalize()` keinen Sieger — beide bleiben bedienbar, und der
    Widerspruch wird unter der Tabelle benannt. Durchgestrichen und abgeblendet
    wird dabei nur der **Name**, nicht die Zeile: anders als bei MC32s entfernter
    Karte bleibt der Text der Ergebnisspalten gerade deshalb in Kraft, *weil* die
    Mission gespielt wurde, und ihn zu verblassen würde das Einzige verdecken,
    wofür die Zeile noch da ist.
* **Wo es nur um eine Anzahl geht, passiert nichts** (MC32) — wie viele
  Rollenverbesserungen die Kampagne vergeben hat, hängt an den
  Nebenplan-Kästchen, begrenzt aber nur eine **Anzahl** und keine bestimmte
  Karte. Gesperrt wird deshalb nichts: sonst wären genau die Kästchen zu, die
  beim Erreichen der Grenze zufällig leer waren, und ein frischer Bogen —
  Grenze 1 — käme sofort zu vier Fünfteln zu. Mitgezählt wird auch nicht: die
  Regel kennen die Spieler, das Papier prüft sie ebenfalls nicht, und eine
  ständig mitlaufende Zahl fängt an, wie eine Grenze auszusehen.
* **Ein bis vier Spieler** — Karten werden hinzugefügt, wenn jemand mitspielt, statt
  vier feste Plätze zu zeigen. Der gedruckte Bogen muss alle vier vorhalten; ein
  Bildschirm nicht.
* **Schurken auslosen** (MC60) — der Würfel neben einem leeren Schurken-Feld zieht einen der
  noch nicht zugeordneten Schurken. Steht schon einer im Feld, ist der Würfel gesperrt;
  ein Würfel überschreibt nie eine Wahl.
* **Karten auslosen** (MC27) — dieselbe Regel, zwei Formen, weil die Kampagne zwei
  Formen kennt. Der Würfel neben einer *Osborn-Tech*-Zelle zieht **eine** Karte und
  trägt sie ein, aus den Karten, die in keiner anderen Zelle stehen. Der Würfel neben
  dem *S.H.I.E.L.D.-Tech*-Feld eines Spielers teilt **drei** Verbesserungen aus, von
  denen der Spieler eine behält: die drei erscheinen unter dem Feld und werden mit
  einem Klick eingetragen. Die Auslosung selbst wird nicht gespeichert — sie ist keine
  Eintragung auf dem Bogen und steht nur bis zur Wahl. Beide Würfel sind genau dann
  bedienbar, wenn das Feld daneben es ist, und keiner überschreibt eine Wahl.
* **„Nächste Runde"** (MC60) — zieht zwei Szenarien, die noch im Spiel sind, und gibt jedem
  einen Fortschrittspunkt. Ist nur noch eines im Spiel, bekommt es beide.
* **Mehrere Durchläufe** parallel, mit Auswahl oben; die Kampagne wird beim Anlegen
  gewählt und bleibt danach fest. Die Auswahl gruppiert nach Kampagne — und zwar
  nach **jeder** umgesetzten Kampagne, auch einer, von der noch kein Bogen
  existiert; direkt unter jeder Überschrift steht `< Neue Kampagne starten >`.
  Das legt keinen Bogen an, sondern öffnet den Dialog „Neuer Bogen" mit dieser
  Kampagne schon angekreuzt. So ist jede Kampagne von hier aus zu beginnen, und
  nicht nur die, die man schon spielt. Wer die Zeile aus Versehen erwischt, bricht ab und hat nichts
  angerichtet; die Auswahl springt vorher schon auf den Bogen zurück, der
  wirklich offen ist.
* **Automatisch gespeichert** im Speicher des Browsers — kein Server, kein Konto,
  keine Übertragung irgendwohin. Der Bogen verlässt das Gerät nur, wenn man ihn
  exportiert oder teilt.
* **Deck von MarvelCDB verknüpfen**: ins Identitätsfeld darf statt eines
  Heldennamens auch eine Deck-Kennung (`1213577`) oder der ganze Link. Der Bogen
  merkt sich die Kennung, zeigt darunter einen Link auf das Deck und trägt den
  Helden ein, den er dort findet; das ⧉ daneben legt die Kennung in die
  Zwischenablage. Das ist der **einzige** Netzwerkzugriff der App, und es geht
  dabei die Deck-Kennung an marvelcdb.com, sonst nichts —
  insbesondere nichts vom Bogen. Ohne Netz, bei einem privaten Deck oder einer
  falschen Kennung bleibt der Link trotzdem stehen; den Namen trägt man dann
  selbst ein, nachdem man die Verknüpfung gelöst hat.
* **Export / Import** als JSON, und **Link teilen**: der komplette Bogen steckt
  komprimiert in der Adresse. Der Teilen-Knopf steht oben rechts in der Leiste und
  nicht im Menü — er ist die eine Handlung, die man mitten im Spiel braucht, und
  es gibt ihn deshalb genau einmal. Was er tut, hängt am Gerät: auf einem Zeigegerät
  landet der Link in der Zwischenablage, auf einem Touchgerät öffnet er das
  System-Teilen; der Knopf trägt das übliche Teilen-Zeichen, drei Punkte mit
  zwei Verbindungslinien. Es ist das einzige Inline-SVG im Projekt, und zwar aus
  demselben Grund, aus dem alles andere hier CSS ist: Halbtonraster und
  Schraffur sind Texturen und dürfen ungefähr sein, dieses Zeichen ist eine
  Figur und muss stimmen. Gezeichnet statt aus einem Icon-Satz genommen, weil es
  *nur* seine Geometrie ist — Kreise mit r=3 auf dem 24er-Raster und zwei Balken
  zwischen ihren Rändern —, und eine lizenzierte Kopie brächte
  Nennungspflicht und ein Fremdasset für vier Zeilen Rechnung. Entschieden wird
  das am **Zeiger**
  (`(hover: none) and (pointer: coarse)`), nicht an der Kennung des Browsers:
  `navigator.share` gibt es auch auf dem Desktop, wo ein Teilen-Dialog die falsche
  Antwort ist. Wird der Dialog abgebrochen, passiert nichts — abbrechen ist eine
  Entscheidung und kein Fehler; scheitert er dagegen, übernimmt die Zwischenablage,
  und ohne Zwischenablage steht der Link zum Herauskopieren im Dialog.
* **Druckansicht** als reine Textfassung in Schwarzweiß, damit nichts abgeschnitten wird.
* **Deutsch und Englisch**, umschaltbar und gespeichert — die Sprache lässt sich
  auch über die Adresse vorgeben (`…/de/`, `…/en/`).
* **Design wie das System, hell oder dunkel**: eine Zeile im Menü schaltet durch die
  drei Stufen. „Wie das System“ ist die Vorgabe und wechselt mit dem Gerät, auf dem
  Handy also abends ins Dunkle. Der erste Tipp wechselt immer sichtbar; nur der
  Schritt zurück auf „wie das System“ kann gleich aussehen, solange das System
  dasselbe zeigt. Eine früher gespeicherte feste Wahl bleibt und ist zwei Tipps von
  „wie das System“ entfernt.
* Läuft auch offline und direkt von der Festplatte (`file://`) — bis auf das
  Nachschlagen eines verknüpften Decks, das ohne Netz einfach nichts findet und
  sonst nichts ändert.
* **Als App installierbar**, etwa auf einem Android-Handy: eigenes Symbol auf dem
  Startbildschirm, eigenes Fenster ohne Adressleiste, und der Start klappt auch
  ohne Netz. „Als App installieren“ steht im Menü ganz unten, und bietet der
  Browser die Installation an, zusätzlich unten im Footer als „📲 Als App
  installieren“. Siehe [Als App installieren](#als-app-installieren).
* **Neuigkeiten nach einem Update**: wer die App schon benutzt hat, bekommt beim
  ersten Start nach einem Update einmal das Fenster „Neu im Logbuch“ mit allem, was
  seit seinem letzten Besuch dazugekommen ist; im Menü öffnet „Neuigkeiten“ die
  ganze Liste jederzeit wieder. Siehe [Neuigkeiten](#neuigkeiten).
* **Eine Versionsnummer** im Footer und am Ende der Hilfe, und in jedem exportierten
  Bogen. Siehe [Versionsnummer](#versionsnummer).

### Fortschritt, „1“, „2“, „Gescheitert“

Auf dem Bogen sehen die drei Kästchen wie drei einzelne Häkchen aus, sind aber
**ein Zähler**: Jede Runde werden zwei Szenarien gezogen, die weder abgeschlossen
noch gescheitert sind, und beide bekommen einen Fortschrittspunkt — der dritte Punkt
bedeutet, dass das Szenario gescheitert ist. In der App setzt ein Klick den Zähler auf
dieses Kästchen; ein Klick auf das oberste gefüllte Kästchen nimmt einen Punkt zurück,
so kommt man auch wieder auf null. Gespeichert wird deshalb nur `progress: 0..3`;
„gescheitert“ ist daraus abgeleitet und kein eigenes Feld.

„Nächste Runde" im Kopf der Szenarien-Tafel macht genau das, was die Regel beschreibt:
Es **zieht** zwei der noch im Spiel befindlichen Szenarien — zufällig, nicht die obersten
zwei — und erhöht deren Zähler um eins. Bleibt nur noch eines übrig, erhält es beide
Punkte, denn die Runde findet ohnehin statt. Anschließend nennt eine Meldung die
gezogenen Szenarien, sonst wäre eine Änderung an zwei Zeilen nur zu sehen, wenn man
schon weiß, wo man hinschauen muss. Abgeschlossene und gescheiterte Szenarien sind aus
dem Spiel und werden nie angefasst; ist keines mehr im Spiel, ist der Knopf gesperrt.

**„Abgeschlossen“ und „Gescheitert“ schließen sich aus** und sperren einander:
Ein Haken bei „Abgeschlossen“ friert den Fortschritt ein — die gesetzten Kästchen
bleiben sichtbar, sind aber nicht mehr bedienbar. Umgekehrt sperrt ein gescheitertes
Szenario den Abgeschlossen-Haken. Wer es doch ändern will, nimmt zuerst das jeweils
andere zurück; ein Tooltip sagt das an den gesperrten Kästchen auch.

Ein Szenario, das durch ist — abgeschlossen oder gescheitert —, stellt sein
Schurken-Feld dunkler dar, damit die Zeilen, die noch laufen, hervorstechen.

Die Sperre gilt nur, **solange die Zeile widerspruchsfrei ist**. Ein importierter oder
handeditierter Bogen kann beides gesetzt haben — dann blieben beide Bedienelemente
gesperrt und die Zeile wäre nicht mehr zu reparieren. In diesem Fall bleiben deshalb
beide bedienbar, bis eines geklärt ist. `normalize()` wählt bewusst keinen Gewinner:
welche der beiden Angaben gemeint war, ist nicht zu erraten.

### Spieler

„+ Spieler" legt eine weitere Karte an, bis vier erreicht sind; das × an einer Karte
entfernt sie wieder. Die letzte Karte bleibt stehen — ein Bogen ohne Spieler hat keine
Bedeutung. Steht auf einer Karte etwas, wird vor dem Entfernen gefragt. Danach werden
die verbleibenden Karten neu durchnummeriert.

Das Identitätsfeld ist Freitext mit Vorschlagsliste aus `heroes.js`; passt der Name auf
einen bekannten Helden, erscheint daneben dessen aufgedruckter Startwert als Erinnerung.

Die Vorschlagsliste ist eine **eigene**, nicht die des Browsers (`<datalist>`): deren
Pfeil filtert nach dem, was im Feld steht, und bot bei eingetragenem „Daredevil“ nur
Daredevil an — wer einen anderen Helden wollte, musste den Namen erst löschen. Hier
zeigt der Pfeil immer **alle** Helden, ebenso ↓ und Alt+↓ im Feld; der eingetragene ist
fett und die Markierung beginnt bei ihm. Gefiltert wird nur nach dem, was **getippt**
wird, ohne Rücksicht auf Groß- und Kleinschreibung oder Akzente. Wer ins Feld wechselt,
findet den Namen markiert, und der erste Buchstabe ersetzt ihn; ein Klick in ein Feld,
in dem man schon ist, setzt den Cursor wie gewohnt. Ein Druck auf den Pfeil oder in die
Liste nimmt dem Feld den Fokus nicht — auf dem Handy schöbe sich sonst die Tastatur über
die Liste, die man gerade geöffnet hat. Die Namen selbst liefert weiterhin die
`<datalist>`, die jedes Modul anlegt; nur zeichnet sie nicht mehr der Browser.

Dasselbe Feld nimmt auch ein **Deck von MarvelCDB** an — die Kennung allein
(`1213577`) oder den ganzen Link, wie ihn die Seite herausgibt. Erkannt wird
beides beim Verlassen des Feldes, nicht bei jedem Tastendruck; sonst löste jede
Zwischenstufe einer getippten Zahl eine Anfrage aus. Gespeichert wird nur die
**Kennung**, nie die eingefügte Adresse: der Link wird immer aus ihr gebaut,
damit weder eine importierte Datei noch ein geteilter Link ein fremdes Ziel in
den Bogen tragen kann. Darunter erscheint ein Chip, der das Deck in einem neuen
Tab öffnet, mit zwei Knöpfen daneben: dem ⧉, das die Kennung in die
Zwischenablage legt, und dem ×, das nur die Verknüpfung löst und den
Heldennamen stehen lässt.

Kopiert wird die **Kennung**, nicht die Adresse — die steht schon als Link
daneben, und die Kennung ist das, was dieses Feld auf dem nächsten Bogen und die
Suche auf MarvelCDB annehmen. Beide sind dieselbe Pill wie der Würfelknopf und
trennen sich erst beim Überfahren: das ⧉ leuchtet im Akzent, das × in der
Warnfarbe. Eine Kennung zu kopieren kostet nichts und macht sich dadurch
rückgängig, dass man sie nicht einfügt; eine Verknüpfung zu lösen nicht. Ist
keine Zwischenablage erreichbar — keine Berechtigung, oder ein Kontext, dem der
Browser nicht traut —, wird die Kennung zum Kopieren von Hand angeboten, wie es
der Teilen-Knopf mit seinem Link auch tut; beide gehen inzwischen durch
denselben Helfer `W.copyText()`.

**Solange ein Deck verknüpft ist, ist das Feld gesperrt** und die Vorschlagsliste
samt Pfeil weg: der Held kommt aus dem Deck, und ein daneben getippter Name würde dem
Link direkt darunter widersprechen — der Bogen behauptete dann zwei Helden auf
einmal. Gesperrt heißt `readonly`, nicht `disabled`: der Wert bleibt markierbar,
kopierbar und für Vorlesewerkzeuge lesbar. Wer trotzdem tippt, bekommt einen
Hinweis statt verschluckter Tasten. Die Sperre gilt **auch dann, wenn der
Nachschlag gescheitert ist** — ein Feld, das nur nach einem Fehlschlag
bearbeitbar wäre, ließe niemanden mehr ansehen, woher ein Name stammt. Der Weg
zurück ist immer derselbe: das ×.

Der Nachschlag ist **freiwillig und folgenlos, wenn er scheitert**: die Kennung
und ihr Link bleiben, das Namensfeld behält, was darin stand, und ein Hinweis
sagt, dass das Deck nicht zu lesen war — und das Feld bleibt auch dann
gesperrt, siehe unten. Ein Deck, das nicht abrufbar ist, ist schließlich immer
noch ein Deck. Gelingt er, trägt er den Heldennamen in der
Sprache der Oberfläche ein, und der Lebenspunkte-Hinweis folgt ihm — das ist der
eigentliche Gewinn gegenüber dem bloßen Link.

Das Spielerraster richtet sich nach der **Spielerzahl**, nicht nach der freien Breite:
vier Spieler stehen in einer Reihe, solange dafür Platz ist, und darunter als 2 + 2 —
nie als 3 + 1. (`auto-fit` entscheidet nach der Breite und bricht dann um; genau daher
kam das 3 + 1.)

### Erledigt-Markierung

Eine Tilde `~` am Anfang eines Listeneintrags streicht ihn durch, ohne ihn zu löschen.
Beim Hineinklicken erscheint der Rohtext wieder.

### Sprache über die Adresse

Wer einen Link weitergibt, kann die Sprache mitgeben:

| Adresse | Wirkung |
|---|---|
| `…/marvel_champions_campaign_log/de/` | öffnet auf Deutsch |
| `…/marvel_champions_campaign_log/en/` | öffnet auf Englisch |
| `…/index.html?lang=de` (bzw. `en`) | dasselbe, ohne den Umweg über das Verzeichnis |

`?lang=` gilt als **ausdrückliche Wahl**: sie schlägt eine gespeicherte Einstellung und
wird selbst gespeichert — der nächste Besuch ohne Parameter bleibt also dabei. Ein
unbekannter Wert (`?lang=fr`) wird ignoriert und lässt die gespeicherte Sprache in Ruhe;
ein Tippfehler im Link soll sie nicht überschreiben. Beim Übernehmen wird nur der
Sprach-Schlüssel geschrieben, nicht der ganze Speicher: einem Link zu folgen ist keine
Änderung an einem Bogen, und ein voller `saveStorage()` beim Start würde jeden Bogen in
migrierter Form zurückschreiben (siehe [Alte Bögen](#alte-bögen)).

`de/` und `en/` sind **echte Verzeichnisse mit je einer `index.html`** — GitHub Pages
kennt keine Rewrites, ein Pfad ohne Datei dahinter ist ein 404. Die beiden Dateien
enthalten keine Kopie der App, sondern nur die Weiterleitung auf `../index.html?lang=…`;
der Seitenrahmen bleibt an einer Stelle. `test/lint.js` prüft das mit: sobald in einem
der Stubs ein `<script src>` oder ein Stylesheet auftaucht, schlägt die Prüfung fehl.

Das Ziel nennt `index.html` ausdrücklich, damit es auch über `file://` funktioniert —
dort ist eine Verzeichnisadresse ein Listing, keine Seite. `location.replace` nimmt ein
angehängtes `#log=…` mit und hinterlässt keinen zusätzlichen Schritt im Verlauf.

Am Pfad hängt nur die Sprache, nicht die Daten: `localStorage` gehört zum **Origin**,
nicht zum Verzeichnis — ein Bogen, der unter `/en/` angelegt wurde, ist unter `/`
derselbe. Der Share-Link trägt die Sprache umgekehrt nicht mit: er transportiert einen
Bogen, keine Ansicht, und der Empfänger bleibt bei seiner eigenen Sprache.

### Als App installieren

Die Seite ist eine installierbare Web-App. In Chrome für Android erscheint unten im
Footer der Chip **„📲 Als App installieren“**, sobald der Browser die Installation
anbietet; alternativ Menü ⋮ → „App installieren“ (bzw. „Zum Startbildschirm
hinzufügen“). Auf dem iPhone geht es in Safari über Teilen → „Zum Home-Bildschirm“;
dort öffnet der Chip stattdessen die Hilfe an der Stelle, die das erklärt.

Im Menü der App steht „Als App installieren“ zusätzlich in einer eigenen Gruppe ganz
unten, und zwar nach einer anderen Regel als der Chip. Der Chip erscheint nur, wenn
der Browser selbst die Installation anbietet — er ist für die, die gar nicht wissen,
dass es das gibt, und darf nichts versprechen, was der Browser dann verweigert. Der
Menüeintrag ist für die, die danach suchen: er steht überall, wo eine Installation
überhaupt möglich ist (über http(s), nicht in der installierten App selbst). Mit
einem Angebot des Browsers öffnet er dessen Dialog, ohne eines die Hilfe an der
Stelle mit den Wegen von Hand. So kommt auch an die Installation, wer in Firefox, in
Safari am Mac oder nach einem abgelehnten Angebot unterwegs ist, wo der Chip fehlt.

* **Ob die Bögen mitkommen, hängt vom Gerät ab.** Auf Android und mit Chrome oder
  Edge am Computer teilt sich die App den Speicher mit dem Browser, aus dem sie
  installiert wurde — wer bisher dort gespielt hat, findet in der App alles wieder.
  Auf iPhone und iPad dagegen beginnt eine App vom Home-Bildschirm **leer**, getrennt
  von Safari, und ein anderer Browser hat auf jedem Gerät ohnehin seinen eigenen
  Speicher. Dorthin kommen die Bögen über Export und Import oder den Share-Link; die
  Hilfe sagt das an der Stelle, an die der Chip auf dem iPhone führt. Android bietet
  die installierte App außerdem für Links auf ihre Adresse an, ein geteilter
  `#log=`-Link aus dem Gruppenchat kann sich also direkt in ihr öffnen.
* **Installiert wird die Adresse, nicht die Seite.** Eine App von
  `tombuzi.github.io/…` bleibt dort. Zieht die App einmal auf eine andere Adresse um,
  wird sie dort neu installiert — und die Bögen ziehen auf dem Weg um, den der Umzug
  ohnehin braucht.
* **Online ändert sich nichts, offline startet die zuletzt geladene Fassung.** Der
  Service Worker (`sw.js`) fragt bei jeder Anfrage zuerst den Server und liest nur
  dann aus seinem Speicher, wenn der nicht erreichbar ist. Deshalb hängt am Worker
  keine Versionsnummer, ohne die er veraltet ausliefern würde, und es gibt keine App,
  die halb alt und halb neu ist. Die [Versionsnummer](#versionsnummer) der App liest
  er nie; sie ist ein Etikett für Menschen.
* **Was er vorab speichert, leitet er ab.** Beim Installieren liest der Worker
  `index.html` und `styles.css` und holt sich daraus jedes Skript, das Stylesheet,
  Manifest, Symbole und Schriften. Ein neues Kampagnenmodul muss also nirgends
  zusätzlich eingetragen werden; `test/lint.js` führt genau diese Ableitung gegen die
  echten Dateien aus.
* **Nur aus dem eigenen Fenster, nur über http(s).** Über `file://` und eingebettet in
  einem iframe registriert `pwa.js` nichts — die App ist dann genau, was sie ohne all
  das war. Der Browser-Selbsttest läuft im iframe und damit ohne Worker; den Worker
  selbst prüft der Fall `offline`, der den Testserver mitten im Lauf abschaltet.
* **Die Statusleiste trägt die Farbe des Bogens.** `<meta name="theme-color">` folgt
  dem oberen Ende der Topbar (`--panel-1`) — je Kampagne, hell und dunkel.

Das Symbol ist eine eigene Zeichnung (Klemmbrett mit Bogen, zwei Kästchen angehakt) in
den Grundfarben der App, ohne Verlagslogo. Die Klemme ist zugleich das Namensschild:
sie trägt „MC“ in der Schrift der Überschriften (Exo 2 ExtraBold Italic), gelb wie die
Haken. Quelle ist `icons/icon.svg`; die PNGs
erzeugt `python tools/render-icons.py` daraus — kein Build-Schritt, die PNGs liegen im
Repo, das Skript macht sie nur reproduzierbar.

### Versionsnummer

Die App hat eine Versionsnummer im Stil `MAJOR.MINOR.PATCH`, gezählt ab **1.0.0**
am 13. Dezember 2026. Sie steht in `version.js` und sonst nirgends; zu sehen ist sie
im Footer, am Ende der Hilfe und neben jedem Eintrag im Fenster „Neu im Logbuch“.
Ein exportierter Bogen nennt als erstes Feld die Version, die ihn geschrieben hat
(`appVersion`) — eine Fehlermeldung mit Datei bringt ihre Version also gleich mit.

* **Welche Stelle steigt.** PATCH für eine Korrektur: was falsch war, ist richtig,
  zu lernen gibt es nichts. MINOR für Neues: eine Kampagne, eine Funktion, ein Feld.
  MAJOR für das, was eine ältere Fassung nicht mehr mitgehen kann: eine neue Hülle der
  Bögen (`SCHEMA_VERSION` in `core.js`) oder ein Umzug der App an eine andere Adresse.
* **Vergessen fällt auf.** `test/lint.js` vergleicht die Dateien, aus denen die App
  besteht, mit `origin/main`: unterscheiden sie sich, muss die Version darüber liegen.
  Läuft die Prüfung vor dem Merge, scheitert sie genau dann, wenn das Hochzählen
  vergessen wurde. Ohne `origin/main` (ein Download, CI auf einem Branch) sagt sie,
  dass sie nichts zu vergleichen hat; `VERSION_BASE` nennt einen anderen Stand.
* **Ein Etikett, kein Cache-Schlüssel.** `sw.js` fragt weiter immer zuerst das Netz und
  liest die Nummer nie. Eine vergessene Nummer zeigt also ein veraltetes Etikett und
  richtet sonst nichts an — anders als die Versionsnummer eines Cache-first-Workers,
  deren Vergessen die App halb alt und halb neu macht.
* **Nur in der Datei, nicht im Bogen.** Beim Import baut `normalizeLog()` die Hülle
  neu und lässt `appVersion` fallen, so wie es jede Fassung von vor der Nummer tut.
  Gespeichert und im Share-Link landet es deshalb nie; nur ein Bogen, den diese
  Fassung nicht lesen kann, behält es, weil die Quarantäne eine Datei Byte für Byte
  aufbewahrt.

### Neuigkeiten

Was sich mit einem Update ändert, steht in `news.js`: ein Eintrag je Update, der
neueste zuerst, jeder mit der Version, mit der er kam, dem Tag, an dem sie live ging,
und denselben Punkten auf Deutsch und Englisch. Wer die App schon benutzt hat, sieht
beim nächsten Start einmal das Fenster „Neu im Logbuch“ mit allen Einträgen seit
seinem letzten Besuch, jeden unter seiner Version und seinem Datum.

* **Gemerkt wird die Version.** Der Browser merkt sich die neueste Version, deren
  Eintrag er gezeigt hat (`mcclog:newsSeen`). Eine Version ohne Eintrag zeigt nichts —
  nicht jede Korrektur ist eine Neuigkeit.
* **Gezeigt heißt gesehen.** Vermerkt wird beim Öffnen, nicht beim Schließen: wer die
  Seite mit offenem Fenster zumacht, bekommt es nicht wieder und wieder.
* **Aus dem Menü alles.** „Neuigkeiten“ im Menü öffnet das Fenster mit jedem Eintrag
  in `news.js`, gelesen oder nicht. Den Vermerk zieht das nie zurück: geschrieben wird
  er nur, wenn der neueste Eintrag darüber liegt.
* **Ein erster Besuch bekommt nichts.** Für ihn ist alles neu, und der
  Kampagnen-Dialog stellt gerade die eine Frage, auf die es ankommt. Vermerkt wird er
  trotzdem, damit das nächste Update für ihn eine Neuigkeit ist und die alten es nie
  werden. Als wiederkehrend gilt, wer vor dem Besuch Bögen gespeichert hatte — ein
  Share-Link in einen leeren Browser ist also noch ein erster Besuch.
* **Eins nach dem anderen.** Steht der Kampagnen-Dialog offen, wartet die Neuigkeit
  auf den nächsten Start; die Erinnerung an den Export wartet, bis das Fenster zu ist —
  ein Hinweis unter dem Schleier eines Dialogs wird nicht gelesen.
* **Verglichen wird die Version, nicht die Position — und als Zahl.** Die installierte
  App startet ohne Netz mit den Dateien von gestern, während der Browser daneben schon
  einen neueren Eintrag gezeigt hat; sie kennt diesen nicht und zeigt dann eben
  nichts, statt alles noch einmal. Und „1.10.0“ liegt über „1.9.0“, was ein
  Textvergleich falsch herum sähe; `version.js` vergleicht deshalb Zahl für Zahl, für
  `core.js` und `lint.js` gleichermaßen. Ein Vermerk, der gar keine Version ist,
  zählt als keiner.

`test/lint.js` prüft die Reihenfolge, die Formate, dass kein Eintrag eine Version
ankündigt, die es noch nicht gibt, und dass beide Sprachen gleich viele Punkte haben;
die Browser-Fälle `news` und `version` die Abläufe oben.

---

## Speicherkonzept

Alles liegt in `localStorage` dieses Browsers, unter sechs Schlüsseln:

| Schlüssel | Inhalt |
|---|---|
| `mcclog:logs` | alle Bögen, `{ [id]: Bogen }` |
| `mcclog:activeId` | welcher Bogen gerade offen ist |
| `mcclog:lang` | `de` oder `en` |
| `mcclog:theme` | `light`, `dark` oder nicht gesetzt (System folgen) |
| `mcclog:exported` | wann welcher Bogen auf **diesem Gerät** zuletzt exportiert wurde |
| `mcclog:newsSeen` | bis zu welcher Version dieser Browser die Neuigkeiten aus `news.js` gezeigt hat |

Der Browser-Speicher ist **kein Langzeitarchiv**: Browser räumen ihn unter Platzmangel
auf, und iOS-Safari leert ihn nach sieben Tagen ohne Besuch — genau der Rhythmus einer
Kampagne, die man alle paar Wochen weiterspielt. Die App bittet um dauerhaften Speicher
(`navigator.storage.persist()`) und erinnert nach 14 Tagen an eine Sicherung, aber die
verlässliche Kopie ist der JSON-Export.

Über http(s) kommt der Speicher des Service Workers dazu (`mcclog-shell` im Cache
Storage). Er hält nur die **Dateien der App**, nie einen Bogen: die Bögen liegen
ausschließlich in `localStorage`.

### Alte Bögen

Jede Kampagne versioniert ihr eigenes State-Shape (`stateVersion`) und bringt bei
Bedarf ein `migrate()` mit. Fear No Evil steht bei **3**:

* **1 → 2** — Version 1 hatte immer genau vier Spielereinträge, Version 2 nur die
  Spieler, die es gibt. Beim Öffnen eines alten Bogens werden die leeren Plätze am
  Ende weggelassen — mindestens einer bleibt —, während eine Lücke zwischen zwei
  gefüllten Karten erhalten bleibt, damit sich die Nummerierung der Spieler, die auf
  dem Bogen *sind*, nicht unter ihnen verschiebt.
* **2 → 3** — dazugekommen ist der Haken für die Expertenstufe. Zu tun ist dabei
  nichts: ein Bogen, der ihn nicht erwähnt, ist ein Standardbogen, und genau das
  liest `normalize()` aus einem fehlenden Feld. Eine neue Version ist es trotzdem,
  weil ein Build von vor dem Feld es beim nächsten Speichern wegwerfen würde.

Migriert wird beim **Lesen**, geschrieben erst bei der nächsten echten Änderung. Ein
Besuch, der nichts ändert, lässt den gespeicherten Bogen also unangetastet — womit ein
älterer Build auf einem anderen Gerät ihn weiter lesen kann, bis sich wirklich etwas
ändert.

### Bögen, die diese Version nicht lesen kann

Ein Bogen aus einer neueren Version der App, aus einer unbekannten Kampagne oder mit
einer neueren Fassung eines Bogens wird **nicht** angefasst: er bleibt Byte für Byte
liegen, wird in der Auswahl mit `⚠` markiert und zeigt statt des Bogens einen Hinweis.
Wechseln, Löschen, Exportieren und Teilen funktionieren weiter. Normalisieren würde die
unbekannten Felder wegwerfen und der Schaden würde über Export und Share-Link auf das
Gerät weiterwandern, das den Bogen noch richtig lesen kann. Dasselbe gilt beim Import:
eine plausible, aber hier nicht darstellbare Datei wird verbatim gespeichert statt
abgelehnt — sie ist womöglich die einzige Kopie.

---

## Aufbau

Kein Build-Schritt, keine Abhängigkeiten, keine ES-Module — deshalb läuft die Seite
auch über `file://` und direkt aus dem Repo-Root über GitHub Pages.

| Datei | Aufgabe |
|---|---|
| `index.html` | Rahmen: Topbar, Menü, Dialoge, Hinweisbereich, Druckcontainer. Enthält kein Markup einer bestimmten Kampagne. |
| `de/index.html`, `en/index.html` | die Adressen `…/de/` und `…/en/`: keine Kopie der App, nur eine Weiterleitung auf `../index.html?lang=…` |
| `styles.css` | Design-Tokens (hell / dunkel / Druck), Comic-Optik, Tabelle samt Schmalvariante, Listen, Menü, Dialoge |
| `core.js` | Speichern, mehrere Bögen, Quarantäne, Export/Import, Share-Link, Druck, Sprache, Theme, Kampagnen-Registry |
| `widgets.js` | wiederverwendbare Bausteine: Checkbox, Zahlenfeld, Textfeld, Identitätsfeld mit Deck-Verknüpfung, Auswahl mit Ausschluss, Fortschrittszähler, Icon-Button, String-Liste mit Drag&Drop — jeweils mit optionalem gesperrten Zustand; dazu `copyText()`, die Zwischenablage-Anbindung der ganzen App |
| `i18n.js` | `window.I18N = { de, en }` — nur Strings des Rahmens |
| `news.js` | `window.NEWS`: was sich mit welcher Version geändert hat, neuester Eintrag zuerst, für das Fenster „Neu im Logbuch“ |
| `version.js` | `window.VERSION`: die Versionsnummer der App und der Vergleich zweier Versionen |
| `heroes.js` | 72 Helden (Name, Lebenspunkte) als Vorschlagsliste für die Identitätsfelder |
| `pwa.js` | die installierbare App: registriert den Service Worker, zeigt den Installations-Chip im Footer, färbt die Statusleiste nach dem Bogen |
| `sw.js` | der Service Worker: erst das Netz, der eigene Speicher nur ohne Netz; die Liste fürs Vorab-Speichern wird aus `index.html` und `styles.css` abgeleitet |
| `manifest.webmanifest` | Name, Start-Adresse, Farben und Symbole der installierten App |
| `icons/` | `icon.svg` (Quelle und Favicon) und die daraus gerenderten PNGs |
| `tools/render-icons.py` | rendert die PNGs aus `icons/icon.svg` — einmalig nach einer Änderung am Symbol, kein Build-Schritt |
| `marvelcdb.js` | Deck-Verweise von MarvelCDB: Kennung erkennen, Link bauen, Helden nachschlagen — der einzige Netzwerkzugriff der App |
| `campaigns/fear-no-evil.js` | die Kampagne MC60: eigenes Datenmodell, eigenes Rendering, eigene Strings |
| `campaigns/rise-of-red-skull.js` | die Kampagne MC10: feste Kartenpools mit ihren Eindeutigkeitsregeln und drei Szenariofelder; bewusst ohne Szenario-Tabelle |
| `campaigns/mad-titans-shadow.js` | die Kampagne MC21: Spieler und neun benannte Kästchen in vier Szenario-Abschnitten; das schlankeste Modul einer Verlagskampagne |
| `campaigns/sinister-motives.js` | die Kampagne MC27: die vier Kartensätze der Kampagne, drei Belohnungsfelder in der Spielerkarte und die Reputationsleiste, die Stufen *und* Felder freischaltet |
| `campaigns/mutant-genesis.js` | die Kampagne MC32: benannte Kästchen über fünf gedruckten Kartensätzen, ein Gitter aus Kartensatz × Szenario, und Beschriftungen, die aus der gewählten Rolle eines Spielers fallen |
| `campaigns/next-evolution.js` | die Kampagne MC40: drei numerierte Auswahlfelder aus einem gedruckten Schurkensatz, zwei freie Zahlen, und ein Gitter, dessen drei gedruckte Spalten nur gelesen werden |
| `campaigns/age-of-apocalypse.js` | die Kampagne MC45: eine Tabelle, deren zwei gedruckte Ergebnisspalten je ein Kästchen tragen, das das andere ausschließt und den Zeilennamen durchstreicht, dazu eine Überschrift über fünf benannten Kästchen |
| `campaigns/galaxys-most-wanted.js` | die Kampagne MC16: Units als Währung, gruppenweit eindeutige Marktkarten, Bezahlbarkeitssperre, abgeleitete Zeilen |
| `campaigns/mojomania.js` | die Kampagne MC39: der kleinste Verlagsbogen, und der erste, der auf der Rückseite eines Regelhefts steht |
| `campaigns/shadowland.js` | die Kampagne MC65: die Spielerblöcke von MC39, ein Gitter aus Spieler × Szenario, dessen Zeilen an den Spielern hängen, Schützlinge als Umschaltknöpfe, die sich selbst durchstreichen, und ein Strich, der aus einer Identität folgt, sperrt und nicht gespeichert wird |
| `campaigns/core-set-campaign.js` | die Kampagne MC01: nur Spieler, mit zwei numerierten Freitextzeilen je Spieler — der schlankeste Bogen und das schlankeste Datenmodell von allen, und der einzige Bogen, der nicht vom Herausgeber stammt |
| `campaigns/agents-of-shield.js` | die Kampagne MC50: eine Zählertabelle aus gedruckten Zeilen mal gedruckten Spalten, vier Szenariokästen, und ein Block aus 27 gedruckten Kombinationen, der nicht eingetragen, sondern aus neun Kästchen gerechnet wird — samt neun gezeichneten Symbolen, die ihren Kartennamen tragen |
| `test/lint.js` | Prüfungen ohne Browser: Wörterbücher, Kampagnendefinition, Datenmodell, Paketierung |
| `test/selftest.html`, `test/run-browser.js` | Selbsttest, der die echte Seite in einem iframe fernsteuert |
| `test/pwa-wait.html` | Hilfsseite des Falls `offline`: öffnet die App in einem eigenen Fenster und wartet, bis ihr Service Worker aktiv ist |
| `fonts/` | Exo 2 (OFL, selbst gehostet), `OFL.txt` daneben |
| `.github/workflows/ci.yml` | die Prüfungen bei jedem Push |
| `.github/workflows/preview.yml` | spiegelt einen `preview/<name>`-Branch nach `preview/<name>/` auf `main` |
| `preview/` | von Actions verwaltete Branch-Vorschauen — **nie von Hand anfassen** |

### Warum ein Modul pro Kampagne

Die Kampagnen von Marvel Champions unterscheiden sich mechanisch massiv — ein
gemeinsames, generisches Datenmodell für alle wäre erzwungen und würde beim nächsten
Sonderfall brechen. Geteilt wird deshalb nur die Infrastruktur; jede Kampagne bringt
ihr eigenes State-Shape und ihr eigenes Rendering mit.

`core.js` weiß über einen Bogen nur: *ist ein JSON-Objekt, gehört zu Kampagne X,
Version N.*

### Eine Kampagne hinzufügen

Hier steht der **Vertrag** eines Moduls. Der **Arbeitsweg** — Vorschau-Branch,
Farben aus dem Bogen-PDF messen, Testfälle, Merge nach `main` — steht in
[`CLAUDE.md`](CLAUDE.md), zusammen mit den Fallstricken, die dabei schon Zeit
gekostet haben.

1. `campaigns/<id>.js` anlegen und `window.registerCampaign({...})` aufrufen:

   ```js
   window.registerCampaign({
     id: "kurzname-der-kampagne",  // stabil, wandert in jeden Bogen
     code: "MC99",
     titleEn: "…", titleDe: "…",
     theme: "kk",               // -> <html data-campaign="kk">
     stateVersion: 1,
     emptyState: function () {…},           // DOM-frei
     normalize: function (raw) {…},         // DOM-frei, wirft nie
     migrate: function (raw, from) {…},     // ab stateVersion 2 Pflicht, DOM-frei
     render: function (root, ctx) {…},
     renderPrint: function (root, ctx) {…},
     i18n: { de: {…}, en: {…} },
     helpDe: ["…", "…"], helpEn: ["…", "…"],   // je Eintrag ein Absatz
   });
   ```

   In `helpDe`/`helpEn` steht **nur, was von diesem Bogen abhängt**: Sperren,
   abgeleitete Werte, Eindeutigkeitsregeln, Gitter, gegenseitige Ausschlüsse,
   Freischaltungen. Alles, was auf jedem Bogen gleich ist — Speichern, Spieler,
   Identität und Deck, Expertenmodus, Listen, Durchstreichen, Export, Druck —
   steht im Rahmen (`i18n.js`, Abschnitte `help*`) und gehört nicht ins Modul.
   Der Dialog zeigt zuerst den allgemeinen Teil und darunter diesen hier.

2. Das Skript in `index.html` **nach** `core.js` einhängen. Die Reihenfolge der
   Skripte ist die Reihenfolge in der Bogen-Auswahl und im Dialog „Neuer Bogen“.
3. `node test/lint.js` — die Definition, die Wörterbücher und die Idempotenz von
   `normalize()` werden dann automatisch mitgeprüft, ebenso, dass `index.html` das
   neue Skript wirklich lädt.
4. Für einen `[data-campaign]`-Skin einen Farbblock in `styles.css` ergänzen. Achtung:
   **vier** Blöcke, wie die Tokens darüber — ein einzelner `[data-campaign]`-Block ist
   spezifischer als das bloße `:root` in der Dark-Media-Query und würde im Dunkelmodus
   die helle Palette malen.
5. Dazu `--logo-fill`, `--logo-plate` und `--logo-shadow` in den *hellen* Block — und
   nur dorthin, siehe „Optik“ weiter unten. Sie kommen aus dem Kampagnen-Logo oben
   links auf dem Bogen, nicht aus der Bogenpalette, und `lint.js` verlangt sie: ohne
   sie erbt die neue Kampagne stumm die Basisfarben. Jedes dieser Logos ist gleich
   gebaut — Buchstaben, hart versetzt in einen Block einer zweiten Farbe, über einem
   Grund —, und die drei Tokens sind genau diese drei Rollen. Füllung gegen Plakette
   mindestens 4,5 — das prüft der Browser-Test je Kampagne. Der Schatten wird nicht
   auf Kontrast gemessen: er trennt über den Farbton.

Als Vorlagen dienen die vorhandenen Module, und sie sind bewusst
unterschiedlich: `campaigns/fear-no-evil.js` zeigt abgeleiteten Zustand, gegenseitige
Sperren, eine Auslosung und ein `migrate()`; `campaigns/rise-of-red-skull.js` ist das
schlanke Gegenstück — reine Eingabefelder, kein `migrate()`, keine erfundenen Felder;
`campaigns/mad-titans-shadow.js` ist das kürzeste — Spieler plus benannte Kästchen;
`campaigns/mojomania.js` ist der erste Fall ohne eigenen Bogen im Handel — er steht auf der
Rückseite des Regelhefts — und zeigt numerierte Freitextzeilen, deren Position die
Eintragung mitträgt, sowie eine Anzeigereihenfolge, die je Sprache dem eigenen Druck
folgt;
`campaigns/sinister-motives.js` zeigt feste Kartensätze in Zellgittern, in denen die
*Position* Teil der Eintragung ist, und einen abgeleiteten Zustand, der aus einer
einzigen Zahl fällt; `campaigns/mutant-genesis.js` zeigt Beschriftungen, die aus einer
Wahl abgeleitet werden, ein Gitter aus Kartensatz × Szenario, und die Grenze zwischen
einer Sperre und einem Hinweis; `campaigns/next-evolution.js` ist das
tabellenförmigste — eine Tabelle, deren Zeile durch eine gedruckte Karte bestimmt
ist und deren gedruckte Spalten nur gelesen werden, mit einer Auswahl über die
Zeilen hinweg und einem Feld, das erst mit dieser Auswahl aufgeht;
`campaigns/age-of-apocalypse.js` ist sehr schlank — zwei
Wahrheitswerte je gedruckter Zeile, die sich gegenseitig ausschließen und
gemeinsam die Zeile durchstreichen, und eine Wahrheitswert-Karte über einem
gedruckten Kartensatz; `campaigns/agents-of-shield.js` zeigt den umgekehrten
Fall zu MC40 — ein großer gedruckter Block, an dem **nichts** eingetragen wird,
weil er sich vollständig aus einer Handvoll Kästchen ergibt, dazu eine Tabelle
aus gedruckten Zeilen mal gedruckten Spalten und neun gezeichnete Symbole, die
ihre Bedeutung als Namen tragen; und `campaigns/core-set-campaign.js` ist der
Gegenpol dazu — Spieler und sonst nichts, also die Vorlage dafür, wie wenig ein
Modul enthalten darf, wenn der Bogen nicht mehr hergibt.

`ctx` liefert `{ state, lang, t(key, …args), save(), rerender(), toast(msg), w }`;
`w` ist die Widget-Sammlung aus `widgets.js`.

**Harte Regel:** `emptyState`, `normalize` und `migrate` dürfen das DOM nicht berühren —
weder beim Laden noch beim Aufruf. Nur dadurch kann `test/lint.js` sie kopflos
durchtesten, und genau dieser Test fängt die Fehler, die sonst erst als kaputter
Bogen auffallen.

---

## Lokal starten und prüfen

```bash
python -m http.server 8137          # dann http://127.0.0.1:8137/
node test/lint.js                   # Prüfungen ohne Browser
node test/run-browser.js            # Selbsttest im echten Browser (1067 Assertions)
node test/run-browser.js print      # nur ein Fall: basic | quarantine | share | lang |
                                    #   langpath | print | import | lock |
                                    #   lockconflict | random | randomspread |
                                    #   appearance | players | migrate | expert |
                                    #   round | roundlast | roundspread |
                                    #   rrs | rrsdialog | rrsprint | rrspools |
                                    #   rrsexpert | mts | mtsexpert | mtsprint |
                                    #   deck | help |
                                    #   sm | smrep | smexpert | smprint |
                                    #   mg | mgrole | mgexpert | mgprint |
                                    #   mojo | mojoexpert | mojoprint |
                                    #   ne | neschemes | neexpert | neprint |
                                    #   aoa | aoamissions | aoaexpert | aoaprint |
                                    #   gmw | gmwmarket | gmwunits | gmwexpert |
                                    #   gmwprint |
                                    #   aos | aosevidence | aosexpert | aosprint |
                                    #   csc | cscexpert | cscprint |
                                    #   sl | slexpert | slprint |
                                    #   pwa | offline |
                                    #   sharebtn
BROWSER_LANG=de-DE node test/run-browser.js   # unter einer anderen Browser-Sprache
```

`test/seed.html` legt einen ausgefüllten Beispielbogen an und springt in die App —
praktisch für Screenshots und für den Druckvergleich. `?c=mc10` nimmt den MC10-Bogen,
`?c=mc16` den MC16-Bogen, `?c=mc21` den MC21-Bogen, `?c=mc27` den MC27-Bogen,
`?c=mc32` den MC32-Bogen, `?c=mc39` den MC39-Bogen, `?c=mc40` den MC40-Bogen,
`?c=mc45` den MC45-Bogen, `?c=mc50` den MC50-Bogen, `?c=mc65` den MC65-Bogen und
`?c=mc01` den MC01-Bogen statt MC60, `?expert=0` stellt
den Bogen auf
Standardstufe, und `?theme=dark` nagelt das
Theme fest; letzteres braucht man, um zu prüfen, dass der Druck auch aus einer
Dark-Mode-Sitzung schwarz auf weiß bleibt.

`test/help-shot.html` macht dasselbe für den **Hilfedialog**: es legt einen Bogen an
und klickt den Menüpunkt, damit der Dialog sich headless fotografieren lässt. `?c=`
wählt die Kampagne wie oben, `&lang=` und `&theme=` gehen an die App durch, und
`&scroll=1` springt ans Ende — dort steht der kampagnenspezifische Teil, und der
Dialog ist länger als jedes sinnvolle Fenster.

Der Selbsttest sucht Edge oder Chrome selbst; mit `BROWSER=/pfad/zum/chrome` lässt sich
das überschreiben. Findet er keinen, bricht er mit Code 2 ab und sagt ausdrücklich,
dass **nicht** getestet wurde — ein Skip ist kein Erfolg.

Die Browser-Sprache ist auf `en-US` festgenagelt (`BROWSER_LANG` überschreibt das).
Das ist Absicht: ohne gespeicherte Präferenz leitet die App ihre Sprache aus
`navigator.language` ab, und Testfälle, die deutsche Wortlaute prüfen, hingen dadurch
an der Sprache des Rechners — auf einem deutschen Desktop grün, in CI rot. Die Fälle
setzen die App-Sprache jetzt selbst, und der Runner läuft absichtlich unter einer
nicht-deutschen Locale, damit dieselbe Annahme nicht wieder durchrutscht. Die
Auto-Erkennung selbst wird gegen `navigator.language` geprüft, nicht gegen eine
festverdrahtete Sprache.

CI (`.github/workflows/ci.yml`) fährt alle drei Schritte bei jedem Push auf `main`
und auf `preview/**`-Branches. Änderungen unter `preview/` auf `main` — also die
Spiegel-Commits der Vorschau — lösen sie nicht aus: keine der Prüfungen liest dort
etwas.

### Branch-Vorschau auf GitHub Pages

Ein Branch namens `preview/<name>` wird von `.github/workflows/preview.yml` bei jedem
Push nach `preview/<name>/` auf `main` gespiegelt und ist damit unter
`…/marvel_champions_campaign_log/preview/<name>/` erreichbar — dieselbe Seite,
derselbe Origin, der Betrieb im Root bleibt unberührt. Der Workflow committet
ausschließlich unterhalb von `preview/` und bricht ab, sobald er dabei einen Pfad
außerhalb anfassen würde.

Derselbe Origin ist Absicht: die gespeicherten Bögen und alte `#log=`-Links lassen
sich direkt gegen den Vorschau-Build testen. Einen alten Share-Link prüft man, indem
man alles ab dem `#` hinter die Vorschau-Adresse hängt — das Payload enthält keinen
Pfad und keine Sprache.

Das heißt aber auch: **die Vorschau schreibt in denselben `localStorage`.** Deshalb
vor dem Testen alle Bögen als JSON exportieren. Ein Bogen einer Kampagne, die es nur
in der Vorschau gibt, erscheint im Betrieb mit ⚠ als nicht lesbar — das ist die
Quarantäne und kein Fehler (siehe [Bögen, die diese Version nicht lesen
kann](#bögen-die-diese-version-nicht-lesen-kann)). In der Vorschau erzeugte
Share-Links nicht weitergeben: sie zeigen in ein Verzeichnis, das mit dem Branch
wieder verschwindet. Und wer eine Vorschau mit einem neuen Eintrag in `news.js`
öffnet, hat ihn danach auch im Betrieb schon gesehen — der Vermerk liegt im selben
Speicher.

Wird der Branch gelöscht — auch automatisch nach dem Merge —, räumt der Workflow das
Verzeichnis wieder ab.

---

## Gestaltung

Die Optik ist den offiziellen Bögen nachempfunden, aber ausschließlich mit
eigenen Mitteln: die Paletten wurden aus den PDFs gemessen, die Schrift ist **Exo 2**
(die Textschrift des Bogens, OFL-1.1, selbst gehostet in `fonts/`), und Halbtonraster,
Schraffur, Tuschekonturen und die harten Versatzschatten sind CSS-Gradienten und
Rahmen. Die Displayschrift des Bogens (Komika Title) ist nicht weiterverteilbar;
an ihrer Stelle steht Exo 2 ExtraBold Italic.

Farb-Tokens sind viermal deklariert: hell, `prefers-color-scheme: dark`, die
ausdrücklichen `[data-theme]`-Überschreibungen und noch einmal in `@media print`
(dort alles schwarz auf weiß). Vordergrundfarben, die auf einer *festen* Fläche
sitzen — Gelb, Warnrot, die Seitenfläche —, haben eigene `--on-*`-Tokens, weil das
Theme sonst hell und dunkel gegeneinander verdreht.

Drei Tokens sind davon ausgenommen, und zwar mit Absicht:
`--logo-fill`, `--logo-plate` und `--logo-shadow` stehen **einmal** je Kampagne. Sie
kommen nicht aus der Bogenpalette, sondern aus dem Kampagnen-Logo oben links auf
dem Bogen, und ein gedrucktes Logo wechselt die Farbe nicht, wenn das Licht
ausgeht — Füllung und Plakette sind ein in sich geschlossenes Paar, das seinen
Kontrast selbst trägt (4,50 im schlechtesten Fall, MC32). Eine Deklaration im
hellen `[data-campaign]`-Block gilt in allen vier Zuständen: die Dark-Media-Query
und die beiden `[data-theme]`-Blöcke treffen dasselbe `:root`, nennen diese drei
Namen aber nie, also bleibt der Wert stehen. Im Print-Reset fehlen sie ebenfalls
absichtlich — ihr einziger Verbraucher ist die Wortmarke in der Topbar, und die
ist im Druck `display: none`.

**Jede Kampagne bringt ihre eigene Palette mit**, gesetzt über
`[data-campaign]` am `<html>`: MC60 ist comic-orange auf Dunkelrot, MC10 salbeigrün
auf Tiefgrün mit Senfgelb, MC21 Indigo und Lavendel auf Rostorange mit Gold, MC27
Karminrot und Altrosa auf Violett mit Pink, MC32 Teal und Minze auf Tiefteal mit
Gold, MC39 Schiefer und Rosa mit Magenta, MC01 Mittelblau und Hellblau mit
Cyan, MC65 Marineblau und Grau mit Rot — jede aus dem Bogen der eigenen
Kampagne gemessen. Bei MC32 reichte die reine
Vektormessung nicht: die orange Comic-Schraffur seines Randes ist ein Rasterbild und
kommt in keiner Vektorfläche vor, sie lebt hier deshalb im Halbtonraster und in der
Schraffur — was sie auf dem Bogen auch ist. MC01 ist der Gegenfall: sein Bogen
ist ein Word-Dokument, die Messung also vollständig, dafür hat er gar kein
Seitenfeld — weißes Papier mit hellblauen Kästen. `--page` und `--bar` sind dort
aus den beiden Blautönen abgeleitet, die der Bogen als *Schrift* druckt, weil
eine weiße Seitenfläche die fast weißen Panels verschluckt hätte. Ein
solcher Skin muss dieselben **vier** Blöcke spiegeln. Ein einzelner
`[data-campaign]`-Block wäre spezifischer als das bloße `:root` in der
Dark-Media-Query und würde im Dunkelmodus die helle Palette malen; umgekehrt muss
der Print-Reset `[data-campaign][data-theme]` mitnennen, sonst druckt eine
Dark-Mode-Sitzung die Kampagnenfarben statt Schwarz auf Weiß. Und die vier Blöcke
müssen **vollständig** sein, nicht bloß die Unterschiede tragen: was im
Dark-Media-Block steht und im `[data-theme="light"]`-Block fehlt, behält für
jeden mit dunklem Desktop seinen dunklen Wert, auch wenn die App auf Hell steht.
`test/lint.js` prüft das je Kampagne.

Der Kampagnenname steht als **Wortmarke** in der Topbar — das größte Element der
Seite, in den Logofarben statt in der Bogenpalette. Die Buchstaben werfen ihren
gedruckten Versatzschatten in `--logo-shadow`: alle zehn Verlagslogos sind so
gebaut, und bei MC16 ist genau dieser Schatten das Lila, das die Marke ausmacht.
MC01 ist die Ausnahme und zeigt, dass die drei Rollen am gerenderten Logo
vergeben werden, nicht nach Schema: seine Wortmarke ist weiß mit **Aqua-Kontur**
auf blankem Papier, hat also gar keine Plakette. Gemessen wird die Kontur, und
sie wird der Schatten — die Rolle, die über den Farbton trennt und die den Ring
um die Plakette zieht, wo eine Kontur hingehört; die Plakette ist das dunkelste
Blau, das der Bogen druckt.

Die Plakette
umschließt nur den Text, wie das gedruckte Logo, und trägt zwei Ringe: den inneren
in `--logo-shadow`, der zum Logo gehört, und einen äußeren in `--panel-border`, der
es nicht tut. Der äußere ist trotzdem nötig, denn eine gemessene Plakette verliert
das Panel hinter sich in genau *einem* Theme immer — eine dunkle erreicht gegen
das dunkle Panel 1,0–1,3, eine weiße 1,0 gegen das weiße. Der App-Titel darüber
ist deshalb die kleine Zeile, und der Untertitel nennt nur noch den Produktcode.

Komponenten-CSS nennt nie eine Kampagnenfarbe, sondern nur die generischen Tokens.
`test/lint.js` kann das nicht prüfen, deshalb steht es hier: wer eine Farbe direkt
in eine Regel schreibt, macht sie für jede weitere Kampagne falsch. Die einzige
Ausnahme ist die Wortmarke: dort prüft `lint.js`, dass jede Kampagne ihre drei
`--logo-*`-Tokens selbst deklariert. Nicht aus Ordnungsliebe, sondern weil ein
Fehlen dort *unsichtbar* statt falsch wäre — die Kampagne erbt dann still die
Basispalette und malt MC60s Karminrot auf Weiß über ihren eigenen Bogen.

`color-scheme` ist pro Theme gesetzt, damit auch die Teile, die die Seite nicht selbst
malt — das aufgeklappte `<select>`, die Zahlen-Spinner, Scrollbalken — dem Theme folgen
statt der Systemeinstellung. Das Menü setzt seine Textfarbe ausdrücklich: das
UA-Stylesheet gibt `[popover]` ein eigenes `color: CanvasText`, das dem Theme **nicht**
folgt — im Dark Mode stand das Menü dadurch schwarz auf fast schwarz.

Der Fall `appearance` im Selbsttest rechnet Kontrastverhältnisse aus, statt sie auf
Screenshots zu beurteilen: Menütext gegen Menühintergrund, die Ziffer auf dem Gelb,
und ob ein erledigtes Schurken-Feld wirklich dunkler wird statt heller.

`prefers-reduced-motion` schaltet Animationen ab.

---

## Rechtliches

Dies ist ein inoffizielles, nicht kommerzielles Fan-Projekt.

„Marvel Champions: Das Kartenspiel“ sowie alle zugehörigen Szenario-, Karten- und
Produktnamen sind urheberrechtlich geschützt durch Fantasy Flight Games / Asmodee;
alle Marvel-Charaktere, -Namen und -Logos sind Marken und © MARVEL. Diese Seite wird
von Fantasy Flight Games, Asmodee und Marvel weder produziert noch unterstützt oder
befürwortet und steht in keiner Verbindung zu ihnen.

Als Regel für dieses Repository:

1. **Keine** offiziellen Logos, Artworks, Kartenbilder, Icons oder Scans — nirgends,
   auch nicht als Favicon.
2. Die Ähnlichkeit entsteht nur über Farbe und Typografie.
3. Wiedergegeben werden nur **Namen** (Szenarien, Schurken, Helden) und die
   Feldbezeichnungen des Bogens — ohne sie wäre die App neben dem Spielmaterial
   unbrauchbar.
4. **Kein Kartentext, kein Regeltext, keine Regelbuch-Prosa.** Erklärungsbedürftige
   Felder werden in der Hilfe in eigenen Worten beschrieben.
5. Die originalen Kampagnenbögen sind über `*.pdf` in `.gitignore` und liegen nur
   lokal als Layout-Referenz. Der Fußtext der Verlagsbögen erlaubt „print or
   photocopy for personal use“ — das deckt nicht, sie hier öffentlich
   weiterzuverbreiten. Wer sie braucht, bekommt sie beim Herausgeber; den
   MC01-Bogen gibt der Podkast *Die Abteilung für übermenschliches Recht* auf
   [MarvelChampionsPodcast.de](http://www.MarvelChampionsPodcast.de/) heraus.

## Kontakt und Danke

Fehler gefunden oder ein Änderungswunsch? **Tom@marvelchampionspodcast.de**

Wer sich bedanken möchte: **https://ko-fi.com/mc_campaign_logs** — beides steht auch
im Footer der Seite. Der Ko-fi-Link öffnet in einem neuen Tab und trägt
`rel="noopener noreferrer"`.

---

### Hinweise zu den Namen

* **Schurken- und Heldennamen bleiben in beiden Sprachen englisch.** Das ist die
  Konvention der deutschen Ausgabe: dort behalten Figuren ihre Namen (Rhino, Klaw,
  Ultron), übersetzt werden nur Szenario- und Hauptplan-Namen.
* **Ein englisch angezeigter Kartenname heißt zwei verschiedene Dinge**, und die
  Kartentabelle des Moduls sagt jeweils, welches. Bei MC10, MC21, MC32, MC40 und
  MC45 ist er eine **Entscheidung**: der Name bleibt im deutschen Druck englisch,
  siehe den ersten Punkt. Bei MC27 ist er **offene Arbeit**: der deutsche
  Wortlaut ist noch nicht eingetragen, und der englische steht als Platzhalter.
  Ohne diesen Kommentar räumt ein späterer Leser das Falsche auf. Es migriert in
  keinem Fall etwas, weil gespeichert nur der Slug wird.
* **MC40 hat beide Fälle in einer Tabelle**, und deshalb ist es das Modul, an dem
  sich die Regel prüfen lässt: dieselbe Gitterzeile trägt einen übersetzten
  Nebenplan- und Umgebungsnamen und daneben eine Begegnungskarte, die englisch
  bleibt, weil sie eine Figur ist — Malice, Vanisher, Scrambler, Lady
  Mastermind. Überladen und Unter Druck sind dagegen eine Verräterei und ein
  Nebenplan und daher übersetzt. Der Selbsttest prüft die Sprachauszeichnung
  hier als Äquivalenz über diese gemischte Tabelle, was eine handgepflegte
  Liste nicht überlebt hätte.
* **Bei MC45 ist gar nichts offen**, und das ist der Unterschied zu MC40: das
  deutsche Regelheft dieser Erweiterung druckt auf Seite 24 den vollständigen
  deutschen Bogen, also stehen alle Abschnittsnamen, Spaltentitel und Regeltexte
  von Anfang an wörtlich so da, wie sie gedruckt sind. Englisch bleiben nur die
  fünf Aufseher-Schergen — Figuren, siehe den ersten Punkt. Einer von ihnen ist
  dabei die Ausnahme, die die Regel sichtbar macht: der deutsche Bogen lässt beim
  **Shadow King** den Artikel weg, wo der englische „The Shadow King“ druckt.
  Das ist eine andere Zeichenkette, sie steht deshalb in `de` — und damit trägt
  dieser eine Name **kein** `lang="en"`, obwohl seine Wörter englisch sind. Die
  Auszeichnung sagt, ob der deutsche Druck eine eigene Zeichenkette gesetzt hat;
  mehr kann die Tabelle nicht wissen, und ein zweiter Mechanismus für eine
  einzige Karte wäre der schlechtere Tausch.
* **Bei MC50 trennt nicht die Sprache die beiden Fälle, sondern das Papier.**
  Auch hier druckt das deutsche Regelheft auf Seite 24 den vollständigen
  deutschen Bogen, also ist am **gedruckten Wortlaut** nichts offen —
  Abschnittsnamen, Zeilen- und Spaltentitel, die vier Szenariozeilen, die drei
  Direktoriumsmitglieder und die vier Adaptoid-Umgebungen stehen wörtlich so da.
  Die **Kartennamen** dagegen druckt der Bogen gar nicht: die neun Beweissymbole
  stehen dort wortlos, und die überlebenden Thunderbolts sind eine leere
  Schreibfläche. Diese Namen musste das Modul selbst besorgen. Die neun
  Beweiskarten sind eingetragen; die elf Thunderbolt-Schergen tragen `de: null`
  im MC27-Sinn — noch nicht eingetragen, nicht „bleibt englisch“ —, denn
  `translations/de/pack/aos_encounter.json` führt nur zehn Spielerkarten und das
  Regelheft hat keine Kartenliste. Weil auf diesem Bogen damit **jeder gedruckte
  Name übersetzt und jeder Schergenname englisch** ist, prüft der Selbsttest die
  Sprachauszeichnung hier an zwei Stellen statt an einer — und im Schergen-Pool
  nach Karte statt nach Position, weil der alphabetisch nach der *angezeigten*
  Sprache sortiert und die beiden Sprachen ihn deshalb verschieden ordnen
  können.
* **MC39, MC65 und MC01 haben gar keine Kartentabelle**, und das ist ausdrücklich
  gesagt, damit niemand den fehlenden Fall sucht. Auf allen drei Bögen sind die
  Kartenfelder Freitext, weil die Karte aus dem eigenen Deck des Spielers kommt
  — es gibt dort also nichts zu übersetzen und kein `de: null`, in keiner der
  beiden Bedeutungen. Die sechs Dunklen Schützlinge von MC65 sind gedruckte
  Namen, aber beide Ausgaben drucken sie englisch; sie stehen deshalb als feste
  Namen im Modul, mit `lang="en"` in beiden Sprachen. MC16 ist der umgekehrte Sonderfall: eine Tabelle ohne ein
  einziges `de: null`, weil alle 28 Marktkarten übersetzt sind.
* **Die deutschen Szenarionamen sind vorläufig.** Von MC60 gibt es noch keine
  offizielle deutsche Ausgabe; sie stehen als eine Zeile je Szenario in
  `campaigns/fear-no-evil.js` und sind dort zu korrigieren, sobald es eine gibt.
  Es migriert nichts, weil gespeichert nur der Slug wird.
* **Helden mit zwei Trägern stehen einzeln in der Liste**, mit `*` getrennt:
  „Spider-Man * Peter Parker“ und „Spider-Man * Miles Morales“, „Black Panther *
  T'Challa“ und „Black Panther * Shuri“. Die Kartendaten führen sie unter einem Namen,
  die Lebenspunkte unterscheiden sich aber.
  Genau diese vier sind auch der Grund, warum `marvelcdb.js` eine kleine Tabelle
  nach `hero_code` führt: die API meldet nur den gedruckten Namen, also für Peter
  Parker und Miles Morales beide Male „Spider-Man“. Wer sich auf den Namen
  verlässt, trägt einen plausiblen Helden mit den Lebenspunkten des anderen ein —
  und das fällt niemandem auf. Alle übrigen Helden werden über den Namen
  gefunden, weil Liste und API aus derselben Quelle stammen.
* **Das Identitätsfeld ist Freitext**, `heroes.js` liefert nur Vorschläge. Ein Umbenennen
  in der Liste ändert also nie einen bestehenden Bogen — dort bleibt der eingetippte
  Name stehen, höchstens der Lebenspunkte-Hinweis daneben findet keine Entsprechung
  mehr. Es gibt deshalb nichts zu migrieren, wenn die Liste wächst oder sich ändert.
* `health` darf `null` sein, wenn ein Wert nicht belegt ist; der Hinweis neben dem Feld
  bleibt dann leer. Ein erfundener Wert wäre schlechter als keiner.

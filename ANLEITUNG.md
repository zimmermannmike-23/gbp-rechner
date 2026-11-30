# Einrichtung: iPhone-App und Kursalarm

Du brauchst ein kostenloses GitHub-Konto und die kostenlose App **ntfy** auf dem iPhone.

## 1. App ins Netz stellen
1. Auf GitHub ein neues Repository anlegen, z. B. `gbp-rechner`. Beim kostenlosen Konto muss es für GitHub Pages **öffentlich** sein.
2. Alle Dateien dieses Ordners hochladen, **auch `.github` und `.gitignore`** (im Finder mit Cmd+Shift+Punkt sichtbar).
   Den Ordner `.claude` nicht hochladen.
3. Settings → Pages → „Deploy from a branch“ → Branch `main`, Ordner `/ (root)` → Save.
4. Nach kurzer Zeit zeigt GitHub die Adresse an, meist `https://DEINNAME.github.io/gbp-rechner/`.

## 2. Aufs iPhone legen
1. Adresse in **Safari** öffnen.
2. Teilen-Symbol → **Zum Home-Bildschirm** → Hinzufügen.

Eigene Gebühren werden nur auf dem jeweiligen Gerät gespeichert. Trage sie in der App vom Home-Bildschirm ein.

## 3. Benachrichtigungen
1. **ntfy** aus dem App Store installieren und Mitteilungen erlauben.
2. In ntfy mit „+“ ein Thema abonnieren. Wähle einen langen, zufälligen Namen (z. B. `gbp-` plus 20 zufällige Zeichen).
   Wer den Namen kennt, kann die Meldungen lesen und selbst welche senden. Gib ihn nicht weiter.
3. Im Repository: Settings → Secrets and variables → Actions → **New repository secret**:
   Name `NTFY_TOPIC`, Wert: dein Themenname.
4. Optional im Reiter **Variables**: Name `APP_URL`, Wert: die Adresse deiner App. Ein Tippen auf die Meldung öffnet sie dann.

## 4. Testen
1. Actions → „GBP-Kursalarm“ → **Run workflow** → Haken bei „Nur eine Testnachricht senden“.
   Auf dem iPhone sollte eine Testnachricht erscheinen.
2. Danach einmal **ohne** Haken starten. Du erhältst „GBP-Kursalarm ist aktiv“ mit dem Ausgangskurs.
   In `alert/state.json` steht jetzt der gespeicherte Stand.

## So arbeitet der Alarm
- Verglichen wird mit dem Kurs der **letzten Meldung**, nicht mit dem Vortag. Auch eine langsame Bewegung wird so gemeldet.
- Ab ±1 % kommt eine Meldung, danach ist der neue Kurs der Ausgangswert. Ein Sprung von 2,5 % ergibt eine Meldung.
- Grundlage ist der EZB-Referenzkurs, der werktags einmal erscheint. Schwankungen während des Tages werden nicht erkannt.
- GitHub startet geplante Läufe manchmal verspätet oder lässt sie ausfallen.
- GitHub kann geplante Läufe in öffentlichen Repositories nach 60 Tagen ohne Aktivität abschalten.
  Der Alarm speichert jeden neuen Kurs im Repository. Prüfe trotzdem bei einer Warnmail von GitHub den Reiter Actions.
- Andere Schwelle: in `alert/check.mjs` den Wert `THRESHOLD` ändern (0.01 = 1 %).

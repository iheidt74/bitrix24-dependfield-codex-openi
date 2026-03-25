# Bitrix24 Cloud Setup Guide

## Ziel
Gleiches Funktionsprinzip wie klassische "Dependent Fields" Apps:
- Feldsichtbarkeit dynamisch
- Pflichtfelder abhängig von Bedingungen
- Gültig für Lead/Deal/Kontakt/Unternehmen/SPA

## 1) App in Bitrix24 anlegen

1. In deinem Portal: **Developer resources** öffnen.
2. Neue App vom Typ **Local application** oder **REST application** erstellen.
3. App-URL auf `https://<dein-host>/install` setzen.
4. Scope mindestens: `crm`.

## 2) Placements hinzufügen

Je nach Formular/Slider-Kontext:
- CRM Deal Detail/Edit Placement
- CRM Lead Detail/Edit Placement
- CRM Contact Detail/Edit Placement
- CRM Company Detail/Edit Placement
- SPA Placement

Hinterlege jeweils die URL, die `placement.js` lädt.

## 3) Regelmodell definieren

Empfohlen:
- `entityType`: `lead | deal | contact | company | dynamic_<id>`
- `when.fieldCode`
- `when.operator`: `eq | includes`
- `when.value`
- `then.action`: `show | hide | set_required`
- `then.fieldCode`

## 4) Clientseitige Auswertung

Bei jeder Feldänderung:
1. aktuelle Feldwerte einsammeln
2. an `/api/evaluate` senden
3. Effekte auf Ziel-Felder anwenden

## 5) Pflichtfelder beim Speichern absichern

Nur clientseitig ist nicht 100% sicher. Ergänze:
- Automation/Robot oder Business Process
- Oder Server-Webhook, der fehlende Pflichtfelder zurückweist

## 6) Empfohlene Produktion

- Node.js-App hinter Reverse Proxy
- HTTPS Pflicht
- Logging + Backup für `data/rules.json`
- Optional: DB (PostgreSQL/MySQL) statt JSON-Datei

# Bitrix24 Dependent Fields (Cloud)

Dieses Repository enthält ein Startgerüst für eine Bitrix24-Cloud-App, die abhängige CRM-Felder unterstützt:

- Wenn Feld A = X, dann Feld B anzeigen/verstecken.
- Wenn Feld B = Y, dann Feld C als Pflichtfeld markieren.
- Unterstützt Lead, Deal, Kontakt, Unternehmen und Smart Processes (`dynamic_<ENTITY_TYPE_ID>`).

## Voraussetzungen

- Bitrix24 Cloud Professional
- Öffentliche HTTPS-URL für diese App (z. B. VPS + Nginx, Render, Railway)
- Node.js 20+

## Schnellstart

```bash
npm install
cp .env.example .env
npm start
```

Dann ist die App lokal unter `http://localhost:3000` verfügbar.

## Wichtige Endpunkte

- `GET /` – Admin-Regelmaske
- `GET /api/rules` – Regeln lesen
- `POST /api/rules` – Regel anlegen
- `PUT /api/rules/:id` – Regel bearbeiten
- `DELETE /api/rules/:id` – Regel löschen
- `POST /api/evaluate` – Regeln auswerten und Effekte zurückgeben

## Regelmodell

```json
{
  "entityType": "deal",
  "when": {
    "fieldCode": "UF_CRM_123",
    "operator": "eq",
    "value": "X"
  },
  "then": {
    "action": "set_required",
    "fieldCode": "UF_CRM_999"
  }
}
```

## Bitrix24-Einbindung (Cloud)

1. Erstelle eine lokale/REST-App in Bitrix24 Developer Resources.
2. Setze die Handler-URL auf deine öffentliche URL (`https://deine-domain.tld/install`).
3. Füge CRM-Placements hinzu (Lead/Deal/Contact/Company/SPA Form Context).
4. Lade in den Placements ein Skript wie `public/placement.js`, das beim Feldwechsel `/api/evaluate` aufruft.
5. Lege Regeln über die Admin-Maske an.

Eine detailliertere Checkliste liegt unter `docs/bitrix24-cloud-setup.md`.

## Nächste Schritte

- OAuth/Token-Speicherung pro Portal ergänzen
- Feldmetadaten pro Entity automatisch laden
- UI für UND/ODER-Gruppen (mehrstufige Regeln)
- Serverseitige Validierung via Automation/Webhook ergänzen, damit Pflichtlogik beim Speichern erzwungen wird

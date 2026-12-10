/* =====================================================================
   IMPACT 214 — DEALS (the portfolio)
   ---------------------------------------------------------------------
   Managed by Hermes. Easiest way to add a deal:
     • open hermes.html in the browser, type the deal in plain English,
       click "Download deals.js", and replace this file; or
     • run:  node hermes/hermes.js add "Invested $5,000 in ... "
   Every page (tombstones, portfolio split, investor KPIs, map) reads
   from this list automatically.

   sample: true  -> shows an "Illustrative" badge (none at the moment:
   every deal below is a real investment).
   ===================================================================== */

window.IMPACT214_DEALS = [
  {
    "id": "vasowatch",
    "name": "Vasowatch",
    "cause": "health",
    "instrument": "Investment",
    "amount": 1500,
    "date": "2026-11-01",
    "location": "Dallas",
    "lat": 32.7767,
    "lng": -96.7970,
    "status": "Active",
    "summary": "Health-tech startup using existing heart-rate wearables and real-time data to flag postpartum hemorrhage risk to clinicians early.",
    "metric": "Maternal health: earlier detection of postpartum hemorrhage risk",
    "sector": "Maternal health technology"
  }
];

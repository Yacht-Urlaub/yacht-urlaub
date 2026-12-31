// Netlify Function: Kalender eines Packages für die Buchungsstrecke.
//
// GET /.netlify/functions/planyo-kalender?pkg=dalmatien&lang=de
// Antwort: { ok, data: { resourceId, plaetze, anzahlung, dauern,
//            tage: { 'JJJJ-MM-TT': { '7': { frei, preis }, '10': … } } } }
// produkte = freigegebene Zusatzprodukte mit Planyo-Preis (pauschal je Buchung)
// preis = Reisepreis pro Person für diese Dauer, so wie Planyo ihn rechnet
// (get_rental_price mit rental_duration_text, also inkl. 10-Tage-Abzug).
//
// Rund 10 Planyo-Aufrufe pro Package, danach im Netlify-CDN zwischengespeichert.

import { planyoAufruf, jsonAntwort, SITE_ID, PlanyoFehler } from '../lib/planyo-api.mjs'
import { PACKAGES, DAUERN } from '../lib/packages.mjs'
import { buchbareStarttage, ausIso } from '../lib/kalender.mjs'

const TAG = 86400000
const BATCH = 50

async function preiseFuer(resourceId, dauer, starttage, lang) {
  const preise = {}
  const teile = []
  for (let i = 0; i < starttage.length; i += BATCH) teile.push(starttage.slice(i, i + BATCH))
  // Gleichzeitig statt nacheinander (wenige lesende Aufrufe, weit unter 30 in 3 s)
  await Promise.all(teile.map(async (teil) => {
    const p = { resource_id: resourceId, quantity: 1, rental_duration_text: `${dauer} Tage` }
    teil.forEach((d, j) => {
      const ende = new Date(ausIso(d).getTime() + dauer * TAG).toISOString().slice(0, 10)
      const suffix = j === 0 ? '' : `_${j + 1}`
      p[`start_time${suffix}`] = d
      p[`end_time${suffix}`] = ende
    })
    const data = await planyoAufruf('get_rental_price', p, { lang })
    teil.forEach((d, j) => {
      const wert = j === 0 ? data.total : data.extra_times?.[String(j + 1)]?.total
      if (wert !== undefined && wert !== null && wert !== '') preise[d] = Number(wert)
    })
  }))
  return preise
}

export default async (req) => {
  if (req.method !== 'GET') return jsonAntwort({ ok: false, error: 'Nur GET erlaubt' }, 405)
  const url = new URL(req.url)
  const pkg = PACKAGES[url.searchParams.get('pkg') || '']
  if (!pkg) return jsonAntwort({ ok: false, error: 'Unbekanntes Package' }, 400)
  const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'de'

  try {
    const rid = pkg.resourceId
    const jetzt = new Date()
    const von = ausIso(jetzt.toISOString())
    const [info, saisonDaten, produktDaten] = await Promise.all([
      planyoAufruf('get_resource_info', { resource_id: rid }, { lang }),
      planyoAufruf('get_resource_seasons', { resource_id: 0, site_id: SITE_ID() }, { lang }),
      planyoAufruf('list_additional_products', { resource_id: rid, site_id: SITE_ID() }, { lang }),
    ])
    // Zusatzprodukte: nur die für dieses Package freigegebenen, Preise aus Planyo
    const produkte = Object.values(produktDaten?.products || {})
      .filter((x) => pkg.produkte.includes(Number(x.id)) && !(x.incompatible_resources || []).includes(String(rid)))
      .map((x) => ({ id: Number(x.id), name: x.name, beschreibung: x.description || '', preis: Number(x.price), max: Number(x.max_quantity) || 1, proPerson: x.is_per_person === '1' }))
    const bis = new Date(von.getTime() + Math.min(Number(info.max_days_to_rental) || 548, 548) * TAG)
    const usageDaten = await planyoAufruf('get_resource_usage', {
      resource_id: rid,
      start_date: von.toISOString().slice(0, 10),
      end_date: new Date(bis.getTime() + 15 * TAG).toISOString().slice(0, 10),
      separate_periods: 'true',
      return_as_text: 'true',
    })
    const seasons = Object.values(saisonDaten.seasons || {}).map((s) => (Array.isArray(s) ? s[1] : s))
    const starttage = buchbareStarttage({
      info, seasons, usage: usageDaten.usage, resourceId: rid, von, bis, jetzt, dauern: DAUERN,
    })

    const tage = {}
    const jeDauer = await Promise.all(DAUERN.map(async (dauer) => {
      const liste = Object.keys(starttage).filter((d) => starttage[d][dauer]).sort()
      return { dauer, liste, preise: liste.length ? await preiseFuer(rid, dauer, liste, lang) : {} }
    }))
    for (const { dauer, liste, preise } of jeDauer) {
      for (const d of liste) {
        if (preise[d] === undefined) continue
        tage[d] ??= {}
        tage[d][dauer] = { frei: starttage[d][dauer], preis: preise[d] }
      }
    }

    const antwort = jsonAntwort({
      ok: true,
      data: {
        resourceId: rid,
        plaetze: Number(info.quantity),
        anzahlung: info.prepayment_amount || null,
        dauern: DAUERN,
        produkte,
        tage,
      },
    }, 200, 'public, max-age=0, must-revalidate')
    // „durable“: ein gemeinsamer Zwischenspeicher für alle Netlify-Server, sonst fragt jeder Knoten Planyo selbst (9–20 s).
    // Der Termin wird bei der Buchung ohnehin noch einmal live geprüft.
    antwort.headers.set('netlify-cdn-cache-control', 'public, durable, s-maxage=600, stale-while-revalidate=3600')
    return antwort
  } catch (err) {
    const status = err instanceof PlanyoFehler && err.code === 'config' ? 500 : 502
    return jsonAntwort({ ok: false, error: err.message || 'Planyo-Fehler' }, status)
  }
}

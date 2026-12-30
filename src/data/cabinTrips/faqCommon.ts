import type { Faq, Lang } from './types'

/** FAQ-Antworten, die bei allen Kojen- und Kabinentoerns gleich sind (Angaben des Betreibers, 30.12.2026: inhaltlich nicht aendern) */
export const FAQ_COMMON: Record<Lang, { kitty: Faq; pay: Faq; cancel: Faq; licence: Faq }> = {
  de: {
    kitty: ['Wie viel kommt in die Bordkasse?', 'Wir schätzen € 250,– bis € 600,– pro Person und Woche, je nach persönlichen Bedürfnissen. Was dazugehört, liest du in unseren [allgemeinen FAQ](/faq#bordkassa).'],
    pay: ['Wie bezahle ich?', '25 % bei der Buchung, 25 % später und 50 % sechs Wochen vor Reiseantritt.'],
    cancel: ['Was passiert, wenn ich storniere?', 'Bereits geleistete Zahlungen bleiben bei Yacht-Urlaub. Bei einer Stornierung innerhalb von 8 Wochen vor Reisebeginn gelten die Regeln unserer [AGB](/agb). Sagen wir den Törn ab, bekommst du deine Zahlungen zurück. Wir empfehlen eine Reiserücktrittsversicherung, frag uns bei der Buchung nach Angeboten.'],
    licence: ['Brauche ich einen Segelschein oder Erfahrung?', 'Nein, Vorkenntnisse sind nicht nötig. Der Skipper führt die Yacht.'],
  },
  en: {
    kitty: ['How much goes into the onboard kitty?', 'We estimate €250 to €600 per person and week, depending on personal needs. Our [general FAQ](/en/faq#bordkassa) explains what it covers.'],
    pay: ['How do I pay?', '25% when you book, 25% later and 50% six weeks before departure.'],
    cancel: ['What happens if I cancel?', 'Payments already made stay with Yacht-Holiday. If you cancel within 8 weeks of departure, the rules in our [terms and conditions](/en/terms) apply. If we cancel the trip, you get your payments back. We recommend travel cancellation insurance; ask us about options when you book.'],
    licence: ['Do I need a sailing license or experience?', 'No, you need no previous experience. The skipper sails the yacht.'],
  },
}

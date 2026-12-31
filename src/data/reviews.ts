// Einzige Quelle der Gaestebewertungen (Startseite: components/Bewertungen.tsx, Toernseiten: pages/CabinTripPage.tsx).
// Google-Rezensionen — die deutschen Texte sind wortgenau von den Original-
// Screenshots übernommen; die englische Fassung (textEn) ist eine Übersetzung
// derselben Rezensionen und wird auf der englischen Seite ausdrücklich als
// solche gekennzeichnet.
export type Review = { name: string; nameEn?: string; color: string; text: string; textEn: string }

export const reviews: Review[] = [
  {
    name: 'Gloria',
    color: '#d6336c',
    text: 'Wir wollten schon lange mal einen Segelurlaub machen, bisher scheiterte es aber immer an der Organisation. Bis ich auf Yacht-Urlaub gestoßen bin. Eine kurze E-Mail genügte und prompt wurden mir mehrere Törnvorschläge angeboten. Das Spezielle dabei war allerdings, dass wir zwei Taucher mit von der Partie hatten und das war bei einigen Anbietern bereits ein No-Go. Nicht so für Yacht-Urlaub und Manuel Göschl. Er hat uns gleich entsprechende Boote und das passende Reviere angeboten und war selbst von der Idee recht angetan. Dem entsprechend war es dann auch ein perfekter Urlaub für uns alle. Unsere Segelyacht war in einem Top-Zustand, alles war super organisiert und Manuel, der selbst unser Skipper war, immer bester Laune. Ich kann Yacht-Urlaub nur weiterempfehlen. Ihr habt die 5 Sterne voll verdient!',
    textEn: "We had wanted to go on a sailing holiday for a long time, but it always fell through because of the organisation. Until I came across Yacht-Holiday. A short e-mail was enough and I promptly received several cruise suggestions. The special thing was that we had two divers with us, and that was already a no-go for some providers. Not so for Yacht-Holiday and Manuel Göschl. He immediately offered us suitable boats and the right sailing areas and was quite taken with the idea himself. Accordingly, it was a perfect holiday for all of us. Our sailing yacht was in top condition, everything was superbly organised and Manuel, who was our skipper himself, was always in the best of moods. I can only recommend Yacht-Holiday. You have fully earned your 5 stars!",
  },
  {
    name: 'Markus und Alexandra',
    nameEn: 'Markus and Alexandra',
    color: '#6741d9',
    text: "Es war ein super Segeltörn in Kroatien (Region Split-Dubrovnik). Einen besseren Skipper als Manuel G. kann man gar nicht bekommen. Sehr zuvorkommend, hilfsbereit und für jeden Scherz zu haben. Von der fachlichen Kompentenz und den lokalen örtlichen Kenntnissen, brauche ich gar nicht erst anfangen zu schreiben.... Einfach Perfekt! Wir freuen uns schon auf's nächste mal :-) Lg Markus",
    textEn: "It was a superb sailing trip in Croatia (Split–Dubrovnik region). You simply can't get a better skipper than Manuel G. Very attentive, helpful and always up for a joke. I don't even need to start on his professional competence and local knowledge.... Simply perfect! We're already looking forward to the next time :-) Best wishes, Markus",
  },
  {
    name: 'Reinhard',
    color: '#e8590c',
    text: 'Familientörn Kroatien Ende August haben wir eine Woche unter Manuels kompetenter Leitung auf See verbracht. Gestartet in Trogir steuerten wir zuerst den nördlichsten Punkt unserer Reise an (Sali), um dann über die großartigen Kornaten wieder zu unserem Ausgangspunkt zurückzukehren. Für uns als Familientörn war es die erste Reise dieser Art, und wir können es nur wärmstens weiterempfehlen. Besondere Highlights für uns: flexible Planung der Reiseroute, tolle Buchten, gutes Essen, gute Stimmung an Board, Einblicke ins Segeln. Danke Manuel, liebe Grüße, deine Bohnencrew ;)',
    textEn: "Family cruise in Croatia at the end of August: we spent a week at sea under Manuel's competent leadership. Starting in Trogir, we first headed for the northernmost point of our trip (Sali) and then returned to our starting point via the magnificent Kornati islands. It was our first trip of this kind as a family, and we can only recommend it warmly. Special highlights for us: flexible route planning, lovely bays, good food, a great atmosphere on board, insights into sailing. Thank you Manuel, best wishes, your Bean Crew ;)",
  },
  {
    name: 'Stefanie',
    color: '#0c8599',
    text: 'Wir hatten eine super Zeit bei unserem Kroatien Trip. Manuel war ein toller Skipper und hat auch im Vorfeld Spitzenarbeit geleistet und unseren Trip komplett organisiert. Wir waren alle Neulinge auf dem Gebiet und zum ersten Mal auf einem Segelboot unterwegs, aber selbst das war kein Problem und wir hatten eine supercoole Kroatien-Segel-Woche.',
    textEn: "We had a great time on our Croatia trip. Manuel was a wonderful skipper and also did outstanding work beforehand, organising our whole trip. We were all newcomers and on a sailing boat for the first time, but even that was no problem and we had a super cool Croatia sailing week.",
  },
  {
    name: 'Alexandra',
    color: '#795548',
    text: 'Der Segeltörn in den Kornaten war ein wunderschöner Urlaub, weit ab vom Massentourismus! Unser Skipper Manuel ist sehr kompetent und ging auf unsere Wünsche bzgl. Ankerplätze wunderbar ein! Das war sicher nicht unser letzter Segeltörn und ich würde jederzeit wieder mit Manuel segeln. Hab mich gut betreut und jederzeit sicher gefühlt!',
    textEn: "The sailing trip in the Kornati islands was a beautiful holiday, far away from mass tourism! Our skipper Manuel is very competent and responded wonderfully to our wishes regarding anchorages! This was certainly not our last sailing trip and I would sail with Manuel again at any time. I felt well looked after and safe at all times!",
  },
]

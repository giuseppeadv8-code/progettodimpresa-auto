---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/auto/page.tsx","app/auto/[slug]/page.tsx"]
---

# Surface brief: sito pubblico (home, vetrina, scheda auto)

Scope: `app/(public)` — home `/`, vetrina `/auto`, scheda `/auto/[slug]`, contatti. Mode: Persuade (home), con vetrina e scheda che ereditano lo stesso mondo.

Audience e azione: chi apre il link da WhatsApp sul telefono, lontano da Alcamo, e deve decidere se vale il viaggio. Azione: aprire un'auto e scrivere ad Alessio (modulo breve o WhatsApp). Prova: manutenzioni con km e data, danni dichiarati, foto sempre nello stesso ordine. Vincoli: brand pinned (fondo scuro, giallo raro, Plus Jakarta Sans, raggi 6–8 px), reference di layout dell'utente, nessun dato inventato.

Decisione: presa senza decision page, l'utente ha chiesto di procedere in sua assenza. Direzione assegnata dal seed, mondo visivo pinned dal brand. Build code-led (nessuna generazione immagini).

## Direction contract

THESIS: l'auto usata raccontata come una bolla di lavoro d'officina. Ogni auto porta il suo registro: righe d'intervento con km e data, danni dichiarati, e un righello dei km che mostra dove sono stati fatti i lavori. Rifiuta il salone patinato (hero con auto sognante, slogan, card tutte foto e prezzo).

OWN-WORLD: nero asfalto e grafite, bianco logo, giallo Progetto solo sull'azione o sul prezzo. Righe sottili `#2A2A2A` come i quadretti di un modulo, cifre tabellari allineate a destra, puntini guida tra voce e km. Etichette spaziate stile "Automotive & servizi" con parsimonia. Taglio diagonale della P solo sull'etichetta "Prezzo ribassato".

STORY: il visitatore vede subito un'auto vera con i suoi km e i suoi interventi, capisce che qui i km si spiegano invece di nasconderli, sfoglia la vetrina, apre la scheda e scrive.

FIRST VIEWPORT: mobile 390: header con simbolo P + "Progettodimpresa", titolo su due righe ("Tanti km non vogliono dire auto finita. Conta come è stata tenuta."), ricerca per marchio/carrozzeria con pulsante giallo "Vedi le auto", sotto l'auto in evidenza con foto 4:3 e il suo righello dei km che parte nel primo schermo. Desktop: titolo e ricerca a sinistra (5 col), auto in evidenza con righello a destra (7 col).

FORM: bolla di lavoro d'officina, posizione 6 della lista ordinata; seed: a4494b7350fe6a02. Signature interaction: righello dei km, dove toccando un intervento si evidenzia la riga corrispondente della bolla.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

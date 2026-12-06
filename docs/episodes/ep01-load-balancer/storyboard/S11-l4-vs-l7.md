# S11 — L4 vs L7

- Episode time (scratch): **4:03.9–4:44.5** · duration 40.6s · lead 20f + 96 words × 12f + tail 45f = **1217f**
- Scene type: CHAP + CMP · Transition in: hard cut · Big move: — (row reveals only)
- Words: 96 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: title "L4 vs L7" rises, demotes to label; empty two-column table frame draws in]** Load balancers also differ in how much of a request they read. **[B2: L4 column header "Layer 4 · transport" + row "Sees: IP address + port"]** A layer 4 load balancer works at the transport layer. It sees IP addresses and ports, and forwards connections without reading what's inside. **[B3: L4 row "Good at: fast, simple, any TCP/UDP"]** That makes it fast and simple. **[B4: L7 column header "Layer 7 · application" + row "Sees: the HTTP request (path, headers, cookies)"]** A layer 7 load balancer reads the actual HTTP request: the path, the headers, the cookies. **[B5: L7 row "Routes by content: /api → API servers, /images → static files"]** So it can send /api to your API servers and /images to a static file server. **[B6: L7 row "Cost: more work per request"; marker underline under "fast" (L4) and "content" (L7)]** The trade-off is more work per request. **[B7: footer line "NGINX · HAProxy · cloud load balancers → both layers"]** Tools like NGINX and HAProxy can work at either layer, and cloud providers offer both kinds.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Load | 20 | 4:04.6 | title "L4 vs L7" rises, demotes to label; empty two-column table frame draws in | title-demote-to-label · title-demote-to-label + CompareTable (gap) | — |
| B2 | A | 164 | 4:09.4 | L4 column header "Layer 4 · transport" + row "Sees: IP address + port" | CompareTable row reveal (list-reveal stagger, blur-slide curve) | — |
| B3 | That | 440 | 4:18.6 | L4 row "Good at: fast, simple, any TCP/UDP" | CompareTable | ≥1s |
| B4 | A | 512 | 4:21.0 | L7 column header "Layer 7 · application" + row "Sees: the HTTP request (path, headers, cookies)" | CompareTable | — |
| B5 | So | 704 | 4:27.4 | L7 row "Routes by content: /api → API servers, /images → static files" | CompareTable | ≥1s |
| B6 | The | 896 | 4:33.8 | L7 row "Cost: more work per request"; marker underline under "fast" (L4) and "content" (L7) | CompareTable + marker-underline-title · marker-underline-title | — |
| B7 | Tools | 980 | 4:36.6 | footer line "NGINX · HAProxy · cloud load balancers → both layers" | CompareTable footer | ≥1.5s to scene end |

## Layout at scene end
Label "05 / L4 vs L7". Comparison table centred (x 96–1824, y 170–820):

| | **Layer 4 · transport** | **Layer 7 · application** |
|---|---|---|
| Sees | IP address + port | the HTTP request: path, headers, cookies |
| Good at | fast, simple, any TCP/UDP traffic | routing by content: /api → API servers, /images → static files |
| Trade-off | can't route by what's inside | more work per request |

Footer (y≈780, 36px `ink2`): "NGINX · HAProxy · cloud load balancers → both layers".
Marker underlines under "fast" (L4) and "content" (L7).

## On-screen text & colours
- Column headers 48px Inter 650 (`ink`, `blue` rule beneath). Row labels 36px caps (`ink2`). Cells 40px (`ink`). Paths `/api`, `/images` in JetBrains Mono `teal`.
- Captions: sentence mode. "/api" and "/images" appear as written. VO reads them "slash A-P-I", "slash images".

## SFX
Row reveal: none (VO-led). B6: soft marker "scratch" under the underlines (the same sample as S04's marker).

## Transition out
Hard cut to S12.

## Components & props
- `ChapterLabel` — `{ chapterNo: '05', title: 'L4 vs L7' }`.
- `CompareTable` (**gap component, new**) — `{ columns: ['Layer 4 · transport', 'Layer 7 · application'], rows: [{label:'Sees', cells:[…]}, {label:'Good at', cells:[…]}, {label:'Trade-off', cells:[…]}], reveal: [{col:0,row:'head+0',at:164},{col:0,row:1,at:440},{col:1,row:'head+0',at:512},{col:1,row:1,at:704},{row:2,at:896}], underlines: [{col:0,row:1,word:'fast'},{col:1,row:1,word:'content'}], footer: {text:'…', at:980} }`. Uses the list-reveal stagger and blur-slide curve, with marker-underline for the underlines.

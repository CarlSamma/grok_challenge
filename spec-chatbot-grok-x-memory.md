# Specifica tecnica per developer: chatbot agentico stile Grok con ricerca su X e memoria persistente

## Obiettivo del progetto

Realizzare una web app con interfaccia chatbot che usi i modelli xAI tramite Responses API per offrire un’esperienza conversazionale stateful, con capacità agentiche e accesso a contenuti pubblici di X attraverso lo strumento `x_search`.[cite:18][cite:20][cite:26]

Il sistema deve consentire casi d’uso come analisi di thread pubblici di uno o più utenti X, monitoraggio per tema o handle, generazione di report strutturati, e conservazione di memoria applicativa oltre alla memoria conversazionale nativa di xAI.[cite:2][cite:20][cite:23]

## Perimetro funzionale

### Funzioni principali

- Chat conversazionale con streaming della risposta.
- Uso nativo di `x_search` per cercare profili, post, thread e contenuti pubblici su X.[cite:2]
- Analisi di thread pubblici di uno o più handle.
- Filtri temporali per finestra di osservazione, ad esempio 24 ore, 7 giorni, 30 giorni o intervallo custom.[cite:2][cite:22]
- Generazione di report in Markdown, HTML o PDF a partire dalle evidenze raccolte.
- Memoria persistente di sessione, workspace, preferenze utente e dossier.
- Ripresa di conversazioni precedenti tramite continuità stateful della Responses API.[cite:20][cite:23]

### Esempi di use case

1. “Analizza i thread pubblici di @utenteX sulle policy AI negli ultimi 30 giorni e genera un report sintetico.”
2. “Confronta i thread di @utenteA e @utenteB sul tema AI Act e individua convergenze e divergenze.”
3. “Ricorda che in questo workspace il focus è su reputazione, tono, narrazione e rischio legale.”
4. “Riprendi l’analisi della settimana scorsa e aggiorna il report con i nuovi post.”

## Presupposti tecnici documentati

La documentazione xAI indica che la piattaforma espone una Responses API moderna, progettata per flussi stateful e agentici, in alternativa al vecchio stile Chat Completions.[cite:18][cite:20]

La documentazione di `x_search` descrive uno strumento che permette a Grok di effettuare ricerche su X, incluse ricerche per keyword, ricerca semantica, ricerca profili, recupero di thread e uso di parametri di filtro come `allowed_x_handles`, `excluded_x_handles`, `from_date` e `to_date`.[cite:2][cite:22]

La continuità di conversazione può essere gestita con `previous_response_id`, mentre lo storage lato xAI può essere mantenuto con `store=true`; fonti terze e documentazione correlata indicano una persistenza lato server limitata nel tempo, tipicamente 30 giorni, quindi non sufficiente come unica memoria di prodotto.[cite:20][cite:23][cite:24]

## Architettura target

### Componenti principali

| Componente | Ruolo | Note |
|---|---|---|
| Frontend web | UI chatbot, timeline risultati, gestione report | Web app React/Next.js consigliata |
| API backend | Orchestrazione richieste verso xAI | Policy, auth, logging, routing strumenti |
| Session manager | Gestione sessioni e `previous_response_id` | Stato breve conversazionale[ cite:20] |
| Memory service | Memoria lunga applicativa | Preferenze, dossier, riassunti, watchlist |
| Report service | Generazione report strutturati | Markdown, HTML, PDF |
| Database | Persistenza | PostgreSQL consigliato |
| Vector store opzionale | Retrieval semantico | pgvector o equivalente |
| Audit log service | Tracciabilità e compliance | Prompt, tool use, export, approvazioni |

### Architettura logica

1. Il frontend invia prompt, session ID, workspace ID e opzioni di analisi al backend.
2. Il backend costruisce il contesto di lavoro recuperando memoria rilevante e stato della sessione.
3. Il backend chiama la Responses API con modello Grok, tool `x_search` e `previous_response_id` quando la sessione è già esistente.[cite:2][cite:20]
4. La risposta del modello viene streammata al frontend e contemporaneamente salvata nel database.
5. Un processo di post-elaborazione estrae riassunti, evidenze, fonti interne e memorie persistibili.
6. Un servizio di report può generare un artefatto finale partendo da transcript, thread e note salvate.

## Frontend

### Schermate minime

- **Chat view**: cronologia messaggi, composer prompt, stato “ricerca in corso”, evidenze usate.
- **Thread inspector**: vista dedicata ai thread pubblici recuperati, con metadati, timeline e card dei post.
- **Workspace panel**: memorie salvate, watchlist di handle, report recenti, filtri attivi.
- **Report view**: anteprima, esportazione, versioni, metadati.
- **Session list**: storico delle conversazioni e resume.

### UX minima richiesta

- Streaming token-by-token o chunk-by-chunk della risposta.
- Distinzione visuale tra risposta del modello, fonti/evidenze e memorie salvate.
- Badge o stato quando il modello usa ricerca su X.
- Possibilità di “salva come report” o “salva in memoria workspace”.
- Possibilità di rilanciare una richiesta trasformandola in task strutturato, ad esempio confronto tra due utenti.

## Backend

### Stack consigliato

- **Runtime**: Node.js con TypeScript.
- **Framework**: NestJS, Fastify o Express con layer service chiaro.
- **DB**: PostgreSQL.
- **Queue**: Redis + BullMQ per report lunghi o re-processing.
- **Observability**: OpenTelemetry + logging strutturato.

### Servizi applicativi

- `ChatService`: crea e continua le conversazioni.
- `XSearchPolicyService`: valida i parametri ammessi e applica guardrail su handle/date range.
- `MemoryService`: legge e scrive memoria applicativa.
- `ReportService`: genera i report.
- `WorkspaceService`: gestisce contesti progettuali.
- `AuditService`: registra ogni evento sensibile.

## Integrazione xAI

### Endpoint raccomandato

Usare la Responses API come standard applicativo perché è il layer documentato per conversazioni stateful, uso strumenti e continuità di sessione.[cite:18][cite:20][cite:23]

### Parametri chiave

- `model`: modello Grok scelto dal team in base a costo, latenza e qualità.
- `input`: system prompt + messaggio utente + eventuale contesto sintetico recuperato dal memory layer.
- `tools`: includere `x_search` come strumento nativo per il perimetro iniziale.[cite:2][cite:26]
- `previous_response_id`: per proseguire sessioni esistenti.[cite:20][cite:23]
- `store`: abilitare la persistenza lato xAI, utile ma non sufficiente come memoria primaria.[cite:20][cite:24]

### Parametri `x_search` da supportare nel backend

| Parametro | Uso | Fonte |
|---|---|---|
| `allowed_x_handles` | Limita la ricerca a uno o più account autorizzati | [cite:2] |
| `excluded_x_handles` | Esclude account dalla ricerca | [cite:2] |
| `from_date` | Data di inizio finestra di ricerca | [cite:2][cite:22] |
| `to_date` | Data di fine finestra di ricerca | [cite:2][cite:22] |
| Opzioni image/video understanding | Analisi media nei post, se abilitate | [cite:2] |

### Esempio di request applicativa verso xAI

```json
{
  "model": "grok-4.3",
  "input": [
    {
      "role": "system",
      "content": "Sei un analyst agent che lavora solo su contenuti pubblici di X. Distingui sempre fatti, inferenze e ipotesi."
    },
    {
      "role": "user",
      "content": "Analizza i thread pubblici di @utenteA sulle policy AI negli ultimi 30 giorni e genera un report sintetico."
    }
  ],
  "tools": [
    {
      "type": "x_search",
      "allowed_x_handles": ["utenteA"],
      "from_date": "2026-04-17T00:00:00Z",
      "to_date": "2026-05-17T23:59:59Z"
    }
  ],
  "previous_response_id": "resp_123456",
  "store": true
}
```

## Modello di memoria

### Principio generale

La memoria deve essere stratificata. La continuità nativa di xAI risolve il contesto immediato della conversazione, ma una soluzione professionale richiede un memory layer applicativo autonomo e ricercabile.[cite:20][cite:23][cite:24]

### Tipi di memoria

| Tipo | Contenuto | Durata | Uso |
|---|---|---|---|
| Memoria conversazionale | Transcript e response chain | Breve/medio termine | Resume sessione |
| Memoria utente | Preferenze, lingua, stile report, watchlist | Lungo termine | Personalizzazione |
| Memoria workspace | Tema, finalità, criteri analitici | Lungo termine | Continuità progettuale |
| Memoria documentale | Report, note, versioni, allegati | Lungo termine | Archivio operativo |
| Memoria semantica | Riassunti atomici con embedding | Lungo termine | Retrieval contestuale |

### Regole di scrittura memoria

- Salvare sintesi atomiche, non l’intero transcript come memoria “utile”.
- Etichettare ogni memoria con origine, data, workspace, entità coinvolte e grado di affidabilità.
- Evitare di salvare automaticamente inferenze speculative come fatti.
- Tenere separati dati osservati su X, interpretazioni del modello e istruzioni operative dell’utente.

### Strategia di retrieval

Prima di ogni chiamata a xAI, recuperare dal memory layer:

- preferenze utente;
- ultime analisi sul medesimo handle o tema;
- report recenti nello stesso workspace;
- eventuali vincoli redazionali o legali;
- definizioni di obiettivo, ad esempio “focus su reputazione e rischio regolatorio”.

Il contesto recuperato va sintetizzato in poche note strutturate per non gonfiare inutilmente il prompt.

## Schema dati minimo

### Tabelle consigliate

- `users`
- `workspaces`
- `workspace_members`
- `chat_sessions`
- `chat_turns`
- `x_profiles_tracked`
- `analysis_jobs`
- `reports`
- `memory_items`
- `citations_internal`
- `audit_events`

### Campi chiave

#### `chat_sessions`

- `id`
- `workspace_id`
- `title`
- `status`
- `xai_previous_response_id`
- `created_at`
- `updated_at`

#### `chat_turns`

- `id`
- `session_id`
- `role`
- `content`
- `xai_response_id`
- `tool_trace_json`
- `created_at`

#### `memory_items`

- `id`
- `scope_type` (`user`, `workspace`, `session`, `report`)
- `scope_id`
- `summary`
- `source_type`
- `source_ref`
- `entities_json`
- `embedding`
- `confidence`
- `created_at`

#### `reports`

- `id`
- `workspace_id`
- `session_id`
- `title`
- `report_type`
- `subject_handles_json`
- `time_range_json`
- `markdown_body`
- `html_body`
- `pdf_url`
- `version`
- `created_at`

## Endpoint applicativi

| Metodo | Endpoint | Scopo |
|---|---|---|
| POST | `/api/sessions` | Crea nuova sessione |
| GET | `/api/sessions/:id` | Recupera sessione e transcript |
| POST | `/api/chat` | Invia nuovo messaggio alla chat |
| POST | `/api/reports` | Genera report da sessione o job |
| GET | `/api/reports/:id` | Recupera report e metadati |
| POST | `/api/memory/upsert` | Scrive memoria applicativa |
| GET | `/api/workspaces/:id/context` | Recupera contesto workspace |
| POST | `/api/analysis/jobs` | Avvia analisi asincrona |
| GET | `/api/analysis/jobs/:id` | Verifica stato analisi |

## Prompting e istruzioni di sistema

### System prompt base

Il system prompt deve:

- limitare il perimetro ai contenuti pubblici di X;
- imporre separazione tra fatti osservati, inferenze e ipotesi;
- chiedere sempre di indicare intervallo temporale e soggetti analizzati;
- vietare l’attribuzione di intenzioni psicologiche come fatti;
- orientare la produzione di output compatibili con reportistica professionale.

### Policy di output raccomandata

Ogni risposta analitica dovrebbe contenere:

1. oggetto dell’analisi;
2. intervallo temporale;
3. handle analizzati;
4. risultati principali;
5. pattern o temi ricorrenti;
6. livello di confidenza;
7. limiti dell’analisi.

## Sicurezza, privacy e compliance

La soluzione deve trattare soltanto contenuti pubblici di X, perché il perimetro documentato di `x_search` riguarda ricerca su dati pubblici e non risulta esteso a messaggi privati o dati non pubblici.[cite:2][cite:11]

### Presidi minimi

- Segregazione per tenant o workspace.
- RBAC con ruoli almeno `admin`, `analyst`, `viewer`.
- Audit log completo di prompt, export, salvataggi memoria e report.
- Cifratura at-rest per report e note sensibili.
- Policy di retention configurabile per transcript, memoria e report.
- Banner UI che distingua contenuti pubblici osservati, sintesi automatica e interpretazione del modello.

### Nota di governance

Per casi d’uso reputazionali, para-investigativi o con possibili impatti su persone fisiche, è opportuno prevedere human review prima dell’export o della circolazione esterna del report.

## Requisiti non funzionali

### Prestazioni

- Prima risposta visibile in streaming in meno di 3 secondi, salvo query complesse.
- Resume sessione in meno di 1 secondo lato UI con transcript locale già cacheato.
- Generazione report sincrona per output brevi, asincrona per dossier complessi.

### Affidabilità

- Retry controllati sulle chiamate a xAI.
- Gestione errori tool-specific, ad esempio assenza risultati o handle ambiguo.
- Fallback UI con messaggi comprensibili e possibilità di affinare i filtri.

### Osservabilità

- Tracing end-to-end della singola richiesta.
- Metriche su tempi di risposta, uso degli strumenti, errori, costo stimato per sessione.
- Dashboard interna per audit tecnico e tuning.

## MVP consigliato

### Sprint 1

- Login e workspace base.
- Chat UI con streaming.
- Integrazione Responses API.
- Tool `x_search` con handle filter e date range.[cite:2][cite:20]
- Persistenza sessioni e transcript.
- Resume conversazione con `previous_response_id`.[cite:20][cite:23]

### Sprint 2

- Memory layer applicativo.
- Salvataggio memorie da chat e report.
- Generazione report Markdown/PDF.
- Vista thread inspector.
- Audit log essenziale.

### Sprint 3

- Retrieval semantico su memoria.
- Dashboard workspace.
- Versioning report.
- Ruoli e autorizzazioni avanzate.
- Policy engine per validazioni pre-export.

## Checklist di consegna ai developer

- Implementare la web app come chatbot stateful con Responses API.[cite:18][cite:20]
- Usare `x_search` come tool iniziale per ricerca su X pubblica.[cite:2][cite:26]
- Salvare `response.id` e riusarlo come `previous_response_id` nelle sessioni continuate.[cite:20][cite:23]
- Creare una memoria applicativa separata dalla persistenza nativa xAI.[cite:20][cite:24]
- Distinguere transcript, evidenze, memorie e report come oggetti diversi.
- Aggiungere export, audit e retention policy.
- Rendere chiara in UI la differenza tra fatto osservato e interpretazione del modello.

## Decisioni architetturali raccomandate

- **Scelta API**: Responses API come standard, non integrazione esclusivamente stateless.[cite:20]
- **Scelta memoria**: doppio livello, nativa xAI per continuità breve + database proprietario per memoria lunga.[cite:20][cite:24]
- **Scelta prodotto**: workspace-centric, non solo chat-centric, per consentire dossier persistenti e riuso professionale.
- **Scelta compliance**: tracciabilità by design, dato il possibile uso in contesti sensibili.

## Allegato: esempio di backlog tecnico sintetico

| Epic | Story | Priorità |
|---|---|---|
| Chat core | Come utente voglio avviare una chat e ricevere risposte in streaming | Alta |
| X analysis | Come utente voglio analizzare thread pubblici di un handle | Alta |
| Session state | Come utente voglio riprendere una chat precedente | Alta |
| Reporting | Come utente voglio esportare un report | Alta |
| Memory | Come utente voglio che il sistema ricordi contesto e preferenze | Alta |
| Compliance | Come admin voglio audit log ed export controllati | Media |
| Dashboard | Come analyst voglio vedere storico e trend per workspace | Media |


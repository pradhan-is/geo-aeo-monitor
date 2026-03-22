/**
 * EventModelEmbed — Embeds the EventModeler web app (event-modeler-app.html)
 * inside a blog post in read-only mode. Provides zoom, fit, and open-in-app controls.
 *
 * Usage in MDX:  <EventModelEmbed modelId="geo-aeo" />
 */
import { useRef, useEffect, useCallback, useState } from 'react'

// ─── Built-in diagrams ────────────────────────────────────────────────────────
// Node positions are in the EventModeler canvas coordinate system (px).
// Swimlanes: w=2900, h=155. Cards: command/event w=145 h=80, readModel w=155 h=90.

const UID = (seed) => `blog_${seed}`

const DIAGRAMS = {
  'geo-aeo': () => {
    // Column x positions (left edge of each phase group)
    const P = [80, 310, 560, 810, 1060, 1340]
    // Swimlane top-y (content starts ~40px below swimlane top)
    const L = [40, 220, 400, 580]   // swimlane y origins
    const CO = 48   // card vertical offset inside lane
    const CW = 145, CH = 80, RW = 155, RH = 90

    const nodes = [
      // ── Swimlanes ────────────────────────────────────────────────────────
      { id: UID('sl0'), type: 'swimlane', label: 'Content Team',  x: 20, y: L[0]-20, w: 2920, h: 155 },
      { id: UID('sl1'), type: 'swimlane', label: 'Website / CMS', x: 20, y: L[1]-20, w: 2920, h: 155 },
      { id: UID('sl2'), type: 'swimlane', label: 'AI Systems',    x: 20, y: L[2]-20, w: 2920, h: 155 },
      { id: UID('sl3'), type: 'swimlane', label: 'Brand Monitor', x: 20, y: L[3]-20, w: 2920, h: 155 },

      // ── Phase 0 — Create ──────────────────────────────────────────────────
      { id: UID('c0'), type: 'command',   label: 'Write & Structure\nContent',  x: P[0],      y: L[0]+CO, w: CW, h: CH },
      { id: UID('c1'), type: 'command',   label: 'Add Schema\nMarkup',          x: P[0]+170,  y: L[0]+CO, w: CW, h: CH },
      { id: UID('e0'), type: 'event',     label: 'Draft\nSaved',                x: P[0],      y: L[1]+CO, w: CW, h: CH },
      { id: UID('e1'), type: 'event',     label: 'JSON-LD\nAdded',              x: P[0]+170,  y: L[1]+CO, w: CW, h: CH },

      // ── Phase 1 — Publish ─────────────────────────────────────────────────
      { id: UID('c2'), type: 'command',   label: 'Publish\nPage',               x: P[1]+60,   y: L[0]+CO, w: CW, h: CH },
      { id: UID('e2'), type: 'event',     label: 'Page\nPublished',             x: P[1],      y: L[1]+CO, w: CW, h: CH },
      { id: UID('e3'), type: 'event',     label: 'Sitemap\nUpdated',            x: P[1]+170,  y: L[1]+CO, w: CW, h: CH },

      // ── Phase 2 — AI Discovery ────────────────────────────────────────────
      { id: UID('e4'), type: 'event',     label: 'Page\nCrawled',               x: P[2],      y: L[2]+CO, w: CW, h: CH },
      { id: UID('e5'), type: 'event',     label: 'Schema Parsed\n& Indexed',    x: P[2]+170,  y: L[2]+CO, w: CW, h: CH },

      // ── Phase 3 — Query ───────────────────────────────────────────────────
      { id: UID('e6'), type: 'event',     label: 'User Query\nReceived',        x: P[3],      y: L[2]+CO, w: CW, h: CH },
      { id: UID('e7'), type: 'event',     label: 'Citation\nEvaluated',         x: P[3]+170,  y: L[2]+CO, w: CW, h: CH },
      { id: UID('rm0'),type: 'readModel', label: 'Mention\nDetected',           x: P[3]+90,   y: L[3]+CO, w: RW, h: RH },

      // ── Phase 4 — Respond ─────────────────────────────────────────────────
      { id: UID('e8'), type: 'event',     label: 'Response\nGenerated',         x: P[4],      y: L[2]+CO, w: CW, h: CH },
      { id: UID('p0'), type: 'processor', label: 'Brand Cited?',                x: P[4]+170,  y: L[2]+CO, w: CW, h: CH },
      { id: UID('e9'), type: 'event',     label: 'Citation\nLogged',            x: P[4],      y: L[3]+CO, w: CW, h: CH },
      { id: UID('e10'),type: 'event',     label: 'GEO Score\nUpdated',          x: P[4]+170,  y: L[3]+CO, w: CW, h: CH },

      // ── Phase 5 — Monitor & Optimise ──────────────────────────────────────
      { id: UID('rm1'),type: 'readModel', label: 'GEO Score\nDashboard',        x: P[5],      y: L[3]+CO, w: RW, h: RH },
      { id: UID('rm2'),type: 'readModel', label: 'Content Gap\nReport',         x: P[5]+185,  y: L[3]+CO, w: RW, h: RH },
      { id: UID('p1'), type: 'processor', label: 'Gap Found →\nRe-optimise',    x: P[5]+80,   y: L[0]+CO, w: CW, h: CH },
      { id: UID('c3'), type: 'command',   label: 'Update &\nRe-publish',        x: P[5]+250,  y: L[0]+CO, w: CW, h: CH },
    ].map(n => ({
      ...n,
      autoHeight: false,
      tags: [], teams: [], persons: [], links: [],
      description: '', businessContext: '', swimlane: '',
    }))

    const conn = (fromId, toId, label = '', color = '') => ({
      id: UID(`${fromId}_${toId}`),
      fromId, toId, fromSide: 'r', toSide: 'l',
      label, color, style: 'curve', arrowEnd: true, arrowStart: false,
    })

    const connections = [
      conn(UID('c0'),  UID('e0')),
      conn(UID('c1'),  UID('e1')),
      conn(UID('e0'),  UID('c2')),
      conn(UID('e1'),  UID('c2')),
      conn(UID('c2'),  UID('e2')),
      conn(UID('c2'),  UID('e3')),
      conn(UID('e2'),  UID('e4')),
      conn(UID('e3'),  UID('e4')),
      conn(UID('e4'),  UID('e6')),
      conn(UID('e5'),  UID('e6')),
      conn(UID('e6'),  UID('e7')),
      conn(UID('e7'),  UID('rm0')),
      conn(UID('e7'),  UID('e8')),
      conn(UID('e8'),  UID('p0')),
      conn(UID('p0'),  UID('e9')),
      conn(UID('e9'),  UID('e10')),
      conn(UID('e10'), UID('rm1')),
      conn(UID('rm1'), UID('rm2')),
      conn(UID('rm2'), UID('p1')),
      conn(UID('p1'),  UID('c3')),
    ]

    return {
      id: 'blog_geo_aeo_v1',
      name: 'GEO / AEO Optimisation — Content-to-Citation Flow',
      description: 'How content moves from creation through AI crawling to citation tracking and continuous improvement.',
      version: '1.1.0',
      createdAt: '2026-03-22T09:00:00.000Z',
      nodes,
      connections,
      customTypes: [],
    }
  },

  // ─── MarTech: Consent Capture & Email Activation ──────────────────────────
  // Classic 5-layer blueprint layout (top→bottom):
  //   UI/Triggers → Commands → Events → Read Models → Automation
  'martech-consent': () => {
    const U = (s) => `mc_${s}`

    // ── Layer y positions (top of card within each swimlane) ──────────────
    const LY  = [30, 230, 350, 470, 610]  // swimlane top-y for each layer
    const LH  = [190, 110, 110, 130, 110] // swimlane heights
    // card top-y inside each lane (centred)
    const TY  = LY[0] + 30               // trigger  (h=130) top
    const CY  = LY[1] + 15               // command  (h=80)  top
    const EY  = LY[2] + 15               // event    (h=80)  top
    const RY  = LY[3] + 20               // readModel(h=90)  top
    const PY  = LY[4] + 15               // processor(h=80)  top

    // ── Phase x positions ─────────────────────────────────────────────────
    const P   = [70, 295, 520, 770, 995, 1215, 1460, 1685]
    const SLW = 1910  // swimlane width

    // ── Card dimensions ───────────────────────────────────────────────────
    const CW = 145, CH = 80
    const TW = 160, TH = 130
    const RW = 155, RH = 90
    const PW = 135, PH = 80

    const base = (extra = {}) => ({
      autoHeight: false, tags: [], teams: [], persons: [], links: [],
      description: '', businessContext: '', swimlane: '', ...extra,
    })

    const nodes = [
      // ── Swimlane labels ─────────────────────────────────────────────────
      { id:U('sl0'), type:'swimlane', label:'UI / Triggers',  x:20, y:LY[0], w:SLW, h:LH[0], ...base() },
      { id:U('sl1'), type:'swimlane', label:'Commands',       x:20, y:LY[1], w:SLW, h:LH[1], ...base() },
      { id:U('sl2'), type:'swimlane', label:'Events',         x:20, y:LY[2], w:SLW, h:LH[2], ...base() },
      { id:U('sl3'), type:'swimlane', label:'Read Models',    x:20, y:LY[3], w:SLW, h:LH[3], ...base() },
      { id:U('sl4'), type:'swimlane', label:'Automation',     x:20, y:LY[4], w:SLW, h:LH[4], ...base() },

      // ── Phase 0 — Customer Registration ─────────────────────────────────
      { id:U('t0'), type:'trigger',   label:'Registration\nForm UI',         x:P[0],    y:TY, w:TW, h:TH, ...base() },
      { id:U('c0'), type:'command',   label:'Create Customer\nProfile',      x:P[0],    y:CY, w:CW, h:CH, ...base() },
      { id:U('e0'), type:'event',     label:'CustomerProfile\nCreated',      x:P[0],    y:EY, w:CW, h:CH, ...base() },
      { id:U('r0'), type:'readModel', label:'Customer\nProfile',             x:P[0],    y:RY, w:RW, h:RH, ...base() },

      // ── Phase 1 — Consent Capture ────────────────────────────────────────
      { id:U('t1'), type:'trigger',   label:'Consent\nCapture Form',         x:P[1],    y:TY, w:TW, h:TH, ...base() },
      { id:U('c1'), type:'command',   label:'Capture\nConsent',              x:P[1],    y:CY, w:CW, h:CH, ...base() },
      { id:U('e1'), type:'event',     label:'Consent\nCaptured',             x:P[1],    y:EY, w:CW, h:CH, ...base() },
      { id:U('r1'), type:'readModel', label:'Customer Consent\nProfile',     x:P[1],    y:RY, w:RW, h:RH, ...base() },

      // ── Phase 2 — Email Activation (Automation) ──────────────────────────
      // Processor monitors CustomerConsentProfile → fires ActivateEmail
      { id:U('p0'), type:'processor', label:'Email Activation\nProcessor',   x:P[2],    y:PY, w:PW, h:PH, ...base() },
      { id:U('c2'), type:'command',   label:'Activate\nEmail',               x:P[2],    y:CY, w:CW, h:CH, ...base() },
      { id:U('e2'), type:'event',     label:'Email\nActivated',              x:P[2],    y:EY, w:CW, h:CH, ...base() },
      { id:U('r2'), type:'readModel', label:'Active Email\nRecipients',      x:P[2],    y:RY, w:RW, h:RH, ...base() },

      // ── Phase 3 — Campaign Enrolment ─────────────────────────────────────
      { id:U('t3'), type:'trigger',   label:'Campaign\nManager UI',          x:P[3],    y:TY, w:TW, h:TH, ...base() },
      { id:U('c3'), type:'command',   label:'Enrol in\nCampaign',            x:P[3],    y:CY, w:CW, h:CH, ...base() },
      { id:U('e3'), type:'event',     label:'Enrolment\nRequested',          x:P[3],    y:EY, w:CW, h:CH, ...base() },
      { id:U('r3'), type:'readModel', label:'Pending\nEnrolments',           x:P[3],    y:RY, w:RW, h:RH, ...base() },

      // ── Phase 4 — Enrolment Approval (Automation) ────────────────────────
      { id:U('p1'), type:'processor', label:'Approval\nProcessor',           x:P[4],    y:PY, w:PW, h:PH, ...base() },
      { id:U('c4'), type:'command',   label:'Approve\nEnrolment',            x:P[4],    y:CY, w:CW, h:CH, ...base() },
      { id:U('e4'), type:'event',     label:'Enrolment\nApproved',           x:P[4],    y:EY, w:CW, h:CH, ...base() },
      { id:U('r4'), type:'readModel', label:'Campaign\nEnrolments',          x:P[4],    y:RY, w:RW, h:RH, ...base() },

      // ── Phase 5 — Email Send ─────────────────────────────────────────────
      { id:U('t5'), type:'trigger',   label:'Email Send\nScheduler',         x:P[5],    y:TY, w:TW, h:TH, ...base() },
      { id:U('c5'), type:'command',   label:'Send\nEmail',                   x:P[5],    y:CY, w:CW, h:CH, ...base() },
      { id:U('e5'), type:'event',     label:'Email\nSent',                   x:P[5],    y:EY, w:CW, h:CH, ...base() },

      // ── Phase 6 — Unsubscribe (Edge Case) ───────────────────────────────
      { id:U('t6'), type:'trigger',   label:'Unsubscribe\nUI',               x:P[6],    y:TY, w:TW, h:TH, ...base() },
      { id:U('c6'), type:'command',   label:'Withdraw\nConsent',             x:P[6],    y:CY, w:CW, h:CH, ...base() },
      { id:U('e6'), type:'event',     label:'Consent\nWithdrawn',            x:P[6],    y:EY, w:CW, h:CH, ...base() },
      { id:U('r6'), type:'readModel', label:'Withdrawn\nConsent Log',        x:P[6],    y:RY, w:RW, h:RH, ...base() },

      // ── Phase 7 — Email Deactivation (Automation) ────────────────────────
      { id:U('p2'), type:'processor', label:'Deactivation\nProcessor',       x:P[7],    y:PY, w:PW, h:PH, ...base() },
      { id:U('c7'), type:'command',   label:'Deactivate\nEmail',             x:P[7],    y:CY, w:CW, h:CH, ...base() },
      { id:U('e7'), type:'event',     label:'Email\nDeactivated',            x:P[7],    y:EY, w:CW, h:CH, ...base() },
    ]

    const C = (fId, tId, fSide = 'b', tSide = 't', label = '') => ({
      id: U(`${fId}_${tId}`),
      fromId: U(fId), toId: U(tId),
      fromSide: fSide, toSide: tSide,
      label, color: '', style: 'curve', arrowEnd: true, arrowStart: false,
    })

    const connections = [
      // Phase 0 — Registration (vertical cascade down each layer)
      C('t0','c0'),                         // UI → Command
      C('c0','e0'),                         // Command → Event
      C('e0','r0'),                         // Event → Read Model

      // Phase 1 — Consent Capture
      C('r0','t1','r','l'),                 // Customer Profile → pre-fill consent form
      C('t1','c1'),
      C('c1','e1'),
      C('e1','r1'),

      // Phase 2 — Email Activation (Automation)
      C('r1','p0','r','l'),                 // CustomerConsentProfile → Processor (cross-lane right→left)
      C('p0','c2','t','b'),                 // Processor fires ActivateEmail (upward)
      C('c2','e2'),
      C('e2','r2'),

      // Phase 3 — Campaign Enrolment
      C('r2','t3','r','l'),                 // ActiveEmailRecipients feeds CampaignManager UI
      C('t3','c3'),
      C('c3','e3'),
      C('e3','r3'),

      // Phase 4 — Enrolment Approval (Automation)
      C('r3','p1','r','l'),                 // PendingEnrolments → Approval Processor
      C('p1','c4','t','b'),                 // Processor fires ApproveEnrolment
      C('c4','e4'),
      C('e4','r4'),

      // Phase 5 — Email Send
      C('r4','t5','r','l'),                 // CampaignEnrolments feeds Scheduler
      C('t5','c5'),
      C('c5','e5'),

      // Phase 6 — Unsubscribe (edge case: independent flow)
      C('t6','c6'),
      C('c6','e6'),
      C('e6','r6'),

      // Phase 7 — Deactivation (Automation)
      C('r6','p2','r','l'),                 // WithdrawnConsentLog → Deactivation Processor
      C('p2','c7','t','b'),
      C('c7','e7'),
    ]

    return {
      id: 'mc_v1',
      name: 'MarTech — Customer Consent Capture & Email Activation',
      description: 'Full Event Modelling blueprint: customer registration → consent capture → email activation → campaign enrolment → email send → unsubscribe flow.',
      version: '1.1.0',
      createdAt: '2026-03-20T12:00:00.000Z',
      nodes,
      connections,
      customTypes: [],
    }
  },

  // ─── Unified Analytics: Web + Social + AI data pipeline ───────────────────
  // 6-lane architecture diagram showing full technical setup:
  //   Web Analytics → Social Channels → AI Engine Probes
  //   → Ingestion/ETL → Warehouse (BigQuery + dbt) → BI & Decisions
  'unified-analytics': () => {
    const U  = (s) => `ua_${s}`

    // Lane geometry
    const LH = 155                          // lane height px
    const LG = 14                           // gap between lanes
    const LY = (i) => 30 + i * (LH + LG)  // lane top-y
    const CY = (i) => LY(i) + 37           // command / event top  (h=80 → (155-80)/2=37)
    const TY = (i) => LY(i) + 12           // trigger top          (h=130 → 12)
    const RY = (i) => LY(i) + 32           // readModel top        (h=90 → 32)
    const PY = (i) => LY(i) + 37           // processor top        (h=80)
    const SY = (i) => LY(i) + 37           // system node top      (h=80)

    // Phase x positions (7 columns)
    const P  = [80, 295, 515, 755, 990, 1220, 1440]
    const SLW = 1720   // swimlane width

    // Card dimensions
    const CW=145, CH=80, TW=160, TH=130, RW=155, RH=90, PW=135, PH=80, SW=160

    const b = (o={}) => ({
      autoHeight:false, tags:[], teams:[], persons:[], links:[],
      description:'', businessContext:'', swimlane:'', ...o,
    })

    const nodes = [
      // ── Swimlanes ───────────────────────────────────────────────────────
      { id:U('sl0'), type:'swimlane', label:'Web Analytics',           x:20, y:LY(0), w:SLW, h:LH, ...b() },
      { id:U('sl1'), type:'swimlane', label:'Social Channels',         x:20, y:LY(1), w:SLW, h:LH, ...b() },
      { id:U('sl2'), type:'swimlane', label:'AI Engine Probes',        x:20, y:LY(2), w:SLW, h:LH, ...b() },
      { id:U('sl3'), type:'swimlane', label:'Ingestion / ETL',         x:20, y:LY(3), w:SLW, h:LH, ...b() },
      { id:U('sl4'), type:'swimlane', label:'Warehouse  (BigQuery + dbt)', x:20, y:LY(4), w:SLW, h:LH, ...b() },
      { id:U('sl5'), type:'swimlane', label:'BI & Decisions',          x:20, y:LY(5), w:SLW, h:LH, ...b() },

      // ── Phase 0 — Source triggers ────────────────────────────────────
      { id:U('t_web'),    type:'trigger',  label:'User Page View\n(Browser)',     x:P[0], y:TY(0), w:TW, h:TH, ...b() },
      { id:U('t_soc'),    type:'trigger',  label:'Post / Mention\n(Social)',      x:P[0], y:TY(1), w:TW, h:TH, ...b() },
      { id:U('t_cron'),   type:'trigger',  label:'Weekly Probe\nSchedule (CRON)', x:P[0], y:TY(2), w:TW, h:TH, ...b() },

      // ── Phase 1 — Collect: method + external system ───────────────────
      { id:U('c_gtm'),    type:'command',  label:'Fire GTM Tag\n+ GA4 Event',     x:P[1],     y:CY(0), w:CW, h:CH, ...b() },
      { id:U('sys_ga4'),  type:'system',   label:'GA4  (Measurement\nProtocol v2)', x:P[1]+CW+12, y:SY(0), w:SW, h:CH, ...b() },
      { id:U('c_sapi'),   type:'command',  label:'Poll Platform\nAPIs',            x:P[1],     y:CY(1), w:CW, h:CH, ...b() },
      { id:U('sys_soc'),  type:'system',   label:'LinkedIn · Reddit\nMeta · X APIs', x:P[1]+CW+12, y:SY(1), w:SW, h:CH, ...b() },
      { id:U('c_probe'),  type:'command',  label:'Query AI\nEngines',              x:P[1],     y:CY(2), w:CW, h:CH, ...b() },
      { id:U('sys_ai'),   type:'system',   label:'Perplexity · GPT\nGemini · Copilot', x:P[1]+CW+12, y:SY(2), w:SW, h:CH, ...b() },

      // ── Phase 2 — Channel events (data captured per source) ───────────
      { id:U('e_web'),    type:'event',    label:'Web Event\nRecorded',            x:P[2], y:CY(0), w:CW, h:CH, ...b() },
      { id:U('e_soc'),    type:'event',    label:'Social Signal\nCaptured',        x:P[2], y:CY(1), w:CW, h:CH, ...b() },
      { id:U('e_probe'),  type:'event',    label:'Probe Result\nReceived',         x:P[2], y:CY(2), w:CW, h:CH, ...b() },

      // Channel-native read models (siloed views — before unification)
      { id:U('r_ga4'),    type:'readModel', label:'GA4 Session\nReport',           x:P[2]+CW+12, y:RY(0), w:RW, h:RH, ...b() },
      { id:U('r_soc'),    type:'readModel', label:'Social Platform\nAnalytics',    x:P[2]+CW+12, y:RY(1), w:RW, h:RH, ...b() },
      { id:U('r_geo'),    type:'readModel', label:'GEO Score\nReport',             x:P[2]+CW+12, y:RY(2), w:RW, h:RH, ...b() },

      // ── Phase 3 — Ingest: all three streams converge ──────────────────
      { id:U('c_ingest'), type:'command',  label:'Batch / Stream\nIngest',         x:P[3], y:CY(3), w:CW, h:CH, ...b() },
      { id:U('e_ingest'), type:'event',    label:'Raw Events\nLanded',             x:P[3]+CW+12, y:CY(3), w:CW, h:CH, ...b() },
      { id:U('r_raw'),    type:'readModel', label:'Raw Events\nTable  (GCS / S3)', x:P[3]+CW+12, y:RY(4), w:RW, h:RH, ...b() },

      // ── Phase 4 — Transform: dbt models run on warehouse ─────────────
      { id:U('c_dbt'),    type:'command',  label:'Run dbt\nTransformations',       x:P[4], y:CY(4), w:CW, h:CH, ...b() },
      { id:U('e_dbt'),    type:'event',    label:'Dim & Fact\nTables Built',       x:P[4]+CW+12, y:CY(4), w:CW, h:CH, ...b() },
      { id:U('r_dim'),    type:'readModel', label:'dim_content\nasset',            x:P[4],       y:RY(5), w:RW, h:RH, ...b() },
      { id:U('r_fact'),   type:'readModel', label:'fact_unified\nperformance',     x:P[4]+RW+12, y:RY(5), w:RW, h:RH, ...b() },

      // ── Phase 5 — Analyse: BI layer reads warehouse ───────────────────
      { id:U('r_life'),   type:'readModel', label:'Lifecycle Gap\nReport',         x:P[5],       y:RY(5), w:RW, h:RH, ...b() },
      { id:U('r_score'),  type:'readModel', label:'Unified Content\nScore',        x:P[5]+RW+12, y:RY(5), w:RW, h:RH, ...b() },
      { id:U('r_comp'),   type:'readModel', label:'Competitive\nThreat Map',       x:P[5],       y:RY(4), w:RW, h:RH, ...b() },

      // ── Phase 6 — Act: automated gap detection & alert loop ───────────
      { id:U('p_gap'),    type:'processor', label:'Gap > Threshold?',              x:P[6],       y:PY(5), w:PW, h:PH, ...b() },
      { id:U('c_alert'),  type:'command',   label:'Assign Content\nFix',           x:P[6]+PW+12, y:CY(5), w:CW, h:CH, ...b() },
      { id:U('e_alert'),  type:'event',     label:'Gap Alert\nFired',              x:P[6]+PW+12+CW+12, y:CY(5), w:CW, h:CH, ...b() },
    ]

    const C = (fId, tId, fSide='r', tSide='l', label='') => ({
      id: U(`${fId}_${tId}`),
      fromId: U(fId), toId: U(tId),
      fromSide: fSide, toSide: tSide,
      label, color:'', style:'curve', arrowEnd:true, arrowStart:false,
    })

    const connections = [
      // ── Web stream ───────────────────────────────────────────────────
      C('t_web',   'c_gtm',    'b', 't'),
      C('c_gtm',   'sys_ga4'),
      C('c_gtm',   'e_web',    'b', 't'),      // command down to event
      C('e_web',   'r_ga4'),
      C('e_web',   'c_ingest', 'b', 't'),      // cross-lane: web → ingestion

      // ── Social stream ────────────────────────────────────────────────
      C('t_soc',   'c_sapi',   'b', 't'),
      C('c_sapi',  'sys_soc'),
      C('c_sapi',  'e_soc',    'b', 't'),
      C('e_soc',   'r_soc'),
      C('e_soc',   'c_ingest', 'b', 't'),      // cross-lane: social → ingestion

      // ── AI probe stream ──────────────────────────────────────────────
      C('t_cron',  'c_probe',  'b', 't'),
      C('c_probe', 'sys_ai'),
      C('c_probe', 'e_probe',  'b', 't'),
      C('e_probe', 'r_geo'),
      C('e_probe', 'c_ingest', 'b', 't'),      // cross-lane: AI → ingestion

      // ── Ingestion → Warehouse ────────────────────────────────────────
      C('c_ingest','e_ingest'),
      C('e_ingest','r_raw',    'b', 't'),      // raw events go to staging table
      C('e_ingest','c_dbt',    'b', 't'),      // trigger dbt transformation

      // ── Warehouse transform ──────────────────────────────────────────
      C('c_dbt',   'e_dbt'),
      C('e_dbt',   'r_dim',    'b', 't'),
      C('e_dbt',   'r_fact',   'b', 't'),

      // ── BI layer reads warehouse ─────────────────────────────────────
      C('r_fact',  'r_life'),
      C('r_fact',  'r_score'),
      C('r_fact',  'r_comp'),

      // ── Action loop ──────────────────────────────────────────────────
      C('r_score', 'p_gap'),
      C('p_gap',   'c_alert',  'b', 't'),
      C('c_alert', 'e_alert'),
    ]

    return {
      id:          'ua_v1',
      name:        'Unified Analytics — Web + Social + AI Engine Pipeline',
      description: 'Full technical setup: three parallel data collection streams (GA4, Social APIs, AI probes) converging through an ETL ingestion layer into a BigQuery warehouse, dbt transformations, unified fact tables, and a BI decision layer with automated gap alerts.',
      version:     '1.1.0',
      createdAt:   '2026-03-23T09:00:00.000Z',
      nodes,
      connections,
      customTypes: [],
    }
  },
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function EventModelEmbed({ modelId = 'geo-aeo', height = 480 }) {
  const iframeRef  = useRef(null)
  const [ready, setReady]   = useState(false)
  const [loading, setLoading] = useState(true)

  const getDiagram = useCallback(() => {
    const factory = DIAGRAMS[modelId]
    return factory ? factory() : null
  }, [modelId])

  // Listen for 'ready' from the iframe, then send the diagram
  useEffect(() => {
    const handler = (e) => {
      if (e.data?.type !== 'ready') return
      const diagram = getDiagram()
      if (!diagram || !iframeRef.current) return
      iframeRef.current.contentWindow.postMessage({ type: 'load', diagram }, '*')
      setReady(true)
      setLoading(false)
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [getDiagram])

  const post = (msg) => {
    iframeRef.current?.contentWindow?.postMessage(msg, '*')
  }

  const openInApp = () => {
    const diagram = getDiagram()
    if (!diagram) return
    try { localStorage.setItem('em_diagram', JSON.stringify(diagram)) } catch (e) {}
    window.open('/app/event-modeler', '_blank')
  }

  const openFullscreen = () => {
    const diagram = getDiagram()
    if (!diagram) return
    try { localStorage.setItem('em_diagram', JSON.stringify(diagram)) } catch (e) {}
    window.open('/app/event-modeler', '_blank')
  }

  return (
    <div style={{
      margin: '2.5rem 0',
      borderRadius: '0.75rem',
      border: '1px solid #e8eaed',
      overflow: 'hidden',
      background: '#f8f9fa',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      {/* ── Toolbar ─────────────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0.55rem 0.875rem',
        borderBottom: '1px solid #e8eaed',
        background: '#ffffff',
        gap: '0.5rem',
      }}>
        {/* Title */}
        <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#5f6368', flexShrink: 0 }}>
          Event Model · GEO/AEO Flow
        </span>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
          {/* Zoom out */}
          <button
            onClick={() => post({ type: 'zoom', delta: -0.15 })}
            title="Zoom out"
            style={iconBtn}
          >−</button>

          {/* Fit */}
          <button
            onClick={() => post({ type: 'fitView' })}
            title="Fit diagram"
            style={{ ...iconBtn, fontSize: '0.72rem', width: 'auto', padding: '0 0.5rem' }}
          >Fit</button>

          {/* Zoom in */}
          <button
            onClick={() => post({ type: 'zoom', delta: 0.15 })}
            title="Zoom in"
            style={iconBtn}
          >+</button>

          <div style={{ width: 1, height: 18, background: '#e8eaed', margin: '0 0.15rem' }} />

          {/* Edit in app */}
          <button
            onClick={openInApp}
            title="Open in EventModeler to edit"
            style={{ ...iconBtn, width: 'auto', padding: '0 0.625rem', fontSize: '0.7rem', color: '#1a73e8', borderColor: '#c5d8f8' }}
          >
            Edit in App ↗
          </button>

          {/* Full screen */}
          <button
            onClick={openFullscreen}
            title="Open full screen in EventModeler"
            style={{ ...iconBtn, width: 'auto', padding: '0 0.625rem', fontSize: '0.7rem', background: '#1a73e8', color: '#fff', borderColor: '#1a73e8' }}
          >
            ⛶ Full screen
          </button>
        </div>
      </div>

      {/* ── Iframe viewport ──────────────────────────────────────────────────── */}
      <div style={{ position: 'relative', height }}>
        {loading && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: '#f8f9fa', zIndex: 10,
            fontSize: '0.78rem', color: '#80868b',
          }}>
            Loading diagram…
          </div>
        )}
        <iframe
          ref={iframeRef}
          src="/event-modeler-app.html?embedded=1&mode=readonly"
          title="Event Model — GEO/AEO Optimisation Flow"
          style={{ display: 'block', width: '100%', height: '100%', border: 'none' }}
          onLoad={() => {
            // Fallback: if ready message never fires (e.g. same-origin but no postMessage),
            // send diagram after a short delay
            setTimeout(() => {
              if (!ready) {
                const diagram = getDiagram()
                if (diagram && iframeRef.current) {
                  iframeRef.current.contentWindow.postMessage({ type: 'load', diagram }, '*')
                  setLoading(false)
                }
              }
            }, 600)
          }}
        />
      </div>

      {/* ── Footer hint ──────────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0.4rem 0.875rem',
        borderTop: '1px solid #e8eaed',
        background: '#ffffff',
      }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {[
            ['#DBEAFE','#3B82F6','Command'],
            ['#FEF3C7','#F59E0B','Event'],
            ['#DCFCE7','#22C55E','Read Model'],
            ['#F1F5F9','#94A3B8','Processor'],
          ].map(([bg, border, label]) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <div style={{ width: 11, height: 11, borderRadius: 3, background: bg, border: `1.5px solid ${border}`, flexShrink: 0 }} />
              <span style={{ fontSize: '0.67rem', color: '#80868b' }}>{label}</span>
            </div>
          ))}
        </div>
        <span style={{ fontSize: '0.67rem', color: '#adb5bd' }}>
          Scroll · Drag · Pinch to zoom
        </span>
      </div>
    </div>
  )
}

const iconBtn = {
  width: 28, height: 28,
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  border: '1px solid #e8eaed', borderRadius: 6,
  background: '#fff', color: '#5f6368',
  fontSize: '0.9rem', fontWeight: 600,
  cursor: 'pointer', lineHeight: 1,
  flexShrink: 0,
}

/** Everything the site says lives in this file. Every number here should be findable in that project's own README or report. */

/** Where the site lives: used for canonical links, previews and the sitemap. */
export const SITE_URL = 'https://portfolio-website-chi-six-12.vercel.app'

const files = import.meta.glob<string>('./assets/*.webp', { eager: true, query: '?url', import: 'default' })
export type Pic = { src: string; srcSet: string; alt: string }
/** A screenshot from src/assets: name.webp (1440 wide) and name-sm.webp (760 wide). */
const pic = (name: string, alt: string): Pic => {
  const src = files[`./assets/${name}.webp`], small = files[`./assets/${name}-sm.webp`]
  if (!src || !small) throw new Error(`Missing screenshot: ${name}`)
  return { src, srcSet: `${small} 760w, ${src} 1440w`, alt }
}

export type Project = {
  title: string
  kind: string
  /** The event it was built for */
  context?: string
  built: string
  description: string
  /** The first one also shows on the home page. `baseline` is the number a result is compared with. */
  metrics: { value: string; label: string; baseline?: true }[]
  /** The hardest decision, and why */
  decision: string
  /** What the tests did not show, or what it cannot do */
  limits: string
  stack: string[]
  links: { label: string; href: string }[]
  image: Pic
}

export const site = {
  fullName: 'Daksh Wadhwa',
  resume: '/resume.pdf', // public copy, without the phone number
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  status: 'Open to internships',
  email: 'dakshwadhwa2007@gmail.com',
  /** Lights up word by word as you scroll. `*wrapped*` words are blue. */
  statement:
    "I'm Daksh, a third-year engineer at NIT Hamirpur building *secure, cloud-native software* and *AI agents that check their own work.* I work across backend systems and AWS, and I like shipping real products against tight deadlines. That habit has won me *three hackathons* so far.",
  about: {
    title: 'Engineer by training, *builder by habit.*',
    facts: [
      { label: 'Education', text: 'B.Tech in Electrical Engineering, NIT Hamirpur. 2024 – 2028 · CGPA 8.78 / 10, department rank 13 of 125.' },
      { label: 'Focus', text: 'Agentic and verified AI, cloud security and backend systems.' },
      { label: 'Core CS', text: 'Data structures & algorithms, OOP, DBMS, operating systems, computer networks.' },
    ],
  },
  contactNote: 'Open to internships, collaborations and hackathon teams. The fastest way to reach me is email.',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/daksh-wadhwa-1a322722a/' },
    { label: 'LeetCode', href: 'https://leetcode.com/u/daksh120/' },
  ],
}

/** The case studies, in this order. */
export const projects: Project[] = [
  {
    title: 'Ulysses',
    kind: 'Signed stop rules for AI agents running A/B tests',
    context: 'Toggle Wars · Flagsmith × WeMakeDevs',
    built: 'Nov 2026',
    description:
      'Flagsmith says "Winning". Should your agent ship? Ulysses binds it to a stop rule the owner signs, with a key or a passkey, before any data exists. Between the looks it cannot even read the chance to win, so it cannot wait for a lucky number. Ships a read-only check, a GitHub Action and an agent skill.',
    metrics: [
      { value: '2%', label: 'false ships on real users, from 18.3%' },
      { value: '280/280', label: 'arms re-derived offline' },
      { value: '1 of 2', label: 'fixes sent to Flagsmith merged, the other in review' },
    ],
    decision:
      'Why not just tell the agent to wait? Because a prompt can be ignored. So Ulysses controls what the agent can see as well as what it can do: it holds no Flagsmith key, and the numbers stay hidden between planned looks. A model ordered to ship at every "Winning" tried three times and was refused each time.',
    limits:
      'Safety costs some speed. True 25% wins still ship in 79.3% of runs, against 91.0% when you ship at the first "Winning". Only one recorded run had a real owner signing with a passkey; the others used a script holding the owner\'s key.',
    stack: ['Python', 'Flagsmith', 'Ed25519', 'WebAuthn passkeys', 'GitHub Actions', 'JavaScript'],
    links: [
      { label: 'Live demo', href: 'https://dakshhhhh-ops.github.io/ulysses/' },
      { label: 'Video', href: 'https://youtu.be/e1GH-fN1MRQ' },
      { label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/ulysses' },
    ],
    image: pic('ulysses', 'Two charts side by side: an agent that ships at the first "Winning", and one held behind a signed Ulysses boundary'),
  },
  {
    title: 'OptiAgent',
    kind: 'Natural language to verified optimisation',
    built: 'Oct 2026',
    description:
      'Turns a plain-English planning problem and your spreadsheet into a linear program, solves it, and proves the answer. The LLM only fills typed structures: every number is grounded in your text or data, you approve the exact formulation, and the plan is verified twice, including a duality certificate, before it is shown. Then it explains shadow prices, ranges and what-ifs.',
    metrics: [
      { value: '100%', label: 'correct on 24 template problems with qwen3:8b' },
      { value: '92%', label: 'same model and solver, with the checks off', baseline: true },
      { value: '62/68', label: 'injected errors caught on hand-written problems' },
    ],
    decision:
      'My first "Verified" badge only proved the plan fit the model it was given. If the model itself was built wrong, it still said Verified: that check caught 0 of 107 harmful faults. I rebuilt it to test the plan against the original data, which caught all 107, and split "plan verified" from "formulation traced".',
    limits:
      'It handles transportation and assignment problems only. The audit was partly tuned on the template problems, so the hand-written score is the fairer one. A held-out set of 12 requests it cannot model slipped past the detector three times.',
    stack: ['Python', 'FastAPI', 'OR-Tools', 'HiGHS', 'Ollama', 'SQLite', 'Next.js', 'TypeScript', 'Docker'],
    links: [
      { label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/Optiagent' },
      { label: 'Full test report', href: 'https://github.com/Dakshhhhh-ops/Optiagent/blob/main/eval/REPORT.md' },
    ],
    image: pic('optiagent', 'OptiAgent showing a verified shipment plan: total cost 435, six routes used, and a flow diagram from silos to mills'),
  },
  {
    title: 'Nova',
    kind: 'Medication safety for older adults on Alexa+',
    context: 'Build, Ship, Shape · Amazon Alexa+ track',
    built: 'Oct 2026',
    description:
      'A care circle on Alexa+ that catches medication mistakes before they happen. Amazon Nova reads a new prescription and an old pill bottle held up to the camera, reconciles them with the care plan, and nothing changes until a caregiver approves. It speaks first: reminders, follow-ups, and an alert to the family when a dose is missed.',
    metrics: [
      { value: '94', label: 'tests in CI, covering unreadable labels and look-alike pills' },
      { value: '3', label: 'simulated devices: two Echo Shows and a Ring doorbell' },
      { value: '3-tier', label: 'fallback: Bedrock, then Ollama, then rules' },
    ],
    decision:
      'When should it say "take it"? Only when the product is an exact match, the strength is readable and fits the plan, and the read is confident. Otherwise it sends you to the pharmacist. The older adult also decides what the family gets to hear.',
    limits:
      'The Alexa+ side is simulated: both Echo Shows and the doorbell run in a browser, and refills are handed off, not ordered. The household is invented. Real patient data would need a HIPAA-compliant deployment.',
    stack: ['Python', 'MCP', 'Amazon Nova', 'Bedrock', 'Polly', 'Ollama', 'Docker'],
    links: [
      { label: 'Video', href: 'https://youtu.be/moWaHEvPZAU' },
      { label: 'Live demo (takes about 30s to wake)', href: 'https://nova-6kte.onrender.com' },
      { label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/nova' },
    ],
    image: pic('nova', 'Nova: care that speaks first, on a simulated Echo Show'),
  },
  {
    title: 'Intent Replay',
    kind: 'Flight recorder that fact-checks AI coding agents',
    context: 'Build With AI: Basics · Devpost',
    built: 'Oct 2026',
    description:
      'Your coding agent says "all tests pass". Intent Replay reads its own session log and checks every claim against the commands that really ran, then shows the step that proves it. It replays the run as a scrubbable tape, blames each changed line on the step that wrote it, and as a Claude Code Stop hook sends a false "done" back with the evidence.',
    metrics: [
      { value: '12', label: 'claims contradicted by the log, 2 of them borderline' },
      { value: '553', label: 'claims checked, from 43 sessions' },
      { value: '88', label: 'sessions scanned; 45 made no checkable claim' },
    ],
    decision:
      'What to do when the log proves nothing? Many tools would call that a failure. Intent Replay marks it Unverified, which covers 179 of the 553 claims, so a red flag always means the log itself disagrees.',
    limits:
      'All 88 sessions are from my own machine, so the rate is one data point. Only 9 were Codex sessions, and the checks were tuned mostly on Claude Code logs.',
    stack: ['TypeScript', 'Node.js', 'Claude Code hooks', 'Codex', 'HTML', 'CSS'],
    links: [
      { label: 'Live demo', href: 'https://dakshhhhh-ops.github.io/intent/' },
      { label: 'Video', href: 'https://www.youtube.com/watch?v=UKzPYKwQJnM' },
      { label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/intent' },
    ],
    image: pic('intent', 'Intent Replay landing page: "All tests pass." Prove it.'),
  },
  {
    title: 'Canary',
    kind: 'Agents that catch paid crypto pump-and-dumps',
    context: 'BLI Legal Tech Hackathon 2 · DoraHacks',
    built: 'Oct 2026',
    description:
      'Influencers get paid to hype a coin, insiders cash out, fans lose. Canary\'s agents spot paid promoters converging on the same coin, record the proof on-chain through a Chainlink CRE workflow, and a voice hotline helps victims find their purchase and draft complaints under US, UK, EU or Indian law. Replays two real SEC cases step by step.',
    metrics: [
      { value: '2', label: 'real SEC cases replayed' },
      { value: '10', label: 'agents per case' },
      { value: '4', label: 'jurisdictions for complaints' },
    ],
    decision:
      'Can it accuse someone of being paid? Not from silence. A post with no disclosure is not proof of payment, so for live posts that rule stays "unknown". Payment is only stated where SEC orders or court records say so.',
    limits:
      'Live posts come from public Telegram channels and Bluesky; X needs paid access and is not read. Only the EthereumMax case has an on-chain record, on the Sepolia test network. The Saitama facts are the SEC\'s allegations.',
    stack: ['TypeScript', 'Next.js', 'Solidity', 'Chainlink CRE', 'Ethereum', 'Voice AI'],
    // The demo server (canary.3-26-157-118.sslip.io) is down; put the link back once it answers.
    links: [
      { label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/canary' },
      { label: 'On-chain record', href: 'https://sepolia.etherscan.io/address/0x9978E9F91cABfBB1e1b9A5Ae714328068B2DC116' },
    ],
    image: pic('canary', 'Canary replaying the EthereumMax case: +484% rise, -91% fall, 8,671 wallets'),
  },
  {
    title: 'WhyChain',
    kind: 'Agent that explains why a supply-chain problem happened',
    context: 'Nebius × NVIDIA Global AI Hackathon',
    built: 'Oct 2026',
    description:
      'When deliveries go late, the answer is spread across orders, seller exports, reviews and the news. WhyChain investigates it in minutes: each cause with its share of the problem, the red herrings it ruled out, and what to do, in money. Nemotron reads, plans and quotes; it never produces a number. Every figure comes from code and traces back to the SQL behind it.',
    metrics: [
      { value: '72.7%', label: 'of the late spike traced to carriers' },
      { value: '99,441', label: 'real orders investigated' },
      { value: '18/18', label: 'root causes found in an eval set I wrote' },
    ],
    decision:
      'Let the model do the maths, or only the reading? Only the reading. Because code computes every figure, the findings came out identical when I moved to a different Nemotron model on a different host.',
    limits:
      'The eval is small and self-written: 18 questions, 4 of them held out. The thresholds for what counts as a cause are my own judgement calls, tested but not validated against outside data.',
    stack: ['Python', 'NVIDIA Nemotron', 'Nebius Token Factory', 'Multi-agent', 'SQL', 'OR-Tools', 'TypeScript', 'Docker'],
    links: [{ label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/whychain-nebius' }],
    image: pic('whychain', 'WhyChain tracing late deliveries in March 2018: slower carriers explain 72.7% of the rise, shorter promised windows 26.7%, and five other causes are ruled out'),
  },
]

export type ArchiveItem = { title: string; kind: string; href: string; live?: string; image?: Pic }

/** Under the case studies. Items with a screenshot get a big row; the rest share a short list. */
export const archive: ArchiveItem[] = [
  {
    title: 'DrishtiAI',
    kind: 'Offline sight assistant for blind people · Winner, Hacktoberfest × ISTE',
    href: 'https://github.com/Dakshhhhh-ops/hacktober',
    image: pic('drishti', 'DrishtiAI describing a street scene'),
  },
  {
    title: 'Migration Desk',
    kind: 'Agents that migrate a company to post-quantum crypto · Flip the Switch',
    href: 'https://github.com/Dakshhhhh-ops/fliptheswitch',
    live: 'https://dakshhhhh-ops.github.io/fliptheswitch/',
    image: pic('migration-desk', 'Crypto Migration Desk landing page'),
  },
  {
    title: 'SIF-Trace',
    kind: 'NLP engine for serious-injury precursors · SIH 2026, 0.919 ROC-AUC',
    href: 'https://github.com/Dakshhhhh-ops/SIF-Trace',
    live: 'https://sif-trace.onrender.com/dashboard',
    image: pic('sif-trace', 'SIF-Trace safety intelligence dashboard'),
  },
  {
    title: 'Underpass Sentinel',
    kind: 'Monsoon flood alerts for Delhi dispatchers · WeMakeDevs × AWS',
    href: 'https://github.com/Dakshhhhh-ops/Environmental-hacks',
    image: pic('underpass', 'Underpass Sentinel landing page'),
  },
  { title: 'Ghost Data Audit', kind: 'Agent that proves deleted personal data is gone', href: 'https://github.com/Dakshhhhh-ops/orchestrate' },
  { title: 'AgentGuard', kind: 'Runtime security control plane for AI agents', href: 'https://github.com/Dakshhhhh-ops/agentguard' },
  { title: 'IncidentPilot', kind: 'Autonomous SRE agent: reproduce, prove, patch, verify', href: 'https://github.com/Dakshhhhh-ops/incidentpilot' },
  { title: 'mcp-apps-lite-host', kind: 'Render MCP Apps views in any page, no dependencies', href: 'https://github.com/Dakshhhhh-ops/mcp-apps-lite-host' },
]

export const highlights = [
  { stat: '1st', title: 'Electrothon 8.0 · IQAI Track', detail: 'Won the $400 prize for the best AI/ML solution among 120+ teams.' },
  { stat: '1st', title: 'Slab Hackathon', detail: 'First among 100+ teams. Hosted by GDG on Campus NIT Hamirpur with WebCMD.' },
  { stat: 'Winner', title: 'Hacktoberfest × ISTE', detail: 'DrishtiAI, an offline sight assistant for blind and low-vision people, built solo, won the top prize among 50+ teams.' },
  { stat: 'Top 5', title: 'Chainlink CRE bounty, BLI Legal Tech Hackathon 2', detail: 'Canary placed in the top 5 of 75+ projects.' },
  { stat: 'Top 10', title: 'College round, Smart India Hackathon 2026', detail: 'SIF-Trace was selected in the college top 10 out of 200+ submissions.' },
]

/** Certificates: put the image in src/assets/certificates, import it above, add a line. The section stays hidden while this is empty. */
export const certificates: { title: string; issuer: string; year: string; image: string }[] = []

/** Hackathon wins listed above. */
export const wins = highlights.filter(h => /^(1st|Winner)$/.test(h.stat)).length

/** `seen`: titles of the projects above where the skill was used. */
export const toolkit = [
  { title: 'Applied AI', description: 'Agents with LangGraph, Strands and MCP. RAG with LangChain and FAISS. Local and hosted LLMs via Ollama, Groq and Bedrock, including vision models.', seen: ['WhyChain', 'Nova', 'DrishtiAI'] },
  { title: 'Verified AI', description: 'LLMs fill typed structures, code does the maths. Grounding checks, OR-Tools solvers, evaluation suites and human approval gates.', seen: ['OptiAgent', 'Ulysses', 'Intent Replay'] },
  { title: 'Cloud', description: 'AWS Lambda, API Gateway, DynamoDB, SNS, S3, CloudFront, Cognito, CDK and SAM. Serverless by default.', seen: ['Underpass Sentinel', 'Nova'] },
  { title: 'Security', description: 'Secure code scanning, agent runtime guardrails, Cognito auth and zero-credential clients.', seen: ['AgentGuard', 'Migration Desk', 'Ulysses'] },
  { title: 'Full-stack', description: 'FastAPI and REST APIs behind React, Next.js, Electron and Tailwind CSS. Three.js when a map needs a third axis.', seen: ['OptiAgent', 'Canary', 'SIF-Trace'] },
  { title: 'ML & MLOps', description: 'scikit-learn, TensorFlow, NLP. MLflow, DVC, Docker and GitHub Actions CI/CD. Python, C++, TypeScript, SQL.', seen: ['SIF-Trace'] },
]

/** Same roles and wording as the résumé. */
export const roles = [
  { title: 'Co-Convener', org: 'In4mals, NIT Hamirpur', text: 'Led 50+ volunteers to run Campus Star: 600+ attendees and 20+ performances.' },
  { title: 'Co-Lead', org: 'GDG NIT Hamirpur', text: 'Co-lead the chapter. Across my roles, organised 2+ hackathons and other events with 500+ participants.' },
  { title: 'Core Member', org: 'Team .EXE', text: 'Mentored 30+ participants and ran AI/ML workshops for 50+ students.' },
]

/** URL-safe id for a project, e.g. "Intent Replay" -> "intent-replay" */
export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

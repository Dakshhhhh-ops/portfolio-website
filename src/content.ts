/**
 * Everything the site says lives in this file.
 * Edit the values below — no need to touch the components.
 */
import canaryShot from './assets/canary.webp'
import drishtiShot from './assets/drishti.webp'
import intentShot from './assets/intent.webp'
import migrationShot from './assets/migration-desk.webp'
import novaShot from './assets/nova.webp'
import sifTraceShot from './assets/sif-trace.webp'
import ulyssesShot from './assets/ulysses.webp'
import underpassShot from './assets/underpass.webp'
import whychainShot from './assets/whychain.webp'

export type Colors = { c1: string; c2: string; ink: string }

export type Project = {
  title: string
  /** Short word set large behind the placeholder artwork (defaults to the title) */
  word?: string
  kind: string
  /** Optional line shown beside the kind, e.g. the event it was built for */
  context?: string
  role?: string
  description: string
  /** built: a fact about what was built, not a measured result, so it is never stamped Verified. */
  metrics?: { value: string; label: string; built?: true }[]
  stack: string[]
  links: { label: string; href: string }[]
  /** Placeholder artwork style, used until `image` is set */
  mock: 'browser' | 'phone'
  /**
   * Illustrative terminal session drawn over the placeholder artwork (used until `image` is set).
   * Lines starting with `$` or `>` are input; `+` success, `!` warning, `-` muted output.
   */
  terminal?: string[]
  colors: Colors
  /** Real screenshot: drop the file in src/assets, import it above, and set it here */
  image?: { src: string; alt: string }
}

export type Highlight = {
  /** Numbers in the stat count up from zero, e.g. "200+" or "Top 10" */
  stat: string
  title: string
  detail: string
  colors: Colors
}

export const site = {
  name: 'Daksh',
  fullName: 'Daksh Wadhwa',
  role: 'Electrical Engineering Student',
  resume: '', // e.g. '/resume.pdf'; the button stays hidden while this is empty
  location: 'NIT Hamirpur, IN',
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  status: 'Open to internships',
  email: 'dakshwadhwa2007@gmail.com',
  /** `*wrapped*` words are set in the italic serif */
  intro: 'Secure, cloud-native software and applied-AI systems that *actually ship.*',
  /** Cycles under the role in the hero */
  focus: ['Agentic AI', 'Cloud & serverless', 'Security-first', 'Verified AI', 'Serverless on AWS'],
  tags: ['AI agents', 'Verified AI', 'AWS', 'Serverless', 'Security', 'Python', 'TypeScript'],
  marquee: ['Agentic AI', 'Verified, not guessed', 'Cloud-native', 'Security-first', 'Human in the loop', 'Evals, not vibes'],
  /** Lights up word by word as you scroll. `*wrapped*` words are set in the italic serif. */
  statement:
    "I'm Daksh, a third-year engineer at NIT Hamirpur building *secure, cloud-native software* and *AI agents that check their own work.* I work across backend systems and AWS, and I like shipping real products against tight deadlines. That habit has won me *three hackathons* so far.",
  about: {
    title: 'Engineer by training, *builder by habit.*',
    facts: [
      { label: 'Education', text: 'B.Tech in Electrical Engineering, NIT Hamirpur. 2024 – 2028 · CGPA 8.78 / 10.' },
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

const blue: Colors = { c1: '#2b3cff', c2: '#080b33', ink: '#dfe3ff' }
const orange: Colors = { c1: '#ff6a3d', c2: '#3a0f02', ink: '#ffe9df' }
const lime: Colors = { c1: '#d9ff5a', c2: '#33400a', ink: '#10140a' }
const sand: Colors = { c1: '#e9e3d6', c2: '#8d8674', ink: '#141310' }
const coal: Colors = { c1: '#24221f', c2: '#0f0e0d', ink: '#edeae3' }
const violet: Colors = { c1: '#8b5cff', c2: '#1a0b3d', ink: '#efe8ff' }
const mint: Colors = { c1: '#5fe3b3', c2: '#0b3b2c', ink: '#06140f' }
const yellow: Colors = { c1: '#ffd60a', c2: '#4a3a00', ink: '#141100' }

/** Shown as stacking cards, in this order. */
export const projects: Project[] = [
  {
    title: 'Ulysses',
    kind: 'Signed stop rules for AI agents running A/B tests',
    context: 'Toggle Wars · Flagsmith × WeMakeDevs',
    description:
      'Flagsmith says "Winning". Should your agent ship? Ulysses binds it to a stop rule the owner signs, with a key or a passkey, before any data exists. Between the looks it cannot even read the chance to win, so it cannot wait for a lucky number. Ships a read-only check, a GitHub Action and an agent skill, and opened two upstream PRs in Flagsmith.',
    metrics: [
      { value: '2%', label: 'false ships on real users, from 18.3%' },
      { value: '280/280', label: 'arms re-derived offline' },
      { value: '2', label: 'upstream PRs to Flagsmith', built: true },
    ],
    stack: ['Python', 'Flagsmith', 'Ed25519', 'WebAuthn passkeys', 'GitHub Actions', 'JavaScript'],
    links: [
      { label: 'Live demo', href: 'https://dakshhhhh-ops.github.io/ulysses/' },
      { label: 'Video', href: 'https://youtu.be/e1GH-fN1MRQ' },
      { label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/ulysses' },
    ],
    mock: 'browser',
    colors: sand,
    image: { src: ulyssesShot, alt: 'Ulysses: an agent that cannot ship on a lucky number' },
  },
  {
    title: 'OptiAgent',
    kind: 'Natural language to verified optimisation',
    description:
      'Turns a plain-English planning problem and your spreadsheet into a linear program, solves it, and proves the answer. The LLM only fills typed structures: every number is grounded in your text or data, you approve the exact formulation, and the plan is verified twice, including a duality certificate, before it is shown. Then it explains shadow prices, ranges and what-ifs.',
    metrics: [
      { value: '100%', label: 'correct optima · qwen3:8b' },
      { value: '4%', label: 'same LLM, unverified' },
      { value: '204/204', label: 'injected errors caught' },
    ],
    stack: ['Python', 'FastAPI', 'OR-Tools', 'HiGHS', 'Ollama', 'SQLite', 'Next.js', 'TypeScript', 'Docker'],
    links: [{ label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/Optiagent' }],
    mock: 'browser',
    terminal: [
      '> ship from 3 plants to 4 stores at least cost',
      '- extracted: transportation problem',
      '+ grounding: every number found in your text',
      '- you approved the formulation',
      '+ solved · OR-Tools GLOP · optimal',
      '+ verified against data · duality certificate',
      '- shadow price: plant B capacity',
    ],
    colors: violet,
  },
  {
    title: 'Nova',
    kind: 'Medication safety for older adults on Alexa+',
    context: 'Build, Ship, Shape · Amazon Alexa+ track',
    description:
      'A care circle on Alexa+ that catches medication mistakes before they happen. Amazon Nova reads a new prescription and an old pill bottle held up to the Echo Show, reconciles them with the care plan, and nothing changes until a caregiver approves. It speaks first: reminders, follow-ups, and an alert to the family when a dose is missed.',
    metrics: [
      { value: 'MCP', label: 'server for Alexa+', built: true },
      { value: '3', label: 'devices · 2 Echo Shows + Ring', built: true },
      { value: '3-tier', label: 'fallback · Bedrock → Ollama → rules', built: true },
    ],
    stack: ['Python', 'MCP', 'Amazon Nova', 'Bedrock', 'Polly', 'Ollama', 'Docker'],
    links: [
      { label: 'Live demo', href: 'https://nova-6kte.onrender.com' },
      { label: 'Video', href: 'https://youtu.be/moWaHEvPZAU' },
      { label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/nova' },
    ],
    mock: 'browser',
    colors: blue,
    image: { src: novaShot, alt: 'Nova: care that speaks first, on an Echo Show' },
  },
  {
    title: 'Intent Replay',
    word: 'Intent',
    kind: 'Flight recorder that fact-checks AI coding agents',
    context: 'Build With AI: Basics · Devpost',
    description:
      'Your coding agent says "all tests pass". Intent Replay reads its own session log and checks every claim against the commands that really ran, then shows the step that proves it. It replays the run as a scrubbable tape, blames each changed line on the step that wrote it, and as a Claude Code Stop hook sends a false "done" back with the evidence.',
    metrics: [
      { value: '88', label: 'real agent sessions audited' },
      { value: '553', label: 'claims checked' },
      { value: '12', label: 'false claims caught' },
    ],
    stack: ['TypeScript', 'Node.js', 'Claude Code hooks', 'Codex', 'HTML', 'CSS'],
    links: [
      { label: 'Live demo', href: 'https://dakshhhhh-ops.github.io/intent/' },
      { label: 'Video', href: 'https://www.youtube.com/watch?v=UKzPYKwQJnM' },
      { label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/intent' },
    ],
    mock: 'browser',
    colors: orange,
    image: { src: intentShot, alt: 'Intent Replay landing page: "All tests pass." Prove it.' },
  },
  {
    title: 'Canary',
    kind: 'Agents that catch paid crypto pump-and-dumps',
    context: 'BLI Legal Tech Hackathon 2 · DoraHacks',
    description:
      'Influencers get paid to hype a coin, insiders cash out, fans lose. Canary\'s agents spot paid promoters converging on the same coin, record the proof on-chain through a Chainlink CRE workflow, and a voice hotline helps victims find their purchase and draft complaints under US, UK, EU or Indian law. Replays two real SEC cases step by step.',
    metrics: [
      { value: '10', label: 'agents per case', built: true },
      { value: '2', label: 'real SEC cases replayed', built: true },
      { value: '4', label: 'jurisdictions for complaints', built: true },
    ],
    stack: ['TypeScript', 'Next.js', 'Solidity', 'Chainlink CRE', 'Ethereum', 'Voice AI'],
    links: [
      { label: 'Live demo', href: 'https://canary.3-26-157-118.sslip.io' },
      { label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/canary' },
    ],
    mock: 'browser',
    colors: yellow,
    image: { src: canaryShot, alt: 'Canary replaying the EthereumMax case: +484% rise, -91% fall, 8,671 wallets' },
  },
  {
    title: 'WhyChain',
    kind: 'Agent that explains why a supply-chain problem happened',
    context: 'Nebius × NVIDIA Global AI Hackathon',
    description:
      'When deliveries go late, the answer is spread across orders, seller exports, reviews and the news. WhyChain investigates it in minutes: each cause with its share of the problem, the red herrings it ruled out, and what to do, in money. Nemotron reads, plans and quotes; it never produces a number. Every figure comes from code and traces back to the SQL behind it.',
    metrics: [
      { value: '99,441', label: 'real orders investigated' },
      { value: '72.7%', label: 'of the late spike traced to carriers' },
      { value: '5–9', label: 'model calls per investigation', built: true },
    ],
    stack: ['Python', 'NVIDIA Nemotron', 'Nebius Token Factory', 'Multi-agent', 'SQL', 'OR-Tools', 'TypeScript', 'Docker'],
    links: [{ label: 'GitHub', href: 'https://github.com/Dakshhhhh-ops/whychain-nebius' }],
    mock: 'browser',
    colors: mint,
    image: { src: whychainShot, alt: 'WhyChain control tower with a late-delivery investigation' },
  },
]

export type ArchiveItem = {
  title: string
  kind: string
  year: string
  stack: string[]
  href: string
  colors: Colors
  image?: { src: string; alt: string }
}

/** Shorter list under the featured work. Hovering a row shows its preview. */
export const archive: ArchiveItem[] = [
  {
    title: 'Crypto Migration Desk',
    kind: 'Agents that migrate a company to post-quantum crypto · Flip the Switch',
    year: '2026',
    stack: ['JavaScript', 'Switch', 'ML-DSA'],
    href: 'https://github.com/Dakshhhhh-ops/fliptheswitch',
    colors: lime,
    image: { src: migrationShot, alt: 'Crypto Migration Desk landing page' },
  },
  {
    title: 'Ghost Data Audit',
    kind: 'Agent that proves deleted personal data is gone · HackerRank Orchestrate',
    year: '2026',
    stack: ['Python', 'SQLite', 'Groq', 'Vision'],
    href: 'https://github.com/Dakshhhhh-ops/orchestrate',
    colors: coal,
  },
  {
    title: 'AgentGuard',
    kind: 'Runtime security control plane for AI agents',
    year: '2026',
    stack: ['FastAPI', 'React', 'TypeScript'],
    href: 'https://github.com/Dakshhhhh-ops/agentguard',
    colors: lime,
  },
  {
    title: 'IncidentPilot',
    kind: 'Autonomous SRE agent: reproduce, prove, patch, verify',
    year: '2026',
    stack: ['Python', 'FastAPI', 'React'],
    href: 'https://github.com/Dakshhhhh-ops/incidentpilot',
    colors: violet,
  },
  {
    title: 'mcp-apps-lite-host',
    kind: 'Render MCP Apps views in any page · one dependency-free ES module',
    year: '2026',
    stack: ['JavaScript', 'MCP', 'Playwright'],
    href: 'https://github.com/Dakshhhhh-ops/mcp-apps-lite-host',
    colors: coal,
  },
  {
    title: 'Underpass Sentinel',
    kind: 'Monsoon flood alerts for Delhi dispatchers · WeMakeDevs × AWS',
    year: '2026',
    stack: ['Strands Agents', 'Bedrock', 'Lambda', 'SAM'],
    href: 'https://github.com/Dakshhhhh-ops/Environmental-hacks',
    colors: mint,
    image: { src: underpassShot, alt: 'Underpass Sentinel landing page' },
  },
  {
    title: 'SIF-Trace',
    kind: 'NLP engine for serious-injury precursors · SIH 2026, 0.919 ROC-AUC',
    year: '2026',
    stack: ['scikit-learn', 'FastAPI', 'React'],
    href: 'https://github.com/Dakshhhhh-ops/SIF-Trace',
    colors: sand,
    image: { src: sifTraceShot, alt: 'SIF-Trace safety intelligence dashboard' },
  },
  {
    title: 'DrishtiAI',
    kind: 'Offline sight assistant for blind people · Winner, Hacktoberfest × ISTE',
    year: '2026',
    stack: ['Qwen3-VL', 'YOLOX', 'Whisper', 'Piper'],
    href: 'https://github.com/Dakshhhhh-ops/hacktober',
    colors: yellow,
    image: { src: drishtiShot, alt: 'DrishtiAI describing a street scene' },
  },
]

export const highlights: Highlight[] = [
  {
    stat: '1st',
    title: 'Electrothon 8.0 · IQAI Track',
    detail: 'Won the $400 prize for the best AI/ML solution among 120+ teams.',
    colors: orange,
  },
  {
    stat: 'Top 10',
    title: 'Smart India Hackathon 2026',
    detail: 'SIF-Trace was selected in the college top 10 out of 200+ submissions.',
    colors: blue,
  },
  {
    stat: '1st',
    title: 'Slab Hackathon',
    detail: 'First among 100+ teams. Hosted by GDG on Campus NIT Hamirpur with WebCMD.',
    colors: lime,
  },
  {
    stat: 'Winner',
    title: 'Hacktoberfest × ISTE',
    detail: 'DrishtiAI, an offline sight assistant for blind and low-vision people, built solo, won the hackathon.',
    colors: yellow,
  },
  {
    stat: '204/204',
    title: 'Injected errors caught · OptiAgent',
    detail: 'Every injected formulation error was caught before an optimisation result was shown.',
    colors: violet,
  },
  {
    stat: '5,616',
    title: 'Spot-days backtested · Underpass Sentinel',
    detail: 'Two monsoons of observations used to validate alerts across 26 Delhi low points.',
    colors: sand,
  },
  {
    stat: '8.78',
    title: 'CGPA · NIT Hamirpur',
    detail: 'Out of 10 in Electrical Engineering — department rank 13 of 125.',
    colors: coal,
  },
]

/** Certificates: put the image in src/assets/certificates, import it above, add a line. The section stays hidden while this is empty. */
export const certificates: { title: string; issuer: string; year: string; image: string }[] = []

/** Hackathon wins listed above. */
export const wins = highlights.filter(h => /^(1st|Winner)$/.test(h.stat)).length

export const toolkit = [
  { title: 'Applied AI', description: 'Agents with LangGraph, Strands and MCP. RAG with LangChain and FAISS. Local and hosted LLMs via Ollama, Groq and Bedrock, including vision models.' },
  { title: 'Verified AI', description: 'LLMs fill typed structures, code does the maths. Grounding checks, OR-Tools solvers, evaluation suites and human approval gates.' },
  { title: 'Cloud', description: 'AWS Lambda, API Gateway, DynamoDB, SNS, S3, CloudFront, Cognito, CDK and SAM. Serverless by default.' },
  { title: 'Security', description: 'Secure code scanning, agent runtime guardrails, Cognito auth and zero-credential clients.' },
  { title: 'Full-stack', description: 'FastAPI and REST APIs behind React, Next.js, Electron and Tailwind CSS. Three.js when a map needs a third axis.' },
  { title: 'ML & MLOps', description: 'scikit-learn, TensorFlow, NLP. MLflow, DVC, Docker and GitHub Actions CI/CD. Python, C++, TypeScript, SQL.' },
]

export const roles = [
  {
    title: 'Co-Convener',
    org: 'In4mals, NIT Hamirpur',
    period: 'Present',
    description: 'Led 50+ volunteers to run Campus Star — 600+ attendees and 20+ performances — owning scheduling and on-ground logistics.',
  },
  {
    title: 'Executive',
    org: 'Team .EXE & GDG on Campus, NIT Hamirpur',
    period: 'Aug 2024 – Present',
    description: 'Led technical projects across dev and design teams, mentored 30+ participants at campus tech events, and organised AI/ML and model-deployment workshops for 50+ students.',
  },
]


/** URL-safe id for a project, e.g. "Intent Replay" -> "intent-replay" */
export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

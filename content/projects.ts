/**
 * FEATURED PROJECTS. The cards, the case studies and the /projects pages all read from here.
 * Say only what the resume, the brief or the project's own code supports. Leave a field out and its section disappears.
 */
export type Icon = "phone" | "unpack" | "search" | "brain" | "route" | "inbox" | "users" | "scan" | "file" | "wrench" | "refresh" | "lock" | "building" | "handshake" | "database" | "chart" | "compass" | "shield" | "book" | "list" | "link" | "check";
export type Stage = { name: string; icon: Icon; text: string; planned?: boolean };
export type Capability = { name: string; text: string; state?: "Built" | "In progress" | "Planned" };
export type Project = {
  slug: "apex" | "cybersure" | "executive-dashboard" | "vapt-framework" | "testing-standards";
  name: string; category: string; ownership: string; status?: string;
  /** Accent colour. */
  accent: string;
  /** One or two sentences on the card. */
  summary: string;
  badges: { name: string; planned?: boolean }[];
  cta: string;
  /** Shown on the picture. */
  demo: string;
  /** Internal work, shown with a short note that says so. */
  isPrivate: boolean;
  /** Everything below is the case study. */
  overview: string; challenge: string; contribution: string[]; solution: string;
  flow: { intro: string; stages: Stage[] };
  /** `label` is the section title: "Technologies" for software, "Standards used" for written work. */
  built?: { label: string; items: string[] };
  capabilities: Capability[];
  /** Verified results only. */
  impact?: { figures?: { value: string; label: string }[]; points: string[] };
  decisions?: { title: string; text: string }[];
  /** Add a repository link only when it is public and yours. */
  repo?: string;
};

export const projectsIntro = {
  label: "Featured projects & case studies",
  heading: "Building security solutions", mark: "that scale.",
  text: "From AI-assisted security platforms to enterprise-wide assessment automation, I build tools, frameworks and workflows that help security teams operate more efficiently and consistently.",
  note: "Private enterprise projects, shown as sanitised overviews. Every screen uses fictional data.",
};
export const projectsCta = {
  heading: "Interested in how I build security at scale?",
  text: "Let’s discuss application security, engineering challenges and opportunities to build more resilient products.",
};

export const projects: Project[] = [
  {
    slug: "apex", name: "APEX Security", category: "AI-Assisted Security Engineering", ownership: "Creator & Developer", status: "In development", accent: "#3B82F6",
    summary: "An AI-assisted security assessment platform designed to simplify application security testing across web, API, mobile and thick-client applications, beginning with Android security assessments.",
    badges: [{ name: "AI-Assisted Analysis", planned: true }, { name: "Mobile Security" }, { name: "Security Automation" }, { name: "Application Security" }, { name: "Security Reporting" }],
    cta: "Explore APEX", demo: "Concept preview", isPrivate: true,
    overview: "APEX Security is an in-house platform I am building for web, API, mobile and thick-client testing. Android came first. The platform is still in development, and this page separates what is built from what is planned.",
    challenge: "Application testing covers four very different kinds of target. Each has its own tools and habits, which makes it hard to work the same way from one assessment to the next.",
    contribution: ["Design and develop the platform.", "Built the Android module, which decompiles an application and runs a findings engine over the result."],
    solution: "The work is split into modules, starting with Android. That module takes an application apart and runs a findings engine over the result. AI-assisted features are planned as a layer on top of that engine.",
    flow: { intro: "How an Android assessment moves through APEX. The last two steps are planned.", stages: [
      { name: "Android app", icon: "phone", text: "The tester starts with an application they are authorised to assess." },
      { name: "Decompile", icon: "unpack", text: "The Android module decompiles the application so its contents can be examined." },
      { name: "Findings engine", icon: "search", text: "An engine runs over the decompiled application and lists possible weaknesses for the tester." },
      { name: "AI-assisted discovery", icon: "brain", text: "Planned. AI assistance to help the tester find weaknesses the engine does not list.", planned: true },
      { name: "Attack-path analysis", icon: "route", text: "Planned. Shows how separate weaknesses could be combined.", planned: true },
    ] },
    built: { label: "Technologies", items: ["Python", "FastAPI", "SQLAlchemy", "PostgreSQL", "React", "TypeScript"] },
    capabilities: [
      { name: "Android decompilation", text: "Takes an application apart for review.", state: "Built" },
      { name: "Findings engine", text: "Runs over the decompiled application.", state: "Built" },
      { name: "Web, API and thick-client testing", text: "Brings the other targets into the same platform.", state: "In progress" },
      { name: "AI-assisted discovery", text: "Supports the tester in finding weaknesses.", state: "Planned" },
      { name: "Attack-path analysis", text: "Connects separate weaknesses into one picture.", state: "Planned" },
    ],
    decisions: [
      { title: "Start with one target", text: "Android was built first. Web, API and thick-client testing follow on the same platform." },
      { title: "Engine first, AI second", text: "The findings engine works without AI. The planned AI features build on it instead of replacing it." },
    ],
  },
  {
    slug: "cybersure", name: "Cybersure", category: "Enterprise Security Automation", ownership: "Developed & Managed", accent: "#22D3EE",
    summary: "An enterprise Vulnerability Assessment and Penetration Testing (VAPT) lifecycle management portal designed to centralise security assessment requests, coordinate engagements, track vulnerabilities and manage remediation.",
    badges: [{ name: "VAPT Management" }, { name: "Workflow Automation" }, { name: "Risk Management" }, { name: "SLA Tracking" }, { name: "Remediation Management" }],
    cta: "View Platform Overview", demo: "Demonstration data", isPrivate: true,
    overview: "Cybersure is the portal that automates the enterprise lifecycle for Vulnerability Assessment and Penetration Testing (VAPT). It follows an assessment from the first request until the last fix is checked and closed.",
    challenge: "A security testing program involves internal testers, external partners and the teams that own each application. They all need to know what was requested, who is working on it and what is still open.",
    contribution: ["Developed the portal.", "Manage it as the portal for the enterprise VAPT lifecycle."],
    solution: "I modelled the work as one lifecycle that everyone shares. Requests, assignments, findings and fixes sit in the same place, and each assessment always has a clear current stage.",
    flow: { intro: "The seven stages of an assessment.", stages: [
      { name: "Request submitted", icon: "inbox", text: "An application team asks for a security assessment." },
      { name: "Assessment assigned", icon: "users", text: "The request goes to the security engineers who will do the work." },
      { name: "Testing in progress", icon: "scan", text: "Engineers test the application and the request shows that work is under way." },
      { name: "Findings reported", icon: "file", text: "Vulnerabilities are recorded against the assessment." },
      { name: "Remediation", icon: "wrench", text: "Owning teams fix the findings, tracked against SLA targets." },
      { name: "Revalidation", icon: "refresh", text: "The security team tests again to confirm each fix works." },
      { name: "Closure", icon: "lock", text: "The assessment closes once its findings are dealt with." },
    ] },
    capabilities: [
      { name: "Assessment requests", text: "One place to ask for security testing." },
      { name: "Engagement coordination", text: "Shows who is assigned and which stage the work has reached." },
      { name: "Vulnerability tracking", text: "Keeps findings with the assessment that produced them." },
      { name: "Remediation management", text: "Follows each fix through to revalidation." },
      { name: "SLA tracking", text: "Compares progress with agreed targets." },
    ],
    impact: { points: ["Automates the enterprise VAPT lifecycle, from request to closure.", "Gives requests, engagements, vulnerabilities and remediation one shared home."] },
  },
  {
    slug: "executive-dashboard", name: "Executive VAPT Dashboard", category: "Security Intelligence & Leadership Reporting", ownership: "Designed & Developed", accent: "#10B981",
    summary: "A centralised security dashboard providing leadership with visibility into assessment coverage, vulnerability severity, remediation progress and team performance.",
    badges: [{ name: "Executive Reporting" }, { name: "Security Analytics" }, { name: "KPI Monitoring" }, { name: "Risk Visibility" }],
    cta: "Explore Dashboard", demo: "Demonstration data", isPrivate: true,
    overview: "This dashboard gives leadership one view of every Vulnerability Assessment and Penetration Testing (VAPT) engagement by severity, status and owner, whichever team did the testing.",
    challenge: "Leaders need to know what is open, how serious it is and who owns it. That is hard to answer when in-house and partner teams each report on their own work.",
    contribution: ["Designed and developed the reporting view.", "Brought engagements run by internal and partner teams into it."],
    solution: "I built the dashboard around three questions: how severe, what status and whose job. Every engagement answers the same three, so teams can be read side by side.",
    flow: { intro: "How separate teams end up in one view.", stages: [
      { name: "In-house and partner teams", icon: "handshake", text: "Engagements run by the internal security team and by external security partners." },
      { name: "One shared record", icon: "database", text: "Every engagement is described by severity, status and owner." },
      { name: "Leadership view", icon: "chart", text: "Coverage, open risk and remediation progress on one screen." },
    ] },
    capabilities: [
      { name: "Severity", text: "Shows how serious the open findings are." },
      { name: "Status", text: "Shows where each engagement stands." },
      { name: "Ownership", text: "Shows which team is responsible." },
      { name: "Progress", text: "Shows how far remediation has moved." },
    ],
    impact: { points: ["Leadership has one view of VAPT engagements across internal and partner teams.", "Severity, status and owner are visible together for each engagement."] },
    decisions: [{ title: "Describe every engagement the same way", text: "Severity, status and owner apply to any engagement, so internal and partner work can share one view." }],
  },
  {
    slug: "vapt-framework", name: "Enterprise VAPT Operating Framework", category: "Security Strategy & Governance", ownership: "Framework Author", accent: "#A78BFA",
    summary: "An enterprise security assessment framework defining how security testing is planned, executed, measured and governed across internal teams and external security partners.",
    badges: [{ name: "Security Governance" }, { name: "SLA Management" }, { name: "RACI" }, { name: "Risk Prioritisation" }, { name: "Security Standards" }, { name: "KPI Management" }],
    cta: "Explore Framework", demo: "Simplified model", isPrivate: true,
    overview: "I wrote the operating framework for enterprise Vulnerability Assessment and Penetration Testing (VAPT). It sets out how testing is planned, carried out, measured and closed.",
    challenge: "An in-house team and two external partners test the same enterprise. Without shared rules, each would work to its own targets, owners and definition of done.",
    contribution: ["Authored the framework.", "Set the SLA targets, RACI ownership, toolchain and KPIs.", "Mapped it to recognised security standards.", "Trained four team members through a structured program and ten knowledge-transfer sessions."],
    solution: "The framework gives every assessment the same five stages. Each has an owner and a target, and the whole process maps to standards that auditors and engineers already know.",
    flow: { intro: "The five stages every assessment goes through.", stages: [
      { name: "Planning", icon: "compass", text: "Agree the scope, the owner and the target dates." },
      { name: "Assessment", icon: "scan", text: "Test with the agreed toolchain and methods." },
      { name: "Reporting", icon: "file", text: "Record findings and rank them by risk." },
      { name: "Remediation", icon: "wrench", text: "Owning teams fix findings against SLA targets." },
      { name: "Validation", icon: "shield", text: "Confirm that each fix works before closing it." },
    ] },
    built: { label: "Standards used", items: ["OWASP", "ISO 27001", "NIST", "PCI DSS", "MITRE ATT&CK"] },
    capabilities: [
      { name: "SLA targets", text: "How quickly work should happen." },
      { name: "RACI ownership", text: "Who is responsible, accountable, consulted and informed." },
      { name: "Toolchain", text: "Which tools the program uses." },
      { name: "KPIs", text: "How the program is measured." },
    ],
    impact: {
      figures: [{ value: "4", label: "team members trained" }, { value: "10", label: "knowledge-transfer sessions" }, { value: "2", label: "external partners directed" }],
      points: ["Scanner and penetration test findings go through one risk-based remediation process with SLA tracking."],
    },
    decisions: [{ title: "Build on known standards", text: "Mapping to OWASP, ISO 27001, NIST, PCI DSS and MITRE ATT&CK means the framework uses terms people already recognise." }],
  },
  {
    slug: "testing-standards", name: "Mobile & Thick-Client Security Standards", category: "Security Research & Testing Methodology", ownership: "Security Methodology Author", accent: "#F59E0B",
    summary: "A structured mobile application security standard and a 60-test-case thick-client assessment methodology designed to improve testing consistency, assessment quality and coverage.",
    badges: [{ name: "Android Security" }, { name: "iOS Security" }, { name: "Thick-Client Security" }, { name: "OWASP MASVS" }, { name: "Security Standards" }, { name: "Testing Methodology" }],
    cta: "View Methodology", demo: "Illustration", isPrivate: true,
    overview: "Two written methods for the targets that are hardest to test consistently: a mobile application security standard, and a thick-client methodology with 60 test cases.",
    challenge: "Mobile and thick-client testing can vary with the person doing it. Unless the method is written down, two testers may check different things and reach different results.",
    contribution: ["Created the mobile testing standard, based on OWASP MASVS and MASTG.", "Wrote the 60-case thick-client methodology.", "Mapped the thick-client test cases to NIST 800-53 and CWE."],
    solution: "For mobile, I built on the OWASP standards the industry already uses. For thick clients, I wrote the test cases one by one and tied them to NIST controls and CWE weaknesses.",
    flow: { intro: "From public standards to a repeatable assessment.", stages: [
      { name: "Public standards", icon: "book", text: "OWASP MASVS and MASTG for mobile. NIST 800-53 and CWE for thick clients." },
      { name: "Test cases", icon: "list", text: "A mobile standard and 60 thick-client test cases say what to check." },
      { name: "Mapping", icon: "link", text: "Thick-client cases point to the control or weakness they relate to." },
      { name: "Assessment", icon: "check", text: "Testers work from the same list each time." },
    ] },
    built: { label: "Standards used", items: ["OWASP MASVS", "OWASP MASTG", "NIST 800-53", "CWE"] },
    capabilities: [
      { name: "Mobile testing standard", text: "Based on OWASP MASVS and MASTG." },
      { name: "Thick-client methodology", text: "60 test cases for desktop software." },
      { name: "Standards mapping", text: "Links test cases to NIST 800-53 and CWE." },
    ],
    impact: { figures: [{ value: "60", label: "thick-client test cases" }], points: ["Testers share one written method for mobile and thick-client assessments."] },
    decisions: [{ title: "Reuse where a standard exists, write where it does not", text: "Mobile testing builds on OWASP MASVS and MASTG. The thick-client method needed its own set of test cases." }],
  },
];

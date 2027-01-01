/**
 * EVERYTHING IN THE TECHNICAL EXPERTISE SECTION. Edit here; the layout follows.
 * Only list what the resume backs up. `npm test` checks the structure.
 */

/** `brand` is an official logo (see techIcons in components/brand-icon.tsx). Without one, `glyph` picks a line icon. */
export type Tech = { name: string; brand?: string; glyph?: Glyph; tip?: string };
export type Glyph = "target" | "globe" | "api" | "phone" | "desktop" | "cloud" | "bug" | "shield" | "route" | "blueprint" | "code" | "sort" | "list" | "key" | "box" | "layers" | "radar" | "search" | "scan" | "syringe" | "binary" | "unpack" | "network" | "book" | "badge" | "card" | "heart" | "flag" | "grid" | "gate" | "spark" | "chart" | "report" | "loop";

const t = (name: string, icon?: string, tip?: string): Tech => icon?.startsWith("@") ? { name, glyph: icon.slice(1) as Glyph, tip } : { name, brand: icon, tip };

// Tools that appear in more than one place.
const burp = t("Burp Suite", "burpsuite", "Intercepts and tests web and API traffic");
const checkmarx = t("Checkmarx", "checkmarx", "Static analysis platform");
const snyk = t("Snyk", "snyk", "Finds vulnerable dependencies and code");
const fortify = t("Fortify", "@shield", "Static code analysis");
const codeql = t("CodeQL", "@search", "Queries code as data to find flaws");
const semgrep = t("Semgrep", "@scan", "Pattern-based code scanning");
const bandit = t("Bandit", "@bug", "Security linter for Python");
const mobsf = t("MobSF", "@phone", "Mobile app security testing framework");
const frida = t("Frida", "@syringe", "Inspects and changes apps while they run");
const ghidra = t("Ghidra", "@binary", "Reverse engineering suite");
const jadx = t("JADX", "@unpack", "Decompiles Android apps to Java");
const ilspy = t("ILSpy", "@code", ".NET decompiler");
const wireshark = t("Wireshark", "wireshark", "Network traffic analysis");
const fiddler = t("Fiddler", "@network", "HTTP debugging proxy");
const jenkins = t("Jenkins", "jenkins"), actions = t("GitHub Actions", "githubactions"), gitlab = t("GitLab CI", "gitlab"), bitbucket = t("Bitbucket Pipelines", "bitbucket");
const aws = t("AWS Security", "amazonwebservices"), wiz = t("Wiz", "@layers", "Cloud security posture platform"), prowler = t("Prowler", "@radar", "Open-source cloud security checks"), scout = t("Scout Suite", "@search", "Multi-cloud security auditing"), qualys = t("Qualys", "qualys", "Asset discovery and vulnerability management");

/** The six languages the resume names. Add more here once the resume lists them. */
export const languages: Tech[] = [t("Java", "openjdk"), t("Python", "python"), t("JavaScript", "javascript"), t("C#", "csharp"), t("Kotlin", "kotlin"), t("Swift", "swift")];

export type Layer = {
  id: "client" | "api" | "code" | "pipeline" | "cloud";
  /** Full label, and a short one for phones. */
  name: string; short: string;
  title: string; text: string; capabilities: string[]; tools: Tech[]; languages?: Tech[]; practice: string[]; frameworks: string[];
};

/** Top of the stack first. */
export const layers: Layer[] = [
  {
    id: "client", name: "Client Security", short: "Client", title: "Web, Mobile & Thick-Client Testing",
    text: "I test web, Android, iOS and thick-client applications the way an attacker meets them: decompiled, instrumented and intercepted.",
    capabilities: ["Web application testing", "Mobile application testing", "Thick-client assessment", "Reverse engineering", "Runtime instrumentation", "Traffic interception"],
    tools: [burp, mobsf, frida, jadx, ghidra, ilspy],
    practice: ["Created the mobile testing standard and a 60-case thick-client methodology at Maruti Suzuki.", "Tested Android and thick-client software at Capgemini, including SSL pinning bypass."],
    frameworks: ["OWASP MASVS", "OWASP MASTG", "OWASP ASVS", "CWE"],
  },
  {
    id: "api", name: "API Security", short: "API", title: "API Penetration Testing",
    text: "I test REST APIs for what scanners tend to miss: weak authentication, missing authorisation and business logic that can be abused.",
    capabilities: ["API penetration testing", "Authentication testing", "Authorisation testing", "Business logic testing", "API threat modelling", "Fix validation"],
    tools: [burp, fiddler, wireshark],
    practice: ["Oversee API testing at Maruti Suzuki, from planning to validated fix.", "Assess architecture and threats for new APIs and third-party integrations."],
    frameworks: ["OWASP ASVS", "CWE", "SANS", "MITRE ATT&CK"],
  },
  {
    id: "code", name: "Source Code Security", short: "Code", title: "Secure Code Review",
    text: "I perform manual and automated secure code reviews across 10+ programming languages, identifying security weaknesses and helping engineering teams implement secure solutions.",
    capabilities: ["Manual secure code review", "Static application security testing", "Software composition analysis", "Secure coding standards", "Remediation guidance", "CI/CD security integration"],
    tools: [checkmarx, fortify, codeql, semgrep, snyk, bandit], languages,
    practice: ["Paired manual review with static analysis at Capgemini and Dedalus.", "Wrote secure coding standards and mentored engineers in applying them."],
    frameworks: ["OWASP ASVS", "CWE", "SANS", "NIST 800-53"],
  },
  {
    id: "pipeline", name: "DevSecOps & CI/CD", short: "CI/CD", title: "Security Built Into Delivery",
    text: "I put automated security testing and policy gates into CI/CD, so developers hear about problems while they build, not after release.",
    capabilities: ["SAST, DAST, IAST and SCA", "Security policy gates", "Secrets scanning", "Container security", "Infrastructure as Code security", "Continuous developer feedback"],
    tools: [jenkins, actions, gitlab, bitbucket, checkmarx, snyk, wiz],
    practice: ["Piloted CI/CD security gates with automated policy enforcement at Maruti Suzuki.", "Integrated security testing into four CI platforms at Capgemini."],
    frameworks: ["OWASP ASVS", "NIST 800-53", "ISO 27001"],
  },
  {
    id: "cloud", name: "Cloud & Infrastructure", short: "Cloud", title: "Cloud Security & Vulnerability Management",
    text: "I assess cloud applications, identity and configuration, and turn scanner output into one risk-based list of fixes.",
    capabilities: ["AWS security", "IAM review", "Cloud configuration review", "Vulnerability management", "Asset discovery", "Continuous monitoring"],
    tools: [aws, wiz, prowler, scout, qualys],
    practice: ["Used AWS security services to protect sensitive healthcare data at Dedalus.", "Run risk-based remediation with SLA tracking at Maruti Suzuki, supported by Qualys."],
    frameworks: ["ISO 27001", "NIST 800-53", "PCI DSS", "HIPAA"],
  },
];

export const filters = [
  { id: "all", name: "All Expertise" }, { id: "offensive", name: "Offensive Security" }, { id: "appsec", name: "AppSec" }, { id: "devsecops", name: "DevSecOps" },
  { id: "cloud", name: "Cloud" }, { id: "tools", name: "Tools" }, { id: "frameworks", name: "Frameworks" },
] as const;
export type Filter = (typeof filters)[number]["id"];

export type Area = {
  id: "offensive" | "appsec" | "devsecops" | "cloud" | "code" | "tools" | "reverse" | "frameworks" | "automation";
  name: string; text: string; highlight?: { value: string; label: string }; items: Tech[]; details: string[]; in: Exclude<Filter, "all">[];
};

export const expertise: Area[] = [
  {
    id: "offensive", name: "Offensive Security", in: ["offensive"], text: "I attack applications with permission, prove what matters, and stay until the fix is confirmed.",
    items: [t("Penetration Testing", "@target"), t("Web Application Security", "@globe"), t("API Security", "@api"), t("Mobile Application Security", "@phone"), t("Thick Client Security", "@desktop"), t("Cloud Security", "@cloud"), t("Bug Bounty Triage", "@bug")],
    details: ["Lead the in-house VAPT team at Maruti Suzuki and direct two external security partners.", "Validate bug bounty submissions and coordinate fixes across owning teams."],
  },
  {
    id: "appsec", name: "Application & Product Security", in: ["appsec"], text: "I bring security in at design time, when changes are still cheap.",
    items: [t("Secure SDLC", "@loop"), t("Threat Modelling", "@route"), t("Security Architecture Review", "@blueprint"), t("Secure Code Review", "@code"), t("Risk Prioritisation", "@sort"), t("Security Requirements", "@list")],
    details: ["Assess architecture, code and threats for new applications, APIs and integrations.", "Advise application teams on Secure SDLC."],
  },
  {
    id: "devsecops", name: "DevSecOps", in: ["devsecops"], text: "I turn security policy into pipeline checks that run on every build.",
    items: [jenkins, actions, gitlab, bitbucket, t("Secret Scanning", "@key"), t("Container Security", "@box"), t("Infrastructure as Code Security", "@layers")],
    details: ["Piloted CI/CD gates covering code, dependencies, secrets, containers and infrastructure.", "Integrated scanning into GitHub Actions, GitLab CI, Jenkins and Bitbucket Pipelines."],
  },
  {
    id: "cloud", name: "Cloud Security", in: ["cloud"], text: "I check cloud services for risky access and configuration before someone else does.",
    items: [aws, wiz, prowler, scout, qualys],
    details: ["Used AWS security services to protect sensitive healthcare data.", "Use Qualys for asset discovery and continuous monitoring."],
  },
  {
    id: "code", name: "Secure Code Review", in: ["appsec"], text: "I read code by hand and back it with static analysis, then help engineers fix what I find.",
    highlight: { value: "10+", label: "programming languages, including" }, items: languages,
    details: ["Combine manual analysis with Fortify, Checkmarx, CodeQL, Semgrep, Bandit and Snyk.", "Wrote secure coding standards based on OWASP, CWE, SANS and NIST."],
  },
  {
    id: "tools", name: "Security Testing Tools", in: ["tools"], text: "I choose the tool to fit the target, and check what it reports by hand.",
    items: [burp, checkmarx, snyk, fortify, t("Contrast", "@radar", "Interactive testing from inside the running app"), codeql, semgrep, bandit, mobsf],
    details: ["Led an AppSec platform evaluation, scoring three vendors against weighted criteria.", "Brought scanner and penetration test findings into one remediation process."],
  },
  {
    id: "reverse", name: "Reverse Engineering", in: ["offensive", "tools"], text: "I take compiled apps apart to see what they really do, and what they trust.",
    items: [frida, ghidra, jadx, ilspy, wireshark, fiddler],
    details: ["Reverse engineered Android and thick-client software with runtime instrumentation.", "Built the APEX module that decompiles Android apps and analyses the result."],
  },
  {
    id: "frameworks", name: "Frameworks & Compliance", in: ["frameworks"], text: "I map findings and controls to the standards that auditors and engineers already use.",
    items: [t("OWASP ASVS", "owasp", "Application Security Verification Standard"), t("OWASP MASVS", "owasp", "Mobile Application Security Verification Standard"), t("OWASP MASTG", "owasp", "Mobile Application Security Testing Guide"), t("NIST 800-53", "@book", "Security and privacy controls catalogue"), t("ISO 27001", "@badge", "Information security management"), t("PCI DSS", "@card", "Payment card data security"), t("HIPAA", "@heart", "US health data protection"), t("CERT-In", "@flag", "India’s national cyber security agency"), t("CWE", "@list", "Common Weakness Enumeration"), t("SANS", "@grid", "Most dangerous software weaknesses"), t("MITRE ATT&CK", "@target", "Attacker tactics and techniques")],
    details: ["Mapped an enterprise VAPT framework to OWASP, ISO 27001, NIST, PCI DSS and MITRE ATT&CK.", "Wrote security standards and plans aligned with HIPAA and OWASP."],
  },
  {
    id: "automation", name: "Security Automation", in: ["devsecops"], text: "I automate the repetitive work, so people can spend their time on real risk.",
    items: [t("VAPT Lifecycle Automation", "@loop"), t("Policy Gates", "@gate"), t("AI-Assisted Security Testing", "@spark"), t("Jira Automation", "jira"), t("KPI Dashboards", "@chart"), t("Executive Reporting", "@report")],
    details: ["Developed Cybersure, the portal that automates the enterprise VAPT lifecycle.", "Built an executive dashboard showing VAPT work by severity, status and owner."],
  },
];

/** Columns each card takes, so every row is full at any filter. */
export function spans(ids: string[], cols: 2 | 3): number[] {
  if (ids.length === expertise.length) return expertise.map((a) => (cols === 3 ? ["offensive", "tools", "frameworks"] : ["offensive", "tools", "automation"]).includes(a.id) ? 2 : 1);
  if (ids.length === 1) return [cols];
  return ids.map((_, i) => (cols === 3 && ids.length === 2 && i === 0 ? 2 : 1));
}
/** Which way a layer moves to make room for the selected one: up, down, or not at all. */
export const shift = (i: number, selected: number) => (selected < 0 ? 0 : Math.sign(selected - i));

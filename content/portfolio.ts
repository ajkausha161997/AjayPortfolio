/**
 * ALL SITE CONTENT LIVES HERE. Edit this file, commit, and the site updates.
 * Exceptions: Technical Expertise is in content/expertise.ts, projects are in content/projects.ts, and articles are Markdown files in content/articles.
 */

export const profile = {
  name: "Ajay Kaushal",
  title: "Application & Offensive Security Lead",
  tagline: "Breaking Applications. Building Resilience.",
  /** The same words, one entry per line in the hero. The second is blue. */
  headline: ["Breaking Applications.", "Building Resilience."],
  rotating: ["Application Security Architect", "Offensive Security Lead", "DevSecOps Specialist", "Application Security & VAPT Lead", "Security Automation Engineer"],
  /** Put ** around words to emphasise them. */
  intro: [
    "With **8 years of experience** in application security, offensive security and DevSecOps, I help organisations identify, understand and eliminate security risks across their technology ecosystem.",
    "Currently leading application security and VAPT initiatives at **Maruti Suzuki India Limited**, combining hands-on security testing with enterprise security strategy and automation.",
  ],
  /** Made by media/portrait/hero.py. Use a new file name when you change it. */
  photo: "/portrait-hero-v1.webp",
  description:
    "Ajay Kaushal is an application and offensive security lead with 8 years in AppSec, VAPT, product security and DevSecOps across automotive, healthcare and consulting.",
  location: "Gurugram, India",
  availability: "Open to remote and hybrid roles",
  email: "ajaykaushal465@gmail.com",
  resume: "/Ajay_Kaushal_Resume.pdf",
  /** Add other profiles here once confirmed. They appear in the hero, contact section, footer and search data. */
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ajay-kaushal-014093141/" }, // keep first: the About and Projects buttons use it
    { label: "GitHub", href: "https://github.com/ajkausha161997" },
  ],
};

/** The contact section. Email, location, availability and links come from `profile`. */
export const contact = {
  label: "Get in touch",
  heading: "Hiring for application or", mark: "offensive security?",
  text: "Tell me about the role, the team or the problem you need solved.",
};

/** The About section. Put ** around words to highlight them. */
export const about = {
  label: "About me",
  heading: "From building applications to",
  headingMark: "securing enterprises.",
  paragraphs: [
    "I started my career as an **Android Developer**, building applications before learning how to secure them. That experience continues to shape how I approach cybersecurity today.",
    "With **8 years** of professional experience, I have assessed over **1,000 applications** across multiple industries and conducted secure code reviews in **more than 10 programming languages**.",
    "Currently, I lead application security and VAPT initiatives at **Maruti Suzuki India Limited**, driving enterprise security governance, DevSecOps automation and vulnerability management.",
    "I remain hands-on with **penetration testing, reverse engineering, security architecture and automation** while helping engineering teams build secure applications from the ground up.",
  ],
  /** Cut-out made by media/portrait/build.py. Use a new file name when you change it. */
  portrait: { src: "/portrait-cutout-v1.webp", width: 1240, height: 1740 },
  badges: [
    { name: "Application Security", icon: "app" }, { name: "Offensive Security", icon: "offensive" }, { name: "DevSecOps", icon: "pipeline" },
    { name: "Secure Code Review", icon: "code" }, { name: "Cloud Security", icon: "cloud" }, { name: "Security Architecture", icon: "architecture" },
  ],
  stats: [
    { value: "8", label: "Years of Professional Experience", icon: "years" },
    { value: "1,000+", label: "Applications Assessed", icon: "shield" },
    { value: "10+", label: "Programming Languages Reviewed", icon: "code" },
    { value: "1st", label: "ReconVillage CTF", note: "c0c0n 2026", icon: "trophy" },
  ] as { value: string; label: string; note?: string; icon: "years" | "shield" | "code" | "trophy" }[],
} as const satisfies { badges: readonly { name: string; icon: "app" | "offensive" | "pipeline" | "code" | "cloud" | "architecture" }[]; [k: string]: unknown };

/** The strip under the hero. Figures come from the About section, so the two always agree. */
export const heroStats = [
  { value: about.stats[0].value, unit: "Years", label: "Experience", icon: "years" },
  { value: about.stats[1].value, unit: "", label: "Applications Assessed", icon: "shield" },
  { value: about.stats[2].value, unit: "", label: "Languages Reviewed", icon: "code" },
] satisfies { value: string; unit: string; label: string; icon: "years" | "shield" | "code" }[];

/** `icon` is a simple-icons slug (simpleicons.org). Leave it out where no official mark is available. */
export type Skill = { name: string; icon?: string };
const s = (name: string, icon?: string): Skill => ({ name, icon });

export type Role = {
  title: string; company: string; short: string; sector: string;
  /** What this stage added to the story. */
  stage: string;
  /** Year and month. Leave `end` out for the current role. Dates and durations are worked out from these. */
  start: string; end?: string;
  location?: string;
  /** Leave out when there is no official logo file. The name is then set in type. */
  logo?: { src: string; width: number; height: number };
  art: "android" | "scan" | "nodes" | "health" | "command";
  highlight: string;
  responsibilities: string[]; achievements: string[]; impact: string; leadership: string[];
  /** Only figures you can back up. */
  metrics?: { value: string; label: string }[];
  tools: Skill[];
};

/** Newest first. */
export const roles: Role[] = [
  {
    title: "Senior Application Security Architect, Deputy Manager",
    company: "Maruti Suzuki India Limited", short: "Maruti Suzuki", sector: "Automotive", stage: "Enterprise security leadership",
    start: "2025-08", art: "command",
    logo: { src: "/logos/maruti-suzuki.png", width: 336, height: 38 },
    highlight: "Lead the in-house VAPT team and drive enterprise application security, security governance and DevSecOps initiatives.",
    responsibilities: [
      "Oversee web, API, mobile, thick-client and cloud testing, from planning to validated fix.",
      "Assess architecture, code and threats for new applications, APIs, cloud services and integrations.",
      "Validate bug bounty submissions and coordinate fixes across owning teams.",
    ],
    achievements: [
      "Authored the enterprise VAPT operating framework: SLA targets, RACI ownership, toolchain and KPIs.",
      "Piloted CI/CD security gates with automated policy enforcement.",
      "Led the AppSec platform evaluation, scoring three vendors against weighted criteria.",
    ],
    impact: "Scanner and penetration test findings now go through one risk-based remediation process with SLA tracking.",
    leadership: ["Direct two external security partners alongside the in-house team.", "Trained four team members and advise application teams on Secure SDLC."],
    metrics: [{ value: "60", label: "test cases in the thick-client method" }, { value: "10", label: "knowledge-transfer sessions" }, { value: "4", label: "team members trained" }],
    tools: [s("Checkmarx", "checkmarx"), s("Snyk", "snyk"), s("Wiz"), s("Jenkins", "jenkins"), s("Qualys", "qualys"), s("OWASP MASVS", "owasp"), s("MITRE ATT&CK")],
  },
  {
    title: "Professional Senior Security Engineer",
    company: "Dedalus", short: "Dedalus", sector: "Healthcare software", stage: "Healthcare security",
    start: "2023-06", end: "2025-08", art: "health",
    logo: { src: "/logos/dedalus.png", width: 267, height: 84 },
    highlight: "Led application security assessments across 40+ healthcare applications and implemented DevSecOps practices.",
    responsibilities: [
      "Paired SAST, DAST, IAST and SCA with manual code review and penetration testing.",
      "Ran threat modelling, architecture reviews and risk assessments for web, mobile, API and cloud applications.",
      "Used AWS security services to protect sensitive healthcare data.",
    ],
    achievements: ["Built automated security testing into CI/CD pipelines.", "Wrote security standards and plans aligned with HIPAA and OWASP."],
    impact: "Development teams got continuous security feedback, which sped up remediation.",
    leadership: ["Led assessments across the healthcare application portfolio.", "Worked with Development, DevOps and QA to close vulnerabilities."],
    metrics: [{ value: "40+", label: "healthcare applications assessed" }],
    tools: [s("SAST"), s("DAST"), s("IAST"), s("SCA"), s("AWS security"), s("HIPAA"), s("OWASP", "owasp")],
  },
  {
    title: "Cyber Security Consultant",
    company: "Capgemini", short: "Capgemini", sector: "Technology consulting", stage: "Cybersecurity consulting",
    start: "2021-03", end: "2023-06", art: "nodes",
    logo: { src: "/logos/capgemini.png", width: 306, height: 68 },
    highlight: "Performed penetration testing, reverse engineering and secure code reviews across six programming languages.",
    responsibilities: [
      "Tested web, mobile, API and thick-client applications.",
      "Reverse engineered Android and thick-client software with runtime instrumentation, traffic interception and SSL pinning bypass.",
      "Combined manual review with static analysis in Java, Python, JavaScript, C#, Kotlin and Swift.",
    ],
    achievements: ["Integrated SAST, DAST, SCA and container scanning into four CI platforms.", "Wrote secure coding standards based on OWASP, CWE, SANS and NIST."],
    impact: "Security checks ran inside the pipelines that build the software.",
    leadership: ["Mentored engineers in applying the secure coding standards."],
    metrics: [{ value: "6", label: "languages reviewed" }, { value: "4", label: "CI platforms integrated" }],
    tools: [s("Frida"), s("Ghidra", "ghidra"), s("MobSF"), s("ILSpy"), s("Wireshark", "wireshark"), s("Fiddler"), s("Fortify"), s("Checkmarx", "checkmarx"), s("CodeQL"), s("Semgrep", "semgrep"), s("GitHub Actions", "githubactions"), s("GitLab CI", "gitlab")],
  },
  {
    title: "Senior Application Security Engineer",
    company: "Capgemini", short: "Capgemini", sector: "Technology consulting", stage: "Application security",
    start: "2019-06", end: "2021-03", art: "scan",
    logo: { src: "/logos/capgemini.png", width: 306, height: 68 },
    highlight: "Automated security testing and integrated application security controls into CI/CD pipelines.",
    responsibilities: ["Aligned SAST, DAST and SCA tooling with client development practices.", "Refined Secure SDLC policy to match.", "Reviewed code and advised development teams on fixes."],
    achievements: ["Automated vulnerability tracking and notifications in Jira."],
    impact: "Fixes were prioritised by risk and business impact.",
    leadership: ["Delivered AppSec training to engineering teams."],
    tools: [s("SAST"), s("DAST"), s("SCA"), s("Secure SDLC"), s("Jira", "jira")],
  },
  {
    title: "Android Developer Intern",
    company: "Netmax Technologies Pvt. Ltd.", short: "Netmax", sector: "Software development", stage: "Android development",
    start: "2018-03", end: "2018-08", location: "Chandigarh, India, hybrid", art: "android",
    highlight: "Developed and debugged Android applications, from the interface to the database.",
    responsibilities: ["Designed responsive mobile interfaces.", "Integrated backend APIs and databases.", "Tested and debugged applications."],
    achievements: ["Worked through the full app lifecycle, from interface design to unit and UI testing."],
    impact: "Learned how Android apps are built, the groundwork for testing and reverse engineering them later.",
    leadership: ["Kept code modular and under version control."],
    tools: [s("Java", "openjdk"), s("Kotlin", "kotlin"), s("Android SDK", "android"), s("Android Studio", "androidstudio"), s("Jetpack"), s("XML"), s("Retrofit"), s("Volley"), s("SQLite", "sqlite"), s("Room"), s("Git", "git"), s("Espresso"), s("JUnit", "junit5")],
  },
];

/** The strip above the timeline. The two counts come from the roles themselves. */
export const careerStats = [
  { value: "8", label: "years of professional experience" },
  { value: String(new Set(roles.map((r) => r.company)).size), label: "organisations" },
  { value: String(roles.length), label: "career milestones" },
  { value: "40+", label: "healthcare applications assessed" },
  { value: "10+", label: "programming languages reviewed" },
];

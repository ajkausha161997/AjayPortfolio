/** Everything in the "Achievements & Recognition" section. Run `npm test` after changes. */
export const recognition = {
  label: "Achievements & Recognition",
  heading: "Recognition", mark: "beyond the workplace.",
  text: "From cybersecurity competitions to industry certifications, these milestones reflect my commitment to continuous learning, technical excellence and real-world problem solving.",
};

/**
 * `width` and `height` are the real size of the file, and the full-screen gallery never shows it larger than that.
 * `focus` picks the part a card keeps when the shape differs. `whole` shows the photo uncropped in the card too.
 */
export type Photo = { src: string; width: number; height: number; alt: string; title: string; caption: string; focus?: string; whole?: boolean };
export type Award = { id: string; place: string; name: string; event: string; challenge?: string; location: string; text: string; cta: string; photos: Photo[] };

export const awards: Award[] = [
  {
    id: "reconvillage", place: "1st Place", name: "ReconVillage CTF", event: "c0c0n 2026", location: "Kochi, India",
    text: "My team secured first place in the ReconVillage Capture the Flag competition at c0c0n 2026, receiving recognition from the Chief Minister of Kerala.",
    cta: "View Award Ceremony",
    photos: [
      { src: "/achievements/reconvillage-award-v1.webp", width: 800, height: 533, title: "Award ceremony", caption: "ReconVillage CTF, c0c0n 2026, Kochi, India", alt: "Winning team and guests on stage at c0c0n 2026, all reaching in to hold the boxed prize" },
    ],
  },
  {
    id: "ot-hackathon", place: "1st Place", name: "OT Security Hackathon", event: "AISS 2025", challenge: "Industrial Control Room Defenders", location: "New Delhi, India",
    text: "Secured first place in the Operational Technology Security Hackathon at AISS 2025, representing Maruti Suzuki India Limited.",
    cta: "View Achievement Gallery",
    photos: [
      { src: "/achievements/aiss-team-v1.jpg", width: 1280, height: 720, focus: "10% 50%", title: "Team photograph", caption: "OT Security Hackathon, Annual Information Security Summit (AISS) 2025, New Delhi, India", alt: "Five people in front of the stage screen, which reads OT Security Hackathon, Industrial Control Room Defenders, AISS 2025" },
      { src: "/achievements/aiss-scoreboard-v1.jpg", width: 720, height: 1280, whole: true, title: "Event scoreboard", caption: "OT Security Hackathon, Annual Information Security Summit (AISS) 2025, New Delhi, India", alt: "Ajay Kaushal standing in front of the large hackathon scoreboard screen at AISS 2025" },
    ],
  },
];

/** `url` adds a View Credential button, so fill it in only with a real certificate or verification link. */
export type Certification = { name: string; issuer?: string; date?: string; url?: string; brand?: "qualys" | "oracle" };
export const certifications: Certification[] = [
  { name: "Qualys Certified Specialist", issuer: "Qualys", brand: "qualys" },
  { name: "Oracle Java Certified", issuer: "Oracle", brand: "oracle" },
  { name: "Cyber Security White Hacker" },
];

/**
 * Being studied for, not earned. Shown with an "In progress" label and left out of the search data, which lists earned ones only.
 * Once you pass, move the entry to `certifications`. No logos here: issuers reserve their marks for certified people.
 */
export const inProgress: { name: string; short: string; issuer: string }[] = [
  { name: "OffSec Certified Professional", short: "OSCP", issuer: "OffSec" },
  { name: "Certified Information Systems Security Professional", short: "CISSP", issuer: "ISC2" },
];

export const education = {
  school: "SRM Institute of Science and Technology", degree: "Bachelor of Technology", field: "Computer Science and Engineering",
  place: "Chennai, India", from: { month: "June", year: 2015 }, to: { month: "June", year: 2019 }, score: "80.05%",
  logo: { src: "/logos/srm.png", width: 300, height: 100 },
};

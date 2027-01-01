# Ajay Kaushal: portfolio

Next.js (App Router), TypeScript, Tailwind CSS and Motion. All text lives in one file, and articles are Markdown.

## Run it locally

Needs Node.js 22.18 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build` then `npm start` | Runs the production version |
| `npm run typecheck` | Checks types |
| `npm test` | Tests the form rules, the security lab score for every combination of controls, the counters, and the career dates and ball path |
| `npm run test:server` | Tests pages, links, security headers and the contact API. Run `npm run build` first. Sends no email. |

## Change the content

| To change | Edit |
|---|---|
| Any text, role or skill | `content/portfolio.ts` |
| Awards, photos, certificates, education | `content/recognition.ts`. Photos go in `public/achievements`; use a new file name when you replace one. Run `npm test` after changes. |
| Contact section text | `contact` in `content/portfolio.ts`. The footer uses `profile`. |
| Resume | Replace `public/Ajay_Kaushal_Resume.pdf`, same name. This is the public copy, so leave your phone number out. |
| Hero headline, designations, description | `profile` in `content/portfolio.ts` |
| Hero portrait | Run `media/portrait/hero.py` in the parent folder. Save a new one under a new name and update `profile.photo`. |
| Social preview portrait | Replace `public/portrait.jpg`, same name |
| About section text, figures and badges | `about` in `content/portfolio.ts`. Put `**` around words to highlight them. |
| About section portrait | A cut-out made by `media/portrait/build.py` in the parent folder. Save a new one under a new name and update `about.portrait`. |
| Logos | `public/logos`, then the matching entry in `content/portfolio.ts` |
| Colours and type | The variables at the top of `app/globals.css` |
| Hero background film | See `media/hero-film/README.md` in the parent folder |
| Findings shown under the globe | The list at the top of `components/globe.tsx` |
| Technical expertise: layers, cards, tools, filters | `content/expertise.ts`. Run `npm test` after changes. |
| Projects: cards, badges, case studies | `content/projects.ts`. Leave out a field and its section disappears. Run `npm test` after changes. |
| Project previews | `components/project-previews.tsx`. All data in them is fictional; keep it that way. |
| Components, controls and explanations in the security lab | `lib/routes.ts`. Run `npm test` after changing routes. |

**Career roles:** edit `roles` in `content/portfolio.ts`, newest first. Dates are `YYYY-MM`; leave out `end` for the current role. Durations, the timeline and the organisation and milestone counts update themselves. `art` picks the visual: `android` is the developer film in `components/dev-scene.tsx` (sources in `media/dev-film`), the rest are illustrations in `components/career-art.tsx`. The layout is sized for five roles, so check it at desktop width if you add a sixth.

**A missing company logo:** put the file in `public/logos` and add `logo` with `src`, `width` and `height` to the role. Until then, the company name is shown as text.

**Career animation:** timing, hop height and springs are constants at the top of `components/career.tsx`.

**GitHub or another profile:** add it to `profile.links`. It appears in the hero, the contact section and the search data.

**Certificate details:** add `issuer`, `date` or `url` to an entry in `certifications` in `content/recognition.ts`. A `url` adds a View Credential button. Certificates you are still studying for go in `inProgress`; move them to `certifications` when you pass.

**Skill logos:** `icon` is a slug from [simpleicons.org](https://simpleicons.org). If the brand is not there, leave it out.

**Articles:** copy `content/articles/_template.md` to a new name without the underscore. The Writing section and its navigation link appear with the first article.

## Deploy to Vercel

The site is live at https://ajay-kaushal.vercel.app. Every push to `main` publishes it by itself, usually within two minutes:

```bash
git add -A
git commit -m "Describe the change"
git push
```

Run `npm test` and `npm run build` first. If a build fails on Vercel, the current version stays online. To undo a bad change, open the project in Vercel, go to Deployments, and choose Instant Rollback.

To set it up again from scratch:

1. Put this folder in a Git repository and import it at [vercel.com/new](https://vercel.com/new). If the repository holds the parent folder, set Root Directory to `site`.
2. Add the environment variables below and deploy.
3. Add your domain under Settings, Domains. Set `NEXT_PUBLIC_SITE_URL` to it and deploy again.
4. Send yourself a message through the form.
5. Submit `https://your-domain/sitemap.xml` in Google Search Console.

| Variable | Needed for |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Correct links in search results and social previews |
| `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` | Contact form email through [Resend](https://resend.com). `CONTACT_FROM` must use a domain verified there. Without all three, the form asks visitors to email you directly. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | A message limit shared by all server instances, through [Upstash](https://upstash.com). Without them, each instance counts separately, so the limit is weaker. |

For local use, copy `.env.example` to `.env.local`. Never commit that file.

On another host, put a proxy in front that overwrites `x-real-ip` with the visitor's address. Otherwise visitors can fake it and avoid the message limit.

## Structure

```
app/                 Pages, contact API, sitemap, social preview image
components/          Interface parts
content/             Everything you edit
lib/                 Form rules, rate limit, articles, threat model
public/              Portrait, logos, resume
proxy.ts             Content Security Policy with a new nonce per request
next.config.ts       Other security headers
tests/
```

## Security

- **Scripts:** the policy only runs scripts carrying the request's nonce. This is why pages render on request. A new third-party script or embed must be allowed in `proxy.ts`.
- **Styles:** inline styles are allowed, because React style attributes need them.
- **Contact form:** the server checks origin, content type, size and every field. It has a hidden trap field for bots and allows five messages an hour per address.

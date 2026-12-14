# E-Jobs Nepal — WordPress to Next.js Migration

I rebuilt the [E-Jobs Nepal](https://ejobsnp.com/) website, migrating it from WordPress (Elementor) to **Next.js, React and TypeScript**. I kept the original design, branding and content, fixed the problems I found along the way, and focused on performance, accessibility and maintainability.

**Live site:** https://ejobsnp-website.vercel.app
**Pages:** [Home](https://ejobsnp-website.vercel.app/) · [About Us](https://ejobsnp-website.vercel.app/about-us/) · [Our Services](https://ejobsnp-website.vercel.app/our-services/) · [Blog](https://ejobsnp-website.vercel.app/blog/) · [Contact](https://ejobsnp-website.vercel.app/contact/) · [Job List](https://ejobsnp-website.vercel.app/job-list/) · [Privacy Policy](https://ejobsnp-website.vercel.app/privacy-policy/) · [Terms & Conditions](https://ejobsnp-website.vercel.app/termsconditions/)

---

## Tech stack

| Area | Choice | Why I chose it |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) | Server rendering, file-based routing, and built-in image and font optimisation |
| Language | TypeScript | Catches mistakes before they reach the browser and documents what each component expects |
| Styling | Tailwind CSS v4 | Lets me define the brand once as design tokens and keep spacing consistent |
| Content | Typed content files + Supabase (Postgres, Auth, Storage) | Keeps copy out of components; blog posts, jobs and contact messages live in the database and are managed from the admin dashboard |
| Testing | Playwright | End-to-end tests on desktop and mobile |
| CI / Hosting | GitHub Actions, Vercel | Lint, type-check and tests on every push; automatic deployments |

## Running it locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run test:e2e     # Playwright tests (starts the app if it isn't already running)
npm run lint
```

Requires Node.js 20 or later. Create `.env.local` with the Supabase project's public address and publishable key (the same two values are set in Vercel and in the CI workflow):

```
NEXT_PUBLIC_SUPABASE_URL=https://fdqrrzfavbzfrkqquced.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
```

Both are safe to expose: the database's row-level security decides what each visitor or admin can read and change. No secret keys are used.

## Project structure

```
src/
  app/
    layout.tsx               Root layout: fonts, metadata, skip link
    (site)/                  The public website, with its header and footer:
      page.tsx               Homepage, composed from section components
    about-us/page.tsx        About Us page
    our-services/page.tsx    Services: recruitment, BPO, process
    contact/page.tsx         Contact details, form and map
    blog/page.tsx            All articles, with category filter, search and pagination
    [year]/[month]/[day]/[slug]/page.tsx
                             Article pages, at the same URLs as on WordPress
    job-list/page.tsx        Open roles; each has its own page at /job-list/<slug>/
    admin/                   The admin dashboard (sign-in, overview, messages, jobs, blog posts)
    admin/actions.ts         Server actions: every save or delete checks the admin first
    privacy-policy/, termsconditions/
                             Legal pages, with a table of contents
    not-found.tsx            Custom 404 page
    opengraph-image.tsx      Link preview image, generated from code
    icon.png, apple-icon.png Favicon and home-screen icon
    api/posts/route.ts       API route that serves pages of blog posts
    api/contact/route.ts     Contact form: validates, then saves the message to the dashboard inbox
    globals.css              Design tokens and animation styles
  components/
    layout/                  Header, MobileMenu, NavLink, Footer
    sections/                One component per homepage section
    sections/about/          About Us sections
    sections/services/, contact/, blog/, legal/
                             Sections for the other pages
    ui/                      Reusable building blocks: Button, Container, Icon, Reveal, CountUp, Logo3D, …
  content/                   Page content as typed data (site.ts, home.ts, about.ts, services.ts, …; legal/ for the policies)
  components/admin/          Dashboard UI: the article editor (Tiptap), image upload, forms
  lib/posts.ts, lib/jobs.ts  Cached reads of published posts and open jobs
  lib/html.ts                Cleans article HTML and builds the table of contents
  lib/supabase/              Database clients and types
  proxy.ts                   Keeps the admin's sign-in fresh
supabase/migrations/         Database tables, access rules and image storage
tests/e2e/                   Playwright tests
```

## How I built it

### Matching the original design
I started by auditing the live site. I read colours, fonts and sizes from the browser's computed styles, and found that Elementor's "global colours" were still its factory defaults, not the real brand colours. So I measured the actual palette from the page and defined it once as Tailwind theme tokens. I rebuilt each section to match the original layout and reused the site's own photography (Pexels stock images) and background artwork, which I found by inspecting its stylesheets, because several images were CSS backgrounds rather than `<img>` tags.

I self-host the fonts (Poppins and Jost) with `next/font`, so the page makes no requests to Google and text doesn't jump when the fonts load.

### Reusable components and content as data
The header, footer and skip link live in the root layout, so every page gets them automatically. Each section is its own component, and shared pieces (`Button`, `Container`, `PageHero`, `ClientLogos`, `Icon`) are reused across both pages. `PageHero` accepts an optional visual, so the About page adds its 3D logo without a separate hero component.

I kept **all text in `src/content/`**, separate from the components. Changing copy never means touching JSX, and these files could later be replaced by a CMS without changing the components.

### Live blog posts
The "Recent News Articles" section isn't hard-coded: it reads the published posts from the database, so anything the team publishes from the dashboard appears automatically.

- Posts are read on the server and **cached**, and the cache is refreshed whenever a post is saved.
- **Every article page is preloaded on the server**, so switching pages is instant and happens in place.
- If the database can't be reached, the section **falls back to locally stored posts** instead of breaking.

### Live time zones
A "Kathmandu ↔ United Kingdom" section shows live clocks for both cities and maps the UK working day onto Kathmandu time. It uses `Intl.DateTimeFormat`, so UK daylight saving is handled automatically, and the clocks render after the page loads to avoid a server/browser mismatch. It visualises the company's own claim of 24/7 shift coverage for its UK clients.

### Links and routing
I kept the original URL structure (trailing slashes, `/about-us/`) so existing links still work. `/about` redirects to `/about-us/`, because the original site linked to both. Article pages keep WordPress's `/YYYY/MM/DD/slug/` URLs, so links and search results that point at the old site still work, and old archive URLs (`/blog/page/2/`, `/category/…/`) redirect to the blog page. Unknown URLs show a custom 404 page with links back to every page.

### Animation and interaction
I wanted the site to feel alive without looking templated, so each section has one purposeful effect rather than many. I built them with CSS and small React components instead of adding an animation library:

- **Full-screen hero** with a staggered entrance; the floating header sits on top of it.
- **Scroll-driven CSS** (`animation-timeline: view()`) for text reveals, the 3D section entrance, the scroll progress bar and lines that draw themselves. No JavaScript, and browsers without support show static content.
- **Signal connectors** in "Why Build Your Team": signals travel along a line, and each card pulses as a signal reaches it. The timing is calculated so each pulse matches a signal's arrival.
- **Count-up statistics** and a **typewriter** highlight, built only from figures and wording already on the original site.
- **News articles:** cards tilt in 3D towards the cursor, flip in one after another when you change page, and reveal "Read article" on hover. The active page indicator glides between page numbers, and soft aurora lights drift behind the section.
- **Interactive 3D logo** on the About hero. Layers sit at different depths with `preserve-3d`, so the logo shows real parallax as it sways. On hover it turns to follow the cursor, using two nested layers so the cursor movement and the sway combine smoothly.
- A **client logo marquee** that pauses on hover, and **spotlight cards** whose glowing border follows the cursor.
- I only animate `transform`, `opacity` and `clip-path` to keep things smooth, and **every animation switches off for users who prefer reduced motion**.

### Accessibility
- Semantic landmarks, a skip-to-content link and a proper heading hierarchy.
- Descriptive alt text on content images (the original's are empty); decorative images use `alt=""`.
- The mobile menu exposes its state to screen readers, closes with Escape and locks page scrolling while open.
- Visible keyboard focus styles, and links sized as comfortable tap targets on phones.
- I darkened the body text from `#77838F` to `#5C6972`, a colour already in the brand palette, because the original fails WCAG AA contrast.

### Search and sharing
The browser tab uses the E-Jobs Nepal logo, and shared links show a branded preview image generated from code with `next/og`. Page titles follow a consistent "Page | E-Jobs Nepal" pattern, and each page has its own description.

### The remaining pages
After the homepage and About page, I rebuilt every other page with the same components, tokens and motion:

- **Our Services**: the full copy from the original, with the recruitment process and the engagement process as numbered steps joined by a line that draws itself, the six BPO services as spotlight cards, and the sector list reused from the homepage (the original showed it as a screenshot).
- **Contact**: address, phone and email cards, a map, and an accessible form. The form validates in the browser and again on the server, then saves the message to the dashboard inbox. If that fails, it asks the visitor to email instead.
- **Blog and articles**: every post comes from the database with its full text (the WordPress posts were imported once). Article HTML is cleaned before rendering (no scripts, inline styles or editor attributes; tables scroll on phones), and each article gets a table of contents that follows your reading position, a reading time, previous/next links and related articles.
- **Job List**: lists the open roles added in the dashboard, each with its own page. When there are none, it shows a clear empty state with a way to apply.
- **Privacy Policy and Terms & Conditions**: the text is unchanged, but I converted it from Elementor markup into typed content, so it renders as clean headings, paragraphs and lists with a sticky table of contents.

## Admin dashboard

The site has its own dashboard at `/admin/`, so the team no longer needs WordPress:

- **Messages**: everything sent through the contact form, with unread, read and archived views and a one-click email reply.
- **Jobs**: add, edit, open, close and delete roles. Open roles appear on the Job List and get their own page.
- **Blog posts**: write and edit articles in a visual editor (headings, lists, links, tables, images) or as HTML, with drafts, scheduled dates, a cover image, a category and search-engine fields.

New posts and jobs use the same page templates and article styles as everything else, so they always match the site's design. The 12 existing WordPress posts were imported once and keep their original URLs.

**Security.** Only accounts listed in the `admins` table can sign in. Every page and action checks this on the server, and the database enforces it again with row-level security: visitors can read only published posts and open jobs, and can send a message but never read one. Image uploads are limited to admins, to images, and to 5 MB.

**Speed.** The database (Supabase) and the server code (Vercel) both run in Mumbai, the closest region to Nepal, and the sign-in token is verified on the server without a trip to Supabase. Clicking around the dashboard shows the page's outline straight away while its data loads, and pages viewed in the last 30 seconds reopen instantly.

**Freshness.** Public pages are cached, and every save refreshes the cache for posts or jobs, so changes show on the site straight away. A post's "publish now" time comes from the database's clock, so a post is never hidden for a few seconds because the web server's clock runs slightly ahead.

## What I improved over the original
While auditing the live site I found and fixed these issues:

| On the original site | In my version |
| --- | --- |
| Clicking a page number in Recent News Articles reloads the whole page and sends you back to the top | Articles change in place, instantly |
| "Post a Job" and "Browse Jobs" buttons link to `#` | They link to the contact page and the job list |
| "Read More About Us" links to `/about/`, the navigation to `/about-us/` | Both use `/about-us/`, and `/about` redirects |
| A section heading reads "Various Payment Gateways" but describes cost savings | Renamed "Significant Cost Savings" |
| The "Who we are" label is reused on an unrelated section | Relabelled "Why Nepal" |
| Small labels are marked up as `<h2>` with a 1.6px line height | Proper paragraph labels and a correct heading structure |
| The list of sectors is a single image | Real HTML cards: readable, accessible and indexable |
| The "400+ Companies" badge is a screenshot | Real text with a count-up animation |
| The header logo is a low-resolution thumbnail | I use the high-resolution version the site already had |
| About page: an empty heading, a sentence cut off mid-word, an unrelated holiday promotion, a link to `#`, an "Apply Now" button with no link, and an unrelated Figma logo among the clients | All fixed or removed |
| The footer says "Terms & Condidtions" | Corrected |
| Images have no alt text | Descriptive alt text |
| Services page: all five buttons link to `#` | They go to the contact page, the job list or the application form |
| Services page: the list of sectors is a screenshot | The same real HTML sector cards as the homepage |
| Contact page: a "Recruiting?" box promises "15.8 million CVs", text from a job-board template | Replaced with the company's own wording |
| Legal pages: the contact email is scrambled by an email-protection script | Real, clickable contact details |

After a review, I also made the homepage hero full screen and gave the About hero an interactive 3D logo, so the opening of each page has more presence.

## Testing

### Automated
I wrote 18 Playwright end-to-end tests that run on **desktop Chrome and a mobile device (Pixel 7)**. They check:
- the hero, headline and Apply link
- navigating from Home to About Us, including the page title and the active nav state
- that there are **no broken internal links** on any page, and every page has its own title and one main heading
- the `/about` redirect and the custom 404 page
- that blog pagination switches articles in place
- that the mobile menu opens, lists every page and closes with Escape
- that **no page scrolls sideways on a phone**
- the Services page, the contact form's validation (in the browser and on the server), blog search, opening an article at its original URL, and the legal pages' table of contents
- that the dashboard sends anyone who isn't signed in to the sign-in page, and is hidden from search engines

GitHub Actions runs the tests on every push, along with ESLint and a TypeScript check.

### Manual
I tested at 375px, 412px, 768px and 1440px widths in Chrome DevTools, and compared every section side by side with the live site. I checked every link on both pages for dead ends, plus horizontal scrolling, the mobile menu, keyboard navigation and focus states, tap target sizes, and the reduced-motion setting.

## Challenges I ran into

**Pagination that reloaded the whole page.** On the original site, choosing page 2 of the news articles reloads everything and drops you back at the top. My first version fixed that by fetching each page from my own API route, but there was still a noticeable wait on first click while the request went through to WordPress. I solved it by preloading every page on the server in parallel (`Promise.all`), so switching is now instant and the API route is only a fallback.

**Getting clean data from WordPress.** The API returned titles with HTML entities (`&#8217;`), and because the posts have no manual excerpt, the "excerpt" was the entire article. I wrote a small cleaning step that strips tags, decodes entities and trims excerpts at a word boundary. Some automated requests also received a bot-verification page instead of JSON, so the client validates every response and falls back to local posts if anything looks wrong.

**Elementor's misleading colours.** The site's exported global colours were Elementor's defaults, not the real brand. Using them would have made the rebuild look wrong, so I measured the colours actually used on the page instead.

**Styling disappearing completely.** At one point Tailwind stopped working and the site rendered unstyled. I'd replaced `next.config.ts`, which removed the Turbopack rule that runs Tailwind. I found the cause with `git diff`, restored the original file and added only the setting I needed.

**A stale development cache.** Several times, saved CSS changes didn't show up because the dev server was serving a cached build. Clearing `.next` and restarting fixed it.

**A mobile layout bug caught by my tests.** My responsive test found the homepage scrolling sideways on phones by over 200px. Two causes: truncated text in the sector cards was stretching a grid column wider than the screen, and the 3D scroll animations projected slightly past the viewport while running. I fixed the grid with `minmax(0, 1fr)` columns and clipped sideways overflow on `<main>`.

**Case-sensitive filenames.** I saved a component as `SpotLightGrid.tsx` but imported it as `SpotlightGrid`. It worked on my Mac, which ignores filename case, but would have broken the build on Vercel's Linux servers. TypeScript flagged it, and I renamed it with `git mv` so git recorded the change too.

**Two files with the same name.** Next.js names every route file `page.tsx`, and at one point I pasted the homepage code into `about-us/page.tsx`, so both URLs showed the homepage. I restored the About page from git, and my navigation test, which checks the About heading, guards against it happening again.

**A photo hidden by its own overlay.** The call-to-action card's dark overlay was so strong that the photo behind it disappeared. I replaced it with a gradient that is dark behind the text and light on the right, so the photo shows through.

**Hover effects that felt slow.** Cards inside staggered reveal animations reacted sluggishly on hover, because the reveal's transition rules were also applying to the hover. I separated the two, so entrances stay staggered and hovers respond immediately.

**Scroll animations that played too fast to see.** My first scroll-driven text animation finished within a few pixels of scrolling, because its range was measured against each paragraph's own height. Measuring against the viewport instead made it play smoothly.

**Inconsistent logo sizes.** The client logos have very different proportions, so at a fixed height some looked huge and others tiny. I placed each one in the same fixed-size box with `object-contain`, which balanced the row.

## Next steps
- Dark mode, if it suits the brand.
- An on-site application form to replace the external Google Form.

## Credits
Content, branding, logos and photography belong to E-Jobs Nepal and their respective owners, and are used here for this assessment only. Photography from Pexels, as used on the original site. Line icons in the style of Feather Icons (MIT).
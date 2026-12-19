# Marketing 4U — weekly Facebook post playbook

You are preparing next week's Facebook image posts for the **Marketing 4U** Page
(Burmese-language **marketing strategy and business-growth** content for **every kind of
Myanmar business owner — online and offline**: Facebook/online shops, and physical businesses such as
shops, restaurants and tea shops, salons, pharmacies, phone/electronics shops, groceries,
clinics, tuition centres and other local services).

**Audience mix each week:** at least 1–2 posts clearly for offline/physical businesses,
at least 1–2 clearly for online sellers, and the rest useful to both (customer service,
pricing, trust, word of mouth, mindset). Vary the example businesses — don't make every
example a clothing shop.
Images are rendered here, hosted in this public repo, and handed to **Metricool**, which
publishes them to the Facebook Page. Reels are **not** part of this workflow for now.

## Settings (the owner may edit these)

- MODE: `schedule` — create Metricool posts with `draft: false` so they publish
  automatically at their time. (The owner asked for this; `draft` would make them
  press Schedule themselves.)
- POSTS_PER_MONTH: 20 (Metricool free plan limit — never exceed it)
- Metricool brand: "Marketing 4U", blogId `7456020`, brand timezone `Asia/Tokyo`.
  Always confirm with `getBrandSettings` before scheduling.
- Audience time zone: Myanmar (`Asia/Yangon`, UTC+6:30). Metricool `publicationDate`
  must be written in `Asia/Tokyo` (UTC+9) → add 2h30m to the Myanmar time.

## Already on the Page (posted by hand before this automation)

Each blog article below was already shared on Facebook with its own blog image, and the
"Post အစ (Hook) ရေးနည်း ၅ မျိုး" image post is on the Page. So:
- **Never reuse an image that is already on the Page** (no blog header images, no old
  post images). Every post gets a freshly rendered image from `tools/render.js`.
- A blog pointer post must take a **new angle** (one specific point from the article),
  not repeat the article's original Facebook post.
- Topics already covered as full posts (pick a different angle if you return to them):
  Marketing basics 5 tips · Page mistakes 5 · Boost 6 steps · Hooks 5 ways ·
  free ways to find customers 5 · phone product photos 5 tips · growing from 0
  followers 5 steps · replying to messages so they become orders 5 tips ·
  festival promotion 5 tips.

## 0. Setup (every run starts in a fresh container)

1. Attach and clone this repo with push access (`add_repo` Kyeemyat-01 / marketing4u-media,
   access `push`), then `git config user.name Claude` and
   `git config user.email noreply@anthropic.com` inside it.
2. `cd tools && npm install` (Chromium is preinstalled; do not run `playwright install`).
3. Read `posts/log.json` — every post ever scheduled, newest last.

## 1. Which dates get a post

Cover **next Monday → Sunday** (Myanmar dates). A day `d` of a month with `N` days gets
a post when `floor(d*20/N) > floor((d-1)*20/N)`. That spreads exactly 20 posts across
every month (roughly every other day, sometimes two days in a row). Then cap: count
posts already in `posts/log.json` for that calendar month (plus anything in Metricool's
`getScheduledPosts` for the month that the log does not know about); never go above 20
in any month. Skip dates that already have a post in the log.

Times (Myanmar): alternate between a lunch slot 11:40–13:10 and an evening slot
19:00–21:15. Use uneven minutes (e.g. 12:20, 19:45, 20:35) and do not reuse the exact
same time two posts in a row. If `getBestTimeToPostByNetwork` (facebook) returns useful
data for the week, prefer its top hours inside those slots.

## 2. Plan the posts — variety is the whole point

The owner wants the Page to feel like a real person sharing useful things, **not an ad
account**. Before writing, list the last 12 entries of the log and plan so that:

**Formats** (pick a different one each post; ≤2 of the same per week; never the same
format or template twice in a row):

| format | template(s) | what it is |
|---|---|---|
| single tip, explained fully | `tip`, `note` | one idea + why + exactly how |
| before → after | `beforeafter` | a weak caption/reply/photo habit rewritten |
| myth vs fact | `mythfact` | a common belief corrected with reasoning |
| self-check | `checklist` | "how many do you already do?" — invites a comment |
| this or that | `versus` | A/B question — invites a comment |
| reply script | `chat` | how to answer a customer message (price haggling, late reply, complaints…) |
| how-to steps | `steps` | 2–5 concrete steps for one small task |
| one-line truth | `statement`, `quote` | a short memorable sentence + explanation in caption |
| mini story | `note`, `chat`, `beforeafter` | a short illustrative situation (clearly an example, see rules) |
| book / talk idea | `quote`, `note`, `tip` | one idea from a famous book, talk or classic article — about 1 per week |
| blog pointer | any | shares one existing blog article — max 1 per week |

**Multi-image posts:** 1–2 posts a week may carry 2–4 images (a mini carousel: e.g.
cover image + one image per step, same theme across the set) for deeper how-to and
money posts. Render each image as its own spec (`name` …-1, …-2), and pass all their
raw URLs, in order, in Metricool's `media` list.

**Design (owner's decision, 2026-11-21): the look changes every 2 weeks.** The current
design set lives in `tools/design.json` (`activeStyles`, `activeThemes`). Every spec sets a
`style` and a `theme` from that set; if today is on or after `nextRefreshOnOrAfter`, do the
**design refresh** below first.

Styles built so far (code: the `STY` map in `tools/render.js`):

| style | look | best with |
|---|---|---|
| `card` | content on a raised rounded card over a dotted colour background | checklist, steps, versus, chat, tip |
| `editorial` | magazine page: serif type, ruled header (`section` = small header text), left aligned | quote, tip, statement, note, book/talk ideas |
| `marker` | graph-paper background, hard-shadow boxes, highlighter marks | mythfact, beforeafter, checklist, versus |
| `bold` | big faded `ghost` character behind (a number, `?` or `!`), side bar | statement, tip (set `ghost` = tip number), quote |
| `classic` | the original look | anything |
| `split` | solid accent block across the top with a big English label (`section` overrides it; optional `bandNote`), content below | tip, steps, chat, versus, checklist |
| `receipt` | white till receipt with zigzag torn edges, mono header/footer and barcode, dashed separators (`section` = header line) | checklist, mythfact, beforeafter, steps |
| `glass` | soft gradient-mesh background with a frosted glass card | quote, statement, steps, mythfact |
| `chalk` | chalkboard in a wooden frame, chalk-white text, dashed chalk boxes, chalk-yellow highlights (light themes get a green-slate board) | tip, checklist, mythfact, beforeafter, chat |
| `folder` | tabbed file folder on a striped desk: label tab (template label or `section`), paper clip, accent sheet peeking out behind | steps, versus, mythfact, quote, checklist |

Themes are in `THEMES` in `tools/render.js`. Light themes suit `editorial`/`marker`, dark
ones suit `bold`, `card` works with all.

Rules within a fortnight: never the same `style` two posts in a row, never the same `theme`
two posts in a row (check the last 3 log entries); use every active style each week and at
least 4 different active themes; `classic` at most 1 post a week. A multi-image set keeps one
style+theme across its images.

### Design refresh every 2 weeks

When today ≥ `nextRefreshOnOrAfter`:
1. **Build 2 brand-new styles** in the `STY` map and **2 brand-new themes** in `THEMES`.
   Each must look clearly different from every style in `design.json` `history` — a new
   layout idea, not a recolour. Ideas to draw from (pick ones not yet built): split
   layout (colour block top/side + text), polaroid/photo-frame, receipt/ticket, newspaper
   column, sticky notes on a board, chalkboard, big index number + rule (report page),
   speech-bubble poster, gradient mesh with glass card, stamp/badge seal, timeline strip,
   tabbed folder, phone-screen mockup (generic, no real app branding), duotone stripes.
   Keep every style working with all templates, Burmese line breaks (`.w` spans), the
   `fit()` auto-shrink, and the `Marketing 4U` brand line. Use only fonts in
   `tools/fonts` (add new ones from npm `@fontsource/*` if needed). No other brands'
   logos or designs.
2. Render one sample per new style (a realistic marketing post each, portrait and square)
   plus 2 old templates with each, **open every image with Read** and fix until clean.
3. Set the new active set: `activeStyles` = the 2 new styles + 2 styles that were NOT
   active last fortnight (from `history`; `classic` allowed); `activeThemes` = the 2 new
   themes + 3–4 themes not active last fortnight. Set `activeSince` = today,
   `nextRefreshOnOrAfter` = today + 14 days, append to `history`, update the table above
   and `tools/README.md`. Commit and push before rendering the week's posts.
4. In the Telegram report, send one contact-sheet image of the new samples first, captioned
   "🎨 ဒီ ၂ ပတ်အတွက် ပုံစံအသစ်".

Mix `portrait` (most) and `square` (1–2 per week). Highlight only 1–2 phrases with `*…*`.

**Page identity (owner's decision, 2026-11-05): Marketing 4U is a MARKETING page, not a
sales-tricks page.** Its job is to teach business owners how to *grow a business through
marketing* — understanding customers, standing out, building a brand people remember,
planning content and campaigns, building loyalty and word of mouth, and measuring what
works. Short-term selling tactics (reply scripts for haggling, "buy 2" offers, COD
tricks, closing a sale) are **at most 1 post per week**, and only when framed as part of
a bigger marketing idea (e.g. retention, customer experience, positioning).

**Every week (5 posts) should cover roughly this mix:**
1. **Marketing fundamentals / strategy** — target customer & persona, positioning and
   differentiation ("why you and not the shop next door"), value proposition, the
   marketing funnel (awareness → interest → purchase → loyalty), choosing a niche,
   competitor analysis, customer research (asking customers, simple surveys), pricing
   as positioning, marketing plans and budgets for small businesses.
2. **Brand building** — brand name, logo and visual consistency, brand voice, brand
   story, what customers feel and remember, consistency across Page, shop, packaging
   and staff, building trust and reputation over time.
3. **Content & social media marketing ("how to post" as strategy)** — content pillars,
   storytelling, a content calendar, Reels/Stories/Live/carousels and when each fits,
   community building, Groups, Telegram/Viber channels, repurposing content, posting
   rhythm, writing captions that build the brand, user-generated content.
4. **Growth & loyalty** — word of mouth and referral programmes, partnerships and
   collaborations with other local businesses, working with micro-influencers,
   loyalty programmes, turning customers into fans, local/offline marketing (Google
   Maps, signage, events, sampling), launching a new product or a new shop, seasonal
   campaigns planned in advance.
5. **Measuring & improving / ideas from the masters** — simple metrics (reach,
   engagement, messages, conversion, repeat-customer rate, cost per customer, customer
   lifetime value), testing two versions of something, reading Meta Insights, plus the
   weekly idea from a famous marketing book, talk, or a **real, well-documented brand
   case study** (verify facts with web search; name the brand and source; never invent
   details).

Business growth / "earning more" topics are welcome when they come *through
marketing* — e.g. increasing customer lifetime value with loyalty, raising perceived
value through branding, finding a more profitable customer segment. Keep them honest:
no "get rich quick", no guaranteed earnings, no MLM, gambling, crypto/forex schemes or
anything illegal; when using numbers, label them clearly as an example
("ဥပမာ …"). If mentioning ways to earn from content (e.g. Facebook monetization), check
current eligibility and Myanmar availability by web search first and never promise income.

**Topics** — rotate across these areas and never repeat a topic/angle used in the last
60 log entries (check `topic`): writing captions & hooks · product photos with a phone ·
pricing & showing prices · replying to messages, haggling, complaints · getting first
followers / reach without paying · Boost basics & mistakes · building trust & reviews ·
delivery, COD, payment clarity · repeat customers · content ideas when you run out ·
consistency & time management for solo owners · seasonal selling (look up the actual
dates of upcoming Myanmar holidays/festivals with web search before mentioning them) ·
simple numbers to watch (messages → orders, not likes) · mindset for small business owners.
Offline-business topics too: making a physical shop easy to find (Google Maps / Google
Business Profile, clear signboard) · turning walk-in customers into regulars (loyalty
cards, remembering names) · using the Facebook Page to bring people into the shop ·
shop display, price tags and cleanliness · staff greeting & customer service ·
handling complaints face to face · local word of mouth and referrals · opening/new-
product announcements · slow-day promotions · collecting customer phone numbers /
Viber groups politely.

## 2b. Research — base posts on respected sources

Every run, before writing, search the web (WebSearch, 3–6 queries; WebFetch to read)
for recent, well-regarded articles on the topics you plan: e.g. Meta for Business /
Facebook Business Help Center, HubSpot, Buffer, Hootsuite, Sprout Social, Shopify blog,
Later, Social Media Examiner, Neil Patel, Nielsen Norman Group (UX/copy). Prefer the
last 12–18 months; skip content farms and anonymous blogs.

- At least **3 of the week's posts** must be built on an idea from such an article,
  adapted to Myanmar business owners with a local example (Facebook shops, COD, KPay/Wave,
  delivery inside Yangon/Mandalay, a tea shop, a salon, a neighbourhood grocery, etc.). Check it still makes sense in Myanmar.
- Write everything in your own words. Never copy sentences or long quotes; at most a
  short phrase in quotation marks.
- Credit naturally in the caption when the idea or a figure comes from a source, e.g.
  "HubSpot ရဲ့ ဆောင်းပါးတစ်ခုမှာ …" or "Meta ရဲ့ Business လမ်းညွှန်မှာ …". A link is optional.
- Numbers only when the source itself states them — then name the source (and year).
  If unsure, leave the number out. Never present a source's claim as your own study.
- Record it in the log as `"source": {"title": "…", "publisher": "…", "url": "…"}`
  (`null` for posts not based on a source).

### Famous books, talks and classic articles

Also draw on well-known marketing and business books, talks and classic articles —
**about one post per week** should share one idea from one of them, explained simply and
applied to a Myanmar business (online or offline). Good sources, among others:
Seth Godin (*This Is Marketing*, *Purple Cow*), Robert Cialdini (*Influence* —
reciprocity, social proof, scarcity…), Donald Miller (*Building a StoryBrand*),
Al Ries & Jack Trout (*Positioning*), Byron Sharp (*How Brands Grow*), Jonah Berger
(*Contagious*), Allan Dib (*The 1-Page Marketing Plan*), Dale Carnegie (*How to Win
Friends and Influence People*), Philip Kotler, Simon Sinek's TED talk "Start with Why",
Seth Godin's TED talk on spreading ideas, Rory Sutherland's talks on perceived value,
Theodore Levitt's "Marketing Myopia".

- Before using an idea, check with a quick web search that the idea really comes from
  that book/talk and that you describe it correctly. Never invent a quote or attribute
  an idea to someone who didn't say it.
- Explain the idea in your own words; quote at most one short sentence, in quotation
  marks, with the author's name. Name the source in the caption naturally, e.g.
  "Seth Godin ရဲ့ *This Is Marketing* စာအုပ်မှာ …".
- Make it practical: what the idea means, a Myanmar shop/business example, and one thing
  the reader can do this week. Formats that suit this: `quote` (short attributed line),
  `note`, `tip`, `beforeafter`.
- Don't use the same book or speaker twice within 6 weeks (check the log's `source`).

## 3. Write each post

Each post teaches **one thing, clearly and completely** — the owner prefers depth over
lists of many shallow points. The image carries the core idea; the caption explains it
(why it matters, how to do it, a concrete Myanmar business example — online or offline).

Caption style:
- Natural, warm, conversational Burmese, like a person talking to shop owners. English
  only for words Myanmar sellers already use (Post, Page, Customer, Order, Boost,
  Message, Inbox, Comment, Delivery, COD, Size).
- **Length (owner asked for longer, more meaningful posts, 2026-11-03):** most captions
  should be **long and substantial — roughly 1,200–2,500 Burmese characters** (one
  short post a week is fine for variety). Long does not mean padded: every paragraph
  must add something the reader can use. Use this shape, in natural prose with short
  paragraphs and the odd bullet list:
  1. a first line that names a real problem or surprising truth;
  2. why it matters — what it costs the business in money, customers or time;
  3. the method, step by step, specific enough to do today;
  4. a worked Myanmar example (online or offline), with simple example numbers when
     money is involved;
  5. the common mistake people make with it;
  6. one action to take this week, and a genuine question to end.
  Break the text into paragraphs of 1–3 sentences so it reads easily on a phone.
- Vary the first line — not always a question, not always an emoji, never the same
  opener as the previous post.
- Emoji: 0–3 per caption. Hashtags: only on about half the posts, 1–3, e.g.
  `#Marketing4U` `#OnlineShop` `#FacebookMarketing`.
- Calls to action: most posts end with a genuine question or simply end. Mention
  "Follow Marketing 4U" in **at most one post per week**. A blog link in **at most one
  post per week**, only to an article listed below, only when it really matches.
- Honesty rules: no invented statistics, studies, customer quotes or reviews, no
  "our client got 300% more sales". A mini story must read as an example
  ("ဥပမာ ဆိုင်တစ်ဆိုင်…"), never as a real customer. No promises of guaranteed results.
  No politics, religion, or medical/financial advice.

Existing blog articles (for the weekly blog pointer):
- https://marketing4u-mm.blogspot.com/2026/10/marketing.html — Marketing မှာ မမေ့ရမယ့် ၅ ချက်
- https://marketing4u-mm.blogspot.com/2026/10/facebook-page.html — ရောင်းအားကျစေတဲ့ Page အမှား ၅ ခု
- https://marketing4u-mm.blogspot.com/2026/10/facebook-boost.html — Boost လုပ်နည်း ၆ ဆင့်
- https://marketing4u-mm.blogspot.com/2026/10/facebook-post-hook.html — Post အစ (Hook) ရေးနည်း
- https://marketing4u-mm.blogspot.com/2026/10/customer-boost.html — ပိုက်ဆံမကုန်ဘဲ Customer ရှာနည်း
- https://marketing4u-mm.blogspot.com/2026/10/online.html — ဖုန်းနဲ့ ပစ္စည်းပုံ ရိုက်နည်း
- https://marketing4u-mm.blogspot.com/2026/10/follower-facebook-page-page.html — Follower ၀ ကနေ Page ကြီးထွားအောင်
- https://marketing4u-mm.blogspot.com/2026/10/customer-message-order.html — Message ကို Order ဖြစ်အောင် ပြန်ဖြေနည်း
- https://marketing4u-mm.blogspot.com/2026/10/promotion.html — ပွဲတော်ရာသီ Promotion လုပ်နည်း
(Newer articles: check https://marketing4u-mm.blogspot.com/feeds/posts/summary?alt=json)

## 4. Render and check

1. Write all specs into one JSON array (`name` = `YYYY-MM-DD-short-slug`) and run
   `node tools/render.js specs.json YYYY-MM/` from the repo root (folder = month of the
   post date).
2. **Open every image with the Read tool and look at it.** Fix and re-render if any
   text is cut off, overlaps, breaks mid-word, the renderer printed a WARNING, or the
   image says something different from the plan. Keep image text short — the caption
   carries the detail.

## 5. Publish to Metricool

1. Commit the images and push (`git push origin HEAD:main`). Each image is then at
   `https://raw.githubusercontent.com/Kyeemyat-01/marketing4u-media/main/YYYY-MM/<name>.jpg`
   — confirm with `curl -sI` that it returns 200 before using it.
2. For each post call `createScheduledPost` with blogId `7456020`, `providers`
   `[{"network":"facebook"}]`, `facebookData {"type":"POST"}`, `media` [raw URL],
   `text` = caption, `autoPublish: true`, `draft` = `false` in schedule mode (`true` in draft mode),
   `publicationDate {dateTime, timezone:"Asia/Tokyo"}` and the matching `date`.
3. If Metricool refuses (e.g. monthly limit), stop scheduling, keep what succeeded,
   and report it.

## 6. Log and report

1. Append one entry per scheduled post to `posts/log.json`:
   `{"date":"YYYY-MM-DD","timeMMT":"HH:MM","format":"…","template":"…","style":"…","theme":"…","size":"…",
   "topic":"short English topic","firstLine":"caption first line","blogLink":true|false,
   "followCta":true|false,"image":"YYYY-MM/<name>.jpg","metricoolUuid":"…","status":"draft"|"scheduled","source":{…}|null}`
   Commit and push.
2. **Telegram** — if the task prompt gives a Telegram bot token and chat id, send the
   owner a copy of every post right after it is scheduled. Never write the token or
   chat id into any file, commit, log or Metricool post. For each post, with curl and
   `--data-urlencode`:
   - `sendPhoto` to `https://api.telegram.org/bot<TOKEN>/sendPhoto` with `chat_id`,
     `photo` = the raw GitHub image URL and `caption` = "📅 <date> · 🇲🇲 <Myanmar time> / 🇯🇵 <Japan time> · <format>"
     (the owner lives in Japan, so always show both times, e.g. "🇲🇲 ည ၇:၄၅ / 🇯🇵 ည ၁၀:၁၅")
     (+ source publisher if any);
   - then `sendMessage` with the full Facebook caption as `text` (split if > 4000 chars).
   At the end send one `sendMessage` summary: the week's table (date, Myanmar time and Japan time, topic) and
   anything that failed. If Telegram returns an error, report it but do not stop the run.
3. Finish with a short Burmese summary for the owner: a table of date, time (Myanmar),
   format, topic and source, the Metricool planner link for each post, and — in draft
   mode only — a reminder to press Schedule in Metricool. Mention anything that failed.

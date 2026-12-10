# -*- coding: utf-8 -*-
"""Builds the multi-page portfolio into /downloads/site2."""
import io, os, base64

OUT = '/downloads/site2'

EMAIL = 'prathameshrankhambe@gmail.com'
PHONE = '+91 86520 87746'
PHONE_TEL = '+918652087746'
FOOTER_LINE = ''   # his one-line footer motto, set when he picks one

RESUME_HERO = '''
<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="resume-hero" data-reveal>
      <span class="label">The resume</span>
      <h2>The whole picture, on paper.</h2>
      <p style="margin:0;font:400 15px/1.7 Inter,sans-serif;color:var(--ink-2);max-width:52ch">A PDF you can keep, open and forward. Every line on it is backed by a page on this site.</p>
      <a class="resume-btn big" href="resume.pdf" download="Prathamesh_Rankhambe_Resume.pdf">Download resume (PDF)</a>
    </div>
  </div>
</section>
'''
IG_TX = 'https://www.instagram.com/tripxoxo'
IG_RP = 'https://www.instagram.com/rewardport'
YT_TX = 'https://www.youtube.com/@tripXOXO'
YT_RP = 'https://www.youtube.com/@rewardportindia'
LI = 'https://www.linkedin.com/in/prathamesh-rankhambe'

PIECES = [
    dict(n='01', vid='u4Wi2wykA4g', brand='tripXOXO · destination film', title='Marine Dynamics, South Africa',
         blurb='Shark cage diving and the marine big five, filmed for the channel.', tag='tripXOXO'),
    dict(n='02', vid='bpJTXDff4-0', brand='tripXOXO · destination film', title='Experience Oman',
         blurb='Adventure, culture and luxury in one trip film.', tag='tripXOXO'),
    dict(n='03', vid='vKaUsvDouMw', brand='TravelPort · itinerary', title='Travel Dubai',
         blurb='A TravelPort itinerary film, start to finish.', tag='TravelPort'),
    dict(n='04', vid='Mnu1OfbFvhk', brand='RewardPort · product film', title='CineRewardz',
         blurb='Movie-based rewards, explained in one brand film.', tag='RewardPort'),
    dict(n='05', vid='vP5zH9KQcqM', brand='RewardPort · launch', title='RewardOne',
         blurb='The launch film for a gift voucher engine.', tag='RewardPort'),
    dict(n='06', vid='tiuDdQpQv5k', brand='RewardPort · film', title='Cashback',
         blurb='An edit for the custom cashback product.', tag='RewardPort'),
]

SKILLS = [
    dict(slug='performance', name='Performance Marketing', short='The ad account, the budget and the report.',
         lede='Owns the ad account end to end: the brief, the build, the budget and the report that follows it.',
         stats=[('\u20b94L+', 'budget handled, and up'), ('3 kinds', 'property, travel and B2B leads'), ('4', 'ad surfaces live')],
         slots=True,
         items=['Google Ads Search and Display builds, from keyword plan to live ad',
                'Meta Ads campaigns, creative variants and audience tests',
                'Keyword research, match types and negative lists',
                'Bid management and budget pacing across the month',
                'A/B tests on creative, copy and landing page',
                'Leads brought in across property, travel and B2B',
                'ROI optimisation against the weekly numbers',
                'Budget reporting structures the team actually reads'],
         tools=['Google Ads', 'Meta Ads', 'GA4', 'Search Console', 'Google Sheets'],
         work=['04', '05', '06', '03']),
    dict(slug='seo', name='SEO &amp; Content', short='Listings and blog content that rank.',
         lede='Travel listings and blog content that rank, written with AI in the loop and a human check.',
         stats=[('On + off page', 'both sides of the work'), ('Search Console', 'where the fixes start'), ('Human check', 'on every AI draft')],
         items=['Keyword research mapped to what people actually search for a trip',
                'On-page fixes: titles, structure, internal links, speed',
                'Off-page work and a backlink strategy that holds up',
                'Content briefs written before anything is drafted',
                'Blog management from idea to publish',
                'Search Console reads, then the fixes that follow'],
         tools=['Search Console', 'GA4', 'Google Sheets', 'ChatGPT', 'Claude'],
         work=['01', '02']),
    dict(slug='social', name='Social Media Marketing', short='Two brand handles, day to day.',
         lede='Runs two brand handles day to day, from the calendar to the comments.',
         stats=[('2', 'handles run daily'), ('21.6K', 'on tripXOXO Instagram'), ('Daily', 'posting cadence')],
         items=['Multi-handle Instagram, two brands with two voices',
                'Content calendars planned a month out',
                'Influencer campaigns, from the list to the delivery',
                'Community engagement and the comments that matter',
                'Hashtag strategy that fits each post',
                'Google Business Profile handled alongside the handles: hours, posts and replies',
                'Social analytics read against the plan'],
         tools=['Instagram', 'Meta Business Suite', 'Canva', 'CapCut', 'Google Sheets'],
         work=['01', '02']),
    dict(slug='comms', name='Communication Marketing', short='Email, flows and the words that go out.',
         lede='Email and words: the campaigns, the flows behind them, and the copy that goes out.',
         stats=[('200,000+', 'addresses in the database'), ('5', 'email platforms in use'), ('Segmented', 'not one big blast')],
         items=['Campaign sends built, tested and scheduled',
                'Segmentation so the right list gets the right mail',
                'Drip sequences that keep running after the send',
                'Landing pages built to match the campaign',
                'Captions and short copy for social and email',
                'Cold emailing and outreach on Apollo, from the list to the reply',
                'Email automation where what comes in produces the answer in that same email',
                'B2B partner comms written and sent'],
         tools=['Brevo', 'Zoho Campaigns', 'Mailchimp', 'ConvertKit', 'HubSpot'],
         work=[]),
    dict(slug='ai', name='AI Tools', short='Where AI saves the hours.',
         lede='Uses AI where it saves hours: copy, competitor reads, images and video.',
         stats=[('4+', 'models and tools in rotation'), ('Copy', 'first drafts, then edited'), ('Video', 'AI shots inside real edits')],
         items=['Copy drafted with a model, then rewritten in his own voice',
                'Competitor reads: what they run, what they say, where they rank',
                'AI photography for campaign frames',
                'Google Flow for AI video inside a real edit',
                'ChatGPT nodes wired into repeatable tasks'],
         tools=['Claude', 'ChatGPT', 'ChatGPT Nodes', 'Google Flow', 'Canva'],
         work=['05']),
    dict(slug='automation', name='Automation', short='Twenty-plus workflows holding it together.',
         lede='Twenty-plus n8n workflows holding the boring parts together.',
         stats=[('20+', 'n8n workflows built'), ('Lead capture', 'to CRM, hands off'), ('Reports', 'that build themselves')],
         items=['Lead capture from the ad platforms, no copy-paste',
                'Email triggers fired by what the lead did',
                'Social posting scheduled from one place',
                'Reporting pipelines that assemble the week',
                'Images that generate themselves inside a flow',
                'Reviews read and replied to automatically',
                'Email in, answer out, inside the same thread',
                'AI agents doing the repetitive reads'],
         tools=['n8n', 'Google Sheets', 'Google Workspace', 'CRM'],
         work=[]),
    dict(slug='creative', name='Creative &amp; Video', short='The edits, the thumbnails, the packaging.',
         lede='Cuts the video himself, which is how 553 pieces went out across two channels.',
         stats=[('553', 'pieces live across both channels'), ('6', 'selected here'), ('In house', 'edit, thumbnail, packaging')],
         items=['Avatar videos cut and packaged',
                'CapCut editing, start to finish',
                'Google Flow for AI shots inside the edit',
                'Thumbnails and titles that earn the click',
                'Motion titles and lower thirds'],
         tools=['CapCut', 'Google Flow', 'Canva', 'Photoshop basics'],
         work=['01', '02', '03', '04', '05', '06']),
]


STEPS = {
    'performance': [
        ('Brief and target', 'What the campaign has to return, agreed before any budget goes out.'),
        ('Build the campaigns', 'Google Ads Search and Display, Meta campaigns and ad sets, built the same way every time.'),
        ('Keywords and audiences', 'Research first, then match types and negatives, so spend does not chase junk traffic.'),
        ('Pace the budget', 'Daily and monthly pacing checked against real spend, not against the plan.'),
        ('Test one thing', 'Two creatives, two copies, one change at a time so the result means something.'),
        ('Report the week', 'Spend, leads, cost per lead, and what changes next week.'),
    ],
    'seo': [
        ('Pull the queries', 'Search Console first: the terms the site already shows for, and where it sits on them.'),
        ('Shortlist the keywords', 'Weigh search volume against how close the page already is, then pick what is worth chasing.'),
        ('Write the brief', 'The search intent, the headings, the internal links, before a word of the draft.'),
        ('Fix the page', 'Titles, structure, internal links and speed, fixed in the CMS rather than in a document.'),
        ('Work the off-page side', 'A backlink strategy that fits the travel niche instead of a bought list.'),
        ('Measure and rewrite', 'Position and clicks for the terms in the brief, then rewrite what stalls.'),
    ],
    'social': [
        ('Plan the month', 'A calendar per handle, two brands with two different voices.'),
        ('Make the pieces', 'Video and stills shot and cut in house, sized for the feed.'),
        ('Publish with intent', 'Caption, hashtags and cover chosen for the platform, not copied across.'),
        ('Work the comments', 'Replies and DMs handled the same day, because that is where the enquiries land.'),
        ('Run influencer campaigns', 'The list, the brief, the delivery and the follow-up.'),
        ('Read it back', 'Which formats earned reach and saves, and what gets repeated next month.'),
    ],
    'comms': [
        ('Segment the list', 'The right slice of a 200,000+ database for each campaign, not one blast.'),
        ('Build the campaign', 'Template, copy and subject line, tested before it is scheduled.'),
        ('Set the flow', 'The drip sequence that keeps running after the first send.'),
        ('Match the landing page', 'A page built for the same offer, so the click does not dead-end.'),
        ('Send and watch', 'Opens, clicks and replies read against the segment that got it.'),
        ('Keep the list healthy', 'Bounces and unsubscribes handled so deliverability holds.'),
    ],
    'ai': [
        ('Pick the task', 'Only the work where the hours saved are obvious: first drafts, competitor reads, images.'),
        ('Prompt with context', 'The brief, the tone and real examples go in, so the output is usable.'),
        ('Generate options', 'Copy variants, AI images, Google Flow shots.'),
        ('Edit in his voice', 'Every AI draft gets rewritten before it goes anywhere near a brand.'),
        ('Wire it in', 'ChatGPT nodes and flows for the tasks that repeat every week.'),
    ],
    'automation': [
        ('Map the manual step', 'Find the thing being copy-pasted every day and write down each step.'),
        ('Build it in n8n', 'One workflow per job, named so the next person can read it.'),
        ('Connect the tools', 'Sheets, CRM, email and social platforms joined at the points that matter.'),
        ('Set the trigger', 'A form, a new row, a schedule. It runs without being asked.'),
        ('Watch it run', 'Errors and logs checked, because a silent workflow is the dangerous one.'),
        ('Document and hand over', 'Written down so the team can run it without him.'),
    ],
    'creative': [
        ('Script and shot list', 'What the piece has to say, and every shot it needs.'),
        ('Cut in CapCut', 'Assembly, pacing and the first pass before anything else is added.'),
        ('Add the AI shots', 'Google Flow where live footage will not do the job.'),
        ('Sound and titles', 'Music, voice and motion titles that hold attention past three seconds.'),
        ('Package it', 'Thumbnail and title written for the click, not as an afterthought.'),
        ('Read the numbers', 'Views and retention, then the next piece is planned from that.'),
    ],
}

NAV = [('index.html', 'Home'), ('work.html', 'Work'), ('skills.html', 'Skills'),
       ('profile.html', 'Profile'), ('experience.html', 'Experience'), ('contact.html', 'Contact')]


def head(title, desc, active, extra=''):
    return '''<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<meta property="og:type" content="website">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:url" content="https://prathamesh-rankhambe.github.io/portfolio/">
<meta property="og:site_name" content="Prathamesh Rankhambe">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="%(title)s">
<meta name="twitter:description" content="%(desc)s">
<link rel="canonical" href="https://prathamesh-rankhambe.github.io/portfolio/">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Person","name":"Prathamesh Rankhambe",
"jobTitle":"Digital Marketing Executive","email":"mailto:prathameshrankhambe@gmail.com",
"telephone":"+91-86520-87746","url":"https://prathamesh-rankhambe.github.io/portfolio/",
"sameAs":["https://www.linkedin.com/in/prathamesh-rankhambe"],
"address":{"@type":"PostalAddress","addressLocality":"Mumbai","addressRegion":"Maharashtra","addressCountry":"IN"},
"worksFor":{"@type":"Organization","name":"tripXOXO"},
"knowsAbout":["Performance Marketing","SEO","Social Media Marketing","Email Marketing","Marketing Automation","Video Editing"]}
</script>

<link rel="preload" as="style" href="site.css?v=7">
<link rel="preload" href="fonts/SpaceGrotesk-300700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/Inter-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css?v=7">
<style>
/* critical: the first screen paints before anything else arrives */
:root{--bg:#0A0908;--bg-soft:#100E0C;--bg-card:#151210;--line:#241F1B;--ink:#F5F1EA;--ink-2:#BFB7AC;--ink-3:#8D8478;--ink-4:#5E564C;--accent:#FF6B35;--accent-ink:#160A05;
--grad:linear-gradient(115deg,#FF6B35 0%%,#FF8A4C 48%%,#FFB56B 100%%);--max:1280px;--pad:clamp(20px,5vw,80px);}
[data-theme="light"]{--bg:#F7F2E9;--bg-soft:#FBF7F0;--bg-card:#FFFCF6;--line:#E4DBCB;--ink:#14120F;--ink-2:#4A443A;--ink-3:#6E6657;--ink-4:#9A9284;--accent:#C2431B;--accent-ink:#FBF7F0;--grad:linear-gradient(115deg,#B0360F 0%%,#D8621C 46%%,#E9A63C 100%%);}
html,body{margin:0;padding:0;background:var(--bg);color:var(--ink);}
body{font-family:'Inter',system-ui,sans-serif;-webkit-font-smoothing:antialiased;}
.wrap{width:100%%;max-width:var(--max);margin:0 auto;padding:0 var(--pad);}
.nav{position:fixed;inset:0 0 auto 0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px var(--pad);background:var(--bg);border-bottom:1px solid var(--line);}
.nav a{color:inherit;text-decoration:none;}
.hero{position:relative;display:grid;place-items:center;overflow:hidden;}
.hero-stage{position:relative;z-index:3;width:100%%;padding:104px 0 34px;display:grid;place-items:center;text-align:center;}
.display{margin:0;font-family:'Space Grotesk',sans-serif;font-weight:600;letter-spacing:-.03em;line-height:.95;}
.hero-compact h1{font-size:clamp(32px,4.8vw,66px);}
.lime{background-image:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;}
.tile-row{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(14px,1.6vw,22px);}
.tile{grid-column:span 3;border-radius:26px;background:var(--bg-card);border:1px solid var(--line);overflow:hidden;min-height:320px;}
.tile:nth-child(n+5){grid-column:span 4;}
.tile-media{aspect-ratio:16/11;background:var(--bg-soft);border-radius:26px 26px 0 0;}
@media (max-width:1100px){.tile,.tile:nth-child(n+5){grid-column:span 6;}}
@media (max-width:560px){.tile,.tile:nth-child(n+5){grid-column:span 12;}}
</style>
%(extra)s
</head>
<body>
<div class="bg-fx" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="veil"></div>
<div class="sting" id="sting" aria-hidden="true">
  <div class="sting-in">
    <svg class="sting-arc" viewBox="0 0 200 200" aria-hidden="true">
      <circle class="a" cx="100" cy="100" r="94"></circle>
      <circle class="b" cx="100" cy="100" r="76"></circle>
    </svg>
    <span class="sting-mark">PR</span>
    <span class="sting-name"><i>Prathamesh Rankhambe</i></span>
    <span class="sting-rule"></span>
    <span class="sting-sub">Digital marketing &middot; Mumbai</span>
  </div>
</div>
<header class="nav">
  <a class="nav-who" href="index.html" aria-label="Prathamesh Rankhambe, back to home"><span class="dot"></span><span class="who-name">Prathamesh Rankhambe</span><span class="who-home">Home</span></a>
  <nav class="nav-links">%(links)s</nav>
  <div class="nav-right">
    <button class="theme" id="themeBtn" type="button" aria-label="Theme: dark. Switch to light theme."><svg class="theme-ic theme-ic-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.1"/><path d="M12 2.7v2.2M12 19.1v2.2M2.7 12h2.2M19.1 12h2.2M5.5 5.5l1.6 1.6M16.9 16.9l1.6 1.6M18.5 5.5l-1.6 1.6M7.1 16.9l-1.6 1.6"/></svg><svg class="theme-ic theme-ic-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.2 14.6A8.5 8.5 0 1 1 9.4 3.8a6.9 6.9 0 0 0 10.8 10.8Z"/></svg><span id="themeTxt">Dark</span></button>
    <a class="pill" href="contact.html">Open to work</a>
    <button class="burger" id="burger" aria-label="Menu" aria-expanded="false"><i></i></button>
  </div>
</header>
<div class="menu" id="menu">
<button class="menu-x" id="menuClose" type="button" aria-label="Close menu">Close</button>
%(menu)s
</div>
<main>
''' % dict(title=title, desc=desc, extra=extra,
           links=''.join('<a href="%s"%s>%s</a>' % (h, ' aria-current="page"' if h == active else '', t) for h, t in NAV),
           menu=''.join('<a href="%s"><span>%02d</span>%s</a>' % (h, i + 1, t) for i, (h, t) in enumerate(NAV)))


FOOT = '''
</main>
<footer class="foot wrap">
  <div class="foot-row">
    <a class="foot-home" href="index.html"><span aria-hidden="true">&larr;</span> Back to home</a>
    <a class="resume-btn" href="resume.pdf" download="Prathamesh_Rankhambe_Resume.pdf">Download resume</a>
  </div>
  <div class="foot-row">
    <span>Prathamesh Rankhambe · Mumbai, India</span>
    <span><a href="mailto:%(email)s">%(email)s</a> · <a href="tel:%(tel)s">%(phone)s</a> · <a href="%(li)s" target="_blank" rel="noopener">LinkedIn</a></span>
  </div>
  %(line)s
  <div class="foot-air" aria-hidden="true"></div>
</footer>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script defer src="https://unpkg.com/lenis@1.1.14/dist/lenis.min.js"></script>
<script defer src="site.js"></script>
<script defer src="sound.js"></script>
<script defer src="assistant.js"></script>
%(tail)s
</body>
</html>
''' % dict(email=EMAIL, phone=PHONE, tel=PHONE_TEL, li=LI, tail='%(tail)s',
           line=('<p class="foot-line">%s</p>' % FOOTER_LINE) if FOOTER_LINE else '<p class="foot-line" hidden></p>')


def foot(tail=''):
    return FOOT.replace('%(tail)s', tail)


def piece_card(p, delay=0.0):
    return '''
<article class="piece" data-reveal>
  <div class="card">
    <figure class="piece-media" data-parallax>
      <img src="media/%(vid)s.webp" alt="%(title)s" loading="lazy" decoding="async" width="1280" height="720">
    </figure>
    <div class="piece-cap">
      <span class="piece-idx">%(n)s</span>
      <div class="piece-txt">
        <span class="piece-brand">%(brand)s</span>
        <h3>%(title)s</h3>
        <p>%(blurb)s</p>
      </div>
      <a class="piece-link" href="https://www.youtube.com/watch?v=%(vid)s" target="_blank" rel="noopener">Watch</a>
    </div>
  </div>
</article>''' % p


def cta(title, sub, href, label):
    return '''
<section class="cta">
  <div class="wrap">
    <h2 class="display" data-reveal>%(title)s</h2>
    <p class="lede" data-reveal style="margin-top:20px">%(sub)s</p>
    <a class="btn solid" href="%(href)s" data-reveal>%(label)s</a>
  </div>
</section>''' % dict(title=title, sub=sub, href=href, label=label)


# ---------------------------------------------------------------- home
def home():
    IMG = {
        'performance': 'vKaUsvDouMw',
        'seo': 'bpJTXDff4-0',
        'social': 'u4Wi2wykA4g',
        'ai': 'vP5zH9KQcqM',
        'creative': 'Mnu1OfbFvhk',
    }
    ART = {
        'comms': '''<svg class="art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><linearGradient id="cm-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#171720"/><stop offset="1" stop-color="#0b0b10"/></linearGradient>
<radialGradient id="cm-hl" cx="0.82" cy="0.2" r="0.6"><stop offset="0" stop-color="#d7ff3f" stop-opacity="0.16"/><stop offset="1" stop-color="#d7ff3f" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="300" fill="url(#cm-bg)"/><rect width="400" height="300" fill="url(#cm-hl)"/>
<g fill="#14141c" stroke="#3a3a47"><rect x="40" y="76" width="236" height="140" rx="14"/></g>
<g fill="#191922" stroke="#3f3f4d"><rect x="64" y="102" width="236" height="140" rx="14"/></g>
<g fill="#1f1f2a" stroke="#4a4a58"><rect x="88" y="128" width="236" height="140" rx="14"/></g>
<g stroke="#45455a" stroke-width="2" stroke-linecap="round"><path d="M110 156h62"/><path d="M110 176h150"/><path d="M110 196h116"/></g>
<circle cx="290" cy="158" r="7" fill="#d7ff3f"/>
<path d="M262 128l30 22-30 22z" fill="none" stroke="#6c6c7c" stroke-width="2"/>
<text x="26" y="34" fill="#70707f" font-family="Space Grotesk, Arial, sans-serif" font-size="10.5" letter-spacing="3.2">BREVO · ZOHO · MAILCHIMP</text>
</svg>''',
        'automation': '''<svg class="art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs><linearGradient id="au-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#171720"/><stop offset="1" stop-color="#0b0b10"/></linearGradient>
<radialGradient id="au-hl" cx="0.18" cy="0.82" r="0.6"><stop offset="0" stop-color="#d7ff3f" stop-opacity="0.14"/><stop offset="1" stop-color="#d7ff3f" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="300" fill="url(#au-bg)"/><rect width="400" height="300" fill="url(#au-hl)"/>
<g stroke="#3f3f4d" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M114 90h56v60h56"/><path d="M170 90V60h106"/><path d="M274 150v60h-76"/><path d="M300 74v76"/></g>
<g fill="#1d1d27" stroke="#4a4a58" stroke-width="1.6"><rect x="66" y="76" width="48" height="28" rx="8"/><rect x="146" y="136" width="48" height="28" rx="8"/><rect x="226" y="136" width="48" height="28" rx="8"/><rect x="276" y="46" width="48" height="28" rx="8"/><rect x="126" y="196" width="48" height="28" rx="8"/></g>
<circle cx="250" cy="150" r="5" fill="#d7ff3f"/><circle cx="300" cy="60" r="5" fill="#d7ff3f"/>
<text x="26" y="34" fill="#70707f" font-family="Space Grotesk, Arial, sans-serif" font-size="10.5" letter-spacing="3.2">N8N · SHEETS · CRM</text>
</svg>'''
    }
    cards = ''
    for i, sk in enumerate(SKILLS):
        vid = IMG.get(sk['slug'])
        if vid:
            media = '<img src="media/%s.webp" alt="" loading="lazy" decoding="async" width="1280" height="720">' % vid
        elif sk['slug'] in ART:
            media = ART[sk['slug']]
        else:
            media = '<span class="plain">%s</span>' % sk['tools'][0]
        cards += """
      <a class="tile" href="skill-%(slug)s.html" data-reveal>
        <span class="tile-media">%(media)s</span>
        <svg class="tile-arc" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M2 98A96 96 0 0 1 98 2" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>
        <span class="tile-body">
          <span class="tile-idx">%(i)02d</span>
          <span class="tile-name">%(name)s</span>
          <span class="tile-line">%(short)s</span>
          <span class="tile-go">Explore</span>
        </span>
      </a>""" % dict(slug=sk['slug'], media=media, i=i + 1, name=sk['name'], short=sk['short'])

    body = """
<section class="hero hero-compact" id="top">
  <div class="hero-glow" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="hero-stage">
    <p class="hero-eyebrow" data-hero-fade>Digital marketing · Mumbai · open to work</p>
    <h1 class="display">
      <span class="hero-line"><span>Prathamesh <span class="lime">Rankhambe</span></span></span>
    </h1>
    <p class="hero-hello" data-hero-fade>Hello, my name is Prathamesh. Have a look around.</p>
    <p class="hero-sub" data-hero-fade>Performance, social, email and automation for travel brands. Seven areas, each with its own page and its own work.</p>
    <p class="hero-contact" data-hero-fade>
      <a href="tel:+918652087746">+91 86520 87746</a><span aria-hidden="true">·</span>
      <a href="mailto:prathameshrankhambe@gmail.com">prathameshrankhambe@gmail.com</a>
    </p>
    <div class="hero-cta">
      <a class="btn solid" href="https://wa.me/918652087746?text=Hi%%20Prathamesh%%2C%%20I%%20want%%20to%%20connect%%20with%%20you." target="_blank" rel="noopener" data-hero-fade>WhatsApp</a>
      <a class="btn" href="mailto:prathameshrankhambe@gmail.com?subject=Hello%%20from%%20your%%20portfolio" data-hero-fade>Email</a>
      <button class="btn" id="shareBtn" type="button" data-hero-fade>Share portfolio</button>
      <a class="btn ghost" href="work.html" data-hero-fade>See the work</a>
    </div>
  </div>
</section>

<section class="sec" id="areas" style="padding-top:clamp(40px,6vh,80px)">
  <div class="wrap">
    <div class="sec-head">
      <span class="label" data-reveal>What I do</span>
      <p class="sec-note" data-reveal>Seven areas, one click each. Every one opens its own page.</p>
    </div>
    <div class="tile-row">%(cards)s
    </div>
  </div>
</section>

<section class="sec" id="selected" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head">
      <span class="label" data-reveal>Selected work</span>
      <p class="sec-note" data-reveal>Three of the six pieces. All of them, and the campaign work, on the work page.</p>
    </div>
  </div>
  <div class="wrap work-stack">%(pieces)s
  </div>
  <div class="wrap" style="margin-top:clamp(28px,5vh,54px)">
    <a class="btn" href="work.html" data-reveal>All six pieces</a>
  </div>
</section>
""" % dict(cards=cards, pieces=''.join(piece_card(p) for p in PIECES[:3]))

    body += cta('Say hello.', 'Open to work in all genres of digital marketing. Email is the fastest way in.',
                'mailto:' + EMAIL, 'Email Prathamesh')
    return head('Prathamesh Rankhambe — Digital Marketing, Mumbai',
                'Digital marketing executive in Mumbai. Performance marketing, social, email and automation for travel brands.',
                'index.html') + body + foot()


# ---------------------------------------------------------------- work
def work():
    # Avatar videos: RewardPort clips he appears in. Each entry is
    # (slug, caption, platform, ig_post_url). Files live in assets/video/<slug>.mp4
    # with <slug>.webp as the poster. The card previews muted on loop and the
    # click opens the original post. Empty until the clips are pulled.
    VIDEOS = []
    vidhtml = ''
    if VIDEOS:
        vidhtml = '''
<section class="sec" id="videos">
  <div class="wrap">
    <div class="sec-head">
      <span class="label" data-reveal>On camera</span>
      <p class="sec-note" data-reveal>RewardPort clips he appears in. Preview plays muted; open one to watch it on the post.</p>
    </div>
    <div class="gal vid-row">
      %s
    </div>
  </div>
</section>
''' % ''.join('''
      <figure class="gal-item vid-card">
        <video src="assets/video/%s.mp4" poster="assets/video/%s.webp" muted loop playsinline preload="none" aria-label="%s"></video>
        <figcaption>
          <span class="gal-title">%s</span>
          <span class="gal-cap">%s</span>
        </figcaption>
        <a class="vid-open" href="%s" target="_blank" rel="noopener">Open the post</a>
      </figure>''' % (slug, slug, cap, cap, plat, url) for (slug, cap, plat, url) in VIDEOS)

    GAL = [
        ('tripXOXO', 'Oman campaign', 'oman', 'Designed campaign visual for the Oman campaign', 'Campaign visual  ·  destination campaign'),
        ('tripXOXO', 'Kenya campaign', 'kenya', 'Designed campaign visual for the Kenya campaign', 'Campaign visual  ·  destination campaign'),
        ('RewardPort', 'Meta Ads and Google Ads', 'rp-ads', 'Designed visual for the RewardPort paid media work', 'Campaign visual  ·  paid media'),
        ('RewardPort', 'RewardPort blog', 'rp-blog', 'Designed visual for the RewardPort blog work', 'Campaign visual  ·  content'),
        ('RewardPort', 'Google Business Profile', 'rp-gbp', 'Designed visual for the RewardPort local listing work', 'Campaign visual  ·  local'),
        ('RewardPort', 'B2B targeting emails', 'rp-email', 'Designed visual for the RewardPort B2B email work', 'Campaign visual  ·  email'),
    ]
    # real tripXOXO creatives, pulled from the brand's public campaign posts
    REAL = [
        ('tripXOXO', 'Dubai campaign · Experience Dubai Frame', 'real/dubai-frame', 'tripXOXO Dubai campaign creative, Dubai Frame',
         'tripXOXO  ·  30 Oct 2026', 'https://www.linkedin.com/posts/travelport-holidays-pvt-ltd_tripxoxo-dubai-dubaiframe-activity-7521813652698734592-wABC'),
        ('tripXOXO', 'Dubai campaign · Dubai Dobara 48 hours', 'real/dubai-48h', 'tripXOXO Dubai campaign creative, Dubai Dobara 48 hour itinerary',
         'tripXOXO  ·  31 Oct 2026', 'https://www.linkedin.com/posts/travelport-holidays-pvt-ltd_tripxoxo-dubaidobara-visitdubai-activity-7532338241371541504-rm7K'),
        ('tripXOXO', 'Dubai campaign · Sky diving', 'real/dubai-skydive', 'tripXOXO Dubai campaign creative, sky diving over Palm Jumeirah',
         'tripXOXO  ·  30 Oct 2026', 'https://www.linkedin.com/posts/travelport-holidays-pvt-ltd_tripxoxo-dubai-skydiving-activity-7530533449200201729-9xio'),
        ('tripXOXO', 'Abu Dhabi campaign · Yas Island', 'real/yas-island', 'tripXOXO Abu Dhabi campaign creative for Yas Island',
         'tripXOXO  ·  19 Oct 2024', 'https://www.linkedin.com/posts/travelport-holidays-pvt-ltd_tripxoxo-indigo-yasislandabudhabi-activity-7253274951649026048-3Kki'),
    ]
    realhtml = ''.join('''
      <figure class="gal-item" data-slot="r%(i)d">
        <img src="assets/%(slug)s.webp" alt="%(alt)s" loading="lazy" decoding="async" width="800" height="800">
        <figcaption>
          <span class="gal-title">%(label)s</span>
          <span class="gal-cap">%(cap)s</span>
        </figcaption>
        <a class="vid-open" href="%(url)s" target="_blank" rel="noopener">View post</a>
        <span class="tag">%(brand)s</span>
      </figure>''' % dict(i=i + 1, brand=br, label=lab, slug=slug, alt=alt, cap=cap, url=url)
                      for i, (br, lab, slug, alt, cap, url) in enumerate(REAL))

    gal = realhtml + ''.join('''
      <figure class="gal-item" data-slot="%(i)d">
        <img src="assets/%(slug)s.webp" alt="%(alt)s" loading="lazy" decoding="async" width="1200" height="750">
        <figcaption>
          <span class="gal-title">%(label)s</span>
          <span class="gal-cap">%(cap)s</span>
        </figcaption>
        <span class="tag">%(brand)s</span>
      </figure>''' % dict(i=i + 1, brand=b, label=l, slug=slug, alt=alt, cap=cap)
                   for i, (b, l, slug, alt, cap) in enumerate(GAL))

    gal_script = '''
<script>
/* Live Instagram media, embedded the same way the films are. Paste post URLs
   into IG_POSTS and the frames below fill with the real posts, which stay
   current because Instagram renders them. Empty keeps the two slots. */
var IG_POSTS = [];
(function () {
  var grid = document.getElementById('galGrid');
  if (!grid || !IG_POSTS.length) return;
  grid.innerHTML = IG_POSTS.map(function (u) {
    return '<blockquote class="instagram-media" data-instgrm-permalink="' + u +
           '" data-instgrm-version="14" style="margin:0;width:100%;"></blockquote>';
  }).join('');
  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.instagram.com/embed.js';
  document.body.appendChild(s);
})();
</script>'''

    body = '''
<section class="page-top">
  <div class="hero-glow" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap">
    <div class="crumb"><a href="index.html">Home</a> <span>/</span> <span>Work</span></div>
    <h1 class="display">
      <span class="hero-line"><span>Six pieces.</span></span>
      <span class="hero-line"><span class="lime">Two brands.</span></span>
    </h1>
    <p class="lede" data-reveal style="margin-top:clamp(20px,3vh,32px)">Destination films for tripXOXO, product and campaign films for RewardPort. Every edit, thumbnail and title below is his.</p>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap work-stack">
%(pieces)s
  </div>
</section>

<section class="sec" id="creatives">
  <div class="wrap">
    <div class="sec-head">
      <span class="label" data-reveal>Campaigns and content</span>
      <p class="sec-note" data-reveal>The travel campaigns he worked on, and the RewardPort ad, blog, Google Business and B2B work he ran. Drag sideways to see them all.</p>
    </div>
    <div class="gal" id="galGrid">
%(gal)s
    </div>
  </div>
</section>
%(vid)s
''' % dict(pieces=''.join(piece_card(p) for p in PIECES), gal=gal, vid=vidhtml)

    body += cta('Want the full picture?', 'The skills pages go one level down: what the work is, and which pieces show it.',
                'skills.html', 'See the skills')
    return head('Work — Prathamesh Rankhambe', 'Six films across tripXOXO and RewardPort, plus social creatives.',
                'work.html') + body + foot(gal_script)


# ---------------------------------------------------------------- skills index
def skills_index():
    rows = ''
    for i, s in enumerate(SKILLS):
        first = [p for p in PIECES if p['n'] in s['work']]
        vid = first[0]['vid'] if first else PIECES[0]['vid']
        img = 'media/%s.webp' % vid
        rows += '''
    <a class="skill-row" href="skill-%(slug)s.html" data-reveal>
      <span class="idx">%(i)02d</span>
      <div>
        <h3>%(name)s</h3>
        <p>%(short)s</p>
      </div>
      <span class="go">Open</span>
      <span class="hover-img"><img src="%(img)s" alt=""></span>
    </a>''' % dict(slug=s['slug'], i=i + 1, name=s['name'], short=s['short'], img=img)

    body = '''
<section class="page-top">
  <div class="hero-glow" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap">
    <div class="crumb"><a href="index.html">Home</a> <span>/</span> <span>Skills</span></div>
    <h1 class="display">
      <span class="hero-line"><span>Seven areas.</span></span>
      <span class="hero-line"><span class="lime">One person.</span></span>
    </h1>
    <p class="lede" data-reveal style="margin-top:clamp(20px,3vh,32px)">Each one has its own page: what the work actually is, the tools behind it, and the pieces that show it.</p>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="skill-rows">
%(rows)s
    </div>
    <p class="lede" data-reveal style="margin-top:clamp(28px,5vh,50px)"><b style="color:var(--ink)">Tools</b> · Google Ads · Meta Ads · GA4 · Search Console · Google Sheets and Workspace · Canva · CapCut · Google Flow · ChatGPT · Claude · n8n</p>
  </div>
</section>
''' % dict(rows=rows)
    body += cta('Not sure which one matters?', 'Start with the work. Six pieces, two brands, all of it his.',
                'work.html', 'See the work')
    return head('Skills — Prathamesh Rankhambe', 'Performance marketing, SEO, social, email, AI tools, automation and video.',
                'skills.html') + body + foot()


# ---------------------------------------------------------------- skill page
def skill_page(s, idx):
    nxt = SKILLS[(idx + 1) % len(SKILLS)]
    stats = ''.join('<div class="stat"><b>%s</b><span>%s</span></div>' % (a, b) for a, b in s['stats'])
    items = ''.join('<div class="tl-item" data-reveal><span class="tl-year">%02d</span><p style="margin-top:10px;font:400 15px/1.65 Inter;color:var(--ink-2)">%s</p></div>' % (i + 1, t) for i, t in enumerate(s['items']))
    tools = ''.join('<span>%s</span>' % t for t in s['tools'])
    steps = ''.join('''
      <div class="step" data-reveal>
        <span class="st-num">%02d</span>
        <h3>%s</h3>
        <p>%s</p>
      </div>''' % (i + 1, t, l) for i, (t, l) in enumerate(STEPS[s['slug']]))
    rel = [p for p in PIECES if p['n'] in s['work']]
    relhtml = ''.join(piece_card(p) for p in rel) if rel else '''
<div class="tile" data-reveal>
  <span class="num">Where it shows</span>
  <h3>This one lives inside the campaigns, not in a film.</h3>
  <p>The work sits in the accounts and the flows. Ask and it can be walked through screen by screen.</p>
</div>'''

    flow = ''
    if s['slug'] == 'automation':
        flow = '\n<section class="sec" style="padding-top:0">\n  <div class="wrap">\n    <div class="sec-head">\n      <span class="label" data-reveal>The shape of a flow</span>\n      <p class="sec-note" data-reveal>A designed diagram of how a workflow is put together, not a capture of any account.</p>\n    </div>\n    <ol class="flow" data-reveal>\n      <li class="flow-node flow-trigger"><span class="flow-k">Trigger</span><b>Something happens</b><span>A form, a DM, a new lead, or a scheduled hour</span></li>\n      <li class="flow-node"><span class="flow-k">Step one</span><b>Clean and enrich</b><span>Tidy the fields, fill the gaps</span></li>\n      <li class="flow-node"><span class="flow-k">Step two</span><b>Route it</b><span>Send it where it belongs</span></li>\n      <li class="flow-node"><span class="flow-k">Step three</span><b>Tell someone</b><span>Message the person who acts on it</span></li>\n      <li class="flow-node flow-out"><span class="flow-k">Output</span><b>Lands in</b><span>A sheet, an email, or the CRM record</span></li>\n    </ol>\n    <p class="flow-note">Designed diagram: the shape of the work, not the node setup inside his account.</p>\n  </div>\n</section>\n'

    slots = ''
    if s.get('slots'):
        slots = '''
<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head">
      <span class="label" data-reveal>Campaigns and results</span>
      <p class="sec-note" data-reveal>Three frames ready for the campaigns, the budget on each and what it returned.</p>
    </div>
    <div class="slots">
      <div class="slot-card" data-reveal><span class="sc-idx">01</span><div><div class="sc-name">Campaign</div><p class="sc-line">Name, budget and result to come.</p></div></div>
      <div class="slot-card" data-reveal><span class="sc-idx">02</span><div><div class="sc-name">Campaign</div><p class="sc-line">Name, budget and result to come.</p></div></div>
      <div class="slot-card" data-reveal><span class="sc-idx">03</span><div><div class="sc-name">Campaign</div><p class="sc-line">Name, budget and result to come.</p></div></div>
    </div>
  </div>
</section>
'''

    body = '''
<section class="page-top">
  <div class="hero-glow" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap">
    <div class="crumb"><a href="skills.html">Skills</a> <span>/</span> <span>%(name)s</span></div>
    <h1 class="display"><span class="hero-line"><span>%(name)s</span></span></h1>
    <p class="lede" data-reveal style="margin-top:clamp(20px,3vh,30px)">%(lede)s</p>
    <div class="stat-row" data-reveal>%(stats)s</div>
  </div>
</section>

%(slots)s
<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head">
      <span class="label" data-reveal>How the work runs</span>
      <p class="sec-note" data-reveal>Step by step, in the order it actually happens.</p>
    </div>
    <div class="steps">%(steps)s</div>
  </div>
</section>

%(flow)s

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><span class="label" data-reveal>What I do</span></div>
    <div class="tl">%(items)s</div>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><span class="label" data-reveal>Tools and surfaces</span></div>
    <div class="pills" data-reveal>%(tools)s</div>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head">
      <span class="label" data-reveal>Work that shows it</span>
    </div>
  </div>
  <div class="wrap work-stack">%(rel)s</div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap" style="display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:clamp(24px,4vh,40px)">
    <a class="btn" href="skills.html" data-reveal>All skills</a>
    <a class="btn" href="skill-%(nslug)s.html" data-reveal>Next: %(nname)s</a>
  </div>
</section>
''' % dict(name=s['name'], lede=s['lede'], stats=stats, items=items, tools=tools, rel=relhtml,
           slots=slots, steps=steps, flow=flow, nslug=nxt['slug'], nname=nxt['name'])

    body += cta('Talk about this one?', 'Email is the fastest route. Say which area and what you are hiring for.',
                'mailto:' + EMAIL, 'Email Prathamesh')
    return head('%s — Prathamesh Rankhambe' % s['name'].replace('&amp;', 'and'), s['lede'],
                'skills.html') + body + foot()


# ---------------------------------------------------------------- profile
def profile():
    body = '''
<section class="page-top">
  <div class="hero-glow" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap">
    <div class="crumb"><a href="index.html">Home</a> <span>/</span> <span>Profile</span></div>
    <h1 class="display">
      <span class="hero-line"><span>Prathamesh</span></span>
      <span class="hero-line"><span class="lime">Rankhambe</span></span>
    </h1>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="who-line" data-reveal>
      <span class="portrait-sm" role="img" aria-label="Prathamesh Rankhambe"></span>
      <div>
        <span class="label">Mumbai, India</span>
        <h2 class="display" style="font-size:clamp(21px,2.9vw,34px);margin-top:8px">Marketing executive, <span class="lime">hands on every channel.</span></h2>
      </div>
    </div>
    <div>
      <p class="lede" data-reveal style="margin-top:clamp(22px,3.4vh,34px)">Runs paid search and social for tripXOXO by TravelPort, publishes travel video at volume, and builds the automations that keep the weekly numbers honest. Works end to end: the brief, the ad account, the budget, the edit, the report.</p>
      <dl class="facts" data-reveal>
        <div><dt>Based</dt><dd>Mumbai, India</dd></div>
        <div><dt>Since</dt><dd>tripXOXO by TravelPort, Aug 2023</dd></div>
        <div><dt>Certified</dt><dd>PG Certification, Marketing · 2022—23</dd></div>
        <div><dt>Award</dt><dd>tripXOXO Digital Excellence · 2025</dd></div>
      </dl>
    </div>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><span class="label" data-reveal>Certificates</span></div>
    <dl class="dl" data-reveal>
      <div><dt>2022—23</dt><dd>PG Certification, Marketing</dd></div>
      <div><dt>2023</dt><dd>HubSpot, Inbound Marketing</dd></div>
      <div><dt>2022</dt><dd>Simplilearn, two courses</dd></div>
    </dl>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head">
      <span class="label" data-reveal>Roadmap</span>
      <p class="sec-note" data-reveal>Where it has gone, and where it is going.</p>
    </div>
    <div class="tl">
      <div class="tl-item" data-reveal><span class="tl-year">2022</span><h3>PG Certification, Marketing</h3><p>Finished the formal side of it while already doing the work.</p></div>
      <div class="tl-item" data-reveal><span class="tl-year">2023</span><h3>Joined tripXOXO</h3><p>In-house marketing for a travel brand: ads, SEO, email, social and the edits.</p></div>
      <div class="tl-item" data-reveal><span class="tl-year">2025</span><h3>Digital Excellence Award</h3><p>Recognised for the work across the channel.</p></div>
      <div class="tl-item" data-reveal><span class="tl-year">Next</span><h3>Manager</h3><p>The next one to two years: become a manager.</p></div>
    </div>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><span class="label" data-reveal>Dreams</span></div>
    <blockquote data-reveal>
      <p class="display" style="font-size:clamp(34px,6vw,84px);color:var(--accent)">Freedom in money.</p>
    </blockquote>
  </div>
</section>
'''
    body += cta('Open to work.', 'All genres of digital marketing. Email is the fastest route.',
                'mailto:' + EMAIL, 'Email Prathamesh')
    body += RESUME_HERO
    return head('Profile — Prathamesh Rankhambe', 'Marketing executive in Mumbai: ads, SEO, email, social, video and automation.',
                'profile.html') + body + foot()


# ---------------------------------------------------------------- experience
def experience():
    areas = [
        ('Digital campaigns', 'Plans, runs and monitors campaigns across Google Ads, Meta Ads and Google Things to Do: the build, the bid management and the ROI behind them.'),
        ('Social media', 'Owns 4-5 Instagram handles end to end: content creation, calendars, scheduling and publishing, community replies and hashtag strategy.'),
        ('Influencers and partners', 'Runs influencer campaigns and coordinates collaboration trips with creators and the teams around them.'),
        ('Content research', 'Reads audience interest and competitor activity in Google Trends, Microsoft Clarity and social listening, then picks the angle.'),
        ('SEO and content', 'Writes SEO landing pages, product descriptions and promotional copy, keyword research first, AI-assisted at volume.'),
        ('Listings and web content', 'Uploads and optimises travel products on Google Things to Do, which lifts search visibility and drives sales.'),
        ('Email marketing', 'Plans and sends in Brevo and Zoho: segmentation, automation flows, drip sequences, A/B tests, open and conversion rates.'),
        ('Reporting', 'Keeps the campaign trackers and Google Sheets dashboards, reports in GA4 and Meta Business Suite, and feeds the numbers back into bids.'),
        ('Automation', 'Builds n8n workflows for scheduled posting, lead capture, email triggers and the weekly campaign report.'),
    ]
    items = ''.join(
        '<div class="tl-item" data-reveal><span class="tl-year">%02d</span>'
        '<h3 style="margin:12px 0 0;font:600 17px/1.3 \'Space Grotesk\',sans-serif;letter-spacing:-.01em">%s</h3>'
        '<p style="margin-top:8px;font:400 15px/1.7 Inter,sans-serif;color:var(--ink-2);max-width:62ch">%s</p></div>'
        % (i + 1, t, d) for i, (t, d) in enumerate(areas))

    projects = [
        ('Google Things to Do', 'Led the organic upload and optimisation of travel products on Google\'s booking surface, which put the brands in front of people already searching to book.'),
        ('AI content engine', 'Built a Claude-assisted pipeline for SEO blogs, social captions, product descriptions and promo copy, keeping the brand voice while the output got faster.'),
        ('n8n automation', 'Designed workflows for scheduled social distribution, lead notifications, email drip triggers and the weekly performance report.'),
    ]
    proj = ''.join(
        '<div class="tl-item" data-reveal><h3 style="margin:0;font:600 18px/1.3 \'Space Grotesk\',sans-serif;letter-spacing:-.01em">%s</h3>'
        '<p style="margin-top:9px;font:400 15px/1.7 Inter,sans-serif;color:var(--ink-2);max-width:62ch">%s</p></div>'
        % (t, d) for t, d in projects)

    body = '''
<section class="page-top">
  <div class="hero-glow" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap">
    <div class="crumb"><a href="index.html">Home</a> <span>/</span> <span>Experience</span></div>
    <h1 class="display">
      <span class="hero-line"><span>Marketing</span></span>
      <span class="hero-line"><span class="lime">Executive</span></span>
    </h1>
    <p class="lede" data-reveal style="margin-top:clamp(20px,3vh,32px)">tripXOXO by TravelPort Holidays India Pvt. Ltd. · a subsidiary of RewardPort · Mumbai · Aug 2023 to now</p>
    <p class="body-copy" data-reveal style="margin-top:clamp(18px,2.6vh,26px);max-width:66ch;font:400 16px/1.75 Inter,sans-serif;color:var(--ink-2)">
      Three years in the travel industry, running the day-to-day digital side of the business. Campaigns across Google Ads and Meta Ads,
      SEO content and product listings, social media for several Instagram handles, and performance reported in Google Analytics 4.
      Works with internal teams and outside partners, influencers included, and builds the AI-assisted content and n8n workflows
      that keep it all moving.
    </p>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><span class="label" data-reveal>The role, area by area</span>
      <p class="sec-note" data-reveal>Nine areas, one person. This is what the job actually is, day to day.</p></div>
    <div class="tl">%(items)s</div>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><span class="label" data-reveal>Three projects worth naming</span></div>
    <div class="tl">%(proj)s</div>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><span class="label" data-reveal>Education and certificates</span></div>
    <dl class="dl" data-reveal>
      <div><dt>2019—2022</dt><dd>B.Com, Sathye College, Mumbai University</dd></div>
      <div><dt>2022—23</dt><dd>Post Graduate Certification in Marketing, Expertrons</dd></div>
      <div><dt>2023</dt><dd>Digital Marketing with an Inbound Mindset, HubSpot Academy</dd></div>
      <div><dt>2022</dt><dd>Digital Marketing Tools and Techniques, and Digital Marketing 101, Simplilearn</dd></div>
    </dl>
  </div>
</section>
''' % dict(items=items, proj=proj)
    body += cta('Hiring for a role like this?', 'Digital marketing executive, performance, brand and promotions, social and content, or automation.',
                'mailto:' + EMAIL, 'Email Prathamesh')
    return head('Experience - Prathamesh Rankhambe', 'Marketing Executive at tripXOXO by TravelPort since August 2023: campaigns, social, SEO, email, reporting and automation.',
                'experience.html') + body + foot()


def contact():
    roles = ['Digital Marketing Executive', 'Performance Marketing', 'Brand &amp; Promotions',
             'Social Media &amp; Content', 'Marketing Automation']
    body = '''
<section class="page-top">
  <div class="hero-glow" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap">
    <div class="crumb"><a href="index.html">Home</a> <span>/</span> <span>Contact</span></div>
    <h1 class="display">
      <span class="hero-line"><span>Say</span></span>
      <span class="hero-line"><span class="lime">hello.</span></span>
    </h1>
    <p class="lede" data-reveal style="margin-top:clamp(20px,3vh,32px)">Open to work in all genres of digital marketing. Email is the fastest route, and everything else is below.</p>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><span class="label" data-reveal>Write to him</span>
      <p class="sec-note" data-reveal>Type it here, then pick WhatsApp or email. Both open with your words already filled in.</p></div>
    <form class="sayhi" id="sayhi" data-reveal>
      <label class="sayhi-field"><span>Your name</span><input id="hiName" type="text" autocomplete="name" placeholder="Name"></label>
      <label class="sayhi-field"><span>Message</span><textarea id="hiMsg" rows="4" placeholder="What would you like to talk about?"></textarea></label>
      <div class="sayhi-actions">
        <a class="btn solid" id="hiWa" href="https://wa.me/918652087746" target="_blank" rel="noopener">Send on WhatsApp</a>
        <a class="btn" id="hiMail" href="mailto:%(email)s">Send by email</a>
      </div>
      <p class="sayhi-note">Nothing is sent from this page. WhatsApp or your mail app opens with the message ready, and you press send there.</p>
    </form>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="contact-grid contact-grid-3">
      <div class="contact-item" data-reveal><span>Email</span><a href="mailto:%(email)s">%(email)s</a></div>
      <div class="contact-item" data-reveal><span>Phone</span><a href="tel:%(tel)s">%(phone)s</a></div>
      <div class="contact-item" data-reveal><span>LinkedIn</span><a href="%(li)s" target="_blank" rel="noopener">prathamesh-rankhambe</a></div>
    </div>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head">
      <span class="label" data-reveal>Where the work is published</span>
      <p class="sec-note" data-reveal>The brand channels his campaigns and content went out on. That is the work, not his own accounts, so write to him on the details above.</p>
    </div>
    <div class="contact-grid">
      <div class="contact-item" data-reveal><span>Instagram &middot; tripXOXO</span><a href="%(ig)s" target="_blank" rel="noopener">@tripxoxo</a></div>
      <div class="contact-item" data-reveal><span>Instagram &middot; RewardPort</span><a href="%(igrp)s" target="_blank" rel="noopener">@rewardport</a></div>
      <div class="contact-item" data-reveal><span>YouTube &middot; tripXOXO</span><a href="%(yttx)s" target="_blank" rel="noopener">tripXOXO</a></div>
      <div class="contact-item" data-reveal><span>YouTube &middot; RewardPort</span><a href="%(ytrp)s" target="_blank" rel="noopener">RewardPort</a></div>
    </div>
  </div>
</section>

<section class="sec" style="padding-top:0">
  <div class="wrap">
    <div class="sec-head"><span class="label" data-reveal>Open to</span></div>
    <div class="pills" data-reveal>%(roles)s</div>
  </div>
</section>
''' % dict(email=EMAIL, phone=PHONE, tel=PHONE_TEL, li=LI, ig=IG_TX, igrp=IG_RP,
           yttx=YT_TX, ytrp=YT_RP, roles=''.join('<span>%s</span>' % r for r in roles))
    body += cta('Based in Mumbai.', 'Working in house, on the tools, with the numbers in front of him.',
                'mailto:' + EMAIL, 'Email Prathamesh')
    body += """
<script>
(function () {
  var n = document.getElementById('hiName'), m = document.getElementById('hiMsg'),
      w = document.getElementById('hiWa'), e = document.getElementById('hiMail');
  if (!n || !m || !w || !e) return;
  var WA = '918652087746', EM = '%(email)s';
  function body() {
    var name = n.value.trim(), msg = m.value.trim();
    var s = 'Hi Prathamesh, I want to connect with you.';
    if (name) s += '\\n\\nName: ' + name;
    if (msg) s += '\\n\\n' + msg;
    return s;
  }
  function upd() {
    var t = body();
    w.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
    e.href = 'mailto:' + EM + '?subject=' + encodeURIComponent('Hello from your portfolio') +
             '&body=' + encodeURIComponent(t);
  }
  n.addEventListener('input', upd);
  m.addEventListener('input', upd);
  upd();
})();
</script>""" % dict(email=EMAIL)
    body += RESUME_HERO
    return head('Contact — Prathamesh Rankhambe', 'Email, phone and LinkedIn, plus the brand channels the work is published on.',
                'contact.html') + body + foot()


pages = {'index.html': home(), 'work.html': work(), 'skills.html': skills_index(),
         'profile.html': profile(), 'experience.html': experience(), 'contact.html': contact()}
for i, s in enumerate(SKILLS):
    pages['skill-%s.html' % s['slug']] = skill_page(s, i)

b64 = base64.b64encode(io.open(os.path.join(OUT, 'portrait.jpg'), 'rb').read()).decode()
css = io.open(os.path.join(OUT, 'site.css'), encoding='utf-8').read()
if '--portrait:' not in css:
    css += ("\n/* portrait, inlined so the site is three files */\n"
            ":root{--portrait:url(data:image/jpeg;base64," + b64 + ");}\n"
            ".nav-who .dot{background-image:var(--portrait);background-size:cover;background-position:50% 22%;}\n"
            ".portrait-sm{background-image:var(--portrait);background-size:cover;background-position:50% 22%;}\n")
    io.open(os.path.join(OUT, 'site.css'), 'w', encoding='utf-8').write(css)

import hashlib
css_v = hashlib.sha1(css.encode('utf-8')).hexdigest()[:8]
js_v = hashlib.sha1(io.open(os.path.join(OUT, 'site.js'), 'rb').read()).hexdigest()[:8]
snd_v = hashlib.sha1(io.open(os.path.join(OUT, 'sound.js'), 'rb').read()).hexdigest()[:8]
ast_v = hashlib.sha1(io.open(os.path.join(OUT, 'assistant.js'), 'rb').read()).hexdigest()[:8]
for name, html in pages.items():
    # cache-bust on the actual file contents, so a deploy is never masked by a stale copy
    html = html.replace('site.css?v=7', 'site.css?v=' + css_v).replace('site.js?v=7', 'site.js?v=' + js_v)
    html = html.replace('src="site.js"', 'src="site.js?v=' + js_v + '"')
    html = html.replace('src="sound.js"', 'src="sound.js?v=' + snd_v + '"')
    html = html.replace('src="assistant.js"', 'src="assistant.js?v=' + ast_v + '"')
    io.open(os.path.join(OUT, name), 'w', encoding='utf-8').write(html)
print('pages', len(pages))
for name in sorted(pages):
    print(' ', name, len(pages[name].encode()))

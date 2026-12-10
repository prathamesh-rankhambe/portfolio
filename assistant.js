(function(){var st=document.createElement('style');st.textContent="\n.ask{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;flex-direction:column;align-items:flex-end;gap:10px;font-family:'Inter',system-ui,sans-serif;}\n.ask-btn{display:inline-flex;align-items:center;gap:9px;padding:11px 16px;border-radius:14px;border:1px solid var(--line);background:var(--bg-card);color:var(--ink);font:600 10px/1 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;cursor:pointer;transition:border-color .3s ease,transform .3s ease;}\n.ask-btn:hover{border-color:color-mix(in srgb,var(--accent) 55%,var(--line));transform:translateY(-2px);}\n.ask-ai{width:26px;height:26px;flex:0 0 26px;border-radius:50%;display:grid;place-items:center;font:700 9px/1 'Space Grotesk';letter-spacing:.06em;color:var(--accent-ink);background-image:linear-gradient(115deg,#FF6B35 0%,#FF8A4C 48%,#FFB56B 100%);box-shadow:0 0 0 1px color-mix(in srgb,var(--accent) 35%,transparent);transition:transform .3s ease;}\n.ask-btn:hover .ask-ai{transform:scale(1.06);}\n.ask-panel{width:min(340px,calc(100vw - 36px));border:1px solid var(--line);border-radius:18px;background:var(--bg-card);box-shadow:0 26px 60px -30px rgba(0,0,0,.85);overflow:hidden;}\n.ask-head{display:flex;align-items:center;justify-content:space-between;padding:13px 15px;border-bottom:1px solid var(--line);font:600 11px/1 'Space Grotesk';letter-spacing:.14em;text-transform:uppercase;}\n.ask-x{border:0;background:transparent;color:var(--ink-4);font:600 9px/1 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;cursor:pointer;}\n.ask-x:hover{color:var(--accent);}\n.ask-log{max-height:270px;overflow-y:auto;padding:14px 15px;display:grid;gap:10px;}\n.ask-line{font:400 13px/1.55 'Inter';margin:0;}\n.ask-line.me{justify-self:end;max-width:86%;padding:9px 12px;border-radius:12px 12px 3px 12px;background:color-mix(in srgb,var(--accent) 16%,var(--bg-soft));color:var(--ink);}\n.ask-line.bot{color:var(--ink-2);}\n.ask-form{display:flex;gap:8px;padding:0 15px 12px;}\n.ask-form input{flex:1;min-width:0;padding:10px 12px;border:1px solid var(--line);border-radius:11px;background:var(--bg-soft);color:var(--ink);font:400 13px/1.4 'Inter';}\n.ask-form input:focus{outline:none;border-color:color-mix(in srgb,var(--accent) 55%,var(--line));}\n.ask-form button{padding:10px 14px;border:1px solid transparent;border-radius:11px;background:var(--accent);color:var(--accent-ink);font:600 9.5px/1 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;cursor:pointer;}\n.ask-hand{display:flex;flex-wrap:wrap;gap:8px 12px;padding:11px 15px 14px;border-top:1px solid var(--line);font:400 11.5px/1.5 'Inter';color:var(--ink-4);}\n.ask-hand a{color:var(--ink-2);text-decoration:none;border-bottom:1px solid var(--line);}\n.ask-hand a:hover{color:var(--accent);border-color:var(--accent);}\n@media (max-width:560px){.ask-label{display:none;}.ask-btn{padding:12px;border-radius:50%;}}\n";document.head.appendChild(st);})();
/* Ask Prathamesh: a self-contained assistant. No network, no API, no analytics.
   It answers only from the facts written below, which are the same facts the
   site already shows. Anything outside them gets an honest "I do not know". */
(function () {
  var WA = 'https://wa.me/918652087746?text=Hi%20Prathamesh%2C%20I%20want%20to%20connect%20with%20you.';
  var MAIL = 'mailto:prathameshrankhambe@gmail.com?subject=Hello%20from%20your%20portfolio';
  var LI = 'https://www.linkedin.com/in/prathamesh-rankhambe';

  var KB = [
    { k: ['what does he do','what he does','who is he','who is prathamesh','about him','introduce','summary','overview','profile'],
      a: 'Prathamesh Rankhambe works in digital marketing in Mumbai. Three years in the travel industry at tripXOXO, where he runs campaigns, SEO and listings, social, email, reporting and the automation behind them. The Profile page has the short version, the Experience page the full one.' },
    { k: ['trip','tripxoxo','travelport','current role','current job','job','role','designation','title','since when','how long','worked','work at','experience','employed','dates'],
      a: 'Marketing Executive at tripXOXO by TravelPort Holidays India Pvt. Ltd. (a subsidiary of RewardPort), Mumbai, since August 2023. Campaigns across Google Ads and Meta Ads, social for several Instagram handles, SEO content and listings, email in Brevo and Zoho, reporting in GA4, and n8n workflows. The Experience page lays it out area by area.' },
    { k: ['brand','brands','client','clients','company','companies','rewardport','reward port'],
      a: 'Two brands: tripXOXO, the travel brand at TravelPort Holidays, and RewardPort, the rewards and cashback business tripXOXO sits under. The Work page shows the pieces for both.' },
    { k: ['skill','skills','what can he do','capable','good at','strength','strengths','areas','specialist'],
      a: 'Seven areas, each with its own page on this site: Performance Marketing, SEO and Content, Social Media, Email and Comms, AI Tools, Automation, and Creative and Video. Say which one and I will tell you what it covers.' },
    { k: ['how many n8n','n8n','workflow','workflows','automation','zapier','no code'],
      a: 'He has built 20+ n8n workflows: scheduled social posting, lead capture, email triggers, weekly campaign reporting and automatic image generation. The Automation page shows what each one does.' },
    { k: ['performance','google ads','meta ads','ads','ppc','campaign','campaigns','budget','roas','roi','bidding'],
      a: 'Performance marketing is the ad account end to end: Google Ads search and display builds, Meta campaigns, keyword research, bid management, A/B tests and the weekly report that feeds the next round of bids. The Performance Marketing page has the detail.' },
    { k: ['seo','search','ranking','keyword','keywords','blog','listing','listings','things to do','google travel','content'],
      a: 'SEO and content covers travel listings and blog content built to rank, on-page titles and structure, internal links, backlinks, and the Google Things to Do listings he uploads and optimises himself. That is the SEO and Content page.' },
    { k: ['social','instagram','reels','posting','hashtag','community','influencer','handles'],
      a: 'Social is two brand handles run day to day, and 10+ Instagram handles in total, 10+ social channels handled, with the content calendar, scheduling, community replies, hashtag work and influencer campaigns. The Social Media page shows the creative.' },
    { k: ['email','newsletter','brevo','zoho','mailchimp','hubspot','drip','segmentation','comms','communication'],
      a: 'Email is campaign sends built, tested and scheduled in Brevo and Zoho: list segmentation, drip sequences, A/B tests, landing pages that match the send, and the open and conversion numbers afterwards. The Email and Comms page covers it.' },
    { k: ['ai','claude','chatgpt','prompt','ai tools'],
      a: 'AI tools are part of the day: copy drafted with a model then rewritten in his own voice, competitor reads, AI photography for campaign frames, and Google Flow for AI shots inside reels. The AI Tools page has examples.' },
    { k: ['video','creative','edit','editing','thumbnail','capcut','design','canva','motion'],
      a: 'Creative and video is edited in house: the cut in CapCut, thumbnails and titles, motion titles and lower thirds, with Google Flow for AI shots. The Creative and Video page, and the Work page for finished pieces.' },
    { k: ['tool','tools','stack','software','ga4','analytics','sheets','search console','clarity','trends'],
      a: 'The tools he works in: Google Ads, Meta Ads, GA4, Search Console, Google Sheets, Brevo, Zoho, Mailchimp, HubSpot, Canva, CapCut, n8n, ChatGPT and Claude. Most of it is listed with the work on the Skills pages.' },
    { k: ['project','projects','proud','best work','achievement','achievements'],
      a: 'Three projects worth naming: the Google Things to Do listings push, the Claude-assisted content engine for SEO blogs and copy, and the n8n automation set for posting, leads and reporting. All three are on the Experience page.' },
    { k: ['phone','number','call','whatsapp','mobile','contact','email','reach','mail','linkedin','hire','get in touch'],
      a: 'Reach him on +91 86520 87746, by email at prathameshrankhambe@gmail.com, or on LinkedIn. The Contact page has all three, plus a form that fills the message for you.' },
    { k: ['where','location','based','mumbai','city','relocate','remote','live'],
      a: 'He is based in Mumbai, Maharashtra, and works in house with the team there.' },
    { k: ['education','college','degree','study','university','bcom','b.com','qualification','certificate','certification','course','hubspot','simplilearn','expertrons'],
      a: 'B.Com from Sathye College, Mumbai University, 2019 to 2022, then a Post Graduate Certification in Marketing from Expertrons in 2022-23, plus HubSpot Academy and Simplilearn certificates. All of it is on the Experience page.' },
    { k: ['team','manage','manager','lead','senior','one person','alone'],
      a: 'He works as one person doing every role in house, from the ad account to the email flows, the automation and the edits.' },
    { k: ['is he available','available','availability','open to work','open to offers','looking for a role','looking for work','can he join','hiring'],
      a: 'He is open to work in all genres of digital marketing, in Mumbai. Email is the fastest way in: prathameshrankhambe@gmail.com, or WhatsApp on the number in the footer. A start date and notice period he answers himself.' },
    { k: ['salary','ctc','expectation','expectations','notice period','notice','joining','start date','available from','compensation','package','pay'],
      a: 'Salary, notice period and start dates are best answered by him directly rather than guessed at here. His CV is below for the rest, and WhatsApp or email will reach him in minutes.' },
    { k: ['resume','cv','download','pdf'],
      a: 'His CV is a PDF in the same look as this site, and it downloads below. Everything on it is on this site too.' },
    { k: ['site','page','pages','where can i','find','navigate'],
      a: 'The site is five pages plus the seven skill areas: Home, Work, Skills, Profile, Experience and Contact, with each skill area on its own page under Skills. Every page ends with a way back home.' }
  ];

  var HINT = ['what he does', 'his experience', 'which tools', 'is he available'];

  var root = document.createElement('div');
  root.className = 'ask';
  root.innerHTML =
    '<button class="ask-btn" id="askOpen" type="button" aria-expanded="false">' +
      '<span class="ask-ai" aria-hidden="true">AI</span><span class="ask-label">Ask Prathamesh</span>' +
    '</button>' +
    '<div class="ask-panel" id="askPanel" hidden>' +
      '<div class="ask-head"><strong>Ask Prathamesh</strong><button class="ask-x" id="askClose" type="button" aria-label="Close">Close</button></div>' +
      '<div class="ask-log" id="askLog" aria-live="polite"></div>' +
      '<form class="ask-form" id="askForm"><input id="askInput" type="text" placeholder="What does he do?" autocomplete="off" aria-label="Your question"><button type="submit">Ask</button></form>' +
      '<div class="ask-hand">Talk to him: <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a><a href="' + MAIL + '">Email</a><a class="ask-cv" id="askCV" href="resume.pdf" download="Prathamesh_Rankhambe_Digital_Marketing_Mumbai.pdf" hidden>Download CV</a><a href="' + LI + '" target="_blank" rel="noopener">LinkedIn</a></div>' +
    '</div>';
  document.body.appendChild(root);

  /* the CV button only appears once the PDF is actually hosted */
  (function () {
    var cv = root.querySelector('#askCV');
    if (!cv) return;
    fetch('resume.pdf', { method: 'HEAD' }).then(function (r) {
      if (r && r.ok) cv.removeAttribute('hidden');
    }).catch(function () {});
  })();

  var panel = root.querySelector('#askPanel'), log = root.querySelector('#askLog'),
      form = root.querySelector('#askForm'), input = root.querySelector('#askInput'),
      openBtn = root.querySelector('#askOpen'), closeBtn = root.querySelector('#askClose');

  function say(text, who) {
    var p = document.createElement('p');
    p.className = 'ask-line ' + (who || 'bot');
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }

  /* a hello is a hello, not a question the site cannot answer */
  var GREETING = /^(hi+|hey+|hello+|hii+|helo|yo|namaste|namaskar|namaskaram|good (morning|afternoon|evening)|hola|salaam|sup|greetings)\b/;
  function greetReply() {
    return 'Hi, good to have you here. I can answer questions about his work, the tools he uses, the brands he has worked on, and how to reach him. Try "what does he do", "which tools does he use" or "is he available".';
  }

  function answer(q) {
    var raw = q.toLowerCase().trim();
    if (GREETING.test(raw)) return greetReply();
    var s = ' ' + raw.replace(/[^a-z0-9+ ]/g, ' ').replace(/\s+/g, ' ') + ' ';
    var best = null, bestScore = 0;
    KB.forEach(function (item) {
      var score = 0;
      item.k.forEach(function (word) {
        if (s.indexOf(word) > -1) { score += 2 + word.length; }
      });
      if (score > bestScore) { bestScore = score; best = item; }
    });
    if (best && bestScore >= 5) { return best.a; }
    return 'That one is best answered by him rather than guessed at here. His CV is below and covers the rest, and WhatsApp or email will reach him in minutes.';
  }

  function submit(q) {
    q = (q || '').trim();
    if (!q) return;
    say(q, 'me');
    var a = answer(q);
    window.setTimeout(function () { say(a, 'bot'); }, 220);
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); submit(input.value); input.value = ''; });
  openBtn.addEventListener('click', function () {
    var open = panel.hasAttribute('hidden');
    if (open) { panel.removeAttribute('hidden'); openBtn.setAttribute('aria-expanded', 'true'); input.focus(); }
    else { panel.setAttribute('hidden', ''); openBtn.setAttribute('aria-expanded', 'false'); }
  });
  closeBtn.addEventListener('click', function () { panel.setAttribute('hidden', ''); openBtn.setAttribute('aria-expanded', 'false'); openBtn.focus(); });

  say('Hello. Ask me about Prathamesh\'s work, his tools or how to reach him. For example: ' + HINT.join(', ') + '.', 'bot');
})();

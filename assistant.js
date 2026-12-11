(function(){var st=document.createElement('style');st.textContent="\n.ask{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;flex-direction:column;align-items:flex-end;gap:10px;font-family:'Inter',system-ui,sans-serif;}\n@media (min-width:900px){.ask{right:clamp(22px,2.2vw,36px);bottom:clamp(30px,4.2vh,52px);}}\n.ask-btn{display:inline-flex;align-items:center;gap:9px;padding:11px 16px;border-radius:14px;border:1px solid var(--line);background:var(--bg-card);color:var(--ink);font:600 10px/1 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;cursor:pointer;transition:border-color .3s ease,transform .3s ease;}\n.ask-btn:hover{border-color:color-mix(in srgb,var(--accent) 55%,var(--line));transform:translateY(-2px);}\n.ask-ai{width:26px;height:26px;flex:0 0 26px;border-radius:50%;display:grid;place-items:center;font:700 9px/1 'Space Grotesk';letter-spacing:.06em;color:var(--accent-ink);background-image:linear-gradient(115deg,#FF6B35 0%,#FF8A4C 48%,#FFB56B 100%);box-shadow:0 0 0 1px color-mix(in srgb,var(--accent) 35%,transparent);transition:transform .3s ease;}\n.ask-btn:hover .ask-ai{transform:scale(1.06);}\n.ask-panel{width:min(340px,calc(100vw - 36px));border:1px solid var(--line);border-radius:18px;background:var(--bg-card);box-shadow:0 26px 60px -30px rgba(0,0,0,.85);overflow:hidden;}\n.ask-head{display:flex;align-items:center;justify-content:space-between;padding:13px 15px;border-bottom:1px solid var(--line);font:600 11px/1 'Space Grotesk';letter-spacing:.14em;text-transform:uppercase;}\n.ask-x{border:0;background:transparent;color:var(--ink-4);font:600 9px/1 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;cursor:pointer;}\n.ask-x:hover{color:var(--accent);}\n.ask-log{max-height:270px;overflow-y:auto;padding:14px 15px;display:grid;gap:10px;}\n.ask-line{font:400 13px/1.55 'Inter';margin:0;}\n.ask-line.me{justify-self:end;max-width:86%;padding:9px 12px;border-radius:12px 12px 3px 12px;background:color-mix(in srgb,var(--accent) 16%,var(--bg-soft));color:var(--ink);}\n.ask-line.bot{color:var(--ink-2);}\n.ask-form{display:flex;gap:8px;padding:0 15px 12px;}\n.ask-form input{flex:1;min-width:0;padding:10px 12px;border:1px solid var(--line);border-radius:11px;background:var(--bg-soft);color:var(--ink);font:400 13px/1.4 'Inter';}\n.ask-form input:focus{outline:none;border-color:color-mix(in srgb,var(--accent) 55%,var(--line));}\n.ask-form button{padding:10px 14px;border:1px solid transparent;border-radius:11px;background:var(--accent);color:var(--accent-ink);font:600 9.5px/1 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;cursor:pointer;}\n.ask-hand{display:flex;flex-wrap:wrap;gap:8px 12px;padding:11px 15px 14px;border-top:1px solid var(--line);font:400 11.5px/1.5 'Inter';color:var(--ink-4);}\n.ask-hand a{color:var(--ink-2);text-decoration:none;border-bottom:1px solid var(--line);}\n.ask-hand a:hover{color:var(--accent);border-color:var(--accent);}\n.ask-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 15px 12px;}\n.ask-chip{padding:6px 10px;border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--ink-2);font:500 11px/1 'Inter',sans-serif;cursor:pointer;transition:border-color .25s ease,color .25s ease;}\n.ask-chip:hover{border-color:color-mix(in srgb,var(--accent) 55%,var(--line));color:var(--ink);}\n@media (max-width:560px){.ask-label{display:none;}.ask-btn{padding:12px;border-radius:50%;}}\n";document.head.appendChild(st);})();
/* Ask Prathamesh: a self-contained assistant. No network, no API, no analytics.
   It answers only from the facts written below, which are the same facts the
   site already shows. Anything outside them gets an honest "I do not know". */
(function () {
  var WA = 'https://wa.me/918652087746?text=Hi%20Prathamesh%2C%20I%20want%20to%20connect%20with%20you.';
  var MAIL = 'mailto:prathameshrankhambe@gmail.com?subject=Hello%20from%20your%20portfolio';
  var LI = 'https://www.linkedin.com/in/prathamesh-rankhambe';

  var KB = [
    { k: ['what does he do','what he does','who is he','who is prathamesh','about him','introduce','summary','overview','profile','tell me about'],
      a: 'He is a digital marketer in Mumbai, three years in travel at tripXOXO, doing the ads, the SEO, the social, the email and the automations behind them. Want the quick version, or the day-to-day one?' },
    { k: ['how many years','years of experience','how long has he','experience do you have','total experience','years experience'],
      a: 'Three years in the travel industry, at tripXOXO since August 2023, and he has been doing this work end to end the whole time. Shall I list what that covers?' },
    { k: ['what did he do at tripxoxo','what does he do at tripxoxo','his work at tripxoxo','what did he do at trip','work at tripxoxo'],
      a: 'At tripXOXO he runs the Google and Meta campaigns, the social for the brand handles, the SEO listings and blog content, the email sends, and the edits for the travel films. Want the campaign side or the content side?' },
    { k: ['what did he do at rewardport','what does he do at rewardport','his work at rewardport'],
      a: 'At RewardPort it is the paid media, the blog, the Google Business Profile and the B2B emails, plus the creative that went with them. Want to see that work?' },
    { k: ['trip','tripxoxo','travelport','current role','current job','job','role','designation','title','since when','how long','worked','work at','employed','dates'],
      a: 'He is Marketing Executive at tripXOXO by TravelPort Holidays India Pvt. Ltd., a subsidiary of RewardPort, in Mumbai, since August 2023. Want the campaign side or the content side?' },
    { k: ['rewardport','reward port','rewardone'],
      a: 'At RewardPort he runs the paid media, the blog, the Google Business Profile and the B2B emails. Want to see that work, or how it sits next to the travel brand?' },
    { k: ['brand','brands','client','clients','company','companies'],
      a: 'Two brands: tripXOXO, the travel brand, and RewardPort, the rewards business it sits under. Want the travel pieces or the rewards ones?' },
    { k: ['tool','tools','stack','software','platform','platforms','ga4','analytics','sheets','search console','brevo','zoho','mailchimp','apollo'],
      a: 'Google Ads, Meta Ads, GA4, Search Console, Google Sheets, Brevo and Zoho for email, HubSpot, Canva and CapCut for creative, n8n for automation, ChatGPT and Claude for the drafting. Any one of those you want detail on?' },
    { k: ['day to day','daily','typical day','what does a day','routine','responsibilities'],
      a: 'A day is usually the ad account and the numbers first, then content going out across the handles, then whatever the email or the automation needs. Want the campaign detail or the short version?' },
    { k: ['result','results','numbers','impact','roas','roi','growth','performance figures'],
      a: 'The numbers he can put on a page: 4 lakh plus of ad budget handled, a database of 200,000 plus addresses, and 10 plus Instagram handles run day to day. Want the performance page or the social one?' },
    { k: ['performance','google ads','meta ads','ads','ppc','campaign','campaigns','budget','bidding'],
      a: 'Performance is the ad account end to end: Google Ads search and display builds, Meta campaigns, keyword work, bid management, A/B tests, and the weekly report that sets the next round of bids. Shall I point you at the performance page?' },
    { k: ['seo','search','ranking','keyword','keywords','blog','listing','listings','things to do','google travel','content'],
      a: 'SEO is travel listings and blog content built to rank, on-page titles and structure, internal links, backlinks, and the Google Things to Do listings he uploads himself. Want the SEO page?' },
    { k: ['social','instagram','reels','posting','hashtag','community','influencer','handles'],
      a: 'Social is 10 plus Instagram handles across two brands, with the calendar, the scheduling, the community replies, hashtags and influencer campaigns. Want to see the social work?' },
    { k: ['email','newsletter','brevo','zoho','drip','segmentation','comms','communication','b2b email'],
      a: 'Email is campaigns built, tested and scheduled in Brevo and Zoho: segmentation on a 200,000 plus list, drip sequences, landing pages that match the send, and the numbers afterwards. Want the email page?' },
    { k: ['ai','claude','chatgpt','prompt','ai tools'],
      a: 'He uses AI where it saves hours: first drafts of copy that he then rewrites, competitor reads, AI photography for campaign frames, and Google Flow for shots inside reels. Want the AI page or an example?' },
    { k: ['video','creative','edit','editing','thumbnail','capcut','design','canva','motion','reel'],
      a: 'Yes, he does both: the cut in CapCut, thumbnails and titles, motion titles and lower thirds, and design in Canva. Want to see the finished pieces?' },
    { k: ['n8n','workflow','workflows','automation','zapier','no code','automatic'],
      a: 'Automation is 20 plus n8n workflows: scheduled posting, lead capture, email triggers, the weekly campaign report and automatic image generation. Want the automation page?' },
    { k: ['strength','strengths','good at','best at','why hire','what makes','strong'],
      a: 'He is one person who can take a brief through the ad account, the content, the email and the report without handing it around. Want the strengths in his own areas, or what that looked like at tripXOXO?' },
    { k: ['where','location','based','mumbai','city','live','relocate','remote','hybrid','travel for work','onsite'],
      a: 'He is based in Mumbai and works in house with the team there. Hybrid, remote or travel for a role is something he will confirm himself, and WhatsApp or email reaches him in minutes. Want his contact details?' },
    { k: ['team','manage','manager','lead','senior','one person','alone','report to'],
      a: 'He works as one person covering every role in house, from the ad account to the edits, which is why the seven areas are all his own. Want the experience page that lays that out?' },
    { k: ['project','projects','proud','best work','achievement','achievements','case'],
      a: 'Three he would name: the Google Things to Do listings push, the content engine for SEO blogs and copy, and the n8n automation set for posting, leads and reporting. Want the work page?' },
    { k: ['is he available','available','availability','open to work','open to offers','looking for a role','looking for work','can he join','hiring','openings'],
      a: 'He is open to work in all genres of digital marketing, in Mumbai. Email is the fastest way in, and the CV is one tap away below. Want the CV now?' },
    { k: ['salary','ctc','expectation','expectations','notice period','notice','joining','start date','available from','compensation','package','pay'],
      a: 'Salary, notice and start date are his to say, not mine to guess. Email or WhatsApp and he will answer those himself in minutes. Want his contact details?' },
    { k: ['phone','number','call','whatsapp','mobile','contact','reach','mail','email address','get in touch','connect'],
      a: 'Fastest is WhatsApp on +91 86520 87746, then email at prathameshrankhambe@gmail.com, and LinkedIn if you prefer. Which one suits you?' },
    { k: ['resume','cv','download','pdf','send me'],
      a: 'His CV is a PDF built in the same look as this site, and it downloads straight from here, no form. Want the link?' },
    { k: ['linkedin','profile link','social profile'],
      a: 'He is on LinkedIn as Prathamesh Rankhambe, and the posts from the travel brand are on the TravelPort page. Want the link?' },
    { k: ['education','college','degree','study','university','bcom','b.com','qualification','certificate','certification','course','hubspot','simplilearn','expertrons'],
      a: 'B.Com from Sathye College, Mumbai University, 2019 to 2022, then a Post Graduate Certification in Marketing from Expertrons in 2022-23, with HubSpot and Simplilearn certificates alongside. Want the profile page?' },
    { k: ['site','page','pages','where can i','find','navigate','section'],
      a: 'The site is Home, Work, Skills, Profile, Experience and Contact, plus a page for each of the seven areas under Skills. Where would you like to go?' },
    { k: ['thank','thanks','bye','goodbye','ok cool','great'],
      a: 'Anytime. If you want to take it further, WhatsApp or email reaches him directly.' }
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
      '<div class="ask-chips" id="askChips"></div>' +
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

  /* quick replies: start the conversation without typing a word */
  var CHIPS = ['what does he do', 'which tools', 'is he available', 'send me his CV'];
  var chips = root.querySelector('#askChips');
  if (chips) {
    CHIPS.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ask-chip';
      b.textContent = q;
      b.addEventListener('click', function () { submit(q); });
      chips.appendChild(b);
    });
  }
  openBtn.addEventListener('click', function () {
    var open = panel.hasAttribute('hidden');
    if (open) { panel.removeAttribute('hidden'); openBtn.setAttribute('aria-expanded', 'true'); input.focus(); }
    else { panel.setAttribute('hidden', ''); openBtn.setAttribute('aria-expanded', 'false'); }
  });
  closeBtn.addEventListener('click', function () { panel.setAttribute('hidden', ''); openBtn.setAttribute('aria-expanded', 'false'); openBtn.focus(); });

  say('Hello. Ask me about Prathamesh\'s work, his tools or how to reach him. For example: ' + HINT.join(', ') + '.', 'bot');
})();

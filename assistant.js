(function(){var st=document.createElement('style');st.textContent="\n.ask{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;flex-direction:column;align-items:flex-end;gap:10px;font-family:'Inter',system-ui,sans-serif;}\n.ask-btn{display:inline-flex;align-items:center;gap:9px;padding:11px 16px;border-radius:14px;border:1px solid var(--line);background:var(--bg-card);color:var(--ink);font:600 10px/1 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;cursor:pointer;transition:border-color .3s ease,transform .3s ease;}\n.ask-btn:hover{border-color:color-mix(in srgb,var(--accent) 55%,var(--line));transform:translateY(-2px);}\n.ask-ai{width:26px;height:26px;flex:0 0 26px;border-radius:50%;display:grid;place-items:center;font:700 9px/1 'Space Grotesk';letter-spacing:.06em;color:var(--accent-ink);background-image:linear-gradient(115deg,#FF6B35 0%,#FF8A4C 48%,#FFB56B 100%);box-shadow:0 0 0 1px color-mix(in srgb,var(--accent) 35%,transparent);transition:transform .3s ease;}\n.ask-btn:hover .ask-ai{transform:scale(1.06);}\n.ask-panel{width:min(340px,calc(100vw - 36px));border:1px solid var(--line);border-radius:18px;background:var(--bg-card);box-shadow:0 26px 60px -30px rgba(0,0,0,.85);overflow:hidden;}\n.ask-head{display:flex;align-items:center;justify-content:space-between;padding:13px 15px;border-bottom:1px solid var(--line);font:600 11px/1 'Space Grotesk';letter-spacing:.14em;text-transform:uppercase;}\n.ask-x{border:0;background:transparent;color:var(--ink-4);font:600 9px/1 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;cursor:pointer;}\n.ask-x:hover{color:var(--accent);}\n.ask-log{max-height:270px;overflow-y:auto;padding:14px 15px;display:grid;gap:10px;}\n.ask-line{font:400 13px/1.55 'Inter';margin:0;}\n.ask-line.me{justify-self:end;max-width:86%;padding:9px 12px;border-radius:12px 12px 3px 12px;background:color-mix(in srgb,var(--accent) 16%,var(--bg-soft));color:var(--ink);}\n.ask-line.bot{color:var(--ink-2);}\n.ask-form{display:flex;gap:8px;padding:0 15px 12px;}\n.ask-form input{flex:1;min-width:0;padding:10px 12px;border:1px solid var(--line);border-radius:11px;background:var(--bg-soft);color:var(--ink);font:400 13px/1.4 'Inter';}\n.ask-form input:focus{outline:none;border-color:color-mix(in srgb,var(--accent) 55%,var(--line));}\n.ask-form button{padding:10px 14px;border:1px solid transparent;border-radius:11px;background:var(--accent);color:var(--accent-ink);font:600 9.5px/1 'Space Grotesk';letter-spacing:.16em;text-transform:uppercase;cursor:pointer;}\n.ask-hand{display:flex;flex-wrap:wrap;gap:8px 12px;padding:11px 15px 14px;border-top:1px solid var(--line);font:400 11.5px/1.5 'Inter';color:var(--ink-4);}\n.ask-hand a{color:var(--ink-2);text-decoration:none;border-bottom:1px solid var(--line);}\n.ask-hand a:hover{color:var(--accent);border-color:var(--accent);}\n@media (max-width:560px){.ask-label{display:none;}.ask-btn{padding:12px;border-radius:50%;}}\n";document.head.appendChild(st);})();
/* Ask Prathamesh: a self-contained assistant. No network, no API, no analytics.
   It answers only from the facts written below, which are the same facts the
   site already shows. Anything outside them gets an honest "I do not know". */
(function () {
  var WA = 'https://wa.me/918652087746?text=Hi%20Prathamesh%2C%20I%20want%20to%20connect%20with%20you.';
  var MAIL = 'mailto:prathameshrankhambe@gmail.com?subject=Hello%20from%20your%20portfolio';
  var LI = 'https://www.linkedin.com/in/prathamesh-rankhambe';

  var KB = [
    { k: ['who', 'about', 'yourself', 'introduce', 'background', 'pratham'],
      a: 'Prathamesh Rankhambe is a digital marketing executive in Mumbai. He works in house across performance marketing, SEO and content, social media, email and communications, AI tools, automation and creative. He is open to work.' },
    { k: ['experience', 'work history', 'current job', 'company', 'tripXOXO', 'how long'],
      a: 'He has worked in digital marketing at tripXOXO, a TravelPort Holidays company in the travel space, since August 2023. He also runs marketing for RewardPort, a rewards and cashback brand.' },
    { k: ['performance', 'ads', 'google ads', 'meta ads', 'budget', 'roi', 'paid'],
      a: 'Performance marketing is the ad account end to end: Google Ads search and display builds, Meta campaigns and audience tests, keyword research, bid management, budget pacing, A/B tests and weekly reporting. Budgets handled are in the lakhs per campaign, across property, travel and B2B leads.' },
    { k: ['seo', 'search', 'rank', 'keyword', 'blog', 'content writing'],
      a: 'SEO and content: travel listings and blog content built to rank, on-page fixes for titles, structure and internal links, off-page and backlink work, content briefs before drafting, and Search Console reads that turn into fixes.' },
    { k: ['social', 'instagram', 'facebook', 'handles', 'calendar', 'influencer'],
      a: 'Social media: two brand handles run day to day, tripXOXO and RewardPort, with a monthly content calendar, influencer campaigns, community engagement, hashtag strategy and Google Business Profile handled alongside.' },
    { k: ['email', 'brevo', 'zoho', 'mailchimp', 'hubspot', 'newsletter', 'campaign', 'communications', 'comms'],
      a: 'Email and communications: campaign sends built, tested and scheduled, list segmentation, drip sequences, landing pages that match the campaign, cold outreach, and email automation where what comes in produces the reply in the same thread. Platforms in use include Brevo, Zoho Campaigns, Mailchimp, ConvertKit and HubSpot.' },
    { k: ['ai', 'chatgpt', 'claude', 'tools', 'flow'],
      a: 'AI tools: copy drafted with a model then rewritten in his own voice, competitor reads, AI photography for campaign frames, and Google Flow for AI shots inside real edits.' },
    { k: ['automation', 'n8n', 'workflow', 'zapier', 'crm'],
      a: 'Automation: n8n workflows for lead capture, email triggers, scheduled social posting, reporting pipelines, automatic image generation, review replies and AI agents doing the repetitive reads.' },
    { k: ['video', 'creative', 'editing', 'capcut', 'thumbnail', 'design'],
      a: 'Creative and video: edits cut in house, thumbnails and titles, motion titles and lower thirds, CapCut for the edit and Google Flow for AI shots inside it.' },
    { k: ['tools', 'stack', 'software', 'platform'],
      a: 'Tools he works in: Google Ads, Meta Ads, GA4, Search Console, Google Sheets, Brevo, Zoho, Mailchimp, HubSpot, Canva, CapCut, n8n, ChatGPT and Claude.' },
    { k: ['contact', 'email', 'phone', 'reach', 'whatsapp', 'call', 'hire', 'available'],
      a: 'He is open to work. Email prathameshrankhambe@gmail.com, WhatsApp or call +91 86520 87746, or connect on LinkedIn.' },
    { k: ['location', 'where', 'mumbai', 'based', 'relocate'],
      a: 'He is based in Mumbai, Maharashtra.' },
    { k: ['resume', 'cv', 'download'],
      a: 'His resume is on its way onto the site. Until it is up, ask him on WhatsApp and he will send it to you within the hour.' },
    { k: ['education', 'college', 'degree', 'study'],
      a: 'His education is on the experience page. If you need the marks or the certificates, ask him on WhatsApp and he will send them.' },
    { k: ['team', 'manage', 'manager', 'lead'],
      a: 'He works as one person doing every role in house, from the ad account to the email flows, the automation and the edits.' }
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
      '<div class="ask-hand">Talk to him: <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a><a href="' + MAIL + '">Email</a><a class="ask-cv" id="askCV" href="resume.pdf" download hidden>Download CV</a><a href="' + LI + '" target="_blank" rel="noopener">LinkedIn</a></div>' +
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

  function answer(q) {
    var s = q.toLowerCase();
    var best = null, bestScore = 0;
    KB.forEach(function (item) {
      var score = 0;
      item.k.forEach(function (word) {
        if (s.indexOf(word) > -1) { score += word.length; }
      });
      if (score > bestScore) { bestScore = score; best = item; }
    });
    if (best && bestScore >= 3) { return best.a; }
    return 'That detail sits in his CV, and I would rather point you at it than paraphrase it. Download it below, or send the question straight to Prathamesh on WhatsApp and he will answer you himself.';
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

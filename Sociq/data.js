"use strict";

// Demonstration data. Dates, social posts, metrics, and interpretations are fictional.
var sampleDates = ["2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08"];

var platforms = {
  x: "X (Twitter)",
  instagram: "Instagram",
  telegram: "Telegram",
  reddit: "Reddit",
  youtube: "YouTube"
};

var topicProfiles = [
  {
    id: "ai-study-tools", name: "AI study tools", category: "Education", color: "blue",
    description: "Students are comparing AI note-taking, revision, and quiz tools ahead of exams.",
    summary: "Students value quick practice questions and easier revision. Accuracy, academic rules, and the need to verify generated explanations are the main concerns.",
    historyNote: "Discussion rose after study workflows spread online. The highest volume fell on the final day.",
    opinions: {
      positive: "Students like turning lecture notes into searchable outlines and practice questions.",
      neutral: "Comparisons focus on pricing, export formats, and how well prompts carry context.",
      negative: "Incorrect explanations and unclear course policies are recurring concerns."
    },
    activity: [680, 895, 1100, 910, 1370, 1540, 1980], viewsPerDiscussion: 61, interactionsPerDiscussion: 7.8,
    platforms: [
      { id: "x", share: 32, sentiment: [59, 24, 17], note: "Short workflow demos draw attention, with replies questioning accuracy." },
      { id: "instagram", share: 28, sentiment: [73, 19, 8], note: "Revision reels and before-and-after note templates drive supportive reactions." },
      { id: "telegram", share: 17, sentiment: [52, 36, 12], note: "Study groups exchange prompt packs and practical setup tips." },
      { id: "reddit", share: 23, sentiment: [46, 29, 25], note: "Long threads compare policies and surface examples of unreliable answers." }
    ],
    excerpts: [
      "The flashcard generator makes my revision sessions easier to plan.",
      "Has anyone compared the export options for lecture notes?",
      "The explanation sounded confident but used the wrong formula."
    ]
  },
  {
    id: "fifa-world-cup-2026", name: "2026 FIFA World Cup", category: "Sports", color: "blue",
    description: "Supporters discuss expanded tournament schedules, host-city travel, and squad selections across North America.",
    summary: "Expanded matchdays and host-city fan zones spark widespread excitement. Travel costs, match ticket pricing, and congested fixture schedules drive the main debates.",
    historyNote: "Discussion climbed sharply across the week as squad previews, stadium updates, and ticket release threads gained traction.",
    opinions: {
      positive: "Fans welcome the expanded 48-team format, iconic host stadiums, and cross-border atmosphere.",
      neutral: "Supporters compare group-stage travel routes, kickoff times, and national team depth charts.",
      negative: "Ticket resale prices, hotel rates, and long travel distances draw pushback."
    },
    activity: [640, 790, 950, 1180, 1420, 1680, 1940], viewsPerDiscussion: 95, interactionsPerDiscussion: 11.2,
    platforms: [
      { id: "x", share: 36, sentiment: [68, 21, 11], note: "Squad news, fixture reactions, and match predictions move fastest." },
      { id: "instagram", share: 30, sentiment: [79, 15, 6], note: "Host-city reels and team jersey reveals earn strong fan support." },
      { id: "youtube", share: 22, sentiment: [74, 18, 8], note: "Tactical previews and stadium tour breakdowns drive high watch time." },
      { id: "reddit", share: 12, sentiment: [53, 29, 18], note: "Long threads analyze group draws, travel logistics, and ticket tiers." }
    ],
    excerpts: [
      "Seeing 48 nations compete across sixteen host cities is going to make every matchday electric.",
      "Has anyone mapped out the best rail and flight links between the East Coast venues?",
      "Hotel rates and ticket fees near the semifinals are already getting out of reach for regular fans."
    ]
  },
  {
    id: "urban-clean-energy", name: "Urban clean energy", category: "Sustainability", color: "mint",
    description: "Residents discuss rooftop solar, electric buses, and the cost of local clean-energy projects.",
    summary: "Electric transit and community solar have broad interest. Cost, installation timelines, and who can access incentives explain much of the disagreement.",
    historyNote: "Activity increased through the sample period as questions shifted from project announcements to cost and access.",
    opinions: {
      positive: "Supporters point to quieter buses and lower neighborhood emissions.",
      neutral: "Residents request eligibility details for rooftop and community solar.",
      negative: "Critics raise upfront costs and limited access for renters."
    },
    activity: [310, 390, 450, 510, 700, 915, 1270], viewsPerDiscussion: 53, interactionsPerDiscussion: 5.4,
    platforms: [
      { id: "x", share: 38, sentiment: [49, 27, 24], note: "Discussion centers on funding, timelines, and transport policy." },
      { id: "instagram", share: 25, sentiment: [65, 24, 11], note: "Short explainers on solar access attract the strongest support." },
      { id: "telegram", share: 22, sentiment: [47, 40, 13], note: "Residents ask practical questions about local programs." },
      { id: "reddit", share: 15, sentiment: [36, 38, 26], note: "Long threads question assumptions behind project cost estimates." }
    ],
    excerpts: [
      "The quieter electric buses make this route easier to live near.",
      "Where can renters check their community solar eligibility?",
      "The installation estimate leaves out what older buildings need."
    ]
  },
  {
    id: "authenticity-transparency", name: "Authenticity & Transparency", category: "Culture", color: "slate",
    description: "Audiences and creators debate unedited content, AI-disclosure labels, and honest brand sponsorships.",
    summary: "Viewers strongly reward candid behind-the-scenes storytelling and clear sponsorship tags. Undisclosed AI edits and scripted product endorsements trigger immediate skepticism.",
    historyNote: "Conversation built steadily all week as creators and audiences compared disclosure standards and trust signals.",
    opinions: {
      positive: "Audiences embrace raw, unpolished vlogs and creators who openly share real costs and processes.",
      neutral: "Threads compare platform disclosure badges, watermark rules, and verification practices.",
      negative: "Hidden sponsorships and unlabelled synthetic media erode viewer trust quickly."
    },
    activity: [310, 380, 440, 560, 690, 820, 990], viewsPerDiscussion: 58, interactionsPerDiscussion: 6.7,
    platforms: [
      { id: "instagram", share: 33, sentiment: [63, 23, 14], note: "Unfiltered creator stories and transparent brand notes resonate strongly." },
      { id: "youtube", share: 29, sentiment: [59, 27, 14], note: "Long-form essays examine creator trust and clear sponsorship disclosures." },
      { id: "x", share: 22, sentiment: [44, 28, 28], note: "Debates call out undisclosed ads and deceptive AI-generated clips." },
      { id: "reddit", share: 16, sentiment: [41, 33, 26], note: "Communities compare moderation policies and authenticity standards." }
    ],
    excerpts: [
      "Clear sponsorship labels and honest reviews make me far more likely to follow a creator.",
      "Which platforms actually enforce disclosure tags on AI-altered product demos?",
      "Overly polished paid posts feel completely disconnected from real user experience."
    ]
  },
  {
    id: "vaibhav-sooryavanshi", name: "Vaibhav Sooryavanshi", category: "Cricket", color: "mint",
    description: "Cricket fans celebrate the teenage prodigy's fearless batting displays, record milestones, and IPL impact.",
    summary: "Explosive boundary-hitting at such a young age has captivated cricket supporters. Discussions also urge steady workload management and patience from selectors.",
    historyNote: "Activity surged late in the week as highlights of his powerplay strokeplay and training clips spread rapidly.",
    opinions: {
      positive: "Fans marvel at his clean bat swing, fearless tempo, and composure against senior pace bowlers.",
      neutral: "Analysts track his domestic averages, batting position, and upcoming franchise preparation.",
      negative: "Some observers warn against excessive media hype and rushing his physical workload."
    },
    activity: [290, 410, 580, 740, 960, 1290, 1580], viewsPerDiscussion: 88, interactionsPerDiscussion: 11.8,
    platforms: [
      { id: "instagram", share: 37, sentiment: [86, 10, 4], note: "Match reels and training net clips attract huge admiration and saves." },
      { id: "x", share: 33, sentiment: [78, 15, 7], note: "Live stat milestones and former players' praise dominate timelines." },
      { id: "youtube", share: 21, sentiment: [83, 12, 5], note: "Innings breakdowns and bat-speed analyses draw enthusiastic comments." },
      { id: "telegram", share: 9, sentiment: [74, 19, 7], note: "Cricket fan channels circulate scorecard updates and match clips." }
    ],
    excerpts: [
      "The timing and fearlessness he shows against quality bowling at his age is unreal.",
      "Where is he likely to bat in the upcoming season lineup?",
      "Hopefully the team shields him from burnout and lets his game develop naturally."
    ]
  },
  {
    id: "ms-dhoni-ipl-farewell", name: "MS Dhoni’s IPL Farewell", category: "Cricket", color: "amber",
    description: "Supporters share tributes, iconic Chepauk memories, and emotional reactions ahead of MS Dhoni's IPL farewell.",
    summary: "Fans across rival teams unite in celebrating his leadership, calm finishes, and legacy in yellow. Ticket demand and speculation over his final match venue dominate replies.",
    historyNote: "Engagement climbed every day as tribute edits, jersey campaigns, and farewell match rumors went viral.",
    opinions: {
      positive: "Fans celebrate two decades of calm captaincy, finishing sixes, and unforgettable Chepauk moments.",
      neutral: "Supporters discuss legacy mentoring roles, farewell tour dates, and ticket availability.",
      negative: "Ticket scarcity and bittersweet emotions over seeing an era end surface in fan threads."
    },
    activity: [720, 910, 1150, 1340, 1610, 1850, 2190], viewsPerDiscussion: 112, interactionsPerDiscussion: 14.1,
    platforms: [
      { id: "instagram", share: 39, sentiment: [91, 6, 3], note: "Nostalgic jersey #7 tributes and stadium roar reels draw massive love." },
      { id: "x", share: 32, sentiment: [84, 11, 5], note: "Fans and cricketers share favorite finishing memories and farewell wishes." },
      { id: "youtube", share: 20, sentiment: [88, 9, 3], note: "Career tribute compilations and Chepauk crowd videos earn heartfelt replies." },
      { id: "reddit", share: 9, sentiment: [71, 20, 9], note: "Supporters debate leadership legacy and future transition plans for the franchise." }
    ],
    excerpts: [
      "No matter which team you support, seeing number 7 walk out one last time gives everyone goosebumps.",
      "Will he stay on as a mentor for the franchise after his final match?",
      "Trying to get a single Chepauk ticket for the farewell game feels nearly impossible."
    ]
  },
  {
    id: "campus-mobility", name: "Campus mobility", category: "Student life", color: "slate",
    description: "Students exchange ideas about shuttle reliability, cycling access, and safer evening routes.",
    summary: "Extended shuttle hours are popular, while missed pickups and limited bike parking are the most common complaints.",
    historyNote: "Activity rose after route feedback circulated, followed by a smaller increase at the end of the sample.",
    opinions: {
      positive: "Later shuttle hours make evening study sessions easier to plan.",
      neutral: "Students compare stop locations and the frequency of each route.",
      negative: "Missed pickups and overcrowding are the main complaints."
    },
    activity: [205, 260, 315, 590, 490, 610, 760], viewsPerDiscussion: 41, interactionsPerDiscussion: 4.8,
    platforms: [
      { id: "telegram", share: 43, sentiment: [44, 32, 24], note: "Student groups use threads to report delays and share pickup advice." },
      { id: "instagram", share: 25, sentiment: [58, 26, 16], note: "Route maps and safety reminders are frequently shared." },
      { id: "reddit", share: 20, sentiment: [32, 29, 39], note: "Students describe missed pickups and propose better stop spacing." },
      { id: "x", share: 12, sentiment: [38, 34, 28], note: "Short posts request service updates and public feedback channels." }
    ],
    excerpts: [
      "The extra evening shuttle means I can stay at the library later.",
      "Does the route still stop at the sports gate on weekends?",
      "The last pickup was full before it got to our stop."
    ]
  },
  {
    id: "digital-payment-safety", name: "Digital payment safety", category: "Technology", color: "",
    description: "Users discuss safer mobile payments, suspicious messages, and account recovery experiences.",
    summary: "Clear in-app warnings are well received. Frustration centers on slow dispute handling and uncertainty about reporting channels.",
    historyNote: "The discussion grew in stages, with the most activity at the end of the sample period.",
    opinions: {
      positive: "Clear warnings and merchant confirmation screens make users more confident.",
      neutral: "Users compare reporting channels and dispute timelines.",
      negative: "Slow support responses and unclear recovery steps cause frustration."
    },
    activity: [180, 330, 300, 355, 430, 510, 635], viewsPerDiscussion: 64, interactionsPerDiscussion: 6.2,
    platforms: [
      { id: "x", share: 36, sentiment: [31, 26, 43], note: "Users share service complaints and ask for help identifying official support." },
      { id: "telegram", share: 28, sentiment: [36, 39, 25], note: "Groups share safety reminders and discuss reporting procedures." },
      { id: "reddit", share: 23, sentiment: [29, 37, 34], note: "Detailed posts compare recovery and dispute experiences." },
      { id: "youtube", share: 13, sentiment: [55, 32, 13], note: "How-to videos attract more positive responses about safety features." }
    ],
    excerpts: [
      "The confirmation step made the app feel safer when I paid a new merchant.",
      "Which in-app channel should I use to report a suspicious payment request?",
      "I still can’t tell how far along my dispute is after a week."
    ]
  },
  {
    id: "agentic-multimodal-ai", name: "Agentic & Multimodal AI", category: "Artificial Intelligence", color: "blue",
    description: "Developers and teams compare autonomous AI agents, voice-vision models, and multi-step tool workflows.",
    summary: "Hands-free task automation and real-time audio-video understanding generate strong excitement. Reliability on long multi-step tasks, tool permissions, and inference cost remain key debates.",
    historyNote: "Discussion climbed steadily all week as live agent demos and multimodal benchmarks circulated across developer channels.",
    opinions: {
      positive: "Users praise seamless switching between text, screen vision, voice, and automated tool execution.",
      neutral: "Builders compare latency, context-window pricing, and guardrail configurations across frameworks.",
      negative: "Silent failures in long autonomous chains and unexpected API token bills draw criticism."
    },
    activity: [810, 1020, 1290, 1480, 1690, 1890, 2240], viewsPerDiscussion: 78, interactionsPerDiscussion: 9.6,
    platforms: [
      { id: "x", share: 38, sentiment: [64, 22, 14], note: "Live screen-control clips and agent benchmark threads drive fast sharing." },
      { id: "youtube", share: 26, sentiment: [71, 20, 9], note: "End-to-end multimodal walkthroughs and coding agent demos attract strong praise." },
      { id: "reddit", share: 24, sentiment: [48, 29, 23], note: "Engineering threads scrutinize sandboxing, eval accuracy, and token costs." },
      { id: "telegram", share: 12, sentiment: [60, 28, 12], note: "Builder groups exchange open-source agent templates and prompt setups." }
    ],
    excerpts: [
      "Watching an AI agent inspect screenshots, run tests, and fix its own bug feels like a leap.",
      "How are teams capping tool-call loops and token spend in production agents?",
      "Multimodal routing is impressive until one misread UI element derails the whole workflow."
    ]
  },
  {
    id: "space-exploration", name: "Space Exploration", category: "Science & Space", color: "mint",
    description: "Enthusiasts follow reusable rocket landings, lunar mission updates, and deep-space telescope discoveries.",
    summary: "High-resolution mission imagery and booster recovery milestones spark widespread enthusiasm. Launch delays, orbital debris, and public funding priorities account for most critical replies.",
    historyNote: "Interest accelerated mid-week around orbital test milestones and new deep-space imagery releases.",
    opinions: {
      positive: "Viewers celebrate reusable launch milestones and crisp imagery from lunar and deep-space probes.",
      neutral: "Threads track launch windows, payload manifests, and upcoming orbital docking schedules.",
      negative: "Critics raise concerns about satellite congestion, launch delays, and mission budget overruns."
    },
    activity: [420, 560, 690, 880, 1040, 1310, 1520], viewsPerDiscussion: 92, interactionsPerDiscussion: 10.4,
    platforms: [
      { id: "youtube", share: 36, sentiment: [81, 13, 6], note: "4K launch streams and booster landing replays generate overwhelmingly positive reactions." },
      { id: "x", share: 30, sentiment: [72, 19, 9], note: "Mission telemetry updates and telescope images spread rapidly in real time." },
      { id: "instagram", share: 20, sentiment: [84, 12, 4], note: "Deep-space photography and launch reels draw high saves and supportive comments." },
      { id: "reddit", share: 14, sentiment: [61, 26, 13], note: "Detailed threads examine orbital mechanics, hardware design, and debris rules." }
    ],
    excerpts: [
      "Seeing a booster touch back down cleanly on live telemetry never gets old.",
      "When does the next lunar relay satellite window open this month?",
      "Another launch scrub and rising orbital congestion show how tight the margins still are."
    ]
  },
  {
    id: "emerging-tech", name: "Emerging Tech", category: "Technology", color: "amber",
    description: "Readers explore breakthroughs in quantum computing, solid-state batteries, spatial wearables, and robotics.",
    summary: "Practical hardware leaps in battery density and humanoid robotics draw strong interest. Skepticism focuses on lab-to-market timelines, high retail prices, and repairability.",
    historyNote: "Conversation grew steadily across the week as prototype demonstrations sparked comparisons between lab claims and commercial readiness.",
    opinions: {
      positive: "Optimists highlight faster-charging solid-state cells, lighter AR glasses, and capable warehouse robots.",
      neutral: "Analysts compare manufacturing roadmaps, patent filings, and realistic commercialization timelines.",
      negative: "Skeptics point out overhyped demos, steep early-adopter pricing, and closed hardware ecosystems."
    },
    activity: [390, 470, 620, 710, 860, 980, 1140], viewsPerDiscussion: 69, interactionsPerDiscussion: 7.4,
    platforms: [
      { id: "x", share: 34, sentiment: [56, 26, 18], note: "Hardware prototype clips and chip roadmap announcements spark rapid debate." },
      { id: "reddit", share: 28, sentiment: [49, 31, 20], note: "Technical communities separate genuine lab breakthroughs from marketing hype." },
      { id: "youtube", share: 23, sentiment: [68, 22, 10], note: "Hands-on wearable and robotics reviews draw engaged, curious audiences." },
      { id: "telegram", share: 15, sentiment: [54, 33, 13], note: "Tech channels circulate research summaries and hardware teardown links." }
    ],
    excerpts: [
      "All-day lightweight AR glasses with crisp optics finally feel practical for daily use.",
      "What is the realistic timeline before solid-state batteries reach mid-range EVs?",
      "Too many robotics demos look staged and skip battery life or repair costs."
    ]
  }
];

// Build the reports from the same numbers used by the dashboard.
var sampleTopics = [];
var sampleDiscussions = [];

function buildSamples() {
  var engagementWeights = { x: 0.9, instagram: 1.28, telegram: 0.85, reddit: 0.92, youtube: 1.13 };
  for (var i = 0; i < topicProfiles.length; i++) {
    var topic = topicProfiles[i];
    topic.history = [];
    topic.totals = { volume: 0, engagement: 0, views: 0 };
    topic.breakdown = [];
    for (var day = 0; day < sampleDates.length; day++) {
      var volume = topic.activity[day];
      var engagement = Math.round(volume * topic.interactionsPerDiscussion * (0.88 + (day % 4) * 0.08));
      var views = Math.round(volume * topic.viewsPerDiscussion);
      topic.history.push({ date: sampleDates[day], volume: volume, engagement: engagement, views: views });
      topic.totals.volume += volume;
      topic.totals.engagement += engagement;
      topic.totals.views += views;
    }
    var weight = 0;
    for (var p = 0; p < topic.platforms.length; p++) {
      weight += topic.platforms[p].share * engagementWeights[topic.platforms[p].id];
    }
    var remainingVolume = topic.totals.volume;
    var remainingEngagement = topic.totals.engagement;
    var positive = 0;
    var negative = 0;
    for (var p = 0; p < topic.platforms.length; p++) {
      var platform = topic.platforms[p];
      platform.name = platforms[platform.id];
      var last = p === topic.platforms.length - 1;
      platform.volume = last ? remainingVolume : Math.round(topic.totals.volume * platform.share / 100);
      platform.engagement = last ? remainingEngagement : Math.round(topic.totals.engagement * platform.share * engagementWeights[platform.id] / weight);
      remainingVolume -= platform.volume;
      remainingEngagement -= platform.engagement;
      positive += platform.volume * platform.sentiment[0];
      negative += platform.volume * platform.sentiment[2];
      topic.breakdown.push(platform);
      for (var day = 0; day < sampleDates.length; day++) {
        if ((day + p) % 4 === 0 && day < sampleDates.length - 1) continue;
        sampleDiscussions.push({
          topicId: topic.id, date: sampleDates[day], platform: platform.id,
          text: topic.excerpts[(day + p) % topic.excerpts.length]
        });
      }
    }
    positive = Math.round(positive / topic.totals.volume);
    negative = Math.round(negative / topic.totals.volume);
    topic.sentiment = [positive, 100 - positive - negative, negative];
    topic.recent = topic.history[topic.history.length - 1];
    var previous = topic.history[topic.history.length - 2];
    topic.change = Math.round((topic.recent.volume - previous.volume) / previous.volume * 100);
    sampleTopics.push(topic);
  }
}

buildSamples();

var platformIcons = {
  x: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
  telegram: '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M21.94 4.66a1.1 1.1 0 0 0-1.15-.2L3.27 11.34a1.05 1.05 0 0 0 .06 1.98l4.52 1.47 1.74 5.45a.8.8 0 0 0 1.33.33l2.53-2.54 4.42 3.24a1.1 1.1 0 0 0 1.72-.66l2.6-14.66a1.1 1.1 0 0 0-.25-1.29ZM9.53 14.37l8.2-5.14-6.12 6.08-.4 3.05-1.45-4.38z"/></svg>',
  reddit: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2a1.6 1.6 0 0 0-1.57 1.3L9.4 8.2C6.5 8.5 4.2 10.1 4.2 12.2c0 .6.2 1.2.6 1.7-.1.3-.1.6-.1.9 0 3.3 3.3 6 7.3 6s7.3-2.7 7.3-6c0-.3 0-.6-.1-.9.4-.5.6-1.1.6-1.7 0-2.1-2.3-3.7-5.2-4l.9-4.1 2.5.5a1.5 1.5 0 1 0 .3-1.4l-3.2-.7a.7.7 0 0 0-.8.5L13 8.1h-2l.9-4.3A1.6 1.6 0 0 0 12 2Zm-3 10.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Zm6 0a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Zm-5.2 4.3a4.3 4.3 0 0 0 4.4 0 .6.6 0 0 1 .7.9 5.5 5.5 0 0 1-5.8 0 .6.6 0 0 1 .7-.9Z"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.75 2.75 0 0 0 2.42 7.2 28.8 28.8 0 0 0 2 12a28.8 28.8 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.8 28.8 0 0 0 22 12a28.8 28.8 0 0 0-.42-4.81ZM10 15.1V8.9l5.4 3.1-5.4 3.1Z"/></svg>'
};

function platformIcon(id, title) {
  var svg = platformIcons[id];
  if (!svg) return "";
  var attr = title ? ' title="' + title.replace(/"/g, "&quot;") + '"' : "";
  return '<span class="platform-badge platform-badge-' + id + '"' + attr + ' aria-hidden="true">' + svg + '</span>';
}

var sociqData = {
  platforms: platforms,
  platformIcons: platformIcons,
  firstDate: sampleDates[0],
  lastDate: sampleDates[sampleDates.length - 1],
  featured: function () { return sampleTopics[0]; },
  topic: function (id) {
    for (var i = 0; i < sampleTopics.length; i++) {
      if (sampleTopics[i].id === id) return sampleTopics[i];
    }
  },
  trending: function () {
    return sampleTopics.slice().sort(function (a, b) { return b.recent.volume - a.recent.volume; });
  },
  search: function (filters) {
    var keyword = filters.q.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    var results = [];
    for (var i = 0; i < sampleTopics.length; i++) {
      var topic = sampleTopics[i];
      var matches = [];
      for (var j = 0; j < sampleDiscussions.length; j++) {
        var post = sampleDiscussions[j];
        if (post.topicId !== topic.id) continue;
        if (filters.platform && post.platform !== filters.platform) continue;
        if (filters.from && post.date < filters.from) continue;
        if (filters.to && post.date > filters.to) continue;
        var text = (topic.name + " " + topic.category + " " + topic.description + " " + post.text).toLowerCase();
        text = " " + text.replace(/[^a-z0-9]+/g, " ") + " ";
        if (!keyword || text.indexOf(" " + keyword + " ") !== -1) matches.push(post);
      }
      if (matches.length) {
        matches.sort(function (a, b) { return b.date.localeCompare(a.date); });
        results.push({ topic: topic, matches: matches });
      }
    }
    return results.sort(function (a, b) { return b.matches.length - a.matches.length || b.topic.recent.volume - a.topic.recent.volume; });
  }
};

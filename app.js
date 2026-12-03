/* TRexiBook v1 — Dictionary (offline) + Messaging (Firebase, guarded)
   SECURITY: passwords are handled ONLY by Firebase Auth. This app never
   stores, logs, sends or emails any password. User profiles in Firestore
   hold only uid, displayName, email, photoURL, createdAt. */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function initialOf(name) { return (name || "?").trim().charAt(0).toUpperCase() || "?"; }

  /* ================= DICTIONARY DATASET (160 words) =================
     Format: [english, bangla, partOfSpeech, example, "syn1, syn2, syn3", "ant1, ant2, ant3"]
     Synonyms/antonyms are given where they exist; "" means none available. */
  var DICT_RAW = [
    ["able","সক্ষম","adjective","She is able to swim.","capable, competent, skilled","unable, incapable, incompetent"],
    ["about","সম্পর্কে","preposition","This book is about history.","concerning, regarding, on",""],
    ["above","উপরে","preposition","The picture is above the table.","over, atop, higher than","below, under, beneath"],
    ["accept","গ্রহণ করা","verb","Please accept my gift.","receive, take, admit","refuse, reject, decline"],
    ["achieve","অর্জন করা","verb","He achieved his goal.","accomplish, attain, reach","fail, miss, lose"],
    ["act","কাজ করা","verb","He acted quickly.","behave, perform, do","hesitate, delay, wait"],
    ["active","সক্রিয়","adjective","She is an active student.","energetic, lively, busy","inactive, lazy, passive"],
    ["add","যোগ করা","verb","Add two and three.","sum, total, include","subtract, remove, deduct"],
    ["address","ঠিকানা","noun","What is your address?","location, residence, home",""],
    ["admit","স্বীকার করা","verb","He admitted his mistake.","confess, acknowledge, accept","deny, refuse, reject"],
    ["adult","প্রাপ্তবয়স্ক","noun","Adults can vote.","grown-up, mature person, elder","child, minor, infant"],
    ["advance","অগ্রসর হওয়া","verb","Science advances every day.","progress, move forward, improve","retreat, decline, go back"],
    ["advice","উপদেশ","noun","Take my advice.","suggestion, guidance, counsel",""],
    ["afraid","ভীত","adjective","The child is afraid of the dark.","scared, frightened, fearful","brave, fearless, confident"],
    ["after","পরে","preposition","Come after lunch.","following, later than, next to","before, prior to, earlier than"],
    ["baby","শিশু","noun","The baby is sleeping.","infant, newborn, child","adult, grown-up, elder"],
    ["back","পেছনে","adverb","Go back home.","behind, rear, return","front, forward, ahead"],
    ["bad","খারাপ","adjective","Smoking is bad for health.","poor, harmful, evil","good, fine, excellent"],
    ["bag","ব্যাগ","noun","Carry your bag.","sack, pack, purse",""],
    ["ball","বল","noun","The boy plays with a ball.","sphere, globe, orb",""],
    ["bank","ব্যাংক","noun","I keep money in the bank.","financial institution, treasury, vault",""],
    ["base","ভিত্তি","noun","Honesty is the base of trust.","foundation, basis, ground","top, peak, roof"],
    ["basic","মৌলিক","adjective","Learn the basic rules.","fundamental, essential, primary","advanced, complex, secondary"],
    ["beautiful","সুন্দর","adjective","Dhaka is a beautiful city.","lovely, pretty, attractive","ugly, plain, unattractive"],
    ["become","হওয়া","verb","He became a doctor.","turn into, grow, get","remain, stay, cease"],
    ["bed","বিছানা","noun","Go to bed early.","cot, couch, bunk",""],
    ["before","আগে","preposition","Come before ten.","earlier than, prior to, ahead of","after, later than, following"],
    ["call","ডাকা","verb","Call me tomorrow.","phone, summon, invite","ignore, silence, dismiss"],
    ["calm","শান্ত","adjective","Stay calm in danger.","peaceful, quiet, relaxed","anxious, excited, nervous"],
    ["camera","ক্যামেরা","noun","She has a new camera.","photographic device, cam, lens",""],
    ["can","পারা","verb","I can swim.","be able to, be capable of, may","cannot, unable, incapable"],
    ["capital","রাজধানী","noun","Dhaka is the capital of Bangladesh.","head city, metropolis, seat","village, countryside, hamlet"],
    ["care","যত্ন","noun","Take care of your health.","attention, concern, caution","neglect, disregard, carelessness"],
    ["careful","সতর্ক","adjective","Be careful on the road.","cautious, alert, watchful","careless, reckless, negligent"],
    ["carry","বহন করা","verb","Carry the bag.","bring, transport, bear","drop, leave, abandon"],
    ["case","মামলা","noun","The case is in court.","lawsuit, trial, matter",""],
    ["catch","ধরা","verb","Catch the ball.","grab, seize, capture","miss, drop, release"],
    ["cause","কারণ","noun","What is the cause of it?","reason, origin, source","effect, result, outcome"],
    ["centre","কেন্দ্র","noun","The market is in the centre.","middle, hub, core","edge, border, outskirts"],
    ["certain","নিশ্চিত","adjective","I am certain about it.","sure, confident, definite","uncertain, unsure, doubtful"],
    ["chair","চেয়ার","noun","Sit on the chair.","seat, stool, bench",""],
    ["change","পরিবর্তন","noun","Change is good.","alteration, shift, variation","stability, sameness, constancy"],
    ["daily","দৈনিক","adjective","Read daily news.","everyday, day-to-day, regular","rarely, seldom, occasionally"],
    ["dance","নাচ","verb","She can dance well.","perform, move, twirl","stand still, sit, rest"],
    ["danger","বিপদ","noun","There is danger ahead.","risk, hazard, threat","safety, security, protection"],
    ["dark","অন্ধকার","adjective","The room is dark.","dim, black, gloomy","bright, light, clear"],
    ["date","তারিখ","noun","What is the date today?","day, time, appointment",""],
    ["daughter","কন্যা","noun","She is my daughter.","girl child, female child, lass","son, boy, male child"],
    ["day","দিন","noun","Today is a sunny day.","daytime, date, period","night, evening, darkness"],
    ["dead","মৃত","adjective","The plant is dead.","lifeless, deceased, gone","alive, living, lively"],
    ["deal","চুক্তি","noun","It was a good deal.","agreement, bargain, pact",""],
    ["dear","প্রিয়","adjective","My dear friend.","beloved, loved, precious","hated, disliked, unloved"],
    ["each","প্রতিটি","adjective","Each student has a book.","every, per, all","none, neither, no one"],
    ["early","তাড়াতাড়ি","adverb","Come early tomorrow.","soon, promptly, in advance","late, tardy, delayed"],
    ["earth","পৃথিবী","noun","We live on earth.","world, planet, globe","sky, heaven, space"],
    ["easy","সহজ","adjective","This sum is easy.","simple, effortless, plain","difficult, hard, tough"],
    ["eat","খাওয়া","verb","Eat your food.","consume, dine, chew","fast, starve, skip"],
    ["education","শিক্ষা","noun","Education is important.","learning, schooling, knowledge","ignorance, illiteracy, unawareness"],
    ["effect","প্রভাব","noun","Smoking has a bad effect.","result, impact, influence","cause, origin, source"],
    ["effort","প্রচেষ্টা","noun","Make an effort.","attempt, try, endeavour","laziness, idleness, inaction"],
    ["egg","ডিম","noun","The hen lays an egg.","ovum, spawn, embryo",""],
    ["either","হয়","conjunction","Either tea or coffee.","one or the other, whether, each","neither, nor, none"],
    ["face","মুখ","noun","Wash your face.","countenance, visage, expression","back, rear, reverse"],
    ["fact","তথ্য","noun","It is a fact.","truth, reality, certainty","fiction, lie, falsehood"],
    ["fail","ব্যর্থ হওয়া","verb","Do not fail the exam.","lose, miss, flop","succeed, pass, win"],
    ["fair","ন্যায্য","adjective","Be fair to all.","just, honest, impartial","unfair, unjust, biased"],
    ["faith","বিশ্বাস","noun","Have faith in God.","trust, belief, confidence","doubt, disbelief, distrust"],
    ["fall","পড়া","verb","Leaves fall in autumn.","drop, tumble, descend","rise, climb, ascend"],
    ["family","পরিবার","noun","My family is large.","household, kin, relatives",""],
    ["famous","বিখ্যাত","adjective","He is a famous singer.","well-known, renowned, celebrated","unknown, obscure, unnoticed"],
    ["far","দূরে","adverb","The school is far.","distant, remote, away","near, close, nearby"],
    ["fast","দ্রুত","adjective","He is a fast runner.","quick, swift, rapid","slow, sluggish, gradual"],
    ["game","খেলা","noun","Football is a good game.","sport, play, match","work, duty, labour"],
    ["garden","বাগান","noun","Flowers grow in the garden.","yard, park, orchard",""],
    ["gas","গ্যাস","noun","Use gas carefully.","vapour, fume, fuel","liquid, solid, water"],
    ["gather","জড়ো করা","verb","Gather the students.","collect, assemble, accumulate","scatter, disperse, separate"],
    ["general","সাধারণ","adjective","It is a general rule.","common, usual, universal","specific, special, particular"],
    ["gentle","নম্র","adjective","She is gentle.","kind, soft, mild","rough, harsh, cruel"],
    ["get","পাওয়া","verb","Get your book.","obtain, receive, acquire","lose, give, miss"],
    ["gift","উপহার","noun","This is a gift for you.","present, offering, donation",""],
    ["girl","মেয়ে","noun","The girl is happy.","female child, lass, maiden","boy, male child, lad"],
    ["give","দেওয়া","verb","Give me water.","offer, present, grant","take, receive, keep"],
    ["habit","অভ্যাস","noun","Reading is a good habit.","practice, custom, routine",""],
    ["hair","চুল","noun","She has long hair.","locks, tresses, mane",""],
    ["half","অর্ধেক","noun","Give me half of it.","part, portion, fifty percent","whole, full, complete"],
    ["hand","হাত","noun","Raise your hand.","palm, fist, arm","foot, leg, toe"],
    ["happy","সুখী","adjective","I am happy today.","glad, joyful, cheerful","sad, unhappy, gloomy"],
    ["hard","কঠিন","adjective","This work is hard.","difficult, tough, solid","easy, soft, simple"],
    ["harm","ক্ষতি","noun","Smoking does harm.","damage, injury, hurt","benefit, help, good"],
    ["hat","টুপি","noun","Wear a hat.","cap, headwear, bonnet",""],
    ["have","থাকা","verb","I have a pen.","own, possess, hold","lack, lose, need"],
    ["head","মাথা","noun","My head aches.","skull, brain, mind","foot, toe, heel"],
    ["idea","ধারণা","noun","I have an idea.","thought, plan, concept",""],
    ["identify","শনাক্ত করা","verb","Identify the thief.","recognise, detect, spot","ignore, miss, overlook"],
    ["ignore","উপেক্ষা করা","verb","Ignore the noise.","disregard, neglect, overlook","notice, heed, attend"],
    ["ill","অসুস্থ","adjective","He is ill today.","sick, unwell, diseased","healthy, well, fit"],
    ["image","ছবি","noun","Look at the image.","picture, photo, portrait",""],
    ["imagine","কল্পনা করা","verb","Imagine a big house.","picture, dream, suppose","know, realise, see"],
    ["important","গুরুত্বপূর্ণ","adjective","This is important.","significant, vital, crucial","unimportant, trivial, minor"],
    ["improve","উন্নতি করা","verb","Improve your English.","enhance, better, develop","worsen, decline, damage"],
    ["job","চাকরি","noun","He has a good job.","work, employment, occupation","unemployment, leisure, rest"],
    ["join","যোগ দেওয়া","verb","Join the club.","enter, unite, participate","leave, quit, separate"],
    ["joy","আনন্দ","noun","Her joy was clear.","happiness, delight, pleasure","sorrow, sadness, grief"],
    ["judge","বিচারক","noun","The judge is fair.","magistrate, arbiter, referee",""],
    ["jump","লাফ দেওয়া","verb","The frog can jump.","leap, hop, spring","fall, drop, sit"],
    ["keep","রাখা","verb","Keep the book safe.","hold, retain, preserve","lose, give, discard"],
    ["key","চাবি","noun","This is the key.","lock opener, solution, clue","lock, barrier, obstacle"],
    ["kind","দয়ালু","adjective","She is kind.","gentle, generous, caring","cruel, unkind, harsh"],
    ["king","রাজা","noun","The king is wise.","ruler, monarch, sovereign","subject, servant, commoner"],
    ["know","জানা","verb","I know the answer.","understand, realise, recognise","ignore, forget, doubt"],
    ["labour","শ্রম","noun","Hard labour pays.","work, toil, effort","rest, leisure, idleness"],
    ["lack","অভাব","noun","There is a lack of water.","shortage, scarcity, absence","abundance, plenty, surplus"],
    ["lady","ভদ্রমহিলা","noun","The lady is kind.","woman, gentlewoman, madam","gentleman, man, sir"],
    ["lake","হ্রদ","noun","Fish live in the lake.","pond, reservoir, tarn","land, shore, desert"],
    ["land","ভূমি","noun","Farmers work on land.","ground, soil, earth","sea, water, ocean"],
    ["language","ভাষা","noun","Bangla is my language.","tongue, speech, dialect","silence, muteness, quiet"],
    ["large","বড়","adjective","It is a large house.","big, huge, vast","small, tiny, little"],
    ["last","শেষ","adjective","This is the last page.","final, ultimate, concluding","first, initial, beginning"],
    ["late","দেরি","adjective","He is late today.","delayed, tardy, overdue","early, punctual, timely"],
    ["laugh","হাসা","verb","We laugh together.","smile, chuckle, giggle","cry, weep, sob"],
    ["machine","যন্ত্র","noun","The machine works well.","device, engine, apparatus",""],
    ["magic","জাদু","noun","Magic is fun.","sorcery, trick, enchantment","reality, science, truth"],
    ["main","প্রধান","adjective","This is the main road.","chief, primary, central","minor, secondary, side"],
    ["make","তৈরি করা","verb","Make a cake.","create, build, produce","destroy, break, ruin"],
    ["man","মানুষ","noun","He is a good man.","male, person, human","woman, female, lady"],
    ["many","অনেক","adjective","Many students came.","numerous, several, plenty","few, little, scarce"],
    ["map","মানচিত্র","noun","Look at the map.","chart, plan, atlas",""],
    ["mark","চিহ্ন","noun","Put a mark here.","sign, spot, symbol",""],
    ["market","বাজার","noun","Go to the market.","bazaar, shop, store",""],
    ["name","নাম","noun","What is your name?","title, label, designation",""],
    ["nation","জাতি","noun","We love our nation.","country, people, state",""],
    ["natural","প্রাকৃতিক","adjective","It is natural.","normal, organic, genuine","artificial, unnatural, fake"],
    ["nature","প্রকৃতি","noun","Nature is beautiful.","environment, creation, world",""],
    ["near","কাছে","preposition","Come near me.","close to, beside, adjacent","far from, distant, away"],
    ["necessary","প্রয়োজনীয়","adjective","Water is necessary.","essential, required, needed","unnecessary, optional, needless"],
    ["need","প্রয়োজন","verb","I need help.","require, want, demand","have, possess, own"],
    ["never","কখনো না","adverb","Never tell a lie.","not ever, at no time, by no means","always, ever, constantly"],
    ["object","বস্তু","noun","It is a small object.","thing, item, article","subject, person, being"],
    ["observe","পর্যবেক্ষণ করা","verb","Observe the stars.","watch, notice, see","ignore, miss, overlook"],
    ["obtain","পাওয়া","verb","Obtain a ticket.","get, acquire, gain","lose, give, forfeit"],
    ["obvious","স্পষ্ট","adjective","It is obvious.","clear, evident, plain","hidden, unclear, obscure"],
    ["occasion","উপলক্ষ","noun","It is a happy occasion.","event, celebration, moment",""],
    ["ocean","মহাসাগর","noun","Fish live in the ocean.","sea, deep, waters","land, shore, ground"],
    ["offer","প্রস্তাব","noun","Accept the offer.","proposal, bid, suggestion","refusal, rejection, denial"],
    ["office","অফিস","noun","He works in an office.","workplace, bureau, chamber","home, field, outdoors"],
    ["page","পৃষ্ঠা","noun","Turn the page.","leaf, sheet, side","cover, binding, spine"],
    ["pain","ব্যথা","noun","I feel pain.","ache, hurt, suffering","relief, comfort, pleasure"],
    ["paint","রং করা","verb","Paint the wall.","colour, coat, dye","erase, strip, remove"],
    ["pair","জোড়া","noun","A pair of shoes.","couple, duo, set","single, one, alone"],
    ["paper","কাগজ","noun","Write on paper.","sheet, document, page",""],
    ["parent","বাবা-মা","noun","Respect your parents.","father, mother, guardian","child, offspring, son"],
    ["park","পার্ক","noun","Children play in the park.","garden, playground, ground",""],
    ["part","অংশ","noun","This is a part of it.","piece, portion, segment","whole, total, complete"],
    ["party","অনুষ্ঠান","noun","We had a party.","celebration, gathering, feast",""],
    ["pass","পাস করা","verb","Pass the exam.","succeed, clear, qualify","fail, miss, lose"],
    ["quality","গুণ","noun","Good quality matters.","standard, merit, excellence","inferiority, defect, flaw"],
    ["question","প্রশ্ন","noun","Ask a question.","query, inquiry, doubt","answer, reply, solution"],
    ["quick","দ্রুত","adjective","Be quick.","fast, rapid, swift","slow, gradual, sluggish"],
    ["quiet","শান্ত","adjective","Keep quiet.","silent, calm, still","noisy, loud, restless"],
    ["race","দৌড়","noun","He won the race.","contest, sprint, competition","walk, stroll, crawl"]
  ];

  var DICT = DICT_RAW.map(function (r) {
    return {
      en: r[0], bn: r[1], pos: r[2], example: r[3],
      syn: r[4] ? r[4].split(", ") : [],
      ant: r[5] ? r[5].split(", ") : []
    };
  });
  var BY_EN = {};
  DICT.forEach(function (w) { BY_EN[w.en] = w; });

  var RECENT_KEY = "trexibook_recent";
  var direction = "en-bn"; // or "bn-en"
  var currentUser = null;
  var fb = null; // { auth, db, storage, fns... } once Firebase loads
  var activeChat = null; // { kind: 'direct'|'group', id, title, path, otherUid, membersCount }
  var unsubMessages = null, unsubChats = null, unsubGroups = null, unsubUsers = null, unsubPresence = null;
  var typingListTick = null; // (?v=24, queue #19) 3s list re-render so "typing…" expires on time
  // Messaging upgrades (2026-12-02): read receipts, typing, reactions, edit/delete.
  var chatMsgs = [];          // [{id, data}] of the open chat, in order
  var chatSeenBy = {};        // uid -> Timestamp of the last message they read
  var chatTyping = {};        // uid -> Timestamp of their last keystroke
  var unsubChatDoc = null;    // listener on the open chat doc (seenBy/typing)
  var presenceUser = null;    // other user's profile for the open direct chat
  var lastTypingSent = 0;
  var lastMarkAt = 0;
  var typingTimer = null;
  var renderedCount = 0;
  var renderedSig = "";   // signature of the last rendered message list
  var renderedIds = {};   // ids already shown (only new ones animate)
  var presenceTimer = null;
  var presencePagehideBound = false;
  function onPresencePagehide() { markOfflineUid(currentUser && currentUser.uid); }
  var unreadCount = 0;
  var usersByUid = {};   // uid -> { displayName, username, presence } — NEVER email/phone for others (see publicName)
  var usersLoaded = false; // true once the first users snapshot has arrived
  var loginUsername = ""; // (?v=34, queue #58) username typed as the login identifier, for the profile self-heal
  var usernameHealTried = false; // (?v=34, queue #58) the heal runs once per sign-in
  var ADMIN_UID = "kXPTW4rYBzd3SVYpgbDpEBEE6xj2";
  // (?v=36) Username of the TRexi chatbot account (TRexi Ayra). The
  // bot is always resolved by this username, never by a hardcoded uid.
  var BOT_USERNAME = "ayra_ai";
  // (?v=32) Designed SVG UI icons — replace emoji chrome icons.
  // Reactions, the emoji picker, stickers and message text keep emoji.
  var ICO = {
    search: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    user: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    userPlus: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
    volume: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    volumeOff: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    chart: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>',
    eye: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    clock: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    pin: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6v6l3 4H6l3-4z"/><line x1="12" y1="14" x2="12" y2="20"/></svg>',
    inbox: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>',
    checkCircle: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    dot: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/></svg>',
    star: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    link: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    trash: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    chat: '<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
  };
 // Rishú's uid, verified live 2026-12-02 — admin checks use the uid (never the email) so they survive an email/phone change
  // (?v=24) Private contacts: my own {email, phone, phoneHistory} from
  // privateContacts/{myUid} (owner+admin only). Other users' email/phone
  // are never read or rendered (see publicName).
  var myContacts = null;            // my privateContacts doc data, or null
  var contactsCache = {};           // admin-side: uid -> {email, phone, phoneHistory} | null (fetched)
  var adminContactsByUid = {};      // admin list: uid -> {email, phone}
  var adminContactsLoaded = false;  // admin privateContacts collection load, once per session
  var adminContactsLoading = false;
  var privateContactsHealed = false; // self-heal migration runs once per session
  var findSearchToken = 0;          // guards async Find lookups against fast typing
  var lastSeenMsg = {};  // "direct:<id>" / "group:<id>" -> lastMessage (for unread badge)
  // (?v=24) List-preview fallback for chats whose doc lastMessage is "":
  // docs that predate the field (e.g. the Moumita chat, 79 messages yet
  // lastMessage "") would otherwise preview as "Personal chat".
  var lastMsgFallback = {};        // chatId -> latest message text (only used when doc lastMessage is empty)
  var lastMsgFallbackAt = {};      // chatId -> createdAt millis of that fallback message
  var lastMsgFallbackDone = {};    // chatId -> true once the lookup finished (found or not)
  var lastMsgFallbackPending = {}; // chatId -> true while a lookup is in flight
  var lastMsgBackfilled = {};      // chatId -> true once the self-healing backfill was attempted
  // Same display text a message gets when it is sent (see sendToChat).
  function msgPreviewText(m) {
    if (!m) return "";
    if (m.contact) return ICO.user + " Contact: " + contactDisplay(m.contact);
    if (m.poll) return ICO.chart + " Poll: " + (m.poll.question || "");
    if (m.text) return m.text;
    if (m.type) return "[" + m.type + "]";
    return "";
  }
  // One-shot lookup of a chat's latest message, only for chats whose doc
  // lastMessage is empty. Cached per chat, at most once per session (a
  // failed lookup retries on a later render; a finished one never does).
  function fetchLastMsgFallback(chatId) {
    if (!fb || !currentUser || !chatId || lastMsgFallbackDone[chatId] || lastMsgFallbackPending[chatId]) return;
    lastMsgFallbackPending[chatId] = true;
    fb.getDocs(fb.query(fb.collection(fb.db, "chats", chatId, "messages"), fb.orderBy("createdAt", "desc"), fb.limit(1))).then(function (snap) {
      delete lastMsgFallbackPending[chatId];
      lastMsgFallbackDone[chatId] = true;
      snap.forEach(function (d) {
        var dd = d.data();
        var t = msgPreviewText(dd);
        if (!t) return;
        // (?v=24, queue #19) A cleared message never becomes the preview.
        if (msgClearedForMe(dd, chatId)) return;
        var at = msgCreatedMillis(dd);
        // (?v=24) Admin-chat oversight: never leak a message hidden from
        // me into the list preview — a sender-deleted message, or one
        // expired under the disappearing timer. Expired chats preview a
        // neutral line instead of the text.
        var chat = null;
        (chatListData.chats || []).forEach(function (cc) { if (cc.id === chatId) chat = cc; });
        // (?v=24, queue #18) Never leak a message I deleted for myself
        // into the list preview — in ANY chat, not only admin chats.
        if (dd.deletedForSender && dd.senderId === currentUser.uid) return;
        if (chat && adminOversight(chat)) {
          if ((chat.disappearTimer || 0) > 0 && at && Date.now() - at > chat.disappearTimer * 1000) {
            lastMsgFallback[chatId] = ICO.clock + " Disappearing messages on";
            lastMsgFallbackAt[chatId] = at;
            return;
          }
        }
        lastMsgFallback[chatId] = t;
        lastMsgFallbackAt[chatId] = at;
      });
      if (lastMsgFallback[chatId]) { renderChatList(); if (previewUid && previewChatRows) renderPreviewChats(previewUid, previewChatRows); }
    }).catch(function () { delete lastMsgFallbackPending[chatId]; });
  }

  /* ---------- v22 state ---------- */
  var chatFilter = "all"; // all | unread | personal | archived | pinned
  var msgTab = 0; // (?v=29, queue #34) POC tabs: 0 Chats, 1 Stories, 2 You
  var chatListQuery = ""; // (?v=29) POC chat-list search (name + preview)
  var storiesGridSig = ""; // (?v=29) Stories-tab grid signature
  var storiesMySig = ""; // (?v=31) Stories-tab My Story circle signature
  var chatListData = { chats: [], groups: [] };
  var unreadChats = {};   // chatId -> true (unread, not muted, not open)
  var unsubVocab = null, unsubAnn = null, unsubReports = null;
  var unsubStoriesList = [];
  // Render signatures (?v=22 quality): skip list rebuilds when nothing
  // changed, so snapshot updates never blink or jank the UI.
  var chatListSig = "", adminListSig = "", reportsSig = "", savedSig = "";
  var vocabSig = "", storiesSig = "";
  var lastChatFilter = "all";
  var storiesById = {};   // storyId -> data
  var replyTo = null;     // {id, text, senderName}
  var sheetChat = null;   // {id, otherUid, name}
  var forwardMsgId = null;
  var forwardMsgIds = null; // array when forwarding several selected messages
  var fwdSelected = {}; // (?v=24, queue #24) forward picker multi-select: chatId -> true
  var pendingFindUsername = null; // (?v=24, queue #24) ?u=<username> from the launch URL
  var feedbackUnsub = null; // (?v=24, queue #22) admin feedback listener
  var editingDraftId = null; // (?v=24, queue #24) story draft currently loaded in the composer
  var selectMode = false;   // (?v=24, queue #16) multi-select mode
  var selectedIds = {};     // msg id -> true, in selection mode
  var newBelowCount = 0;    // (?v=24, queue #16) new messages below the fold
  var reportTarget = null; // {uid, name, msgId, msgText, storyId}
  var msgTranslations = {}; // msgId -> {text, hidden}
  var msgSearchQuery = "";
  var searchMatches = [];
  var searchIdx = -1;
  var confirmCallback = null;
  var confirmPasswordMode = false; // the confirm box is asking for the password (?v=24, account deletion)
  var confirmTextMode = false; // the confirm box is asking for a text value (?v=24, nickname)
  var lastShownWord = null; // {word, meaning, pos}
  var lastShownAudio = "";
  var savedCache = {};     // chatId/msgId -> {chatName, sender, text, otherUid}
  var pendingJumpMsgId = null;
  // (?v=32) Open-chat jump to first unread: captured in openChat
  // BEFORE unread state is cleared; consumed once by renderMessages.
  var pendingJumpChatId = null, pendingJumpAt = 0, pendingJumpNeeded = false, jumpDoneForChat = null;
  var myVocabWords = [];   // [{id, data}]
  var adminSearchQ = "";
  var suppressChatClickUntil = 0; // set on chat-row long-press so the tap doesn't also open the chat
  var featureTrackCache = {}; // feature name -> ms of last usage write (1h throttle)
  var storyBg = 0;
  var storyPrivacy = "everyone";
  var storyCustomUids = []; // picked uids for custom story privacy
  var storyTextSize = "medium"; // (?v=24, queue #22) small | medium | large
  var storyBold = false; // (?v=24, queue #22)
  var storyGrad = ""; // (?v=24, queue #22) gradient CSS, "" = solid bgColor
  var storyPollOptCount = 2; // (?v=24, queue #23) visible poll option inputs, 2–4
  var storyView = null;    // {ownerUid, stories: [{id, data}], idx}

  /* ---------- Dictionary ---------- */
  function searchDict(q) {
    q = (q || "").trim().toLowerCase();
    if (!q) return [];
    var isBangla = /[\u0980-\u09FF]/.test(q);
    return DICT.filter(function (w) {
      if (isBangla) return w.bn.indexOf(q) !== -1;
      return w.en.indexOf(q) !== -1 || w.bn.indexOf(q) !== -1;
    }).slice(0, 12);
  }

  function renderLiveResults(q) {
    var box = $("liveResults");
    var results = searchDict(q);
    if (!q || !results.length) { box.innerHTML = ""; return; }
    box.innerHTML = results.map(function (w) {
      return '<li><button type="button" data-en="' + esc(w.en) + '">' +
        esc(w.en) + ' <span class="bn">— ' + esc(w.bn) + '</span></button></li>';
    }).join("");
    Array.prototype.forEach.call(box.querySelectorAll("button"), function (b) {
      b.addEventListener("click", function () { showWord(BY_EN[b.getAttribute("data-en")]); });
    });
  }

  function showWord(w) {
    if (!w) {
      $("wordResult").innerHTML = '<p class="no-result">No word found. Try another spelling.</p>';
      return;
    }
    var syn = w.syn.length ? "<ul>" + w.syn.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "<p class=\"muted\">—</p>";
    var ant = w.ant.length ? "<ul>" + w.ant.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "<p class=\"muted\">—</p>";
    $("wordResult").innerHTML =
      '<div class="word-head"><span class="en">' + esc(w.en) + '</span>' +
      '<span class="bn">' + esc(w.bn) + '</span>' +
      '<span class="pos">' + esc(w.pos) + '</span></div>' +
      '<p class="example">“' + esc(w.example) + '”</p>' +
      '<div class="syn-ant"><div><h4>Synonyms</h4>' + syn + '</div>' +
      '<div><h4>Antonyms</h4>' + ant + '</div></div>' +
      '<div class="row" style="margin-top:12px"><button type="button" class="btn small" data-add-vocab="1">＋ Add to Vocabulary</button></div>';
    lastShownWord = { word: w.en, meaning: w.bn, pos: w.pos };
    lastShownAudio = "";
    addRecent(w.en);
  }

  // Rishú's rule (2026-12-01): ANY random English word searched in the
  // Dictionary must show its meaning — not just the 160 built-in words.
  // Built-in words show instantly (offline). Anything else is looked up
  // in the free online dictionary (dictionaryapi.dev) when online.
  // Bangla meanings exist only for the built-in words; online results
  // show the English definition instead.
  function showOnlineWord(entry) {
    var meaning = (entry.meanings && entry.meanings[0]) || null;
    var def = (meaning && meaning.definitions && meaning.definitions[0]) || null;
    var syn = [], ant = [];
    (entry.meanings || []).forEach(function (m) {
      (m.synonyms || []).forEach(function (s) { if (syn.indexOf(s) === -1) syn.push(s); });
      (m.antonyms || []).forEach(function (a) { if (ant.indexOf(a) === -1) ant.push(a); });
      (m.definitions || []).forEach(function (d) {
        (d.synonyms || []).forEach(function (s) { if (syn.indexOf(s) === -1) syn.push(s); });
        (d.antonyms || []).forEach(function (a) { if (ant.indexOf(a) === -1) ant.push(a); });
      });
    });
    syn = syn.slice(0, 6); ant = ant.slice(0, 6);
    var synHtml = syn.length ? "<ul>" + syn.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "<p class=\"muted\">—</p>";
    var antHtml = ant.length ? "<ul>" + ant.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "<p class=\"muted\">—</p>";
    // Pronunciation audio (?v=22): dictionaryapi.dev returns an mp3 URL
    // in entry.phonetics — play it with a small button when present.
    var audioUrl = "";
    (entry.phonetics || []).forEach(function (p) { if (!audioUrl && p && p.audio) audioUrl = p.audio; });
    var audioBtn = audioUrl ? ' <button type="button" class="btn small secondary" data-audio="1">' + ICO.volume + ' Pronunciation</button>' : "";
    var html = '<div class="word-head"><span class="en">' + esc(entry.word || "") + '</span>' +
      '<span class="online-tag">Online dictionary</span>' +
      (meaning ? '<span class="pos">' + esc(meaning.partOfSpeech || "") + '</span>' : '') + audioBtn + '</div>';
    if (def && def.definition) html += '<p class="definition">' + esc(def.definition) + '</p>';
    if (def && def.example) html += '<p class="example">“' + esc(def.example) + '”</p>';
    html += '<div class="syn-ant"><div><h4>Synonyms</h4>' + synHtml + '</div>' +
      '<div><h4>Antonyms</h4>' + antHtml + '</div></div>' +
      '<div class="row" style="margin-top:12px"><button type="button" class="btn small" data-add-vocab="1">＋ Add to Vocabulary</button></div>';
    $("wordResult").innerHTML = html;
    lastShownWord = { word: entry.word || "", meaning: (def && def.definition) || "", pos: (meaning && meaning.partOfSpeech) || "" };
    lastShownAudio = audioUrl;
    addRecent(entry.word);
  }

  // Sentence translation (online): any multi-word input is translated
  // with the free Google endpoint (client=dict-chrome-ex — the gtx
  // client is blocked, MyMemory quota is exhausted, Lingva is down).
  // Verified live 2026-12-01, both directions.
  function fetchOnlineSentence(q) {
    var sl = direction === "en-bn" ? "en" : "bn";
    var tl = direction === "en-bn" ? "bn" : "en";
    $("wordResult").innerHTML = '<p class="muted">Translating…</p>';
    fetch("https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=" + sl + "&tl=" + tl + "&dt=t&q=" + encodeURIComponent(q))
      .then(function (r) { if (!r.ok) throw new Error("translate failed"); return r.json(); })
      .then(function (data) {
        var out = "";
        if (data && data[0]) {
          data[0].forEach(function (seg) { if (seg && seg[0]) out += seg[0]; });
        }
        if (!out) throw new Error("empty");
        $("wordResult").innerHTML =
          '<p class="small muted" style="margin:0 0 6px">Translation (' + (direction === "en-bn" ? "English → Bangla" : "Bangla → English") + ')</p>' +
          '<p class="example">“' + esc(q) + '”</p>' +
          '<p style="font-size:19px;font-weight:700;margin:6px 0 0">' + esc(out) + '</p>';
      })
      .catch(function () {
        $("wordResult").innerHTML = '<p class="no-result">Online translation is not available right now. Check your internet and try again.</p>';
      });
  }

  function fetchOnlineWord(q) {
    // English words only — the online dictionary has no Bangla entries.
    if (!/^[a-z][a-z\- ]*$/i.test(q)) {
      $("wordResult").innerHTML = '<p class="no-result">No word found. Try another spelling.</p>';
      return;
    }
    $("wordResult").innerHTML = '<p class="muted">Searching online…</p>';
    fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(q.toLowerCase()))
      .then(function (r) { if (!r.ok) throw new Error("not found"); return r.json(); })
      .then(function (data) {
        if (data && data.length) showOnlineWord(data[0]);
        else $("wordResult").innerHTML = '<p class="no-result">No word found. Try another spelling.</p>';
      })
      .catch(function () {
        $("wordResult").innerHTML = '<p class="no-result">No word found. Check your internet and try again.</p>';
      });
  }

  function getRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch (e) { return []; }
  }
  function addRecent(en) {
    var list = getRecent().filter(function (x) { return x !== en; });
    list.unshift(en);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 20))); } catch (e) {}
    renderRecent();
  }
  function renderRecent() {
    var list = getRecent();
    $("recentEmpty").classList.toggle("hidden", list.length > 0);
    $("recentList").innerHTML = list.map(function (en) {
      var w = BY_EN[en];
      return '<li><button type="button" data-en="' + esc(en) + '">' + esc(en) +
        (w ? ' <span class="bn">— ' + esc(w.bn) + '</span>' : '') + '</button></li>';
    }).join("");
    Array.prototype.forEach.call($("recentList").querySelectorAll("button"), function (b) {
      b.addEventListener("click", function () {
        var w = BY_EN[b.getAttribute("data-en")];
        if (w) { showWord(w); switchDictTab("search"); }
      });
    });
  }

  function renderVocab() {
    $("vocabCount").textContent = DICT.length;
    var letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    $("letterJump").innerHTML = letters.map(function (L) {
      return '<a href="#letter-' + L + '">' + L + '</a>';
    }).join("");
    var html = "";
    letters.forEach(function (L) {
      var words = DICT.filter(function (w) { return w.en.charAt(0).toUpperCase() === L; });
      if (!words.length) return;
      html += '<li class="letter-head" id="letter-' + L + '">' + L + '</li>';
      words.forEach(function (w) {
        html += '<li><button type="button" data-en="' + esc(w.en) + '">' + esc(w.en) +
          ' <span class="bn">— ' + esc(w.bn) + '</span></button></li>';
      });
    });
    $("vocabList").innerHTML = html;
    Array.prototype.forEach.call($("vocabList").querySelectorAll("button"), function (b) {
      b.addEventListener("click", function () {
        var w = BY_EN[b.getAttribute("data-en")];
        if (w) { showWord(w); switchDictTab("search"); }
      });
    });
  }

  function renderDailyWord() {
    var now = new Date();
    var dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    var w = DICT[dayOfYear % DICT.length];
    $("dailyWordEn").textContent = w.en;
    $("dailyWordBn").textContent = w.bn;
    $("dailyWordExample").textContent = "“" + w.example + "”";
    $("dailyWordOpenBtn").onclick = function () { showWord(w); switchDictTab("search"); };
  }

  function switchDictTab(name) {
    var map = { search: ["tabSearchBtn", "tabSearch"], vocab: ["tabVocabBtn", "tabVocab"], recent: ["tabRecentBtn", "tabRecent"] };
    Object.keys(map).forEach(function (k) {
      $(map[k][0]).classList.toggle("active", k === name);
      $(map[k][1]).classList.toggle("hidden", k !== name);
    });
    if (name === "recent") renderRecent();
  }

  /* ---------- Themes (?v=21): 5 themes, picked in Settings ----------
     Applied on <html> so the whole app (Dictionary too) changes.
     Choice is saved in localStorage; a tiny inline script in <head>
     applies it before first paint.
     (?v=24, queue #18) "Auto" follows the phone's system dark/light
     setting (matchMedia) — Dark when the system is dark, Teal when
     light — and updates live if the system setting changes. */
  var THEMES = ["teal", "dark", "cream", "purple", "ocean", "auto", "custom"];
  function savedTheme() {
    try { var t = localStorage.getItem("trexibook-theme"); return THEMES.indexOf(t) !== -1 ? t : "teal"; }
    catch (e) { return "teal"; }
  }
  function resolveTheme(name) {
    if (name === "auto") {
      try { return (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "teal"; }
      catch (e) { return "teal"; }
    }
    return name;
  }
  // (?v=24, queue #20) Custom theme builder: 5 colors saved in
  // localStorage (trexibook-custom-theme). Applied as inline CSS
  // variables so they win over any base theme; picking a named theme
  // clears them again. The same mapping lives in the inline head
  // script so the custom colors apply before first paint.
  function getCustomTheme() {
    try {
      var c = JSON.parse(localStorage.getItem("trexibook-custom-theme") || "null");
      return (c && c.gradStart && c.gradEnd && c.accent && c.bg && c.bubble) ? c : null;
    } catch (e) { return null; }
  }
  function applyCustomThemeVars(c) {
    var s = document.documentElement.style;
    s.setProperty("--accent-grad", "linear-gradient(135deg," + c.gradStart + " 0%," + c.gradEnd + " 100%)");
    s.setProperty("--accent", c.accent);
    s.setProperty("--accent-deep", c.accent);
    s.setProperty("--accent-soft", c.accent + "33");
    s.setProperty("--bg", c.bg);
    s.setProperty("--bubble-grad", "linear-gradient(135deg," + c.bubble + " 0%," + c.bubble + " 100%)");
  }
  function clearCustomThemeVars() {
    var s = document.documentElement.style;
    ["--accent-grad", "--accent", "--accent-deep", "--accent-soft", "--bg", "--bubble-grad"].forEach(function (p) { s.removeProperty(p); });
  }
  function refreshCustomThemeBtn() {
    var c = getCustomTheme();
    var b = $("customThemePickBtn");
    if (!b) return;
    b.classList.toggle("hidden", !c);
    if (c) {
      var dot = b.querySelector(".dot");
      if (dot) dot.style.background = c.accent;
    }
  }
  function applyTheme(name) {
    if (THEMES.indexOf(name) === -1) name = "teal";
    if (name === "custom" && !getCustomTheme()) name = "teal";
    if (name === "custom") {
      clearCustomThemeVars();
      applyCustomThemeVars(getCustomTheme());
      document.documentElement.removeAttribute("data-theme");
    } else {
      clearCustomThemeVars();
      document.documentElement.setAttribute("data-theme", resolveTheme(name));
    }
    try { localStorage.setItem("trexibook-theme", name); } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll(".theme-btn"), function (b) {
      var on = b.getAttribute("data-theme") === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  /* ---------- App lock (?v=24, queue #18) ----------
     A casual 4-digit PIN lock: the PIN lives in localStorage ONLY, on
     this device — never on the account, never in Firestore, never sent
     anywhere. On every fresh page load with a PIN set, a full lock
     screen covers everything until the PIN is entered. This is NOT
     bank-grade security (localStorage can be read by anyone with the
     device) — the UI says so honestly. Forgot PIN: no recovery exists;
     clearing the app data resets it (and signs the user out). */
  var lockBuf = "";
  function getStoredPin() {
    try { var p = localStorage.getItem("trexibook-pin") || ""; return /^\d{4}$/.test(p) ? p : ""; }
    catch (e) { return ""; }
  }
  function setStoredPin(pin) {
    try { if (pin) localStorage.setItem("trexibook-pin", pin); else localStorage.removeItem("trexibook-pin"); } catch (e) {}
  }
  function renderLockDots() {
    var dots = $("lockDots");
    if (!dots) return;
    Array.prototype.forEach.call(dots.querySelectorAll("span"), function (s, i) { s.classList.toggle("filled", i < lockBuf.length); });
  }
  function unlockApp() {
    lockBuf = "";
    renderLockDots();
    $("lockMsg").textContent = "";
    $("lockScreen").classList.add("hidden");
  }
  function lockDigit(d) {
    if (lockBuf.length >= 4) return;
    lockBuf += d;
    renderLockDots();
    if (lockBuf.length === 4) {
      if (lockBuf === getStoredPin()) { unlockApp(); return; }
      $("lockMsg").textContent = "Wrong PIN — try again.";
      var sc = $("lockScreen");
      sc.classList.remove("lock-shake"); void sc.offsetWidth; sc.classList.add("lock-shake");
      lockBuf = "";
      setTimeout(renderLockDots, 250);
    }
  }
  function openPinSheet() {
    var has = !!getStoredPin();
    $("pinSheetTitle").textContent = has ? "Change app lock PIN" : "Set app lock PIN";
    $("pinCurrentBox").classList.toggle("hidden", !has);
    $("pinCurrentInput").value = ""; $("pinNewInput").value = ""; $("pinConfirmInput").value = "";
    $("pinMsg").textContent = "";
    $("pinSaveBtn").textContent = has ? "Change PIN" : "Set PIN";
    $("pinRemoveBtn").classList.toggle("hidden", !has);
    $("pinSheetBackdrop").classList.remove("hidden");
    $("pinSheet").classList.remove("hidden");
    var f = has ? $("pinCurrentInput") : $("pinNewInput");
    if (f) f.focus();
  }
  function closePinSheet() {
    $("pinSheetBackdrop").classList.add("hidden");
    $("pinSheet").classList.add("hidden");
  }
  function savePin() {
    var has = !!getStoredPin();
    var msg = $("pinMsg");
    var cur = $("pinCurrentInput").value.trim();
    var nw = $("pinNewInput").value.trim();
    var cf = $("pinConfirmInput").value.trim();
    if (has && cur !== getStoredPin()) { msg.textContent = "Current PIN is wrong."; return; }
    if (!/^\d{4}$/.test(nw)) { msg.textContent = "Enter a 4-digit PIN."; return; }
    if (nw !== cf) { msg.textContent = "New PINs do not match."; return; }
    setStoredPin(nw);
    renderAccountSection();
    closePinSheet();
    showToast(has ? "PIN changed." : "App lock is on.");
  }
  function removePin() {
    var msg = $("pinMsg");
    if ($("pinCurrentInput").value.trim() !== getStoredPin()) { msg.textContent = "Current PIN is wrong."; return; }
    setStoredPin("");
    renderAccountSection();
    closePinSheet();
    showToast("App lock removed.");
  }

  function switchView(name) {
    var dict = name === "dict";
    document.body.classList.remove("chat-open"); // leaving Messaging exits full-screen chat
    document.body.classList.toggle("msg-view", !dict); // Messaging is full-screen: no header, no bottom nav
    document.body.classList.toggle("dict-view", dict); // Dictionary shows no account name
    if (!dict && !activeChat) $("chatCard").classList.add("hidden"); // no empty "Select a chat" card
    var show = dict ? $("dictView") : $("msgView");
    var hide = dict ? $("msgView") : $("dictView");
    hide.classList.add("hidden");
    show.classList.remove("hidden");
    // Slide: Messaging slides in from the right, Dictionary from the left.
    show.classList.remove("slide-right", "slide-left");
    void show.offsetWidth; // restart the slide animation
    show.classList.add(dict ? "slide-left" : "slide-right");
    // (?v=33, queue #54) The view itself slides, but its content must
    // not re-pop: un-hiding a view restarts every descendant entrance
    // animation (.card popIn, #wordResult riseIn, list fadeIn), which
    // reads as a blink on the view you return to. Freeze those for one
    // slide length; later content changes still animate.
    show.classList.add("no-child-anim");
    setTimeout(function () { show.classList.remove("no-child-anim"); }, 220);
    $("navDictBtn").classList.toggle("active", dict);
    $("navMsgBtn").classList.toggle("active", !dict);
    // Messaging-only listeners start/stop with the view (?v=22 quality).
    if (dict) { closeAllViews(); stopMsgExtras(); } else { startMsgExtras(); checkForUpdate(); }
    updateMsgBar();
  }
  function updateBadge() {
    var b = $("navMsgBadge");
    b.textContent = String(unreadCount);
    b.classList.toggle("hidden", unreadCount <= 0);
    var mb = $("msgBarUnreadBadge");
    if (mb) { mb.textContent = String(unreadCount); mb.classList.toggle("hidden", unreadCount <= 0); }
    updateMsgSubtitle();
  }

  // (?v=24, queue #17) Mark as unread: the badge counts the union of
  // live unreads and chats I manually marked unread (stored on my users
  // doc as unreadChats, same pattern as muted/archived/pinned/deleted).
  // Muted chats never count and deleted chats are stripped on delete.
  function isMarkedUnread(chatId) {
    var my = me() || {};
    return (my.unreadChats || []).indexOf(chatId) !== -1;
  }
  // (?v=24, queue #24) Mark all as read: users-doc readAllAt (millis).
  // Messages at or before it count as read for me; newer ones show
  // unread normally. Owner-writable, no rules change.
  function readAllAtForMe() { var my = me() || {}; return (typeof my.readAllAt === "number") ? my.readAllAt : 0; }
  function chatLastAt(chatId) {
    var found = null;
    (chatListData.chats || []).forEach(function (c) { if (c.id === chatId) found = c; });
    if (!found) return 0;
    var t = found.lastMessageAt;
    return (t && t.toMillis) ? t.toMillis() : 0;
  }
  function doMarkAllRead() {
    if (!fb || !currentUser) return;
    var now = Date.now();
    unreadChats = {};
    var u = usersByUid[currentUser.uid];
    if (u) { u.readAllAt = now; u.unreadChats = []; }
    fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), { readAllAt: now, unreadChats: [] }).catch(function () {});
    recalcUnreadCount();
    renderChatList();
    showToast("All chats marked as read");
  }
  function recalcUnreadCount() {
    var my = me() || {};
    var muted = my.mutedChats || [];
    var deleted = my.deletedChats || [];
    var ids = {};
    Object.keys(unreadChats).forEach(function (id) { ids[id] = true; });
    (my.unreadChats || []).forEach(function (id) { ids[id] = true; });
    var readAllAt = readAllAtForMe();
    unreadCount = Object.keys(ids).filter(function (id) {
      if (muted.indexOf(id) === -1 && deleted.indexOf(id) === -1) {
        if (readAllAt > 0) {
          var at = chatLastAt(id);
          if (at === 0 || at <= readAllAt) return false;
  }
        return true;
      }
      return false;
    }).length;
    updateBadge();
  }

  // (?v=24, queue #19) Clear chat: per-user marker on MY users doc,
  // clearedChats {chatId: clearedAtMillis}. Messages created at or
  // before that time are hidden from MY view only — the other side
  // keeps everything, the admin is unaffected, docs are never deleted.
  // A message still sending (no createdAt yet) is never treated as cleared.
  function clearedAtFor(chatId) {
    var my = me() || {};
    var v = (my.clearedChats || {})[chatId];
    return (typeof v === "number") ? v : 0;
  }
  function msgClearedForMe(m, chatId) {
    var at = clearedAtFor(chatId);
    if (!at || !m) return false;
    var ms = (m.createdAt && m.createdAt.toMillis) ? m.createdAt.toMillis() : 0;
    return ms !== 0 && ms <= at;
  }

  /* ---------- Full-screen views (?v=23) ----------
     Settings, Find user, Saved Messages and Admin Panel each open as
     their own full-screen interface sliding in from the right — never
     stacked long on the Messaging page. Only one is open at a time;
     Admin opens from Settings and its back button returns there. */
  // (?v=33, queue #54) Back-button blink: when a full view closes INTO
  // another one (a Settings detail back to Settings), the incoming view
  // must already be there — opaque, no slide-in — while the outgoing one
  // slides away over it. Otherwise the outgoing view fades out over
  // ~240ms of Messaging underneath, which reads as a blink.
  var nextFullViewInstant = false;
  function openFullView(id, bodyClass) {
    var el = $(id);
    el.classList.remove("hidden");
    if (nextFullViewInstant) {
      nextFullViewInstant = false; // (?v=33, queue #54) sit still under the outgoing view
    } else {
      void el.offsetWidth; // restart the slide animation
      el.classList.add("slide-in");
    }
    document.body.classList.add(bodyClass);
    updateMsgBar();
  }
  function closeFullView(id, bodyClass, done) {
    var el = $(id);
    if (!el || el.classList.contains("hidden")) { if (done) done(); return; }
    el.classList.remove("slide-in");
    el.classList.add("slide-out");
    document.body.classList.remove(bodyClass);
    setTimeout(function () { el.classList.add("hidden"); el.classList.remove("slide-out"); updateMsgBar(); }, 190);
    // (?v=33, queue #54) Open the destination NOW, not after the 240ms
    // slide-out, so the Messaging list never flashes between the two
    // full views. (The timeout above only hides the outgoing element.)
    if (done) { nextFullViewInstant = true; done(); }
  }
  function closeAllViews() {
    ["settingsView", "findView", "savedView", "adminView", "previewView", "storyArchiveView", "qrView", "storyDraftsView", "privacyView", "accountView", "profileView", "themeView", "msgPrivacyView", "fontSizeView", "msgSoundView", "wordFxView", "blockedView", "newMsgView", "chatProfileView"].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      // (?v=33, queue #54) Never yank a view that is mid slide-out:
      // closeFullView opens the destination immediately now, and its
      // closeAllViews would otherwise hide the outgoing view instantly
      // (killing the slide) instead of letting its own timeout hide it.
      if (el.classList.contains("slide-out")) return;
      el.classList.add("hidden");
      el.classList.remove("slide-in", "slide-out");
    });
    document.body.classList.remove("settings-open", "find-open", "saved-open", "admin-open", "preview-open", "story-archive-open", "qr-open", "story-drafts-open", "privacy-open", "account-open", "profile-open", "theme-open", "msgprivacy-open", "fontsize-open", "msgsound-open", "wordfx-open", "blocked-open", "newmsg-open", "chatprofile-open");
    closeMsgMenu();
    updateMsgBar();
  }
  /* ---------- POC layout (?v=29, queue #34) ----------
     Bottom bar lives ONLY inside Messaging (#msgView); it hides when a
     chat is open, any full-screen view is open, the story viewer or
     chat preview is open, or the user is signed out. */
  function anyFullViewOpen() {
    var open = false;
    Array.prototype.forEach.call(document.querySelectorAll(".full-view"), function (el) {
      if (!el.classList.contains("hidden")) open = true;
    });
    return open;
  }
  function updateMsgBar() {
    var bar = $("msgBar"), fab = $("msgFab");
    if (!bar) return;
    var show = !!currentUser && !$("msgView").classList.contains("hidden") &&
      !$("msgMain").classList.contains("hidden") &&
      !document.body.classList.contains("chat-open") && !anyFullViewOpen() &&
      $("storyViewer").classList.contains("hidden") &&
      $("chatPreview").classList.contains("hidden");
    bar.classList.toggle("hidden", !show);
    if (fab) fab.classList.toggle("hidden", !show || msgTab === 2);
  }
  function updateMsgSubtitle() {
    var t = $("msgTitle"), sub = $("msgSubtitle");
    if (!t || !sub) return;
    var titles = ["Chats", "Stories", "You"];
    t.textContent = titles[msgTab] || "Chats";
    if (msgTab === 0) {
      var n = (chatListData.chats || []).length;
      sub.textContent = unreadCount > 0 ? unreadCount + " unread \u00b7 " + n + " chats" : n + " chats";
    } else if (msgTab === 1) sub.textContent = "Updates from your people";
    else sub.textContent = "Account & privacy";
  }
  function setMsgTab(i) {
    msgTab = i;
    var panels = [$("msgPanelChats"), $("msgPanelStories"), $("msgPanelYou")];
    panels.forEach(function (pEl, k) { if (pEl) pEl.classList.toggle("on", k === i); });
    Array.prototype.forEach.call(document.querySelectorAll("#msgBar .msg-tab"), function (b, k) {
      b.classList.toggle("on", k === i);
    });
    var pill = $("msgBarPill");
    if (pill) pill.style.transform = "translateX(" + (i * 100) + "%)";
    updateMsgSubtitle();
    if (i === 1) renderStoriesGrid();
    if (i === 2) renderYouProfile();
    updateMsgBar();
    var mm = $("msgMain");
    if (mm) mm.scrollTop = 0;
  }
  function renderYouProfile() {
    var m = me() || {};
    var name = (currentUser && currentUser.displayName) || m.displayName || "—";
    setAvatarEl($("youProfileAvatar"), m);
    var nEl = $("youProfileName");
    if (nEl) nEl.textContent = name;
    var eEl = $("youProfileEmail");
    if (eEl) eEl.textContent = (currentUser && currentUser.email) || "";
    var hEl = $("youProfileHandle");
    if (hEl) hEl.textContent = m.username ? "@" + m.username : "";
  }
  function renderStoriesGrid() {
    var grid = $("storiesGrid");
    if (!grid || !currentUser) return;
    var now = Date.now();
    var my = me() || {};
    // (?v=31, queue #38) My Story moved here from the Chats tab: the
    // create entry sits at the top of the Stories tab (same circle look
    // as the Chats row had). Own sig so avatar changes re-render it.
    var myStorySig = (my.username || "") + ":" + (my.photoURL ? 1 : 0) + ":" + (my.displayName || "");
    if (myStorySig !== storiesMySig) {
      storiesMySig = myStorySig;
      var myRow = $("storiesMyRow");
      if (myRow) myRow.innerHTML = '<div class="story-circle" data-story-mine="1"><div class="story-ring mine">' + avatarHtml(my) + '<span class="story-plus">+</span></div><span class="story-name">My Story</span></div>';
    }
    var mutedOwners = my.mutedStories || [];
    var byOwner = {};
    Object.keys(storiesById).forEach(function (id) {
      var st = storiesById[id];
      if (!st.expiresAt || !st.expiresAt.toMillis || st.expiresAt.toMillis() < now) return;
      if (mutedOwners.indexOf(st.userId) !== -1) return;
      (byOwner[st.userId] = byOwner[st.userId] || []).push({ id: id, data: st });
    });
    var others = Object.keys(byOwner).filter(function (uid) { return uid !== currentUser.uid; });
    var unseen = [], viewed = [];
    others.forEach(function (uid) {
      var list = byOwner[uid];
      var allSeen = list.every(function (item) { return item.data.viewedBy && item.data.viewedBy[currentUser.uid]; });
      (allSeen ? viewed : unseen).push(uid);
    });
    var sig = unseen.join(",") + "|" + viewed.join(",") + "|" + others.map(function (uid) {
      return uid + ":" + byOwner[uid].map(function (item) { return item.id; }).join(",");
    }).join(";");
    if (sig === storiesGridSig) return;
    storiesGridSig = sig;
    function cardHtml(uid) {
      var u = usersByUid[uid];
      var list = byOwner[uid].slice().sort(function (a, b) { return storyTimeMs(b.data) - storyTimeMs(a.data); });
      var latest = list[0].data;
      var sty = storyStyleFor(latest);
      return '<button type="button" class="story-card" data-story-owner="' + esc(uid) + '" style="background:linear-gradient(160deg,' + esc(sty.bg) + ',var(--nav))">' +
        '<span class="story-card-name">' + esc(publicName(u, "User")) + '</span>' +
        '<small>' + esc(relTime(latest.createdAt)) + ' \u00b7 ' + list.length + ' stor' + (list.length === 1 ? 'y' : 'ies') + '</small></button>';
    }
    grid.innerHTML = unseen.map(cardHtml).join("") + viewed.map(cardHtml).join("") || '<p class="muted">No stories yet.</p>';
  }
  function closeMsgMenu() {
    var m = $("msgMenu");
    if (m) m.classList.add("hidden");
    var b = $("msgMenuBtn");
    if (b) b.setAttribute("aria-expanded", "false");
  }
  function openSettingsView() {
    closeAllViews();
    openFullView("settingsView", "settings-open");
    renderSettingsToggles(); renderPrivacyUI(); renderBlockedList(); renderPrivacySection(); updateLinkUI(); renderAccountSection();
  }
  // (?v=34, queue #57) Moved to top level: closeSettingsView (also top
  // level) calls this, but the old definition lived inside init() — out
  // of scope there — so every Settings back tap threw
  // "disarmDeleteAccount is not defined" and the view never closed.
  // Reproduced in jsdom on the live ?v=33 code: Settings stayed open
  // after the back tap, and system back crashed with the same error.
  function disarmDeleteAccount() {
    var b = $("deleteAccountBtn"), t = $("deleteAccountTitle");
    if (b) b.removeAttribute("data-armed");
    if (t) t.textContent = "Delete account";
  }
  function closeSettingsView() { disarmDeleteAccount(); closeFullView("settingsView", "settings-open"); }
  function openFindView() {
    closeAllViews();
    openFullView("findView", "find-open");
    renderFindResults();
    var i = $("findUserInput");
    if (i) i.focus();
  }
  function closeFindView() { closeFullView("findView", "find-open"); }

  /* ---------- New Message view (?v=32): pending requests + new senders ----------
     (?v=36) Dormant: the ⋮ trigger is inert, so nothing opens this
     view from the menu anymore. The seen-set logic stays so the view
     still works if it is ever re-linked. */
  // (?v=32) Top-level unread check (isUnreadOf lives inside
  // renderChatList and is not callable from here).
  function isChatUnread(c) {
    var at = (c.lastMessageAt && c.lastMessageAt.toMillis) ? c.lastMessageAt.toMillis() : 0;
    if (at && at <= readAllAtForMe()) return false;
    var mu = (me() && me().unreadChats) || [];
    return !!unreadChats[c.id] || mu.indexOf(c.id) !== -1;
  }
  function isPhantomChat(c) {
    var others = (c.participants || []).filter(function (p) { return p && p !== currentUser.uid; });
    return others.length === 0;
  }
  function getNewMsgSeen() { try { return JSON.parse(localStorage.getItem("trexibook-newmsg-seen") || "{}") || {}; } catch (e) { return {}; } }
  function newMsgUnseen() {
    if (!currentUser) return { reqs: [], chats: [], count: 0 };
    var seen = getNewMsgSeen();
    var reqs = Object.keys(incomingRequests || {}).filter(function (id) { return (seen.reqs || []).indexOf(id) === -1; });
    var chats = ((chatListData && chatListData.chats) || []).filter(function (c) {
      if (isPhantomChat(c)) return false;
      var del = (me() && me().deletedChats) || [];
      if (del.indexOf(c.id) !== -1) return false;
      return isChatUnread(c) && (seen.chats || []).indexOf(c.id) === -1;
    }).map(function (c) { return c.id; });
    return { reqs: reqs, chats: chats, count: reqs.length + chats.length };
  }
  // (?v=36) updateNewMsgBadge removed with the ⋮ count badge: the ⋮
  // trigger is inert now, so there is no badge left to update.
  function markNewMsgSeen() {
    var u = newMsgUnseen();
    var seen = getNewMsgSeen();
    seen.reqs = (seen.reqs || []).concat(u.reqs);
    seen.chats = (seen.chats || []).concat(u.chats);
    try { localStorage.setItem("trexibook-newmsg-seen", JSON.stringify(seen)); } catch (e) {}
  }
  function renderNewMsgList() {
    if (!currentUser) return;
    var reqs = Object.keys(incomingRequests || {}).map(function (id) { return incomingRequests[id]; });
    reqs.sort(function (a, b) {
      var ta = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
      var tb = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
      return tb - ta;
    });
    var rb = $("newMsgRequestsBox");
    if (rb) rb.classList.toggle("hidden", reqs.length === 0);
    var rl = $("newMsgRequestsList");
    if (rl) rl.innerHTML = reqs.map(function (r) {
      var name = (r.fromName || "User") + (r.fromUsername ? " @" + r.fromUsername : "");
      return '<li><span class="chat-text"><span class="chat-name">' + esc(name) + ' <span class="small">' + esc(relTime(r.createdAt)) + '</span></span>' +
        '<span class="chat-preview">' + esc((r.text || "").slice(0, 80)) + '</span></span>' +
        '<span class="note-btns"><button type="button" class="btn small" data-req-accept="' + esc(r.id) + '">Accept</button>' +
        '<button type="button" class="btn small secondary" data-req-decline="' + esc(r.id) + '">Decline</button></span></li>';
    }).join("");
    var chats = ((chatListData && chatListData.chats) || []).filter(function (c) {
      if (isPhantomChat(c)) return false;
      var del = (me() && me().deletedChats) || [];
      return del.indexOf(c.id) === -1 && isChatUnread(c);
    });
    chats.sort(function (a, b) {
      var ta = (a.lastMessageAt && a.lastMessageAt.toMillis) ? a.lastMessageAt.toMillis() : 0;
      var tb = (b.lastMessageAt && b.lastMessageAt.toMillis) ? b.lastMessageAt.toMillis() : 0;
      return tb - ta;
    });
    var sb = $("newMsgSendersBox");
    if (sb) sb.classList.toggle("hidden", chats.length === 0);
    var sl = $("newMsgSendersList");
    if (sl) sl.innerHTML = chats.map(function (c) {
      var oUid = (c.participants || []).filter(function (pp) { return pp !== currentUser.uid; })[0] || "";
      var other = usersByUid[oUid] || {};
      var name = chatNickname(c.id) || publicName(other, "User");
      var pv = msgPreviewText(c.lastMessage ? { text: c.lastMessage } : null) || (c.lastMessage || "");
      return '<li class="chat-row"><button type="button" class="chat-item unread" data-newmsg-chat="' + esc(c.id) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(other) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(name) + '</span>' +
        '<span class="chat-preview">' + esc(pv || "New message") + '</span></span>' +
        '<span class="unread-dot" aria-label="Unread"></span></button></li>';
    }).join("");
    var empty = $("newMsgEmpty");
    if (empty) empty.classList.toggle("hidden", reqs.length + chats.length > 0);
  }
  function openNewMsgView() { closeAllViews(); openFullView("newMsgView", "newmsg-open"); renderNewMsgList(); markNewMsgSeen(); }
  function closeNewMsgView() { closeFullView("newMsgView", "newmsg-open"); }

  /* ---------- Chat profile (?v=32): tap the name/avatar in a chat header ----------
     Reuses the gated profile info (photo/bio/links/last-seen gates + the
     silent admin exception) — never the admin-only user detail card. */
  function openChatProfileFromHeader() {
    if (!activeChat || activeChat.kind !== "direct" || !activeChat.otherUid) return;
    openChatProfile(activeChat.otherUid);
  }
  function openChatProfile(uid) {
    var u = usersByUid[uid]; if (!u) return;
    var name = publicName(u, "User");
    $("chatProfileName").textContent = name;
    $("chatProfileHandle").textContent = u.username ? "@" + u.username : "";
    setAvatarEl($("chatProfileAvatar"), u);
    $("chatProfileStatus").textContent = u.banned === true ? "Banned" : (isOnline(u) ? "Online" : (statusText(u) || "Offline"));
    var bio = $("chatProfileBio");
    var showBio = !!(u.bio && canSeeBio(u));
    bio.textContent = showBio ? u.bio : "";
    bio.classList.toggle("hidden", !showBio);
    var lw = $("chatProfileLinkWrap");
    if (u.profileLink && canSeeLink(u)) {
      var disp = String(u.profileLink).replace(/^https?:\/\//i, "").replace(/^www\./i, "").split("/")[0];
      lw.innerHTML = '<a class="find-link" href="' + esc(u.profileLink) + '" target="_blank" rel="noopener">' + ICO.link + ' ' + esc(disp) + '</a>';
      lw.classList.remove("hidden");
    } else { lw.innerHTML = ""; lw.classList.add("hidden"); }
    $("chatProfileView").setAttribute("data-uid", uid);
    openFullView("chatProfileView", "chatprofile-open");
  }
  function closeChatProfile() { closeFullView("chatProfileView", "chatprofile-open"); }

  /* ---------- Admin: mail a user + delete a user's account (?v=32) ----------
     Mail opens a mailto: with a pre-filled official message — the app
     sends nothing itself. Delete removes the target's Firestore data
     exactly like self-deletion; the Firebase Auth login itself CANNOT
     be deleted from the client (needs a server + Blaze, declined) — it
     must be removed in the Firebase console > Authentication. */
  function mailUserDetail() {
    if (!isAdminUser()) return;
    var card = $("userDetailCard"); if (!card) return;
    var uid = card.getAttribute("data-uid"); if (!uid || uid === ADMIN_UID) return;
    var u = usersByUid[uid];
    function sendMail(email) {
      var name = publicName(u, "User");
      var subject = "TRexiBook — Official Message";
      var body = "Dear " + name + ",\n\nThis is an official message from the TRexiBook team.\n\n[Add your message here]\n\nRegards,\nTRexiBook Team";
      var a = document.createElement("a");
      a.href = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      document.body.appendChild(a); a.click(); a.remove();
    }
    var contact = contactsCache[uid];
    var email = (contact && contact.email) || (u && u.email) || "";
    if (email) { sendMail(email); return; }
    loadPrivateContact(uid, function () {
      var c2 = contactsCache[uid];
      var e2 = (c2 && c2.email) || "";
      if (e2) sendMail(e2); else showToast("No email address for this user.");
    });
  }
  function adminDeleteUserAccount(uid) {
    if (!isAdminUser() || !uid || uid === ADMIN_UID || (currentUser && uid === currentUser.uid)) { showToast("You can't delete this account."); return; }
    openConfirm("Delete this user's account?", "This deletes their profile, username, saved words, notes, stories and feedback. Their messages stay visible to the other side. The sign-in login itself can only be removed from the Firebase console. This cannot be undone.", "Delete", function () { doAdminDeleteUserAccount(uid); });
  }
  function doAdminDeleteUserAccount(uid) {
    if (!isAdminUser() || !uid || uid === ADMIN_UID) return;
    var u = usersByUid[uid] || {};
    var username = u.username || "";
    var contact = contactsCache[uid] || {};
    var email = ((contact.email || u.email || "").toLowerCase());
    var phone = contact.phone || u.phone || "";
    var vocabQ = fb.getDocs(fb.collection(fb.db, "users", uid, "vocab"));
    var notesQ = fb.getDocs(fb.collection(fb.db, "users", uid, "notes"));
    var storiesQ = fb.getDocs(fb.query(fb.collection(fb.db, "stories"), fb.where("userId", "==", uid)));
    var feedbackQ = fb.getDocs(fb.query(fb.collection(fb.db, "feedback"), fb.where("uid", "==", uid)));
    var reportsAboutQ = fb.getDocs(fb.query(fb.collection(fb.db, "reports"), fb.where("reportedUid", "==", uid)));
    var reportsByQ = fb.getDocs(fb.query(fb.collection(fb.db, "reports"), fb.where("reporterUid", "==", uid)));
    Promise.all([vocabQ, notesQ, storiesQ, feedbackQ, reportsAboutQ, reportsByQ]).then(function (results) {
      var jobs = [];
      results.forEach(function (snap) { snap.forEach(function (d) { jobs.push(fb.deleteDoc(d.ref)); }); });
      if (username) jobs.push(fb.deleteDoc(fb.doc(fb.db, "usernames", username)));
      if (phone) jobs.push(fb.deleteDoc(fb.doc(fb.db, "phones", phone)));
      if (email) jobs.push(fb.deleteDoc(fb.doc(fb.db, "emails", email)));
      jobs.push(fb.deleteDoc(fb.doc(fb.db, "privateContacts", uid)));
      jobs.push(fb.deleteDoc(fb.doc(fb.db, "users", uid)));
      return Promise.all(jobs);
    }).then(function () {
      closeConfirm(); closeUserDetail(); renderAdminList();
      showToast("Account data deleted. Remove the sign-in login from the Firebase console.");
    }).catch(function () { showToast("Could not delete this account — check your connection and try again."); });
  }

  function openSavedView() {
    closeAllViews();
    openFullView("savedView", "saved-open");
    renderSavedList();
  }
  function closeSavedView() { closeFullView("savedView", "saved-open"); }
  function openAdminView() {
    closeAllViews();
    openFullView("adminView", "admin-open");
    renderAdminList();
    renderFeedbackList(); // (?v=24, queue #22) starts the feedback listener once
  }
  function closeAdminView() {
    closeFullView("adminView", "admin-open", function () { openSettingsView(); });
  }

  /* ---------- Admin analytics (?v=24, queue #20) ----------
     Simple canvas-drawn bar charts (no external libraries): messages
     per user, messages per day over the last 14 days, stories per user,
     most active hour (from message createdAt hours). Reads are bounded
     (200 recent messages per chat) and admin-only — the panel already
     is. No rules change: the admin can already read all chats/messages. */
  function drawBarChart(canvas, labels, values) {
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    var max = values.length ? Math.max.apply(null, values) : 0;
    if (!values.length || max === 0) { ctx.fillStyle = "#64748b"; ctx.font = "13px sans-serif"; ctx.textAlign = "left"; ctx.fillText("No data yet.", 10, 20); return; }
    var padL = 8, padB = 22, padT = 8, n = values.length;
    var bw = (W - padL * 2) / n;
    var barW = Math.min(34, bw * 0.6);
    ctx.font = "11px sans-serif";
    labels.forEach(function (lb, i) {
      var v = values[i];
      var h = (H - padB - padT) * (v / max);
      var x = padL + i * bw + (bw - barW) / 2, y = H - padB - h;
      ctx.fillStyle = "#0d9488";
      ctx.fillRect(x, y, barW, h);
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.fillText(String(v), x + barW / 2, y - 4);
      ctx.fillStyle = "#64748b";
      ctx.fillText(lb.length > 8 ? lb.slice(0, 8) : lb, x + barW / 2, H - 8);
    });
  }
  function loadAnalytics() {
    if (!currentUser || currentUser.uid !== ADMIN_UID) return;
    $("analyticsMsg").textContent = "Loading…";
    var perUser = {}, perDay = {}, perHour = [], i;
    for (i = 0; i < 24; i++) perHour[i] = 0;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var dayKeys = [];
    for (i = 13; i >= 0; i--) { var d = new Date(today.getTime() - i * 86400000); dayKeys.push(d.toISOString().slice(0, 10)); perDay[dayKeys[dayKeys.length - 1]] = 0; }
    fb.getDocs(fb.collection(fb.db, "chats")).then(function (snap) {
      var jobs = [];
      snap.forEach(function (cd) {
        jobs.push(fb.getDocs(fb.query(fb.collection(fb.db, "chats", cd.id, "messages"), fb.orderBy("createdAt", "desc"), fb.limit(200))).then(function (ms) {
          ms.forEach(function (md) {
            var m = md.data();
            var uid = m.senderId || "?";
            perUser[uid] = (perUser[uid] || 0) + 1;
            var at = m.createdAt && m.createdAt.toDate ? m.createdAt.toDate() : null;
            if (at) {
              perHour[at.getHours()]++;
              var key = at.toISOString().slice(0, 10);
              if (key in perDay) perDay[key]++;
            }
          });
        }).catch(function () {}));
      });
      return Promise.all(jobs);
    }).then(function () {
      return fb.getDocs(fb.collection(fb.db, "stories")).then(function (snap) {
        var perStoryUser = {};
        snap.forEach(function (d) { var s = d.data(); perStoryUser[s.userId || "?"] = (perStoryUser[s.userId || "?"] || 0) + 1; });
        return perStoryUser;
      }).catch(function () { return {}; });
    }).then(function (perStoryUser) {
      function nameFor(uid) { var u = usersByUid[uid]; return (u && (u.displayName || u.username)) || uid.slice(0, 6); }
      var uids = Object.keys(perUser).sort(function (a, b) { return perUser[b] - perUser[a]; }).slice(0, 8);
      drawBarChart($("chartMsgUser"), uids.map(nameFor), uids.map(function (u) { return perUser[u]; }));
      drawBarChart($("chartMsgDay"), dayKeys.map(function (k) { return k.slice(5); }), dayKeys.map(function (k) { return perDay[k]; }));
      var sUids = Object.keys(perStoryUser).sort(function (a, b) { return perStoryUser[b] - perStoryUser[a]; }).slice(0, 8);
      drawBarChart($("chartStories"), sUids.map(nameFor), sUids.map(function (u) { return perStoryUser[u]; }));
      var bestH = 0;
      perHour.forEach(function (v, h) { if (v > perHour[bestH]) bestH = h; });
      $("analyticsHour").textContent = perHour[bestH] ? ("Most active hour: " + bestH + ":00 – " + bestH + ":59 (" + perHour[bestH] + " messages)") : "No messages yet.";
      drawBarChart($("chartHour"), perHour.map(function (_, h) { return String(h); }), perHour);
      $("analyticsBox").classList.remove("hidden");
      $("analyticsMsg").textContent = "Loaded.";
    }).catch(function () { $("analyticsMsg").textContent = "Could not load analytics."; });
  }

  /* ---------- Admin account preview (read-only, ?v=24) ----------
     The admin sees a user's full interface as they see it: profile,
     their chats, stories, settings, saved messages, vocabulary.
     STRICTLY READ-ONLY: no composer, no markRead, no edits, no state
     changes on their account. The admin stays signed in as admin — this
     only renders the target user's data; it never logs in as them and
     never touches their credentials. Story rows are a static list on
     purpose: opening the story viewer would offer reply/mute/report
     actions, which must not exist in a read-only preview. */
  var previewUid = null;
  var previewChatRows = null;   // last fetched chat docs for the previewed user
  var previewSavedCache = {};   // chatId/msgId -> {chatName, sender, text}
  function openPreviewView(uid) {
    if (!isAdminUser()) return;
    var u = usersByUid[uid];
    if (!u) return;
    previewUid = uid;
    previewChatRows = null;
    renderPreviewHeader(uid);
    // The preview opens on top of the admin panel; it never calls
    // closeAllViews, so Back returns to the user detail underneath.
    openFullView("previewView", "preview-open");
    loadPreviewChats(uid);
    loadPreviewStories(uid);
    renderPreviewSettings(u);
    loadPreviewSaved(uid);
    loadPreviewVocab(uid);
  }
  function renderPreviewHeader(uid) {
    var u = usersByUid[uid];
    if (!u) return;
    var contact = contactsCache[uid];
    var email = (contact && contact.email) || u.email || "";
    var phone = (contact && contact.phone) || u.phone || "";
    var name = publicName(u, email);
    setAvatarEl($("previewAvatar"), u);
    $("previewName").textContent = name;
    var joined = "";
    try { if (u.createdAt && u.createdAt.toDate) joined = u.createdAt.toDate().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); } catch (e) {}
    var meta = esc(email) + (u.username ? ' · @' + esc(u.username) : '');
    if (u.bio) meta += '<br>Bio: ' + esc(u.bio);
    if (u.profileLink) meta += '<br>Link: ' + esc(u.profileLink);
    if (phone) meta += '<br>Phone: ' + esc(phone);
    (contact && contact.phoneHistory || []).forEach(function (h) {
      meta += '<br>Old number: ' + esc(h.number || "") + (historyDate(h) ? ' (' + esc(historyDate(h)) + ')' : '');
    });
    meta += '<br>Joined ' + esc(joined || "—");
    $("previewMeta").innerHTML = meta;
    var st = u.banned === true ? "Banned" : (isOnline(u) ? "Online" : (statusText(u) || "Offline"));
    $("previewStatus").textContent = "Status: " + st;
    if (contactsCache[uid] === undefined) loadPrivateContact(uid, function () {
      if (previewUid === uid) { renderPreviewHeader(uid); renderPreviewSettings(usersByUid[uid]); }
    });
  }
  function closePreviewView() { previewUid = null; previewChatRows = null; closeFullView("previewView", "preview-open"); }
  function loadPreviewChats(uid) {
    var ul = $("previewChats");
    if (!ul) return;
    ul.innerHTML = '<li class="muted">Loading…</li>';
    fb.getDocs(fb.query(fb.collection(fb.db, "chats"), fb.where("participants", "array-contains", uid))).then(function (snap) {
      if (previewUid !== uid) return;
      var rows = [];
      snap.forEach(function (d) { var c = d.data(); c.id = d.id; rows.push(c); });
      previewChatRows = rows;
      renderPreviewChats(uid, rows);
    }).catch(function () { ul.innerHTML = '<li class="muted">Could not load chats.</li>'; });
  }
  function renderPreviewChats(uid, rows) {
    var ul = $("previewChats");
    if (!ul || previewUid !== uid) return;
    rows.sort(function (a, b) {
      var ta = (a.lastMessageAt && a.lastMessageAt.toMillis) ? a.lastMessageAt.toMillis() : 0;
      var tb = (b.lastMessageAt && b.lastMessageAt.toMillis) ? b.lastMessageAt.toMillis() : 0;
      return tb - ta;
    });
    ul.innerHTML = rows.map(function (c) {
      var otherUid = (c.participants || []).filter(function (p) { return p !== uid; })[0] || "";
      var other = usersByUid[otherUid];
      var name = (other && (other.displayName || other.username || other.email)) || otherUid || "Chat";
      var handle = other && other.username ? " @" + other.username : "";
      // Unread as stored: has the target user seen the latest message?
      var seenBy = c.seenBy || {};
      var seen = seenBy[uid];
      var read = !!(seen && seen.toMillis && c.lastMessageAt && c.lastMessageAt.toMillis && seen.toMillis() >= c.lastMessageAt.toMillis());
      var preview = c.lastMessage || lastMsgFallback[c.id] || "";
      if (!c.lastMessage && !lastMsgFallback[c.id]) fetchLastMsgFallback(c.id);
      return '<li><button type="button" class="chat-item" data-preview-chat="' + esc(c.id) + '" data-preview-title="' + esc(name) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(other) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(name) + esc(handle) + '</span>' +
        '<span class="chat-preview">' + esc(preview || "No messages yet") + ' · ' + (read ? "✓✓ Seen" : "✓ Sent") + '</span></span></button></li>';
    }).join("") || '<li class="muted">No chats yet.</li>';
  }
  function loadPreviewStories(uid) {
    var ul = $("previewStories");
    if (!ul) return;
    ul.innerHTML = '<li class="muted">Loading…</li>';
    fb.getDocs(fb.query(fb.collection(fb.db, "stories"), fb.where("userId", "==", uid))).then(function (snap) {
      if (previewUid !== uid) return;
      var now = Date.now();
      var rows = [];
      // (?v=24, queue #18) Admin preview includes EXPIRED stories too,
      // marked as such (admin sees all stories, standing rule).
      snap.forEach(function (d) { var s = d.data(); rows.push(s); });
      rows.sort(function (a, b) { return storyTimeMs(a) - storyTimeMs(b); });
      ul.innerHTML = rows.map(function (s) {
        var expired = s.expiresAt && s.expiresAt.toMillis && s.expiresAt.toMillis() < now;
        var pollTxt = (s.poll && s.poll.question) ? ' · ' + ICO.chart + ' ' + esc(s.poll.question) : '';
        return '<li><span style="display:inline-block;background:' + esc((s.bgGradient || s.bgColor) || "#0d9488") + ';color:#fff;border-radius:8px;padding:6px 10px">' + esc(s.content || "") + '</span>' +
          '<span class="small">' + (s.caption ? esc(s.caption) + ' · ' : '') + esc(s.privacy || "everyone") + ' · ' + ICO.eye + ' ' + (s.viewCount || 0) + ' views · ' + esc(relTime(s.createdAt)) + (expired ? ' · ' + ICO.clock + ' Expired' : '') + pollTxt + '</span></li>';
      }).join("") || '<li class="muted">No stories.</li>';
    }).catch(function () { ul.innerHTML = '<li class="muted">Could not load stories.</li>'; });
  }
  function renderPreviewSettings(u) {
    var ul = $("previewSettings");
    if (!ul) return;
    function yn(v, defOn) { return (v === undefined ? defOn : !!v) ? "On" : "Off"; }
    function names(list) {
      return (list || []).map(function (id) { var x = usersByUid[id]; return (x && (x.displayName || x.username || x.email)) || id; }).join(", ") || "—";
    }
    var rows = [
      // Admin sees everything: email + phone from privateContacts.
      ["Email", (contactsCache[previewUid] && contactsCache[previewUid].email) || u.email || "—"],
      ["Phone", (contactsCache[previewUid] && contactsCache[previewUid].phone) || u.phone || "—"],
      ["Bio", u.bio || "—"],
      ["Link", u.profileLink || "—"],
      ["Gender", genderLabel(u.gender)],
      ["Message privacy", (u.msgPrivacy || "everyone") + ((u.msgPrivacy === "selected") ? " — allowed: " + names(u.allowedUsers) : "")],
      ["Read receipts", yn(u.readReceipts, true)],
      // Privacy section (?v=24): the admin sees the user's choices here —
      // and still sees the true last seen / online / photo / bio / link
      // everywhere else regardless of them (silent admin exemption).
      ["Last seen", privacyValLabel(u.lastSeenPrivacy)],
      ["Online", privacyValLabel(u.onlinePrivacy || "same")],
      ["Profile picture", privacyValLabel(u.photoPrivacy)],
      ["About (bio)", privacyValLabel(u.bioPrivacy)],
      ["Links", privacyValLabel(u.linksPrivacy)],
      ["Status (story default)", privacyValLabel(u.statusPrivacy)],
      // Theme lives in localStorage on their phone, never on the account.
      ["Theme", "Saved on their phone — not stored on the account"],
      ["Blocked users", names(u.blockedUids)],
      ["Muted chats", String((u.mutedChats || []).length)],
      ["Archived chats", String((u.archivedChats || []).length)],
      ["Pinned chats", String((u.pinnedChats || []).length)],
      ["Banned", u.banned === true ? "Yes" : "No"]
    ];
    ul.innerHTML = rows.map(function (r) { return '<li><span>' + esc(r[0]) + '</span><span class="small">' + esc(r[1]) + '</span></li>'; }).join("");
  }
  function loadPreviewSaved(uid) {
    var ul = $("previewSaved");
    if (!ul) return;
    var u = usersByUid[uid];
    var list = (u && u.starredMsgs) || [];
    $("previewSavedEmpty").classList.toggle("hidden", list.length > 0);
    if (!list.length) { ul.innerHTML = ""; return; }
    ul.innerHTML = list.map(function (s) {
      var key = s.chatId + "/" + s.msgId;
      var c = previewSavedCache[key];
      var label = c ? (esc(c.sender) + ": " + esc(c.text)) : "Loading…";
      return '<li><button type="button" class="chat-item" data-preview-chat="' + esc(s.chatId) + '" data-preview-title="' + esc(c ? c.chatName : "Saved message") + '">' +
        '<span class="chat-text"><span class="chat-name">' + ICO.star + ' ' + esc(c ? c.chatName : "Saved message") + '</span>' +
        '<span class="chat-preview">' + label + '</span></span></button></li>';
    }).join("");
    list.forEach(function (s) {
      var key = s.chatId + "/" + s.msgId;
      if (previewSavedCache[key]) return;
      fb.getDoc(fb.doc(fb.db, "chats", s.chatId)).then(function (cd) {
        if (!cd.exists() || previewUid !== uid) return;
        var parts = cd.data().participants || [];
        var otherUid = parts.filter(function (p) { return p !== uid; })[0] || "";
        var other = usersByUid[otherUid];
        var chatName = (other && (other.displayName || other.username || other.email)) || "Chat";
        return fb.getDoc(fb.doc(fb.db, "chats", s.chatId, "messages", s.msgId)).then(function (md) {
          if (!md.exists() || previewUid !== uid) return;
          var m = md.data();
          previewSavedCache[key] = { chatName: chatName, sender: m.senderName || "", text: (m.text || "").slice(0, 80) };
          if (previewUid === uid) loadPreviewSaved(uid);
        });
      }).catch(function () {});
    });
  }
  function loadPreviewVocab(uid) {
    var ul = $("previewVocab");
    if (!ul) return;
    ul.innerHTML = '<li class="muted">Loading…</li>';
    fb.getDocs(fb.query(fb.collection(fb.db, "users", uid, "vocab"), fb.orderBy("addedAt", "desc"))).then(function (snap) {
      if (previewUid !== uid) return;
      var rows = [];
      snap.forEach(function (d) { rows.push(d.data()); });
      ul.innerHTML = rows.map(function (w) {
        return '<li><span><strong>' + esc(w.word || "") + '</strong>' + (w.pos ? ' <span class="small">' + esc(w.pos) + '</span>' : '') + '</span>' +
          '<span class="small">' + esc((w.meaning || "").slice(0, 60)) + '</span></li>';
      }).join("") || '<li class="muted">No saved words yet.</li>';
    }).catch(function () { ul.innerHTML = '<li class="muted">Could not load vocabulary.</li>'; });
  }

  /* ---------- v22 helpers ---------- */
  var toastTimer = null;
  function showToast(msg) {
    var t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add("hidden"); }, 2600);
  }
  function isAdminUser() { return !!(currentUser && currentUser.uid === ADMIN_UID); }
  // (?v=36) TRexi chatbot account, resolved by username at runtime —
  // never a hardcoded uid. Used for the Find pinned row and the
  // direct-message exemption (anyone messaging the bot goes straight
  // into the chat, never a message request). The bot gets NO other
  // admin exception: it cannot read other users' chats, see all
  // stories, or bypass anything else.
  function botUser() {
    var found = null;
    Object.keys(usersByUid).forEach(function (uid) {
      var u = usersByUid[uid];
      if (u.username && String(u.username).toLowerCase() === BOT_USERNAME) found = u;
    });
    return found;
  }
  function isBotUser(u) {
    var b = botUser();
    if (!b) return false;
    var uid = (u && typeof u === "object") ? u.uid : u;
    return uid === b.uid;
  }
  function me() { return (currentUser && usersByUid[currentUser.uid]) || null; }

  /* ---------- Admin-chat oversight (?v=24) ----------
     Disappearing messages, the delete marker and edit history apply ONLY
     to chats with the admin. The admin side always sees everything; the
     hiding below runs only for the NON-ADMIN viewer of an admin chat.
     Normal user-to-user chats keep their current behavior exactly. */
  function chatHasAdmin(chat) {
    if (!chat) return false;
    if (chat.participants) return chat.participants.indexOf(ADMIN_UID) !== -1;
    if (chat.otherUid) return chat.otherUid === ADMIN_UID;
    return false;
  }
  function adminOversight(chat) {
    return !!currentUser && !isAdminUser() && chatHasAdmin(chat);
  }
  // Disappearing messages: timer in seconds on the chat doc (0 = off).
  var DISAPPEAR_CHOICES = [0, 86400, 604800, 7776000]; // Off / 24h / 7d / 90d
  function disappearLabel(sec) {
    if (!sec) return "Off";
    if (sec === 86400) return "24 hours";
    if (sec === 604800) return "7 days";
    if (sec === 7776000) return "90 days";
    return Math.round(sec / 3600) + " hours";
  }
  function msgCreatedMillis(m) {
    var t = m && m.createdAt;
    if (!t) return 0;
    if (t.toMillis) return t.toMillis();
    if (t.seconds) return t.seconds * 1000;
    return 0;
  }
  function msgExpired(m, timer) {
    if (!timer) return false;
    var at = msgCreatedMillis(m);
    if (!at) return false;
    return Date.now() - at > timer * 1000;
  }
  // Live data of the open chat doc (disappearTimer arrives here).
  var chatDocData = null;
  var disappearTick = null; // 60s re-render while a disappearing chat is open
  function activeDisappearTimer() {
    if (chatDocData && chatDocData.disappearTimer) return chatDocData.disappearTimer;
    if (activeChat) {
      var lc = null;
      (chatListData.chats || []).forEach(function (c) { if (c.id === activeChat.id) lc = c; });
      if (lc && lc.disappearTimer) return lc.disappearTimer;
    }
    return 0;
  }
  // True when this message must not be shown to ME (non-admin side of an
  // admin chat): I deleted it for myself, or it expired under the timer.
  // (?v=24, queue #18) "Delete for me" hides my own flagged message in
  // ANY chat — not only admin chats. The other side still sees it (the
  // flag only hides for the sender) and sees no marker: the red marker
  // renders only for the admin.
  function isHiddenFromMe(m) {
    if (m.deletedForSender && m.senderId === currentUser.uid) return true;
    if (!activeChat || !adminOversight(activeChat)) return false;
    return msgExpired(m, activeDisappearTimer());
  }
  function visibleMsgs(list) {
    // (?v=24, queue #19) Clear chat hides cleared messages from my view
    // in ANY chat (chat view, pinned list, last-message recompute,
    // backfill, multi-select). The admin preview never calls this.
    if (activeChat) {
      var at = clearedAtFor(activeChat.id);
      if (at) list = list.filter(function (item) { return !msgClearedForMe(item.data, activeChat.id); });
    }
    if (!activeChat || !adminOversight(activeChat)) return list;
    return list.filter(function (item) { return !isHiddenFromMe(item.data); });
  }
  function updateDisappearNotice() {
    var el = $("disappearNotice");
    if (!el) return;
    var timer = activeChat && activeChat.kind === "direct" && chatHasAdmin(activeChat) ? activeDisappearTimer() : 0;
    if (!timer) { el.classList.add("hidden"); el.textContent = ""; return; }
    el.classList.remove("hidden");
    el.innerHTML = ICO.clock + " Disappearing messages on — messages disappear after " + disappearLabel(timer) + ".";
  }

  /* ---------- Contact privacy (?v=24) ----------
     Other users see ONLY display name + @username — never email or
     phone. Email/phone live in privateContacts/{uid} (owner + admin
     only). Use publicName() for every non-admin rendering of another
     user; ownName() for names stored on docs others will read. */
  function publicName(u, fallback) {
    return (u && (u.displayName || u.username)) || fallback || "User";
  }
  function ownName() {
    return currentUser.displayName || (me() && me().username) || "User";
  }

  // (?v=32, Defect E) Display name, NEVER the email prefix: the header
  // used to read user.email.split("@")[0] when displayName had not
  // landed yet (updateProfile runs after sign-in). Fall back to the
  // profile doc / @username, never to the email.
  function displayNameOf(user) {
    if (!user) return "User";
    if (user.displayName) return user.displayName;
    var my = (user.uid && usersByUid[user.uid]) || me() || {};
    if (my.displayName) return my.displayName;
    if (my.username) return "@" + my.username;
    return "User";
  }
  function renderHeaderName() {
    if (!currentUser) return;
    var name = displayNameOf(currentUser);
    if ($("headerUserName")) $("headerUserName").textContent = name;
    if ($("headerAvatar")) { $("headerAvatar").textContent = initialOf(name); $("headerAvatar").classList.remove("hidden"); }
    if ($("settingsName")) $("settingsName").textContent = name;
  }
  // Self-heal migration (runs once per session, after profiles load):
  // accounts created before ?v=24 carry email/phone on their users doc.
  // Copy them into privateContacts (+ the emails index), then strip the
  // fields off the users doc so nobody else can read them there.
  function ensurePrivateContacts() {
    if (privateContactsHealed || !fb || !currentUser) return;
    privateContactsHealed = true;
    var uid = currentUser.uid;
    var my = me() || {};
    fb.getDoc(fb.doc(fb.db, "privateContacts", uid)).then(function (d) {
      if (d.exists()) { myContacts = d.data(); renderAccountSection(); return; }
      var email = currentUser.email || "";
      var phone = my.phone || "";
      var contact = { email: email };
      if (phone) contact.phone = phone;
      var jobs = [fb.setDoc(fb.doc(fb.db, "privateContacts", uid), contact)];
      var strip = {};
      if (my.email !== undefined) strip.email = fb.deleteField();
      if (my.phone !== undefined) strip.phone = fb.deleteField();
      if (Object.keys(strip).length) jobs.push(fb.updateDoc(fb.doc(fb.db, "users", uid), strip));
      function finishHeal() {
        myContacts = contact;
        if (usersByUid[uid]) { delete usersByUid[uid].email; delete usersByUid[uid].phone; }
        renderAccountSection();
      }
      if (!email) return Promise.all(jobs).then(finishHeal);
      return fb.getDoc(fb.doc(fb.db, "emails", email.toLowerCase())).then(function (ed) {
        if (!ed.exists()) jobs.push(fb.setDoc(fb.doc(fb.db, "emails", email.toLowerCase()), { uid: uid, email: email }));
        return Promise.all(jobs).then(finishHeal);
      });
    }).catch(function () { /* rules not deployed yet or offline — retry next sign-in */ });
  }
  // Admin-side one-shot load of one user's contacts (cached).
  function loadPrivateContact(uid, cb) {
    if (contactsCache[uid] !== undefined) { if (cb) cb(contactsCache[uid]); return; }
    if (!fb || !isAdminUser()) return;
    fb.getDoc(fb.doc(fb.db, "privateContacts", uid)).then(function (d) {
      contactsCache[uid] = d.exists() ? d.data() : null;
      if (cb) cb(contactsCache[uid]);
    }).catch(function () { contactsCache[uid] = null; if (cb) cb(null); });
  }
  // Admin list: load every privateContacts doc once per session.
  function loadAdminContacts() {
    if (adminContactsLoaded || adminContactsLoading || !fb || !isAdminUser()) return;
    adminContactsLoading = true;
    fb.getDocs(fb.collection(fb.db, "privateContacts")).then(function (snap) {
      snap.forEach(function (d) { adminContactsByUid[d.id] = d.data(); });
      adminContactsLoaded = true; adminContactsLoading = false;
      renderAdminList();
    }).catch(function () { adminContactsLoading = false; });
  }
  // Date of a phoneHistory entry (Timestamp from the server, or a
  // local Date when the change was just made on this device).
  function historyDate(h) {
    try {
      var d = null;
      if (h.changedAt && h.changedAt.toDate) d = h.changedAt.toDate();
      else if (h.changedAt instanceof Date) d = h.changedAt;
      return d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
    } catch (e) { return ""; }
  }
  // Avatar markup: the admin's photo when set, otherwise initials.
  // (?v=24) Profile picture privacy: hidden from other users when the
  // owner set Nobody — the admin always sees the photo.
  function avatarHtml(u) {
    if (u && u.photoURL && canSeePhoto(u)) return '<img class="list-avatar-img" src="' + esc(u.photoURL) + '" alt="">';
    return '<span class="list-avatar">' + esc(initialOf(u && (u.displayName || u.username))) + '</span>';
  }
  function setAvatarEl(el, u) {
    if (!el) return;
    if (u && u.photoURL && canSeePhoto(u)) el.innerHTML = '<img src="' + esc(u.photoURL) + '" alt="">';
    else el.textContent = initialOf(u && (u.displayName || u.username));
  }
  function refreshOwnAvatar() {
    var m = me();
    setAvatarEl($("headerAvatar"), m);
    setAvatarEl($("youProfileAvatar"), m);
    setAvatarEl($("settingsAvatar"), m);
    var rb = $("photoRemoveBtn");
    if (rb) rb.classList.toggle("hidden", !(m && m.photoURL));
  }
  function fmtDate(ts) {
    if (!ts || !ts.toDate) return "";
    var d = ts.toDate();
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + " " +
      ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }
  function relTime(ts) {
    if (!ts || !ts.toDate) return "";
    var mins = Math.max(0, Math.floor((Date.now() - ts.toDate().getTime()) / 60000));
    if (mins < 1) return "just now";
    if (mins < 60) return mins + "m ago";
    var h = Math.floor(mins / 60);
    if (h < 24) return h + "h ago";
    return Math.floor(h / 24) + "d ago";
  }
  function dhakaTodayStartMs() {
    var dhaka = new Date(Date.now() + 6 * 3600 * 1000);
    return Date.UTC(dhaka.getUTCFullYear(), dhaka.getUTCMonth(), dhaka.getUTCDate()) - 6 * 3600 * 1000;
  }
  function linkifyText(t) {
    var e = esc(t);
    return e.replace(/(https?:\/\/[^\s<]+)/g, function (u) {
      return '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>';
    });
  }
  function jumpToMessage(id) {
    var li = document.getElementById("msg-" + id);
    if (!li) return false;
    li.scrollIntoView({ behavior: "smooth", block: "center" });
    li.classList.add("msg-flash");
    setTimeout(function () { li.classList.remove("msg-flash"); }, 1200);
    return true;
  }
  /* Generic confirm box (delete message, delete account, ...). */
  function openConfirm(title, text, label, cb, withPassword) {
    $("confirmTitle").textContent = title;
    $("confirmText").textContent = text;
    $("confirmDelete").textContent = label || "Delete";
    confirmCallback = cb || null;
    // (?v=24) Account deletion asks for the password inside this same
    // box — never window.prompt, which does not work in WebView.
    confirmPasswordMode = !!withPassword;
    confirmTextMode = false;
    var pw = $("confirmPassword");
    if (pw) { pw.value = ""; pw.classList.toggle("hidden", !confirmPasswordMode); }
    var ti = $("confirmTextInput");
    if (ti) { ti.value = ""; ti.classList.add("hidden"); }
    var m = $("confirmPasswordMsg");
    if (m) { m.textContent = ""; m.classList.add("hidden"); }
    $("confirmBackdrop").classList.remove("hidden");
    $("confirmBox").classList.remove("hidden");
    if (confirmPasswordMode && pw) pw.focus();
  }
  // Same box, but with a text input instead of a password input
  // (?v=24, chat nickname). The callback receives the entered value.
  function openTextConfirm(title, text, label, initialValue, placeholder, cb) {
    $("confirmTitle").textContent = title;
    $("confirmText").textContent = text;
    $("confirmDelete").textContent = label || "Save";
    confirmCallback = cb || null;
    confirmTextMode = true;
    confirmPasswordMode = false;
    var pw = $("confirmPassword");
    if (pw) { pw.value = ""; pw.classList.add("hidden"); }
    var ti = $("confirmTextInput");
    if (ti) { ti.value = initialValue || ""; ti.placeholder = placeholder || ""; ti.classList.remove("hidden"); }
    var m = $("confirmPasswordMsg");
    if (m) { m.textContent = ""; m.classList.add("hidden"); }
    $("confirmBackdrop").classList.remove("hidden");
    $("confirmBox").classList.remove("hidden");
    if (ti) ti.focus();
  }
  function closeConfirm() {
    confirmCallback = null;
    confirmPasswordMode = false;
    confirmTextMode = false;
    var pw = $("confirmPassword");
    if (pw) { pw.value = ""; pw.classList.add("hidden"); }
    var ti = $("confirmTextInput");
    if (ti) { ti.value = ""; ti.classList.add("hidden"); }
    var m = $("confirmPasswordMsg");
    if (m) { m.textContent = ""; m.classList.add("hidden"); }
    $("confirmBackdrop").classList.add("hidden");
    $("confirmBox").classList.add("hidden");
  }
  /* Drafts: per-chat, localStorage only (do not sync). */
  function getDrafts() {
    try { return JSON.parse(localStorage.getItem("trexibook-drafts") || "{}"); } catch (e) { return {}; }
  }
  function saveDraft(chatId, text) {
    try {
      var d = getDrafts();
      if (text) d[chatId] = text; else delete d[chatId];
      localStorage.setItem("trexibook-drafts", JSON.stringify(d));
    } catch (e) {}
  }
  function clearDraft(chatId) { saveDraft(chatId, ""); }
  /* Chat wallpapers: per-chat, localStorage only. */
  function getWallpapers() {
    try { return JSON.parse(localStorage.getItem("trexibook-wallpaper") || "{}"); } catch (e) { return {}; }
  }
  function applyWallpaper(chatId) {
    var el = $("chatMessages");
    if (!el) return;
    el.classList.remove("wp-1", "wp-2", "wp-3", "wp-4", "wp-5", "wp-6");
    el.style.background = "";
    var w = chatId ? (getWallpapers()[chatId] || 0) : 0;
    /* (?v=37) Liquid Glass default wallpaper: when this chat has no
       per-chat wallpaper (or custom colour), fall back to the global
       default from Settings (?v=37, trexibook-glass). Per-chat wins. */
    if (!w) { try { var g = JSON.parse(localStorage.getItem("trexibook-glass") || "null") || {}; w = (typeof g.wallpaper === "number") ? g.wallpaper : 0; } catch (e) { w = 0; } }
    if (w > 6) w = 0;
    // (?v=24, queue #23) Custom color: a string value renders as a
    // solid-color chat background (inline style beats the presets).
    if (typeof w === "string" && w) { el.style.background = w; return; }
    if (w > 0) el.classList.add("wp-" + w);
  }
  /* (?v=37) Liquid Glass hook: polish.js calls this when the global
     default wallpaper changes while a chat is open, so the per-chat
     rule above is re-applied exactly as on chat open. */
  window.__tbApplyGlassWallpaper = function () { if (activeChat) applyWallpaper(activeChat.id); };
  function getDismissedAnn() {
    try { return JSON.parse(localStorage.getItem("trexibook-dismissed-ann") || "[]"); } catch (e) { return []; }
  }

  /* ---------- Messaging (Firebase, guarded) ---------- */
  function firebaseConfigured() {
    return !!(window.TREXIBOOK_FIREBASE_CONFIGURED);
  }

  function showSetupState() {
    $("setupBanner").classList.remove("hidden");
    $("msgSetup").classList.remove("hidden");
    $("authCard").classList.add("hidden");
    $("msgMain").classList.add("hidden");
  }

  function initMessaging() {
    if (!firebaseConfigured()) { showSetupState(); return; }
    // Dynamic import: only when a real config exists, so a missing config
    // can never crash the Dictionary.
    Promise.all([
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")
    ]).then(function (mods) {
      var appMod = mods[0], authMod = mods[1], fsMod = mods[2];
      var app = appMod.initializeApp(window.TREXIBOOK_FIREBASE_CONFIG);
      fb = {
        auth: authMod.getAuth(app), db: fsMod.getFirestore(app),
        // auth fns
        signIn: authMod.signInWithEmailAndPassword, createUser: authMod.createUserWithEmailAndPassword,
        signOutFn: authMod.signOut, onAuth: authMod.onAuthStateChanged, updateProfile: authMod.updateProfile,
        deleteUser: authMod.deleteUser,
        updatePassword: authMod.updatePassword, reauth: authMod.reauthenticateWithCredential,
        emailCred: authMod.EmailAuthProvider.credential,
        updateEmail: authMod.updateEmail, sendEmailVerification: authMod.sendEmailVerification,
        sendPasswordReset: authMod.sendPasswordResetEmail,
        // (?v=25, queue #30 fix) Remember me: setPersistence +
        // persistence kinds, so login can pick LOCAL (stay signed
        // in) or SESSION before sign-in.
        setPersistence: authMod.setPersistence,
        localPersist: authMod.browserLocalPersistence, sessionPersist: authMod.browserSessionPersistence,
        // firestore fns
        collection: fsMod.collection, doc: fsMod.doc, setDoc: fsMod.setDoc, getDoc: fsMod.getDoc,
        addDoc: fsMod.addDoc, updateDoc: fsMod.updateDoc, deleteDoc: fsMod.deleteDoc, query: fsMod.query, where: fsMod.where,
        orderBy: fsMod.orderBy, limit: fsMod.limit, onSnapshot: fsMod.onSnapshot, serverTimestamp: fsMod.serverTimestamp,
        getDocs: fsMod.getDocs, arrayUnion: fsMod.arrayUnion, arrayRemove: fsMod.arrayRemove,
        increment: fsMod.increment, deleteField: fsMod.deleteField,
        // (?v=34, queue #58) Atomic signup writes: writeBatch so the 5
        // profile/index docs land together or not at all.
        writeBatch: fsMod.writeBatch
      };
      $("msgSetup").classList.add("hidden");
      fb.onAuth(fb.auth, onAuthChanged);
    }).catch(function (err) {
      $("msgSetup").classList.remove("hidden");
      $("msgSetup").innerHTML = "<h3>Messaging could not start</h3><p class=\"muted\">Firebase failed to load (" +
        esc(err && err.message ? err.message : "network error") + "). Check your connection and firebase-config.js, then reload. Dictionary still works offline.</p>";
    });
  }

  function setAuthError(msg) { $("authError").textContent = msg || ""; }
  function setSignupError(msg) { $("signupError").textContent = msg || ""; }
  // (?v=25, queue #30) Login and Sign up are two separate screens:
  // auth opens on Login; Sign up is its own screen with ← back.
  function showAuthPanel(which) {
    $("loginPanel").classList.toggle("hidden", which !== "login");
    $("signupPanel").classList.toggle("hidden", which !== "signup");
    if (which === "login") { setSignupError(""); } else { setAuthError(""); }
  }

  /* ---------- Online status (Firestore presence, no new services) ----------
     A user is "online" when their profile says online:true AND lastSeen is
     less than 90 seconds old — the staleness check covers abrupt closes
     where the pagehide write never runs. Rules already allow a user to
     update only their own users/{uid} doc, and any signed-in user to read
     profiles. */
  function isOnline(u) {
    if (!u || u.online !== true || !u.lastSeen || !u.lastSeen.toDate) return false;
    // Online status toggle (?v=22, legacy): a user who turned it off shows as
    // offline to everyone except the admin, who always sees the truth.
    if (!isAdminUser() && u.showOnlineStatus === false) return false;
    // (?v=24) Online "Same as last seen": hidden when last seen is Nobody.
    // The admin is always exempt and sees the true online state.
    if (!isAdminUser() && (u.onlinePrivacy || "same") === "same" && u.lastSeenPrivacy === "nobody") return false;
    try { return (Date.now() - u.lastSeen.toDate().getTime()) < 90000; } catch (e) { return false; }
  }
  function statusText(u) {
    if (!u) return "";
    // Same toggle: no "Online" and no last seen when it is off
    // (unless the viewer is the admin).
    if (!isAdminUser() && u.showOnlineStatus === false) return "";
    if (isOnline(u)) return "Online";
    if (u.lastSeen && u.lastSeen.toDate) {
      // (?v=24) "Last seen: Nobody" hides this from other users —
      // the admin always sees the true last seen (canSeeLastSeen).
      if (!canSeeLastSeen(u)) return "";
      var d = u.lastSeen.toDate();
      return "last seen " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
    }
    return "";
  }
  function presenceDot(u) {
    return isOnline(u) ? '<span class="online-dot" aria-label="Online"></span>' : "";
  }
  /* ---------- Privacy section (?v=24) ----------
     STANDING RULE (Rishú, 2026-12-02): every privacy row applies ONLY
     to normal accounts. The admin account is ALWAYS exempt and sees
     EVERYTHING — true last seen, true online, photos, bios, links,
     stories — regardless of any setting. The exemption is silent: it
     is never shown in the UI. Every helper below returns true for the
     admin viewer first, then applies the target user's own setting. */
  function canSeeLastSeen(u) {
    if (!u) return false;
    if (isAdminUser()) return true;
    return u.lastSeenPrivacy !== "nobody";
  }
  function canSeePhoto(u) {
    if (!u) return false;
    if (isAdminUser()) return true;
    if (currentUser && u.uid === currentUser.uid) return true;
    return u.photoPrivacy !== "nobody";
  }
  function canSeeBio(u) {
    if (!u) return false;
    if (isAdminUser()) return true;
    if (currentUser && u.uid === currentUser.uid) return true;
    return u.bioPrivacy !== "nobody";
  }
  function canSeeLink(u) {
    if (!u) return false;
    if (isAdminUser()) return true;
    if (currentUser && u.uid === currentUser.uid) return true;
    return u.linksPrivacy !== "nobody";
  }
  // Display label for a privacy value (Everyone / Nobody / My contacts).
  function privacyValLabel(v) {
    if (v === "nobody") return "Nobody";
    if (v === "contacts") return "My contacts";
    if (v === "same") return "Same as last seen";
    return "Everyone";
  }
  function markOnline() {
    if (!fb || !currentUser) return;
    fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { online: true, lastSeen: fb.serverTimestamp() }, { merge: true }).catch(function () {});
  }
  function markOfflineUid(uid) {
    if (!fb || !uid) return;
    fb.setDoc(fb.doc(fb.db, "users", uid), { online: false }, { merge: true }).catch(function () {});
  }
  function startPresence() {
    markOnline();
    if (presenceTimer) clearInterval(presenceTimer);
    presenceTimer = setInterval(function () {
      if (currentUser && !document.hidden) markOnline();
    }, 30000);
    if (!presencePagehideBound) { window.addEventListener("pagehide", onPresencePagehide); presencePagehideBound = true; }
  }
  function stopPresence() {
    if (presenceTimer) { clearInterval(presenceTimer); presenceTimer = null; }
  }

  /* FCM token bridge: the Android shell injects window.__trexibookFcmToken
     (and fires a 'trexibook-fcm-token' event) when Firebase Messaging gives
     it a token. Save it on the user's own profile doc so the Cloud Function
     can push to this device. Firestore rules allow a user to update only
     their own doc. */
  function saveFcmToken() {
    var t = window.__trexibookFcmToken;
    if (!t || !currentUser || !fb) return;
    fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { fcmToken: t }, { merge: true }).catch(function () {});
  }
  window.addEventListener("trexibook-fcm-token", saveFcmToken);

  /* ---------- Unique usernames (?v=19) ----------
     A username is lowercase, 3-20 chars, starts with a letter, letters /
     digits / dot / underscore only, no "..", no trailing dot/underscore.
     Uniqueness lives in the `usernames` collection: doc ID is the name,
     first creator wins (rules allow create only, never update). */
  function validUsername(name) {
    if (!name || name.length < 3 || name.length > 20) return false;
    if (!/^[a-z][a-z0-9._]*$/.test(name)) return false;
    if (name.indexOf("..") !== -1) return false;
    if (/[._]$/.test(name)) return false;
    return true;
  }

  /* ---------- Phone numbers (?v=24) ----------
     Bangladesh mobile numbers, normalized to E.164 (+8801XXXXXXXXX).
     The number is an identifier for password login only — NOT phone
     auth, no SMS OTP. Login resolves username / email / phone to the
     account email first, then signs in with email+password as before. */
  function normalizePhone(raw) {
    var d = (raw || "").replace(/[\s\-()]/g, "");
    if (d.indexOf("+880") === 0) d = d.slice(4);
    else if (d.indexOf("880") === 0) d = d.slice(3);
    if (!/^01[3-9][0-9]{8}$/.test(d)) return null;
    return "+880" + d.slice(1);
  }
  var LOGIN_NOT_FOUND = "No account with this username / email / number.";
  function loginNotFound() { var e = new Error(LOGIN_NOT_FOUND); e.isLoginNotFound = true; return e; }
  // Resolve a login identifier to the account email. "@" => email as-is;
  // phone-like => phones index; anything else => usernames index.
  // The index lookups are single-document GETs that work logged out
  // (rules allow get, never list); a missing entry means no account.
  function resolveLoginEmail(identifier) {
    var id = (identifier || "").trim();
    if (id.indexOf("@") !== -1) return Promise.resolve(id);
    var phone = normalizePhone(id);
    if (phone) {
      return fb.getDoc(fb.doc(fb.db, "phones", phone)).then(function (d) {
        if (!d.exists() || !d.data().email) throw loginNotFound();
        return d.data().email;
      });
    }
    var uname = id.toLowerCase();
    return fb.getDoc(fb.doc(fb.db, "usernames", uname)).then(function (d) {
      if (!d.exists() || !d.data().email) throw loginNotFound();
      return d.data().email;
    });
  }
  function updateUsernameUI() {
    var u = currentUser && usersByUid[currentUser.uid];
    var name = u && u.username;
    if ($("usernameCurrent")) $("usernameCurrent").textContent = !usersLoaded ? "Loading…" : (name ? ("@" + name) : "No username yet — others can't find you without one.");
    // Show the banner only once profiles have loaded: before the first
    // users snapshot the cache is empty, so a fresh launch used to flash
    // the banner for users who already have a username.
    $("usernameBanner").classList.toggle("hidden", !(usersLoaded && !name));
    // (?v=32, Defect C) Never show a stale "Username saved" confirmation:
    // the banner message belongs to the CURRENT username state only.
    if (!name && $("bannerUsernameMsg")) $("bannerUsernameMsg").textContent = "";
  }
  // (?v=34, queue #58) Self-heal for accounts whose signup profile
  // never landed (half-written profile — indexes exist, users doc has
  // no username): if the user logged in WITH their username and the
  // profile has none, verify the usernames index doc belongs to this
  // uid and attach it. Runs once per sign-in; a failed check clears
  // the remembered name so it never loops.
  function healMissingUsername() {
    if (!fb || !currentUser || !loginUsername || usernameHealTried) return;
    var my = usersByUid[currentUser.uid];
    if (my && my.username) { loginUsername = ""; return; }
    usernameHealTried = true;
    fb.getDoc(fb.doc(fb.db, "usernames", loginUsername)).then(function (d) {
      if (!d.exists() || d.data().uid !== currentUser.uid) { loginUsername = ""; return; }
      return fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { username: loginUsername }, { merge: true }).then(function () {
        if (usersByUid[currentUser.uid]) usersByUid[currentUser.uid].username = loginUsername;
        loginUsername = "";
        updateUsernameUI();
        renderAccountSection();
      });
    }).catch(function () {});
  }
  function claimUsername(raw, msgEl) {
    var clean = (raw || "").trim().toLowerCase();
    if (!fb || !currentUser) return;
    if (!validUsername(clean)) {
      msgEl.textContent = "Username must be 3–20 characters, start with a letter, and use only letters, numbers, dot or underscore.";
      return;
    }
    var oldName = (usersByUid[currentUser.uid] && usersByUid[currentUser.uid].username) || "";
    if (clean === oldName) { msgEl.textContent = "This is already your username."; return; }
    msgEl.textContent = "Checking…";
    fb.getDoc(fb.doc(fb.db, "usernames", clean)).then(function (d) {
      if (d.exists() && d.data().uid !== currentUser.uid) {
        msgEl.textContent = "That username is taken — try another.";
        return;
      }
      var jobs = [];
      if (!d.exists()) jobs.push(fb.setDoc(fb.doc(fb.db, "usernames", clean), { uid: currentUser.uid, email: currentUser.email }));
      if (oldName && oldName !== clean) jobs.push(fb.deleteDoc(fb.doc(fb.db, "usernames", oldName)));
      jobs.push(fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { username: clean }, { merge: true }));
      return Promise.all(jobs).then(function () {
        if (usersByUid[currentUser.uid]) usersByUid[currentUser.uid].username = clean;
        msgEl.textContent = "Username saved: @" + clean;
        updateUsernameUI();
        renderAccountSection();
        renderFindResults();
        renderAdminList();
      });
    }).catch(function (e) {
      msgEl.textContent = (e && e.code === "permission-denied") ? "That username is taken — try another." : "Could not save — check your connection and try again.";
    });
  }

  /* ---------- Phone number (?v=24) ----------
     Add or change the phone number in Settings. Same normalize +
     uniqueness + first-creator-wins index as sign-up; changing it
     releases the old index doc so the number can be used again. The
     number lives in privateContacts (owner+admin only), never on the
     public users doc — and the old number moves into phoneHistory
     with its date, so the admin still sees every number used. */
  function savePhone(raw, msgEl) {
    var phone = normalizePhone(raw);
    if (!fb || !currentUser) return;
    if (!phone) { msgEl.textContent = "Enter a valid phone number — 01XXXXXXXXX."; return; }
    var my = me();
    var oldPhone = (myContacts && myContacts.phone) || (my && my.phone) || "";
    if (phone === oldPhone) { msgEl.textContent = "This is already your phone number."; return; }
    msgEl.textContent = "Checking…";
    fb.getDoc(fb.doc(fb.db, "phones", phone)).then(function (d) {
      if (d.exists() && d.data().uid !== currentUser.uid) {
        msgEl.textContent = "This number is already in use.";
        return;
      }
      var jobs = [];
      if (!d.exists()) jobs.push(fb.setDoc(fb.doc(fb.db, "phones", phone), { uid: currentUser.uid, email: currentUser.email }));
      if (oldPhone && oldPhone !== phone) jobs.push(fb.deleteDoc(fb.doc(fb.db, "phones", oldPhone)));
      var contactPatch = { phone: phone, email: currentUser.email };
      if (oldPhone && oldPhone !== phone) contactPatch.phoneHistory = fb.arrayUnion({ number: oldPhone, changedAt: fb.serverTimestamp() });
      jobs.push(fb.setDoc(fb.doc(fb.db, "privateContacts", currentUser.uid), contactPatch, { merge: true }));
      return Promise.all(jobs).then(function () {
        if (!myContacts) myContacts = {};
        myContacts.phone = phone;
        if (oldPhone && oldPhone !== phone) {
          myContacts.phoneHistory = myContacts.phoneHistory || [];
          myContacts.phoneHistory.push({ number: oldPhone, changedAt: new Date() });
        }
        if (usersByUid[currentUser.uid]) usersByUid[currentUser.uid].phone = phone;
        msgEl.textContent = "Phone number saved: " + phone;
        renderAccountSection();
      });
    }).catch(function (e) {
      msgEl.textContent = (e && e.code === "permission-denied") ? "This number is already in use." : "Could not save — check your connection and try again.";
    });
  }
  /* ---------- Change password (?v=24) ----------
     Old password + new password (min 6) + confirm. The old password
     is verified with re-authentication first — a wrong old password
     stops here, nothing changes. If Firebase demands a recent login,
     the same "log out, log back in" message as account deletion.
     Passwords are never shown or stored. The form lives ONLY in the
     Account sheet now (the old standalone Settings inputs were
     removed in ?v=24) — inputs are cleared relative to the message
     element passed in, never by static id. */
  function changePassword(oldPw, newPw, confirmPw, msgEl) {
    if (!fb || !currentUser) return;
    if (!oldPw || !newPw || !confirmPw) { msgEl.textContent = "Enter your current and new password."; return; }
    if (newPw.length < 6) { msgEl.textContent = "New password must be at least 6 characters."; return; }
    if (newPw !== confirmPw) { msgEl.textContent = "New passwords don't match."; return; }
    if (newPw === oldPw) { msgEl.textContent = "New password must be different."; return; }
    msgEl.textContent = "Changing…";
    fb.reauth(currentUser, fb.emailCred(currentUser.email, oldPw)).then(function () {
      return fb.updatePassword(currentUser, newPw);
    }).then(function () {
      msgEl.textContent = "Password changed.";
      // Clear the form this message belongs to (the Account sheet).
      var box = msgEl && msgEl.parentNode;
      if (box) [".acct-pw-old", ".acct-pw-new", ".acct-pw-confirm"].forEach(function (sel) {
        var i = box.querySelector(sel); if (i) i.value = "";
      });
    }).catch(function (e) {
      var code = e && e.code;
      if (code === "auth/wrong-password" || code === "auth/invalid-credential") msgEl.textContent = "Wrong current password.";
      else if (code === "auth/requires-recent-login") msgEl.textContent = "Please log out, log back in, then try again.";
      else if (code === "auth/too-many-requests") msgEl.textContent = "Too many attempts — try again later.";
      else msgEl.textContent = "Could not change password — check your connection and try again.";
    });
  }

  /* ---------- Account section (?v=24) ----------
     Settings → Account: Add account (switcher), Password, Email
     address, Username, Change phone number, Log out. The
     change-password / change-username / change-phone flows live ONLY
     here now — their old standalone Settings rows were removed so
     no control appears twice. The sheet is one reusable bottom
     sheet (same pattern as the privacy chooser); its body is built
     per flow and wired by delegation, so no dynamic ids are used.
     Passwords are never stored: the switcher keeps only email +
     display name on this device (localStorage, max 5), and every
     switch still asks for the password. */
  var SAVED_ACCOUNTS_KEY = "trexibook-accounts";
  var SAVED_SESSIONS_KEY = "trexibook-sessions"; // (?v=34) per-account SDK session snapshots {uid: {email, name, key, value, savedAt}}
  var SWITCHING_FLAG_KEY = "trexibook-switching"; // (?v=34) uid being switched to (sessionStorage); cleared once restored
  function getSavedAccounts() {
    try { var l = JSON.parse(localStorage.getItem(SAVED_ACCOUNTS_KEY) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function saveSavedAccounts(list) {
    try { localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(list.slice(0, 5))); } catch (e) {}
  }
  function recordSavedAccount(email, name, uid) {
    if (!email) return;
    var list = getSavedAccounts().filter(function (a) { return (a.email || "").toLowerCase() !== email.toLowerCase(); });
    list.unshift({ email: email, name: name || email.split("@")[0], uid: uid || "" });
    saveSavedAccounts(list);
  }
  // (?v=34) Password-free account switching: the Firebase JS SDK keeps
  // the signed-in session (refresh token) in its own persistence key —
  // localStorage "firebase:authUser:<apiKey>:[DEFAULT]" (browserLocal
  // persistence; the same key in sessionStorage for SESSION persistence).
  // We snapshot that value per account and restore it on switch, then
  // reload so the SDK restores the session. No password is ever stored
  // anywhere — the snapshot IS the SDK's own stored session.
  function authPersistKey() {
    var cfg = window.TREXIBOOK_FIREBASE_CONFIG || {};
    if (cfg.apiKey) return "firebase:authUser:" + cfg.apiKey + ":[DEFAULT]";
    return null;
  }
  function findPersistedAuth() {
    // Returns {store, key, value} for the SDK's persisted session, if any.
    var key = authPersistKey();
    var stores = [{ name: "local", store: function () { return localStorage; } },
                  { name: "session", store: function () { return sessionStorage; } }];
    var i, s, v;
    function read(st, k) { try { return st.getItem(k); } catch (e) { return null; } }
    if (key) {
      for (i = 0; i < stores.length; i++) {
        v = read(stores[i].store(), key);
        if (v) return { store: stores[i].name, key: key, value: v };
      }
    }
    // Fallback: scan for any firebase:authUser: key (SDK format guard).
    for (i = 0; i < stores.length; i++) {
      try {
        var st = stores[i].store();
        for (var j = 0; j < st.length; j++) {
          var k = st.key(j);
          if (k && k.indexOf("firebase:authUser:") === 0) {
            v = st.getItem(k);
            if (v) return { store: stores[i].name, key: k, value: v };
          }
        }
      } catch (e) {}
    }
    return null;
  }
  function getSavedSessions() {
    try { var m = JSON.parse(localStorage.getItem(SAVED_SESSIONS_KEY) || "{}"); return (m && typeof m === "object") ? m : {}; } catch (e) { return {}; }
  }
  function saveSavedSessions(map) {
    try { localStorage.setItem(SAVED_SESSIONS_KEY, JSON.stringify(map || {})); } catch (e) {}
  }
  function snapshotSession() {
    // Save the CURRENT signed-in session so it can be switched back to
    // later without a password. Prunes snapshots for accounts no longer
    // in the saved list (max 5 accounts either way).
    if (!currentUser) return;
    var found = findPersistedAuth();
    var map = getSavedSessions();
    var keep = {};
    getSavedAccounts().forEach(function (a) {
      if (a.uid) keep[a.uid] = true;
      else if (a.email) keep["email:" + a.email.toLowerCase()] = true;
    });
    Object.keys(map).forEach(function (k) {
      if (!keep[k] && !keep["email:" + ((map[k] && map[k].email) || "").toLowerCase()]) delete map[k];
    });
    if (found && found.value) {
      map[currentUser.uid] = { email: currentUser.email || "", name: currentUser.displayName || "", key: found.key, value: found.value, savedAt: Date.now() };
    }
    saveSavedSessions(map);
  }
  function sessionForAccount(a) {
    // Find a saved session snapshot for a saved-accounts entry (by uid,
    // else by email — older entries have no uid).
    var map = getSavedSessions();
    if (a.uid && map[a.uid]) return { uid: a.uid, snap: map[a.uid] };
    var em = (a.email || "").toLowerCase();
    var k;
    for (k in map) {
      if (map[k] && (map[k].email || "").toLowerCase() === em) return { uid: k, snap: map[k] };
    }
    return null;
  }
  function clearSavedSession(uid, email, removeEntry) {
    // Drop a saved session snapshot. With removeEntry, the saved-accounts
    // entry goes too (explicit logout: next time needs a password login).
    // Without it (stale snapshot after a failed switch), the entry stays
    // so the next tap falls back to the pre-filled login screen.
    var map = getSavedSessions();
    if (uid && map[uid]) delete map[uid];
    var em = (email || "").toLowerCase();
    Object.keys(map).forEach(function (k) { if (((map[k] && map[k].email) || "").toLowerCase() === em) delete map[k]; });
    saveSavedSessions(map);
    if (removeEntry) {
      var list = getSavedAccounts().filter(function (a) {
        return (uid ? a.uid !== uid : true) && (a.email || "").toLowerCase() !== em;
      });
      saveSavedAccounts(list);
    }
  }
  function openAccountSheet(title, bodyHtml) {
    $("accountSheetTitle").textContent = title;
    $("accountSheetBody").innerHTML = bodyHtml;
    $("accountSheetBackdrop").classList.remove("hidden");
    $("accountSheet").classList.remove("hidden");
  }
  function closeAccountSheet() {
    $("accountSheetBackdrop").classList.add("hidden");
    $("accountSheet").classList.add("hidden");
    $("accountSheetBody").innerHTML = "";
  }
  function openAccountSwitcher() {
    var mine = currentUser && currentUser.email ? currentUser.email.toLowerCase() : "";
    var others = getSavedAccounts().filter(function (a) { return (a.email || "").toLowerCase() !== mine; });
    var body = others.length
      ? others.map(function (a) {
          return '<button type="button" class="sheet-btn acct-switch" data-email="' + esc(a.email) + '">' +
            esc(a.name || a.email) + '<span class="muted" style="display:block;font-size:13px;font-weight:400">' + esc(a.email) + '</span></button>';
        }).join("")
      : '<p class="muted">No other accounts on this device yet.</p>';
    body += '<button type="button" class="sheet-btn acct-new">' + ICO.userPlus + ' Use another account</button>';
    openAccountSheet("Add account", body);
  }
  function switchToAccount(email) {
    if (!fb || !email) return;
    var entry = null;
    getSavedAccounts().forEach(function (a) { if ((a.email || "").toLowerCase() === email.toLowerCase()) entry = a; });
    var found = entry ? sessionForAccount(entry) : null;
    closeAccountSheet();
    if (found && found.snap && found.snap.value) {
      // (?v=34) Password-free switch: snapshot the current session
      // first (so we can come back to it), restore the target's
      // snapshot into the SDK's persistence key, and reload — the SDK
      // restores the session on boot. No password, no login screen.
      snapshotSession();
      var key = found.snap.key || authPersistKey();
      try {
        if (key) {
          localStorage.setItem(key, found.snap.value);
          try { sessionStorage.removeItem(key); } catch (e) {}
        }
        try { sessionStorage.setItem(SWITCHING_FLAG_KEY, found.uid); } catch (e) {}
      } catch (e) {}
      location.reload();
      return;
    }
    // No saved session for this account (logged out before, or the
    // session expired): fall back to the old flow — sign out and
    // pre-fill the login screen with this email.
    fb.signOutFn(fb.auth).then(function () {
      $("authEmail").value = email;
      $("authPassword").value = "";
      setAuthError("");
      var pw = $("authPassword"); if (pw) pw.focus();
    });
  }
  function useAnotherAccount() {
    if (!fb) return;
    closeAccountSheet();
    fb.signOutFn(fb.auth).then(function () {
      $("authEmail").value = "";
      $("authPassword").value = "";
      setAuthError("");
      var em = $("authEmail"); if (em) em.focus();
    });
  }
  function doLogout() {
    // (?v=34) Logging out clears this account's saved session AND its
    // saved-accounts entry: next time it needs a password login again.
    if (currentUser) clearSavedSession(currentUser.uid, currentUser.email, true);
    if (fb) fb.signOutFn(fb.auth);
  }
  function renderAccountSection() {
    if (!currentUser) return;
    var my = me() || {};
    $("accountEmailVal").textContent = currentUser.email || "—";
    $("accountUsernameVal").textContent = !usersLoaded ? "Loading…" : (my.username ? "@" + my.username : "No username yet");
    var phone = (myContacts && myContacts.phone) || my.phone || "";
    $("accountPhoneVal").textContent = phone || "No phone number yet";
    // (?v=24, queue #18) App lock status on this device.
    $("accountLockVal").textContent = getStoredPin() ? "On" : "Off";
  }
  function openChangePasswordSheet() {
    openAccountSheet("Change password",
      '<label class="muted">Current password</label>' +
      '<input type="password" class="acct-pw-old" placeholder="Current password" autocomplete="current-password" style="width:100%;margin:4px 0 8px">' +
      '<label class="muted">New password</label>' +
      '<input type="password" class="acct-pw-new" placeholder="New password (min 6 characters)" autocomplete="new-password" style="width:100%;margin:4px 0 8px">' +
      '<label class="muted">Confirm new password</label>' +
      '<input type="password" class="acct-pw-confirm" placeholder="Confirm new password" autocomplete="new-password" style="width:100%;margin:4px 0 8px">' +
      '<p class="form-error acct-pw-msg"></p>' +
      '<div class="row"><button type="button" class="btn acct-pw-save">Change password</button></div>');
    var f = $("accountSheetBody").querySelector(".acct-pw-old"); if (f) f.focus();
  }
  function openChangeUsernameSheet() {
    var my = me() || {};
    openAccountSheet("Change username",
      '<p class="muted">Current: ' + esc(my.username ? "@" + my.username : "No username yet") + '</p>' +
      '<input type="text" class="acct-user-input" placeholder="New username" autocomplete="off" style="width:100%;margin:4px 0 8px" value="' + esc(my.username || "") + '">' +
      '<p class="form-error acct-user-msg"></p>' +
      '<div class="row"><button type="button" class="btn acct-user-save">Save username</button></div>');
    var f = $("accountSheetBody").querySelector(".acct-user-input"); if (f) { f.focus(); f.select(); }
  }
  function openChangePhoneSheet() {
    var phone = (myContacts && myContacts.phone) || (me() && me().phone) || "";
    openAccountSheet("Change phone number",
      '<p class="muted">Current: ' + esc(phone || "No phone number yet") + '</p>' +
      '<input type="tel" class="acct-phone-input" placeholder="01XXXXXXXXX" autocomplete="tel" style="width:100%;margin:4px 0 8px" value="' + esc(phone) + '">' +
      '<p class="form-error acct-phone-msg"></p>' +
      '<div class="row"><button type="button" class="btn acct-phone-save">Save phone</button></div>');
    var f = $("accountSheetBody").querySelector(".acct-phone-input"); if (f) { f.focus(); f.select(); }
  }
  function openChangeEmailSheet() {
    openAccountSheet("Email address",
      '<p class="muted">Current: ' + esc(currentUser ? currentUser.email : "") + '</p>' +
      '<label class="muted">New email address</label>' +
      '<input type="email" class="acct-email-input" placeholder="new@example.com" autocomplete="email" style="width:100%;margin:4px 0 8px">' +
      '<label class="muted">Current password</label>' +
      '<input type="password" class="acct-email-pw" placeholder="Current password" autocomplete="current-password" style="width:100%;margin:4px 0 8px">' +
      '<p class="form-error acct-email-msg"></p>' +
      '<div class="row"><button type="button" class="btn acct-email-save">Save email</button></div>');
    var f = $("accountSheetBody").querySelector(".acct-email-input"); if (f) f.focus();
  }

  /* ---------- Change email (?v=24) ----------
     Re-authenticate with the current password, then updateEmail,
     send a verification email to the NEW address, and move every
     index doc that carries the email. The index rules allow NO
     update (false), so each index is deleted and re-created with
     the new email — delete + create are both owner-allowed. The
     ID token is force-refreshed after updateEmail so the create
     rules (email == token email) see the new email. Messaging is
     NOT blocked on verification (separate open question). */
  function changeEmail(newEmailRaw, currentPw, msgEl) {
    if (!fb || !currentUser) return;
    var newEmail = (newEmailRaw || "").trim();
    var oldEmail = currentUser.email || "";
    if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(newEmail)) { msgEl.textContent = "Enter a valid email address."; return; }
    if (newEmail.toLowerCase() === oldEmail.toLowerCase()) { msgEl.textContent = "This is already your email address."; return; }
    if (!currentPw) { msgEl.textContent = "Enter your current password."; return; }
    msgEl.textContent = "Saving…";
    fb.reauth(currentUser, fb.emailCred(oldEmail, currentPw)).then(function () {
      return fb.updateEmail(currentUser, newEmail);
    }).then(function () {
      return currentUser.getIdToken(true);
    }).then(function () {
      return fb.sendEmailVerification(currentUser);
    }).then(function () {
      var my = me() || {};
      var jobs = [];
      var oldLower = oldEmail.toLowerCase(), newLower = newEmail.toLowerCase();
      var username = my.username || "";
      var phone = (myContacts && myContacts.phone) || my.phone || "";
      // emails/{old} -> emails/{new}
      jobs.push(fb.getDoc(fb.doc(fb.db, "emails", oldLower)).then(function (d) {
        if (d.exists()) return fb.deleteDoc(fb.doc(fb.db, "emails", oldLower));
      }).then(function () {
        return fb.setDoc(fb.doc(fb.db, "emails", newLower), { uid: currentUser.uid, email: newEmail });
      }));
      // usernames/{name}: same doc id, new email field (delete + create).
      if (username) {
        jobs.push(fb.getDoc(fb.doc(fb.db, "usernames", username)).then(function (d) {
          if (d.exists()) return fb.deleteDoc(fb.doc(fb.db, "usernames", username));
        }).then(function () {
          return fb.setDoc(fb.doc(fb.db, "usernames", username), { uid: currentUser.uid, email: newEmail });
        }));
      }
      // phones/{number}: same doc id, new email field (delete + create).
      if (phone) {
        jobs.push(fb.getDoc(fb.doc(fb.db, "phones", phone)).then(function (d) {
          if (d.exists()) return fb.deleteDoc(fb.doc(fb.db, "phones", phone));
        }).then(function () {
          return fb.setDoc(fb.doc(fb.db, "phones", phone), { uid: currentUser.uid, email: newEmail });
        }));
      }
      jobs.push(fb.setDoc(fb.doc(fb.db, "privateContacts", currentUser.uid), { email: newEmail }, { merge: true }));
      return Promise.all(jobs);
    }).then(function () {
      if (myContacts) myContacts.email = newEmail;
      if ($("profileEmail")) $("profileEmail").textContent = newEmail;
      renderAccountSection();
      // The saved-accounts list on this device held the old email —
      // replace it so the switcher never offers a dead address.
      var list = getSavedAccounts().filter(function (a) { return (a.email || "").toLowerCase() !== oldEmail.toLowerCase(); });
      list.unshift({ email: newEmail, name: (me() && me().displayName) || newEmail.split("@")[0] });
      saveSavedAccounts(list);
      var box = msgEl.parentNode;
      if (box) {
        var ei = box.querySelector(".acct-email-input"); if (ei) ei.value = "";
        var pi = box.querySelector(".acct-email-pw"); if (pi) pi.value = "";
      }
      msgEl.textContent = "Verification email sent to " + newEmail + ".";
    }).catch(function (e) {
      var code = e && e.code;
      if (code === "auth/wrong-password" || code === "auth/invalid-credential") msgEl.textContent = "Wrong password.";
      else if (code === "auth/email-already-in-use") msgEl.textContent = "This email is already in use.";
      else if (code === "auth/invalid-email") msgEl.textContent = "Enter a valid email address.";
      else if (code === "auth/requires-recent-login") msgEl.textContent = "Please log out, log back in, then try again.";
      else if (code === "auth/too-many-requests") msgEl.textContent = "Too many attempts — try again later.";
      else msgEl.textContent = "Could not change email — check your connection and try again.";
    });
  }

  /* ---------- Bio (?v=24) ----------
     A short public line on the profile (max 150 characters), shown
     in Find results and to the admin. Lives on the users doc like
     display name / username — owner-only write (the users update
     rule already allows it; no rules change needed). */
  function updateBioUI() {
    var el = $("bioInput");
    if (!el) return;
    var my = me();
    // Never clobber what the user is typing when a profile snapshot lands.
    if (document.activeElement !== el) el.value = (my && my.bio) || "";
    $("bioCount").textContent = String(el.value.length) + "/150";
  }
  function saveBio(raw, msgEl) {
    var bio = (raw || "").trim();
    if (!fb || !currentUser) return;
    if (bio.length > 150) { msgEl.textContent = "Bio must be 150 characters or fewer."; return; }
    fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { bio: bio }, { merge: true }).then(function () {
      if (usersByUid[currentUser.uid]) usersByUid[currentUser.uid].bio = bio;
      msgEl.textContent = bio ? "Bio saved." : "Bio removed.";
      updateBioUI();
      renderFindResults();
    }).catch(function () { msgEl.textContent = "Could not save — check your connection and try again."; });
  }

  /* ---------- Version line (?v=24) ----------
     "App <apk> • Web v<web>". The APK appends its version as ?apk=
     when it loads the site; in a browser the param is absent and
     only the web version shows. The web version is read from this
     script's own ?v= cache-buster, so it follows every release
     without a second place to update. */
  function renderVersionLine() {
    var el = $("versionLine");
    if (!el) return;
    var webV = "";
    try {
      var s = document.querySelector('script[src*="app.js?v="]');
      var m = s && s.src.match(/app\.js\?v=(\d+)/);
      if (m) webV = m[1];
    } catch (e) {}
    var apk = "";
    try { apk = new URLSearchParams(window.location.search).get("apk") || ""; } catch (e) {}
    el.textContent = (apk ? "App " + apk + " • " : "") + (webV ? "Web v" + webV : "Web");
  }

  /* ---------- "Update available" self-check (?v=34) ----------
     The APK loads the Pages URL once and Android may resume a cached
     old copy, so fixes can sit live on the web while the phone still
     runs an older build. On Dictionary load and on Messaging open
     (once per session) fetch the live index with a cache-buster and
     compare its ?v with this page's own ?v (same selector as
     renderVersionLine). If live is newer, show a small dismissible
     banner above the chat list; Reload does location.reload(). NEVER
     auto-reloads (he could be mid-chat); silent when up to date or
     offline; no version numbers are shown to him. */
  var updateCheckDone = false;
  function checkForUpdate() {
    if (updateCheckDone) return;
    updateCheckDone = true;
    var mine = 0;
    try {
      var sc = document.querySelector('script[src*="app.js?v="]');
      var mm = sc && sc.src.match(/app\.js\?v=(\d+)/);
      if (mm) mine = parseInt(mm[1], 10);
    } catch (e) {}
    if (!mine) return;
    fetch(location.pathname + "?livecheck=" + Date.now(), { cache: "no-store" }).then(function (res) {
      if (!res.ok) return null;
      return res.text();
    }).then(function (html) {
      if (!html) return;
      var m = html.match(/app\.js\?v=(\d+)/);
      if (m && parseInt(m[1], 10) > mine) {
        var b = $("updateBanner");
        if (b) b.classList.remove("hidden");
      }
    }).catch(function () { /* offline — stay silent */ });
  }

  /* ---------- Polls (?v=24) ----------
     A message with poll: {question, options: [{text, votes: [uids]}]}.
     Anyone in the chat can vote: tap an option to vote, tap another
     to move the vote, tap the same one again to remove it — one vote
     per user. Voting updates ONLY the poll field (see the staged
     rules change); question and option texts can never change after
     the poll is sent. No reactions on polls; delete works as usual. */
  // (?v=24, queue #16) Contact cards: a shared contact renders as a
  // card (name + @username only — never email/phone). Tapping it opens
  // a 1:1 chat with that person.
  function contactDisplay(c) {
    if (!c) return "Contact";
    return c.displayName || (c.username ? "@" + c.username : "Contact");
  }
  function contactHtml(m) {
    var c = m.contact || {};
    var init = (c.displayName || c.username || "?").trim().charAt(0).toUpperCase() || "?";
    return '<div class="contact-card" role="button" data-contact-uid="' + esc(c.uid || "") + '" data-contact-name="' + esc(c.displayName || "") + '">' +
      '<span class="avatar">' + esc(init) + '</span>' +
      '<span class="contact-text"><span class="contact-name">' + esc(c.displayName || c.username || "Contact") + '</span>' +
      (c.username ? '<span class="contact-user">@' + esc(c.username) + '</span>' : "") +
      '<span class="contact-tap">Tap to chat</span></span></div>';
  }
  function pollHtml(m, id) {
    var p = m.poll;
    var total = 0;
    p.options.forEach(function (o) { total += (o.votes || []).length; });
    var rows = p.options.map(function (o, i) {
      var v = o.votes || [];
      var n = v.length;
      var pct = total ? Math.round(n * 100 / total) : 0;
      var mine = v.indexOf(currentUser.uid) !== -1;
      return '<button type="button" class="poll-opt' + (mine ? ' mine' : '') + '" data-poll-msg="' + esc(id) + '" data-poll-vote="' + i + '">' +
        '<span class="poll-bar" style="width:' + pct + '%"></span>' +
        '<span class="poll-text">' + esc(o.text) + '</span>' +
        '<span class="poll-count">' + n + (total ? ' · ' + pct + '%' : '') + '</span></button>';
    }).join("");
    return '<div class="poll"><div class="poll-q">' + ICO.chart + ' ' + esc(p.question) + '</div>' + rows +
      '<div class="poll-total">' + total + (total === 1 ? ' vote' : ' votes') + ' · tap to vote</div></div>';
  }
  function votePoll(msgId, optIdx) {
    if (!fb || !activeChat || !currentUser) return;
    var item = null;
    chatMsgs.forEach(function (it) { if (it.id === msgId) item = it; });
    if (!item || !item.data.poll) return;
    var poll = JSON.parse(JSON.stringify(item.data.poll));
    var myUid = currentUser.uid;
    poll.options.forEach(function (o, i) {
      var v = o.votes || [];
      var at = v.indexOf(myUid);
      if (i === optIdx) { if (at === -1) v.push(myUid); else v.splice(at, 1); }
      else if (at !== -1) v.splice(at, 1);
      o.votes = v;
    });
    var coll = activeChat.kind === "group" ? "groups" : "chats";
    fb.updateDoc(fb.doc(fb.db, coll, activeChat.id, "messages", msgId), { poll: poll })
      .catch(function () { showToast("Could not vote — try again."); });
  }
  function pollOptionInputs() { return Array.prototype.slice.call(document.querySelectorAll("#pollOptions .poll-opt-input")); }
  function refreshPollAddBtn() {
    var n = pollOptionInputs().length;
    $("pollAddOptionBtn").classList.toggle("hidden", n >= 5);
    Array.prototype.forEach.call(document.querySelectorAll("#pollOptions .poll-opt-del"), function (b) {
      b.classList.toggle("hidden", n <= 2);
    });
  }
  function addPollOption(value) {
    var row = document.createElement("div");
    row.className = "row";
    var input = document.createElement("input");
    input.type = "text"; input.className = "poll-opt-input";
    input.placeholder = "Option"; input.maxLength = 100; input.value = value || "";
    input.style.cssText = "flex:1;min-width:120px";
    var del = document.createElement("button");
    del.type = "button"; del.className = "btn small secondary poll-opt-del"; del.textContent = "×";
    del.setAttribute("aria-label", "Remove option");
    row.appendChild(input); row.appendChild(del);
    $("pollOptions").appendChild(row);
    refreshPollAddBtn();
  }
  function openPollSheet() {
    if (!activeChat || !currentUser) return;
    if (requestMode) { showToast("Send a request first."); return; }
    $("pollQuestion").value = "";
    $("pollMsg").textContent = "";
    $("pollOptions").innerHTML = "";
    addPollOption(""); addPollOption("");
    $("pollBackdrop").classList.remove("hidden");
    $("pollSheet").classList.remove("hidden");
    $("pollQuestion").focus();
  }
  function closePollSheet() {
    $("pollBackdrop").classList.add("hidden");
    $("pollSheet").classList.add("hidden");
  }
  function sendPoll() {
    if (!activeChat || !currentUser) return;
    var q = ($("pollQuestion").value || "").trim();
    var opts = pollOptionInputs().map(function (el) { return el.value.trim(); }).filter(function (t) { return t; });
    if (!q) { $("pollMsg").textContent = "Enter a question."; return; }
    if (opts.length < 2) { $("pollMsg").textContent = "Add at least 2 options."; return; }
    var poll = { question: q.slice(0, 200), options: opts.slice(0, 5).map(function (t) { return { text: t.slice(0, 100), votes: [] }; }) };
    closePollSheet();
    // A poll is never a reply.
    replyTo = null; hideReplyBar();
    sendMessage("", { poll: poll });
  }

  /* ---------- Chat nicknames (?v=24) ----------
     A name for a chat that only I see (chat list + chat header).
     Stored on MY users doc as nicknames: {chatId: "name"} — empty
     clears it. Find user still searches/shows real names. */
  function chatNickname(chatId) {
    var my = me();
    return (my && my.nicknames && my.nicknames[chatId]) || "";
  }
  function setNickname(chatId, name) {
    if (!fb || !currentUser || !chatId) return;
    var clean = (name || "").trim().slice(0, 40);
    var patch = {};
    if (clean) patch["nicknames." + chatId] = clean;
    else patch["nicknames." + chatId] = fb.deleteField();
    fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), patch).then(function () {
      var my = me();
      if (my) {
        if (!my.nicknames) my.nicknames = {};
        if (clean) my.nicknames[chatId] = clean; else delete my.nicknames[chatId];
      }
      renderChatList();
      if (activeChat && activeChat.id === chatId) $("chatTitle").textContent = clean || activeChat.title;
      showToast(clean ? "Nickname saved." : "Nickname removed.");
    }).catch(function () { showToast("Could not save nickname."); });
  }

  /* ---------- Message text size (?v=24) ----------
     Small / Medium / Large, stored in localStorage per device (like
     theme). Applied as data-font-size on the document root, before
     first paint by the inline head script. Default Medium. */
  function savedFontSize() {
    try { var f = localStorage.getItem("trexibook-font-size"); return (f === "small" || f === "large") ? f : "medium"; } catch (e) { return "medium"; }
  }
  function applyFontSize(size) {
    var s = (size === "small" || size === "large") ? size : "medium";
    try { localStorage.setItem("trexibook-font-size", s); } catch (e) {}
    document.documentElement.setAttribute("data-font-size", s);
    renderFontSizeUI();
  }
  function renderFontSizeUI() {
    var s = savedFontSize();
    $("fontSmallBtn").className = "btn small " + (s === "small" ? "" : "secondary");
    $("fontMediumBtn").className = "btn small " + (s === "medium" ? "" : "secondary");
    $("fontLargeBtn").className = "btn small " + (s === "large" ? "" : "secondary");
  }

  /* ---------- Gender (?v=24) ----------
     Male / Female, chosen at signup (required) and changeable in
     Settings. Only the user themself and the admin ever see it —
     never in Find results, the chat list or chat headers. Existing
     users have no gender field: Settings lets them set it, the admin
     sees "Not set". */
  var signupGender = ""; // "male" | "female", chosen on the auth form
  function genderLabel(g) { return g === "male" ? "Male" : (g === "female" ? "Female" : "Not set"); }
  function renderGenderUI() {
    var my = me() || {};
    var g = my.gender || "";
    $("genderMaleBtn").className = "btn small " + (g === "male" ? "" : "secondary");
    $("genderFemaleBtn").className = "btn small " + (g === "female" ? "" : "secondary");
    $("authGenderMaleBtn").className = "btn small " + (signupGender === "male" ? "" : "secondary");
    $("authGenderFemaleBtn").className = "btn small " + (signupGender === "female" ? "" : "secondary");
  }
  function saveGender(g, msgEl) {
    if (!fb || !currentUser) return;
    if (g !== "male" && g !== "female") return;
    fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { gender: g }, { merge: true }).then(function () {
      if (usersByUid[currentUser.uid]) usersByUid[currentUser.uid].gender = g;
      if (msgEl) msgEl.textContent = "Gender saved: " + genderLabel(g) + ".";
      renderGenderUI();
    }).catch(function () { if (msgEl) msgEl.textContent = "Could not save — check your connection and try again."; });
  }

  function onAuthChanged(user) {
    var prevUid = currentUser && currentUser.uid;
    currentUser = user;
    if (!user) {
      loginUsername = ""; usernameHealTried = false; // (?v=34, queue #58) fresh heal state per sign-in
      // (?v=34) A password-free switch that did not restore (stale /
      // revoked refresh token): drop that snapshot so the next tap
      // falls back to the pre-filled login screen instead of looping.
      try {
        var sw = sessionStorage.getItem(SWITCHING_FLAG_KEY);
        if (sw) {
          sessionStorage.removeItem(SWITCHING_FLAG_KEY);
          clearSavedSession(sw, "", false);
        }
      } catch (e) {}
      stopPresence();
      markOfflineUid(prevUid);
      stopSubListeners();
      stopIncomingCallListener(); // (?v=24, queue #20) stop ringing
      if (callState) endCall(true); // silent: no system message on sign-out
      if (incomingCall) { incomingCall = null; $("incomingCallSheet").classList.add("hidden"); }
      $("authCard").classList.remove("hidden");
      showAuthPanel("login"); // (?v=25, queue #30) auth always opens on Login
      $("msgMain").classList.add("hidden");
      $("bannedCard").classList.add("hidden");
      $("annCard").classList.add("hidden");
      $("adminPhotoBox").classList.add("hidden");
      closeAllViews();
      $("headerUserName").textContent = "";
      $("headerAvatar").classList.add("hidden");
      updateMsgBar();
      return;
    }
    usernameHealTried = false; // (?v=34, queue #58) fresh heal attempt for this sign-in
    try { sessionStorage.removeItem(SWITCHING_FLAG_KEY); } catch (e) {} // (?v=34) password-free switch restored OK
    $("authCard").classList.add("hidden");
    $("msgMain").classList.remove("hidden");
    renderYouProfile();
    updateMsgBar();
    var name = displayNameOf(user);
    $("headerUserName").textContent = name;
    $("headerAvatar").textContent = initialOf(name);
    $("headerAvatar").classList.remove("hidden");
    if ($("settingsName")) $("settingsName").textContent = name;
    renderYouProfile();
    $("profileEmail").textContent = user.email;
    // (?v=24) Remember this account on the device for the Account
    // switcher — email + display name only, never the password.
    recordSavedAccount(user.email, user.displayName || name, user.uid);
    snapshotSession(); // (?v=34) save this session so it can be switched back to without a password
    $("settingsAdminBtn").classList.toggle("hidden", user.uid !== ADMIN_UID);
    $("adminPhotoBox").classList.toggle("hidden", user.uid !== ADMIN_UID);
    updateUsernameUI();
    startPresence();
    saveFcmToken();
    startSubListeners();
    loadUsers(); loadChatsAndGroups();
    startIncomingCallListener(); // (?v=24, queue #20) incoming calls ring anywhere in the app
    if (!$("msgView").classList.contains("hidden")) startMsgExtras();
    // (?v=24, queue #24) QR deep link ?u=<username>: open Find user
    // with that username pre-filled (results fill in once loadUsers
    // runs — the input stays prefilled meanwhile).
    if (pendingFindUsername) {
      var u = pendingFindUsername;
      pendingFindUsername = null;
      $("findUserInput").value = u;
      openFindView();
    }
  }

  function authAction(mode) {
    if (mode === "signup") {
      setSignupError("");
      // (?v=25, queue #30 fix) Checks follow the new top-to-bottom
      // field order: Email → Phone → Username → Display name
      // (optional) → Gender → Password.
      var email = $("signupEmail").value.trim();
      if (!email) { setSignupError("Enter your email."); return; }
      if (email.indexOf("@") === -1) { setSignupError("Enter a valid email."); return; }
      var phone = normalizePhone($("authPhone").value);
      if (!phone) { setSignupError("Enter a valid phone number — 01XXXXXXXXX."); return; }
      var username = $("authUsername").value.trim().toLowerCase();
      if (!username) { setSignupError("Choose a username."); return; }
      if (!validUsername(username)) { setSignupError("Username must be 3–20 characters, start with a letter, and use only letters, numbers, dot or underscore."); return; }
      var name = $("authName").value.trim();
      if (!signupGender) { setSignupError("Please select your gender"); return; }
      var password = $("signupPassword").value; // used only for this Firebase Auth call, never stored
      if (!password) { setSignupError("Enter a password."); return; }
      if (password.length < 6) { setSignupError("Password must be at least 6 characters."); return; }
      // Availability check first (rules also enforce first-come).
      Promise.all([
        fb.getDoc(fb.doc(fb.db, "usernames", username)),
        fb.getDoc(fb.doc(fb.db, "phones", phone))
      ]).then(function (results) {
        if (results[0].exists()) { setSignupError("That username is taken — try another."); return; }
        if (results[1].exists()) { setSignupError("This number is already in use."); return; }
        return fb.createUser(fb.auth, email, password).then(function (cred) {
          var u = cred.user;
          // (?v=34, queue #58) ROOT CAUSE of "username asked again
          // after login": the old code wrote the 5 profile/index docs
          // as 5 parallel setDocs with a blind retry. A transient
          // failure left a HALF-WRITTEN profile (indexes exist, users
          // doc missing — seen live on Nahid, Eliza Test and testlook01),
          // and the retry could never finish it: re-creating an
          // already-written index doc evaluates as UPDATE under the
          // rules (allow update: if false), so the retry always
          // rejected and the user was stranded signed in with no
          // profile. The writes themselves are fine (proven live with
          // a real user token: all 5 return 200). Fix: ONE atomic
          // write batch — all 5 docs land together or none do — so a
          // transient failure leaves NOTHING half-written and the
          // retry runs clean. updateProfile stays separate (Auth,
          // not Firestore) and runs first; if it fails the batch
          // still runs (the users doc carries the display name too).
          function signupBatch() {
            var b = fb.writeBatch(fb.db);
            // (?v=24) Email/phone never go on the public users doc — they
            // live in privateContacts/{uid} (owner+admin only). The index
            // docs (usernames/phones/emails) carry {uid, email} so login
            // and Find can resolve an identifier to the account email.
            // Profile doc: uid, displayName, photoURL, username, createdAt — NO password, NO email/phone.
            b.set(fb.doc(fb.db, "users", u.uid), {
              uid: u.uid, displayName: name || email.split("@")[0],
              photoURL: u.photoURL || "", username: username, gender: signupGender, createdAt: fb.serverTimestamp()
            });
            b.set(fb.doc(fb.db, "privateContacts", u.uid), { email: email, phone: phone });
            b.set(fb.doc(fb.db, "emails", email.toLowerCase()), { uid: u.uid, email: email });
            b.set(fb.doc(fb.db, "usernames", username), { uid: u.uid, email: email });
            b.set(fb.doc(fb.db, "phones", phone), { uid: u.uid, email: email });
            return b.commit();
          }
          // (?v=25, queue #30 fix) Do NOT auto-enter the app after
          // signup: once every profile/index doc is written, sign
          // out and return to the Login panel, pre-filled with the
          // new email, so the user logs in from there. If the batch
          // fails, the outer catch shows the error and nothing here
          // runs (no sign-out, no panel switch).
          var profileJob = name ? fb.updateProfile(u, { displayName: name }) : Promise.resolve();
          return profileJob.catch(function () {}).then(function () {
            return signupBatch().catch(function () { return signupBatch(); });
          }).then(function () {
            return fb.signOutFn(fb.auth);
          }).then(function () {
            $("authEmail").value = email;
            showAuthPanel("login");
            showToast("Account created — please log in.");
          });
        });
      }).catch(function (e) { var m = (e && e.message) || "Sign-up failed."; setSignupError(m); showToast(m); });
    } else {
      setAuthError("");
      var identifier = $("authEmail").value.trim();
      var password = $("authPassword").value; // used only for this Firebase Auth call, never stored
      if (!identifier || !password) { setAuthError("Enter your username, email or phone number and password."); return; }
      // (?v=34, queue #58) Remember a username used as the login
      // identifier: if the profile lost its username, the snapshot
      // heal re-attaches it (verified against the usernames index)
      // instead of asking for a username again.
      loginUsername = "";
      if (identifier.indexOf("@") === -1 && !normalizePhone(identifier)) loginUsername = identifier.toLowerCase();
      if (password.length < 6) { setAuthError("Password must be at least 6 characters."); return; }
      // Log in with username, email or phone: resolve to the account
      // email first, then sign in with email+password as before.
      // (?v=25, queue #30 fix) Remember me: ON = LOCAL persistence
      // (stay signed in); OFF = SESSION persistence. Set it BEFORE
      // sign-in so this login uses it.
      var remember = !$("rememberMeToggle") || $("rememberMeToggle").checked;
      var persist = remember ? fb.localPersist : fb.sessionPersist;
      fb.setPersistence(fb.auth, persist).then(function () {
        return resolveLoginEmail(identifier);
      }).then(function (email) {
        return fb.signIn(fb.auth, email, password);
      }).catch(function (e) {
        if (e && e.isLoginNotFound) { setAuthError(LOGIN_NOT_FOUND); return; }
        var code = e && e.code;
        if (code === "auth/invalid-credential" || code === "auth/wrong-password") { setAuthError("Wrong password."); }
        else if (code === "auth/too-many-requests") { setAuthError("Too many attempts — try again later."); }
        else if (code === "auth/user-disabled") { setAuthError("This account is disabled."); }
        else { setAuthError((e && e.message) || "Login failed."); }
      });
    }
  }

  /* ---------- Forgot password (?v=24, queue #22; ?v=25 link flow) ----------
     Tiny "Forgot password?" link under the login password field. One
     email field + Send: the value is resolved the same way login does
     (#5 resolution — username/email/phone → account email), then
     Firebase emails a reset LINK (sendPasswordResetEmail). Rishú
     confirmed the link flow (17:07) — no code flow. The user taps the
     link in the email and sets a new password on the Firebase page.
     Works even if the email isn't verified. No rules change, no server. */
  function openForgotSheet() {
    $("forgotEmailInput").value = "";
    $("forgotMsg").textContent = "";
    $("forgotBackdrop").classList.remove("hidden");
    $("forgotSheet").classList.remove("hidden");
  }
  function closeForgotSheet() { $("forgotBackdrop").classList.add("hidden"); $("forgotSheet").classList.add("hidden"); }
  function sendForgotReset() {
    if (!fb) return;
    var value = $("forgotEmailInput").value.trim();
    if (!value) { $("forgotMsg").textContent = "Enter your email address."; return; }
    $("forgotMsg").textContent = "Sending…";
    resolveLoginEmail(value).then(function (email) {
      return fb.sendPasswordReset(fb.auth, email).then(function () { return email; });
    }).then(function (email) {
      $("forgotMsg").textContent = "Password reset link sent to " + email + ". Check your inbox.";
    }).catch(function (e) {
      if (e && e.isLoginNotFound) { $("forgotMsg").textContent = LOGIN_NOT_FOUND; return; }
      $("forgotMsg").textContent = "Could not send the reset link — try again.";
    });
  }

  /* ---------- Send feedback to admin (?v=24, queue #22) ----------
     Stored in the new `feedback` collection {uid, fromName, text,
     createdAt, read, resolved}. fromName is display name / @username
     ONLY — never email or phone. The admin list shows name + @username
     only. Rules staged (not deployed): create by the owner, read by
     sender or admin, update (read/resolved flags) by admin only. */
  function openFeedbackSheet() {
    $("feedbackTextInput").value = "";
    $("feedbackMsg").textContent = "";
    $("feedbackBackdrop").classList.remove("hidden");
    $("feedbackSheet").classList.remove("hidden");
  }
  function closeFeedbackSheet() { $("feedbackBackdrop").classList.add("hidden"); $("feedbackSheet").classList.add("hidden"); }
  function sendFeedback() {
    if (!fb || !currentUser) return;
    var text = $("feedbackTextInput").value.trim();
    if (!text) { $("feedbackMsg").textContent = "Write something first."; return; }
    fb.addDoc(fb.collection(fb.db, "feedback"), {
      uid: currentUser.uid, fromName: ownName(), text: text,
      createdAt: fb.serverTimestamp(), read: false, resolved: false
    }).then(function () {
      closeFeedbackSheet();
      showToast("Feedback sent to the admin.");
    }).catch(function () { $("feedbackMsg").textContent = "Could not send — try again."; });
  }
  /* ---------- Share app (?v=25, queue #27) ----------
     The install link is the DIRECT APK download link, read live
     from version.json `apkUrl` at runtime — never hardcoded, so it
     always shares the current version's link. Fallback is the
     Releases page. The Pages URL is NEVER shared here (chat-only
     per Rishú). Anyone installing from the link gets the same app
     with the in-app auto-updater, so all future updates reach
     them automatically — nothing extra to build for that. */
  var RELEASES_URL = "https://github.com/taslimrishu-17/TRexiBook/releases";
  var shareAppLink = RELEASES_URL; // fallback until version.json loads
  function loadShareAppLink() {
    fetch("version.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (v) {
      if (v && v.apkUrl) shareAppLink = v.apkUrl;
    }).catch(function () {});
  }
  function openShareAppSheet() {
    $("shareAppLinkText").textContent = shareAppLink;
    $("shareAppMsg").textContent = "";
    $("shareAppBackdrop").classList.remove("hidden");
    $("shareAppSheet").classList.remove("hidden");
  }
  function closeShareAppSheet() { $("shareAppBackdrop").classList.add("hidden"); $("shareAppSheet").classList.add("hidden"); }
  function copyShareAppLink() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareAppLink).then(function () { showToast("Link copied"); }).catch(function () { $("shareAppMsg").textContent = "Could not copy the link."; });
    } else { $("shareAppMsg").textContent = "Copy is not available on this device."; }
  }
  function shareAppLinkShare() {
    if (navigator.share) {
      navigator.share({ title: "TRexiBook", text: "Install TRexiBook", url: shareAppLink }).catch(function () {});
    } else {
      copyShareAppLink();
    }
  }
  function renderFeedbackList() {
    var ul = $("adminFeedbackList");
    if (!ul || !currentUser || currentUser.uid !== ADMIN_UID) return;
    if (!feedbackUnsub) {
      feedbackUnsub = fb.onSnapshot(fb.query(fb.collection(fb.db, "feedback"), fb.orderBy("createdAt", "desc"), fb.limit(50)), function (snap) {
        var rows = [];
        snap.forEach(function (d) { var f = d.data(); f.id = d.id; rows.push(f); });
        // Unread first, then newest.
        rows.sort(function (a, b) { return ((a.read ? 1 : 0) - (b.read ? 1 : 0)) || ((b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0) - (a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0)); });
        $("feedbackEmpty").classList.toggle("hidden", rows.length > 0);
        ul.innerHTML = rows.map(function (f) {
          var u = usersByUid[f.uid] || {};
          var name = (f.fromName || u.displayName || "User") + (u.username ? " @" + u.username : "");
          var when = "";
          try { if (f.createdAt && f.createdAt.toDate) when = f.createdAt.toDate().toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) {}
          return '<li><span class="chat-text"><span class="chat-name">' + esc(name) + (f.resolved ? ' · <span style="color:var(--accent-deep)">Resolved</span>' : (f.read ? '' : ' · <span style="color:var(--danger)">New</span>')) + '</span>' +
            '<span class="chat-preview">' + esc(f.text || "") + '</span>' +
            '<span class="chat-preview">' + esc(when) + '</span></span>' +
            '<span class="note-btns">' +
            (f.read ? '' : '<button type="button" class="btn small secondary" data-feedback-read="' + esc(f.id) + '">Mark as read</button>') +
            (f.resolved ? '' : '<button type="button" class="btn small secondary" data-feedback-resolve="' + esc(f.id) + '">Resolve</button>') +
            '<button type="button" class="btn small" data-feedback-msg="' + esc(f.uid) + '">' + ICO.chat + ' Message</button>' +
            '</span></li>';
        }).join("");
        Array.prototype.forEach.call(ul.querySelectorAll("[data-feedback-read]"), function (b) {
          b.addEventListener("click", function () { fb.updateDoc(fb.doc(fb.db, "feedback", b.getAttribute("data-feedback-read")), { read: true }).catch(function () {}); });
        });
        Array.prototype.forEach.call(ul.querySelectorAll("[data-feedback-resolve]"), function (b) {
          b.addEventListener("click", function () { fb.updateDoc(fb.doc(fb.db, "feedback", b.getAttribute("data-feedback-resolve")), { resolved: true, read: true }).catch(function () {}); });
        });
        Array.prototype.forEach.call(ul.querySelectorAll("[data-feedback-msg]"), function (b) {
          b.addEventListener("click", function () { openDirectChat(b.getAttribute("data-feedback-msg")); });
        });
      });
    }
  }

  /* ---------- My QR code (?v=24, queue #24) ----------
     Encodes the user's @username as the Pages URL ?u=<username>. Any
     phone camera scanning it lands on the profile (the app handles
     ?u= on launch: if signed in, Find user opens pre-filled). The QR
     image comes from the qrserver API (username-only URL, no other
     data) — the app has no bundled QR encoder; offline, the image
     won't load but the URL text below it still shows. No in-app
     "Scan QR" scanner: no QR decoder library is available in the
     WebView, so scanning relies on the phone's own camera app. */
  function qrProfileUrl() {
    var my = me() || {};
    var uname = my.username || "";
    return uname ? "https://taslimrishu-17.github.io/TRexiBook/?u=" + encodeURIComponent(uname) : "";
  }
  function openQrView() {
    var url = qrProfileUrl();
    if (!url) { showToast("Set a username first to share your QR code."); return; }
    var my = me() || {};
    $("qrCodeName").textContent = (my.displayName || "Me") + (my.username ? " @" + my.username : "");
    $("qrCodeUrl").textContent = url;
    $("qrCodeImg").src = "https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=8&data=" + encodeURIComponent(url);
    closeAllViews();
    openFullView("qrView", "qr-open");
  }
  function closeQrView() { closeFullView("qrView", "qr-open", function () { openSettingsView(); }); }

  /* ---------- Privacy / Account tabs (?v=25, queue #29) ----------
     Settings shows only two tappable rows ("Privacy", "Account");
     each opens its own full-screen view holding all its options.
     Back returns to Settings, like the Admin Panel / QR views. */
  function openPrivacyView() {
    closeAllViews();
    openFullView("privacyView", "privacy-open");
    renderPrivacySection();
  }
  function closePrivacyView() { closeFullView("privacyView", "privacy-open", function () { openSettingsView(); }); }
  function openAccountView() {
    closeAllViews();
    openFullView("accountView", "account-open");
    renderAccountSection();
  }
  function closeAccountView() { closeFullView("accountView", "account-open", function () { openSettingsView(); }); }

  /* ---------- Settings detail tabs (?v=28, queue #33) ----------
     Settings shows only single-line tab rows (icon chip + title +
     subtitle + chevron, like the demo); each row opens its own
     full-screen detail view holding that section's controls.
     Back returns to Settings, like the Privacy / Account tabs. */
  // (?v=32, Defect E) Pre-fill the edit form from the actual profile
  // (displayName + gender); called when the view opens AND when the
  // users snapshot lands while it is already open.
  function prefillProfileForm() {
    if ($("profileView").classList.contains("hidden")) return;
    var en = $("editNameInput");
    if (en && document.activeElement !== en) en.value = (me() && me().displayName) || (currentUser && currentUser.displayName) || "";
    renderGenderUI();
  }
  function openProfileView() { closeAllViews(); openFullView("profileView", "profile-open"); updateBioUI(); renderGenderUI(); updateLinkUI(); prefillProfileForm(); }
  function closeProfileView() { closeFullView("profileView", "profile-open", function () { openSettingsView(); }); }
  function openThemeView() { closeAllViews(); openFullView("themeView", "theme-open"); }
  function closeThemeView() { closeFullView("themeView", "theme-open", function () { openSettingsView(); }); }
  function openMsgPrivacyView() { closeAllViews(); openFullView("msgPrivacyView", "msgprivacy-open"); renderPrivacyUI(); }
  function closeMsgPrivacyView() { closeFullView("msgPrivacyView", "msgprivacy-open", function () { openSettingsView(); }); }
  function openFontSizeView() { closeAllViews(); openFullView("fontSizeView", "fontsize-open"); renderFontSizeUI(); }
  function closeFontSizeView() { closeFullView("fontSizeView", "fontsize-open", function () { openSettingsView(); }); }
  function openMsgSoundView() { closeAllViews(); openFullView("msgSoundView", "msgsound-open"); renderMsgSound(); }
  function closeMsgSoundView() { closeFullView("msgSoundView", "msgsound-open", function () { openSettingsView(); }); }
  function openWordFxView() { closeAllViews(); openFullView("wordFxView", "wordfx-open"); renderWordFx(); }
  function closeWordFxView() { closeFullView("wordFxView", "wordfx-open", function () { openSettingsView(); }); }
  function openBlockedView() { closeAllViews(); openFullView("blockedView", "blocked-open"); renderBlockedList(); }
  function closeBlockedView() { closeFullView("blockedView", "blocked-open", function () { openSettingsView(); }); }

  /* ---------- Changeable secret word (?v=24, queue #26) ----------
     The Dictionary search word that opens Messaging. Default is
     "TRexiBook" ("trexibook", 9 chars — the default stays as-is). EVERY signed-in
     user can set their own word in Settings → Account: 4–8 chars,
     letters and/or digits, no spaces (letters only or letters+digits
     both allowed — neither is required). Stored in localStorage ONLY
     ("trexibook-secret-word", lowercased) — never in Firestore, never
     sent anywhere, never shown in the admin panel/preview/detail, so
     the admin cannot read any user's word. Matching stays
     case-insensitive. A wrong word behaves exactly like any other
     dictionary search (no hint). No "Forgot secret word?" link
     anywhere (a visible link would reveal Messaging exists).
     Recovery: clear the app data (or reinstall) — the word resets to
     the default; sign in again with email+password. */
  var SECRET_WORD_DEFAULT = "trexibook";
  function getSecretWord() {
    try { var w = localStorage.getItem("trexibook-secret-word"); return w || SECRET_WORD_DEFAULT; } catch (e) { return SECRET_WORD_DEFAULT; }
  }
  function openSecretWordSheet() {
    $("secretWordNewInput").value = "";
    $("secretWordConfirmInput").value = "";
    $("secretWordMsg").textContent = "";
    $("secretWordBackdrop").classList.remove("hidden");
    $("secretWordSheet").classList.remove("hidden");
  }
  function closeSecretWordSheet() { $("secretWordBackdrop").classList.add("hidden"); $("secretWordSheet").classList.add("hidden"); }
  function saveSecretWord() {
    var a = $("secretWordNewInput").value.trim();
    var b = $("secretWordConfirmInput").value.trim();
    if (!/^[A-Za-z0-9]{4,8}$/.test(a)) { $("secretWordMsg").textContent = "Use 4–8 letters or numbers, no spaces."; return; }
    if (a !== b) { $("secretWordMsg").textContent = "The two words don't match."; return; }
    try { localStorage.setItem("trexibook-secret-word", a.toLowerCase()); } catch (e) {}
    closeSecretWordSheet();
    showToast("Secret word changed");
  }

  function loadUsers() {
    if (unsubUsers) unsubUsers();
    unsubUsers = fb.onSnapshot(fb.collection(fb.db, "users"), function (snap) {
      snap.forEach(function (d) {
        var u = d.data();
        // (?v=24) A profile doc with no uid field (one test account)
        // used to render Find/admin rows with data-uid="" — tapping one
        // opened a chat with nobody and created a phantom chat doc.
        // The document ID is always the auth uid, so fill it in here.
        if (!u.uid) u.uid = d.id;
        // Key by DOCUMENT ID, not by the uid field inside the data:
        // one account's doc has no uid field, so it used to land under
        // key "undefined" and updateUsernameUI() never found its
        // username — the banner stayed forever after choosing one.
        usersByUid[d.id] = u;
      });
      usersLoaded = true;
      updateUsernameUI();
      healMissingUsername(); // (?v=34, queue #58) re-attach a lost username after a username-login
      updateBioUI();
      renderGenderUI();
      ensurePrivateContacts();
      updateChatStatus();
      renderAdminList();
      renderFindResults();
      renderChatList();
      renderPrivacyUI();
      renderSettingsToggles();
      renderPrivacySection();
      updateLinkUI();
      renderAccountSection();
      renderHeaderName();
      prefillProfileForm();
      renderBlockedList();
      refreshOwnAvatar();
      renderSavedList();
      renderStoriesRow();
      // Refresh an open admin detail view (no scroll) when profiles change.
      if (!$("userDetailCard").classList.contains("hidden")) {
        var duid = $("userDetailCard").getAttribute("data-uid");
        if (duid) openUserDetail(duid, false);
      }
      // Banned account: block Messaging at once (live — fires the moment
      // the admin bans, and on every later sign-in).
      var me = currentUser && usersByUid[currentUser.uid];
      if (me && me.banned === true) {
        stopPresence();
        if (me.online !== false) markOfflineUid(currentUser.uid);
        $("authCard").classList.add("hidden");
        $("msgMain").classList.add("hidden");
        $("bannedCard").classList.remove("hidden");
      } else {
        $("bannedCard").classList.add("hidden");
        if (currentUser) $("msgMain").classList.remove("hidden");
      }
    });
  }

  /* ---------- Find user by username (?v=19) ----------
     No browsable user list: results appear only for a typed username.
     Matches on the unique username (contains, case-insensitive). */
  function renderFindResults() {
    var input = $("findUserInput");
    if (!input || !currentUser) return;
    var rawQ = input.value.trim();
    var q = rawQ.toLowerCase();
    var list = $("findUserList");
    var empty = $("findUserEmpty");
    // The admin is always findable: pinned at the top so anyone can
    // message him without knowing his username.
    // (?v=36) The admin row renders for EVERY viewer, including the
    // admin himself — the empty Find view must always show the two
    // pinned rows (admin + TRexi bot), never "No user found".
    var admin = null;
    Object.keys(usersByUid).forEach(function (uid) {
      var u = usersByUid[uid];
      if (u.uid === ADMIN_UID) admin = u;
    });
    // (?v=36) The TRexi chatbot account, resolved by username via
    // botUser() — shown as the second pinned row, empty search only,
    // and only when the account exists.
    var bot = botUser();
    // (?v=24) Rows show ONLY display name + @username (+ photo/Admin
    // tag) — never email or phone.
    function findRow(u, tagLabel) {
      var status = isOnline(u) ? "Online" : (statusText(u) || "Offline");
      var handle = u.username ? ' · @' + esc(u.username) : "";
      var tag = tagLabel ? ' · <span style="color:var(--accent)">' + esc(tagLabel) + '</span>' : "";
      var name = publicName(u, "User");
      // (?v=24) Bio hides when the owner set About to Nobody; the
      // admin always sees it. The link shows only when set AND
      // visible per Links privacy (admin always sees it) — as a
      // tappable link outside the chat button, opening externally.
      var bioLine = (u.bio && canSeeBio(u)) ? '<span class="find-bio">' + esc(u.bio) + '</span>' : "";
      var linkLine = "";
      if (u.profileLink && canSeeLink(u)) {
        var disp = String(u.profileLink).replace(/^https?:\/\//i, "").replace(/^www\./i, "").split("/")[0];
        linkLine = '<a class="find-link" href="' + esc(u.profileLink) + '" target="_blank" rel="noopener">' + ICO.link + ' ' + esc(disp) + '</a>';
      }
      return '<li><button type="button" class="chat-item" data-uid="' + esc(u.uid) + '" data-name="' + esc(name) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(u) + presenceDot(u) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(name) + '</span>' +
        '<span class="chat-preview">' + esc(status) + handle + tag + '</span>' + bioLine + '</span></button>' + linkLine + '</li>';
    }
    function wireFindButtons() {
      Array.prototype.forEach.call(list.querySelectorAll("button"), function (b) {
        b.addEventListener("click", function () { openDirectChat(b.getAttribute("data-uid"), b.getAttribute("data-name")); });
      });
    }
    function isVisible(u) {
      var myBlocked = (me() && me().blockedUids) || [];
      // (?v=36) The admin and the bot never appear as search matches —
      // they are pinned rows only (bot: empty search only).
      return u.uid !== currentUser.uid && (!admin || u.uid !== admin.uid) && (!bot || u.uid !== bot.uid) && u.banned !== true && myBlocked.indexOf(u.uid) === -1;
    }
    function showMatches(matches) {
      empty.textContent = "No user found.";
      // (?v=36) Empty search always shows the two pinned rows — admin
      // + TRexi bot — so the empty state never reads "No user found".
      // The bot row shows ONLY on empty search (never as a search
      // result); the admin row stays pinned on top in every state.
      var botRow = (!q && bot) ? findRow(bot, "Bot") : "";
      list.innerHTML = (admin ? findRow(admin, "Admin") : "") + botRow + matches.map(function (u) { return findRow(u, ""); }).join("");
      empty.classList.toggle("hidden", matches.length > 0 || !!admin || (!q && !!bot));
      wireFindButtons();
    }
    if (!q) {
      // (?v=36) Empty search shows ONLY the two pinned rows — admin +
      // TRexi bot (showMatches prepends both). Nobody else is listed
      // until an exact username / phone / email is typed — this replaces
      // the #43 serial list of all users.
      showMatches([]);
      return;
    }
    if (rawQ.indexOf("@") > 0) {
      // Email: exact, case-insensitive, via the emails index.
      // ("@" at position 0 means a username like @testlook01, not email.)
      var token = ++findSearchToken;
      fb.getDoc(fb.doc(fb.db, "emails", q)).then(function (d) {
        if (token !== findSearchToken) return;
        var u = d.exists() ? usersByUid[d.data().uid] : null;
        showMatches(u && isVisible(u) ? [u] : []);
      }).catch(function () { if (token === findSearchToken) showMatches([]); });
      return;
    }
    var phone = normalizePhone(rawQ);
    if (phone) {
      // Phone: exact, via the phones index.
      var token = ++findSearchToken;
      fb.getDoc(fb.doc(fb.db, "phones", phone)).then(function (d) {
        if (token !== findSearchToken) return;
        var u = d.exists() ? usersByUid[d.data().uid] : null;
        showMatches(u && isVisible(u) ? [u] : []);
      }).catch(function () { if (token === findSearchToken) showMatches([]); });
      return;
    }
    // (?v=34) Username: EXACT match only — the full username must be
    // typed (a leading "@" is ignored, so @testlook01 works too).
    // Partial typing ("olpo aktu") shows nobody new; the admin row
    // always stays on top via showMatches. Blocked users never appear.
    var uname = q.charAt(0) === "@" ? q.slice(1) : q;
    var matches = Object.keys(usersByUid).map(function (uid) { return usersByUid[uid]; }).filter(function (u) {
      return isVisible(u) && u.username && u.username.toLowerCase() === uname;
    });
    showMatches(matches);
  }

  /* ---------- Admin panel (?v=18): user list, Rishú only ----------
     Shown only for the admin account (uid). Reads the same
     users snapshot as the People list (rules already allow any signed-in
     user to read profiles). A row tap opens the admin detail view
     (profile, feature usage, chats) — and the admin can read any user's
     chats via the read-only preview (user's decision, 2026-12-02). */
  function renderAdminList() {
    if (!currentUser || currentUser.uid !== ADMIN_UID) return;
    loadAdminContacts(); // admin-only: privateContacts collection, once per session
    var all = Object.keys(usersByUid).map(function (uid) { return usersByUid[uid]; });
    all.sort(function (a, b) {
      var ta = (a.createdAt && a.createdAt.toDate) ? a.createdAt.toDate().getTime() : 0;
      var tb = (b.createdAt && b.createdAt.toDate) ? b.createdAt.toDate().getTime() : 0;
      return ta - tb;
    });
    // Stats cards (?v=22): total, online now, banned, new today (Dhaka day).
    var todayStart = dhakaTodayStartMs();
    var onlineN = 0, bannedN = 0, newN = 0;
    all.forEach(function (u) {
      if (isOnline(u)) onlineN++;
      if (u.banned === true) bannedN++;
      if (u.createdAt && u.createdAt.toDate && u.createdAt.toDate().getTime() >= todayStart) newN++;
    });
    $("statTotal").textContent = String(all.length);
    $("statOnline").textContent = String(onlineN);
    $("statBanned").textContent = String(bannedN);
    $("statNew").textContent = String(newN);
    // User search (?v=22): filter by name / username / email / phone (admin sees all).
    var q = adminSearchQ.trim().toLowerCase();
    var shown = q ? all.filter(function (u) {
      var contact = adminContactsByUid[u.uid] || {};
      return ((u.displayName || "") + " " + (u.username || "") + " " + ((contact.email) || u.email || "") + " " + ((contact.phone) || u.phone || "")).toLowerCase().indexOf(q) !== -1;
    }) : all;
    $("adminCount").textContent = "Total users: " + all.length + (q ? (" · showing " + shown.length) : "");
    // Signature check (?v=22 quality): stats above stay live, but the
    // list only rebuilds when a shown row would actually change.
    var sig = adminSearchQ + "|" + shown.map(function (u) {
      var ls = (u.lastSeen && u.lastSeen.toMillis) ? Math.floor(u.lastSeen.toMillis() / 60000) : 0;
      var contact = adminContactsByUid[u.uid] || {};
      return u.uid + ":" + (u.displayName || "") + ":" + (u.username || "") + ":" + ((contact.email) || u.email || "") + ":" + ((contact.phone) || u.phone || "") + ":" + (u.banned === true ? 1 : 0) + ":" + (isOnline(u) ? 1 : 0) + ":" + ls;
    }).join(";");
    if (sig === adminListSig) return;
    adminListSig = sig;
    $("adminUserList").innerHTML = shown.map(function (u) {
      var joined = "";
      try {
        if (u.createdAt && u.createdAt.toDate) {
          joined = u.createdAt.toDate().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
        }
      } catch (e) {}
      var isSelf = currentUser && u.uid === currentUser.uid;
      var you = isSelf ? " (you)" : "";
      var banned = u.banned === true;
      var status = banned ? "Banned" : (isOnline(u) ? "Online" : (statusText(u) || "—"));
      // Admin sees the real contact: privateContacts first, legacy users-doc field as fallback.
      var contact = adminContactsByUid[u.uid] || {};
      var email = (contact.email) || u.email || "";
      var phone = (contact.phone) || u.phone || "";
      var name = publicName(u, email);
      var row = '<li class="admin-row"><button type="button" class="chat-item" data-uid="' + esc(u.uid) + '" data-name="' + esc(name) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(u) + presenceDot(u) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(name) + you + (banned ? ' <span style="color:var(--danger)">· Banned</span>' : '') + '</span>' +
        '<span class="chat-preview">' + esc(email) + (phone ? ' · ' + esc(phone) : '') + (u.username ? ' · @' + esc(u.username) : '') + ' · ' + esc(status) + '</span>' +
        '<span class="chat-preview">Joined ' + esc(joined || "—") + '</span></span></button>';
      if (!isSelf) {
        row += '<button type="button" class="btn small ' + (banned ? "secondary" : "danger") + ' admin-ban-btn" data-uid="' + esc(u.uid) + '" data-banned="' + (banned ? "1" : "0") + '">' + (banned ? "Unban" : "Ban") + "</button>";
      }
      return row + "</li>";
    }).join("");
    Array.prototype.forEach.call($("adminUserList").querySelectorAll(".chat-item"), function (b) {
      b.addEventListener("click", function () { openUserDetail(b.getAttribute("data-uid"), true); });
    });
    Array.prototype.forEach.call($("adminUserList").querySelectorAll(".admin-ban-btn"), function (b) {
      b.addEventListener("click", function () {
        var uid = b.getAttribute("data-uid");
        var wasBanned = b.getAttribute("data-banned") === "1";
        if (!b.hasAttribute("data-armed")) {
          b.setAttribute("data-armed", "1");
          b.textContent = wasBanned ? "Sure? Unban" : "Sure? Ban";
          setTimeout(function () { b.removeAttribute("data-armed"); b.textContent = wasBanned ? "Unban" : "Ban"; }, 3000);
          return;
        }
        b.removeAttribute("data-armed");
        fb.updateDoc(fb.doc(fb.db, "users", uid), { banned: !wasBanned }).catch(function () {});
      });
    });
  }

  function directChatId(a, b) { return [a, b].sort().join("_"); }

  function openDirectChat(otherUid, otherName) {
    // (?v=24) Never open a chat with nobody or with yourself: those taps
    // used to create phantom chat docs ("?" rows with no name) that
    // showed in the list forever.
    if (!otherUid || otherUid === currentUser.uid) return;
    var id = directChatId(currentUser.uid, otherUid);
    // (?v=24) No chat doc is created on open: the doc is created only
    // when the first message is actually sent (see sendToChat).
    openChat({ kind: "direct", id: id, title: otherName, otherUid: otherUid, path: "chats/" + id + "/messages" });
  }

  function loadChatsAndGroups() {
    if (unsubChats) unsubChats();
    if (unsubGroups) unsubGroups();
    unsubChats = fb.onSnapshot(
      fb.query(fb.collection(fb.db, "chats"), fb.where("participants", "array-contains", currentUser.uid)),
      function (snap) {
        chatListData.chats = [];
        snap.forEach(function (d) { var c = d.data(); c.id = d.id; chatListData.chats.push(c); });
        noteChatChanges(chatListData.chats);
        renderChatList();
      });
    unsubGroups = fb.onSnapshot(
      fb.query(fb.collection(fb.db, "groups"), fb.where("members", "array-contains", currentUser.uid)),
      function (snap) {
        chatListData.groups = [];
        snap.forEach(function (d) { var g = d.data(); g.id = d.id; chatListData.groups.push(g); });
        renderChatList();
      });
  }

  // Unread tracking (?v=22): a chat's lastMessage changed since we last
  // saw it and that chat is not open -> mark it unread (muted chats never
  // count) and fire a browser notification (if permitted and tab hidden).
  function noteChatChanges(chats) {
    chats.forEach(function (c) {
      var key = "direct:" + c.id;
      var last = c.lastMessage || "";
      if (lastSeenMsg[key] !== undefined && lastSeenMsg[key] !== last) {
        // (?v=24) A new message in a chat I deleted brings it back.
        var myDel = (me() && me().deletedChats) || [];
        if (myDel.indexOf(c.id) !== -1) {
          var kept = myDel.filter(function (id) { return id !== c.id; });
          fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), { deletedChats: kept }).catch(function () {});
        }
        if (!activeChat || activeChat.id !== c.id) {
          var myMuted = (me() && me().mutedChats) || [];
          var lastAt = (c.lastMessageAt && c.lastMessageAt.toMillis) ? c.lastMessageAt.toMillis() : 0;
          // (?v=24, queue #24) Mark all as read: a message at or before
          // readAllAt never marks the chat unread.
          if (myMuted.indexOf(c.id) === -1 && (lastAt === 0 || lastAt > readAllAtForMe())) {
            unreadChats[c.id] = true;
            recalcUnreadCount(); // (?v=24, queue #17) union with manual marks
            // (?v=24, queue #18) Message sound: a soft beep for a new
            // message in a chat that is not open, app in the foreground.
            // Muted chats never beep (checked above).
            if (!document.hidden && msgSoundOn()) playMsgBeep();
            notifyIfHidden("TRexiBook — New message", randomWordMeaning());
          }
        }
      }
      lastSeenMsg[key] = last;
    });
  }

  // Chat list (?v=22): filter tabs All | Unread | Personal | Archived,
  // pinned chats on top, muted/archived state shown on the row.
  function renderChatList() {
    var el = $("chatList");
    if (!el || !currentUser) return;
    var my = me() || {};
    var archived = my.archivedChats || [];
    var muted = my.mutedChats || [];
    var pinned = my.pinnedChats || [];
    var deleted = my.deletedChats || [];
    // (?v=24, queue #17) Mark as unread: a chat counts as unread when
    // it has a live unread OR I manually marked it unread.
    // (?v=24, queue #24) Mark all as read: a chat whose last message
    // is at or before readAllAt never counts as unread.
    var markedUnread = my.unreadChats || [];
    function isUnreadOf(c) {
      var at = msgAt(c);
      if (at && at <= readAllAtForMe()) return false;
      return !!unreadChats[c.id] || markedUnread.indexOf(c.id) !== -1;
    }
    // (?v=24) Deleted chats never show, in any tab. Phantom chats never
    // show either: the other participant is nobody ("") or myself — a
    // real chat always has a real other user. (A pure "zero messages"
    // check is impossible from list data alone: a real chat's lastMessage
    // can be "" too when its doc predates that field.)
    function isPhantom(c) {
      var others = (c.participants || []).filter(function (p) { return p && p !== currentUser.uid; });
      return others.length === 0;
    }
    var chats = chatListData.chats.slice().filter(function (c) { return deleted.indexOf(c.id) === -1 && !isPhantom(c); });
    if (chatFilter === "archived") {
      chats = chats.filter(function (c) { return archived.indexOf(c.id) !== -1; });
    } else {
      chats = chats.filter(function (c) { return archived.indexOf(c.id) === -1; });
      if (chatFilter === "unread") chats = chats.filter(function (c) { return isUnreadOf(c); });
      if (chatFilter === "pinned") chats = chats.filter(function (c) { return pinned.indexOf(c.id) !== -1; });
    }
    // (?v=29) POC chat-list search: filter by name + last-message preview.
    if (chatListQuery) {
      chats = chats.filter(function (c) {
        var oUid = (c.participants || []).filter(function (pp) { return pp !== currentUser.uid; })[0] || "";
        var o = usersByUid[oUid];
        var nm = (chatNickname(c.id) || (o && (o.displayName || o.username)) || oUid).toLowerCase();
        var pv = (c.lastMessage || lastMsgFallback[c.id] || "").toLowerCase();
        return nm.indexOf(chatListQuery) !== -1 || pv.indexOf(chatListQuery) !== -1;
      });
    }
    function msgAt(c) { var t = c.lastMessageAt; return (t && t.toMillis) ? t.toMillis() : 0; }
    chats.sort(function (a, b) {
      var pa = pinned.indexOf(a.id) !== -1, pb = pinned.indexOf(b.id) !== -1;
      if (pa !== pb) return pa ? -1 : 1;
      return msgAt(b) - msgAt(a);
    });
    var sigParts = [];
    var pinnedRows = [], restRows = [];
    function rowHtml(c) {
      var otherUid = (c.participants || []).filter(function (p) { return p !== currentUser.uid; })[0] || "";
      var other = usersByUid[otherUid];
      var name = chatNickname(c.id) || (other && (other.displayName || other.username)) || otherUid;
      var isMuted = muted.indexOf(c.id) !== -1;
      var isPinned = pinned.indexOf(c.id) !== -1;
      var isUnread = isUnreadOf(c);
      // (?v=24, queue #19) Typing in the list: the OTHER participant's
      // typing (same 2s throttle / 6s staleness as the chat header).
      // Never self; muted chats still show typing (mute affects
      // badges/sound only, as in the header).
      var otherTyping = false;
      if (otherUid) {
        var tp = (c.typing || {})[otherUid];
        var tpMs = 0;
        if (tp) { if (tp.toMillis) tpMs = tp.toMillis(); else if (tp.toDate) tpMs = tp.toDate().getTime(); }
        if (tpMs && Date.now() - tpMs < 6000) otherTyping = true;
      }
      // (?v=24) A chat whose doc lastMessage is "" previews its latest
      // message instead of "Personal chat" (see fetchLastMsgFallback).
      var preview = c.lastMessage || lastMsgFallback[c.id] || "";
      if (!c.lastMessage && !lastMsgFallback[c.id]) fetchLastMsgFallback(c.id);
      // (?v=24) Admin-chat oversight: an expired last message must not
      // leak its text into the preview on the non-admin side — show a
      // neutral line once it is older than the disappearing timer.
      var previewAt = (c.lastMessageAt && c.lastMessageAt.toMillis) ? c.lastMessageAt.toMillis() : (lastMsgFallbackAt[c.id] || 0);
      if (adminOversight(c) && (c.disappearTimer || 0) > 0 && previewAt && Date.now() - previewAt > c.disappearTimer * 1000) preview = ICO.clock + " Disappearing messages on";
      // (?v=24, queue #19) Clear chat: a cleared last message never
      // previews — blank it so the row falls back to "Personal chat".
      // A cleared message that arrived via the fallback is dropped too.
      var clearedAt = clearedAtFor(c.id);
      if (clearedAt && previewAt && previewAt <= clearedAt) preview = "";
      if (otherTyping) preview = "typing…";
      sigParts.push(c.id + ":" + msgAt(c) + ":" + preview + ":" + name + ":" + (isUnread ? 1 : 0) + (isPinned ? "p" : "") + (isMuted ? "m" : "") + (other && isOnline(other) ? "o" : "") + (otherTyping ? "t" : ""));
      // (?v=25, queue #28) Chat-row swipe removed: a swipe on a row does
      // nothing now. Archive/Mute live only in the long-press sheet.
      // (?v=29) POC: amber unread dot — no per-chat unread COUNT exists
      // in the chats listener data (unreadChats is a set), so the dot
      // stays a dot, restyled amber (see styles.css).
      var row = '<li class="chat-row">' +
        '<button type="button" class="chat-item' + (isUnread ? " unread" : "") + '" data-kind="direct" data-id="' + esc(c.id) + '" data-uid="' + esc(otherUid) + '" data-title="' + esc(name) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(other) + presenceDot(other) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(name) + (isPinned ? ' ' + ICO.pin : '') + (isMuted ? ' ' + ICO.volumeOff : '') + '</span>' +
        '<span class="chat-preview' + (otherTyping ? ' typing-text' : '') + '">' + esc(preview || "Personal chat") + '</span></span>' +
        (isUnread ? '<span class="unread-dot" aria-label="Unread"></span>' : '') + '</button></li>';
      // (?v=29) POC grouping: "Pinned" + "All chats" sections, only
      // when the filter is "all" and no search query is active.
      if (chatFilter === "all" && !chatListQuery) {
        if (isPinned) pinnedRows.push(row); else restRows.push(row);
      } else restRows.push(row);
      return row;
    }
    chats.forEach(function (c) { rowHtml(c); });
    // Signature check (?v=22 quality): skip the rebuild when nothing
    // changed — presence heartbeats must not blink the list.
    var sig = chatFilter + "|" + chatListQuery + "|" + sigParts.join(";");
    if (sig === chatListSig) return;
    chatListSig = sig;
    var html = (chatFilter === "all" && !chatListQuery)
      ? ((pinnedRows.length ? '<li class="lbl">Pinned</li>' + pinnedRows.join("") : "") +
         (restRows.length ? '<li class="lbl">All chats</li>' + restRows.join("") : ""))
      : restRows.join("");
    el.innerHTML = html || '<li class="muted">No chats yet.</li>';
    // Tab-switch fade: only when the filter itself changed.
    if (chatFilter !== lastChatFilter) {
      lastChatFilter = chatFilter;
      el.classList.remove("list-fade"); void el.offsetWidth; el.classList.add("list-fade");
    }
    Array.prototype.forEach.call(el.querySelectorAll("button.chat-item"), function (b) {
      b.addEventListener("click", function () {
        if (Date.now() < suppressChatClickUntil) return; // long-press just opened the options sheet
        openChat({ kind: "direct", id: b.getAttribute("data-id"), title: b.getAttribute("data-title"),
          otherUid: b.getAttribute("data-uid") || null,
          membersCount: 0,
          path: "chats/" + b.getAttribute("data-id") + "/messages" });
      });
    });
  }
  /* ---------- Global search (?v=24, queue #20) ----------
     Search across ALL my chats' messages. Firestore has no full-text
     search, so recent messages per chat are fetched (40/chat) and
     filtered client-side. Results are grouped by recency (newest
     first); tapping one opens that chat and jumps to the message via
     the existing pendingJumpMsgId mechanism. Chats with blocked users
     are skipped. No rules change: reads are participant-only already. */
  var globalSearchTimer = null;
  function openChatById(chatId) {
    var c = null;
    (chatListData.chats || []).forEach(function (cc) { if (cc.id === chatId) c = cc; });
    if (!c) return false;
    var otherUid = (c.participants || []).filter(function (p) { return p !== currentUser.uid; })[0] || "";
    var other = usersByUid[otherUid];
    var title = chatNickname(chatId) || (other && (other.displayName || other.username)) || otherUid;
    openChat({ kind: "direct", id: chatId, title: title, otherUid: otherUid || null, membersCount: 0, path: "chats/" + chatId + "/messages" });
    return true;
  }
  function runGlobalSearch() {
    var q = $("globalSearchInput").value.trim().toLowerCase();
    var list = $("globalSearchList"), empty = $("globalSearchEmpty");
    if (q.length < 2) { list.classList.add("hidden"); empty.classList.add("hidden"); list.innerHTML = ""; return; }
    var my = me() || {};
    var blocked = my.blockedUids || [];
    var deleted = my.deletedChats || [];
    var chats = (chatListData.chats || []).filter(function (c) {
      if (deleted.indexOf(c.id) !== -1) return false;
      var others = (c.participants || []).filter(function (p) { return p && p !== currentUser.uid; });
      if (!others.length) return false;
      return blocked.indexOf(others[0]) === -1;
    });
    var jobs = chats.map(function (c) {
      return fb.getDocs(fb.query(fb.collection(fb.db, "chats", c.id, "messages"), fb.orderBy("createdAt", "desc"), fb.limit(40))).then(function (snap) {
        var hits = [];
        snap.forEach(function (d) {
          var m = d.data();
          if (m.deletedForSender && m.senderId === currentUser.uid) return;
          if (msgClearedForMe(m, c.id)) return;
          var text = m.poll ? (m.poll.question || "") : (m.text || "");
          if (text.toLowerCase().indexOf(q) === -1) return;
          hits.push({ chat: c, id: d.id, text: text, at: m.createdAt, sender: m.senderName || "" });
        });
        return hits;
      }).catch(function () { return []; });
    });
    Promise.all(jobs).then(function (groups) {
      if ($("globalSearchInput").value.trim().toLowerCase() !== q) return; // stale: user typed more
      var all = [];
      groups.forEach(function (g) { g.forEach(function (h) { all.push(h); }); });
      all.sort(function (a, b) {
        var ta = a.at && a.at.toMillis ? a.at.toMillis() : 0;
        var tb = b.at && b.at.toMillis ? b.at.toMillis() : 0;
        return tb - ta;
      });
      all = all.slice(0, 50);
      if (!all.length) { list.innerHTML = ""; list.classList.add("hidden"); empty.classList.remove("hidden"); return; }
      empty.classList.add("hidden");
      list.classList.remove("hidden");
      list.innerHTML = all.map(function (h) {
        var otherUid = (h.chat.participants || []).filter(function (p) { return p !== currentUser.uid; })[0] || "";
        var name = chatNickname(h.chat.id) || (usersByUid[otherUid] && (usersByUid[otherUid].displayName || usersByUid[otherUid].username)) || otherUid;
        return '<li><button type="button" class="chat-item" data-gs-chat="' + esc(h.chat.id) + '" data-gs-msg="' + esc(h.id) + '">' +
          '<span class="chat-text"><span class="chat-name">' + esc(name) + '</span>' +
          '<span class="chat-preview">' + esc((h.sender ? h.sender + ": " : "") + h.text) + '</span>' +
          '<span class="chat-preview">' + esc(fmtTime(h.at)) + '</span></span></button></li>';
      }).join("");
    });
  }
  /* ---------- Messaging upgrades (2026-12-02) ----------
     Read receipts (✓ sent / ✓✓ read), typing indicator, emoji reactions,
     and edit/delete of own messages. Read receipts + typing live on the
     chat doc (participants may update it — no rules change needed);
     reactions/edit/delete touch message docs (rules updated in
     firestore.rules). Notification bodies still never carry message text. */
  function fmtTime(ts) {
    if (!ts || !ts.toDate) return "";
    var d = ts.toDate(), h = d.getHours(), m = d.getMinutes();
    var ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12;
    return h + ":" + (m < 10 ? "0" : "") + m + " " + ap;
  }
  function isRead(m) {
    if (!activeChat || activeChat.kind !== "direct" || !activeChat.otherUid) return false;
    var seen = chatSeenBy[activeChat.otherUid];
    if (!seen || !seen.toMillis || !m.createdAt || !m.createdAt.toMillis) return false;
    return m.createdAt.toMillis() <= seen.toMillis();
  }
  function msgRef(id) {
    return fb.doc(fb.db, activeChat.path.split("/")[0], activeChat.id, "messages", id);
  }
  function markRead() {
    if (!activeChat || activeChat.kind !== "direct" || !currentUser) return;
    // Read receipts toggle (?v=22): when off, my reads are never recorded
    // — except in chats with the admin, where receipts always work.
    var other = usersByUid[activeChat.otherUid];
    var adminChat = isAdminUser() || (other && other.uid === ADMIN_UID);
    if (!adminChat && me() && me().readReceipts === false) return;
    var now = Date.now();
    if (now - lastMarkAt < 5000) return;
    lastMarkAt = now;
    var patch = {}; patch["seenBy." + currentUser.uid] = fb.serverTimestamp();
    fb.updateDoc(fb.doc(fb.db, "chats", activeChat.id), patch).catch(function () {});
  }
  function sendTyping() {
    if (!activeChat || activeChat.kind !== "direct" || !currentUser) return;
    var now = Date.now();
    if (now - lastTypingSent < 2000) return;
    lastTypingSent = now;
    var patch = {}; patch["typing." + currentUser.uid] = fb.serverTimestamp();
    fb.updateDoc(fb.doc(fb.db, "chats", activeChat.id), patch).catch(function () {});
  }
  function clearTyping() {
    if (!activeChat || activeChat.kind !== "direct" || !currentUser) return;
    var patch = {}; patch["typing." + currentUser.uid] = null;
    fb.updateDoc(fb.doc(fb.db, "chats", activeChat.id), patch).catch(function () {});
  }
  function updateChatStatus() {
    var st = $("chatStatus");
    if (!activeChat) { st.textContent = ""; return; }
    if (typingTimer) { clearTimeout(typingTimer); typingTimer = null; }
    if (activeChat.kind === "direct" && activeChat.otherUid) {
      var other = presenceUser || usersByUid[activeChat.otherUid];
      setAvatarEl($("chatAvatar"), other);
      // ?v=23: if the other user blocked me, sending stays disabled.
      // If they only accept selected users and I am not one of them,
      // the composer switches to message-request mode instead: one
      // request message, then a pending notice. (The admin and
      // TRexi-bot exemptions are silent — never shown in the UI.)
      var blockedMe = other && (other.blockedUids || []).indexOf(currentUser.uid) !== -1;
      var privacyClosed = other && other.msgPrivacy === "selected" && ((other.allowedUsers || []).indexOf(currentUser.uid) === -1) && !isAdminUser() && !isBotUser(other);
      if (blockedMe) {
        setRequestMode(null);
        $("chatInput").disabled = true;
        $("sendMsgBtn").disabled = true;
        st.textContent = "You can't message this user.";
        return;
      }
      var pend = myOutgoingRequests[activeChat.otherUid];
      if (pend && pend.status === "pending") {
        setRequestMode("pending");
        st.textContent = "Request pending.";
        return;
      }
      if (privacyClosed) {
        setRequestMode("request");
        $("chatInput").disabled = false;
        $("sendMsgBtn").disabled = false;
        st.textContent = "This user only accepts messages from selected people.";
        return;
      }
      setRequestMode(null);
      $("chatInput").disabled = false;
      $("sendMsgBtn").disabled = false;
      var t = chatTyping[activeChat.otherUid];
      if (t && t.toDate && (Date.now() - t.toDate().getTime() < 6000)) {
        st.innerHTML = '<span class="typing-text">typing…</span>';
        typingTimer = setTimeout(updateChatStatus, 6000);
        return;
      }
      var u = presenceUser;
      if (isOnline(u)) st.innerHTML = '<span class="online-dot"></span> <span class="online-text">Online</span>';
      else st.textContent = statusText(u);
    } else if (activeChat.kind === "group") {
      var n = activeChat.membersCount || 0;
      st.textContent = n ? ("Group · " + n + " member" + (n === 1 ? "" : "s")) : "Group";
    } else {
      st.textContent = "";
    }
  }
  function renderMessages() {
    // Never wipe an inline editor the user is typing in.
    if (document.querySelector(".msg-edit-input")) return;
    var el = $("chatMessages");
    var nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    // (?v=24) Admin-chat oversight: the non-admin side renders only the
    // messages still visible to them (sender-deleted and expired ones
    // are hidden); the admin side renders everything.
    var list = visibleMsgs(chatMsgs);
    // (?v=24, queue #16) New-messages pill: which messages arrived since
    // the last render, and whether any of them is my own (my own send
    // always scrolls to the bottom; other people's don't yank me down).
    var newItems = list.filter(function (item) { return !renderedIds[item.id]; });
    var newOwn = newItems.some(function (item) { return item.data.senderId === currentUser.uid; });
    var sig = list.map(function (item) {
      var m = item.data, reacts = m.reactions || {};
      return item.id + "|" + (m.text || "") + "|" + (m.edited ? 1 : 0) + "|" + Object.keys(reacts).length + "|" + (isRead(m) ? 1 : 0)
        + "|" + (m.pinned ? 1 : 0) + "|" + (m.forwarded ? 1 : 0) + "|" + (m.replyTo ? m.replyTo.id : "")
        + "|" + (msgTranslations[item.id] ? (msgTranslations[item.id].hidden ? "h" : "t") : "")
        + "|" + ((m.history || []).length)
        + "|" + (m.deletedForSender ? 1 : 0)
        + "|" + (m.type || "")
        + "|" + (m.contact ? m.contact.uid : "")
        + "|" + (m.poll ? m.poll.options.map(function (o) { var v = o.votes || []; return v.length + (v.indexOf(currentUser.uid) !== -1 ? "*" : ""); }).join(",") : "");
    }).join(";") + "|" + msgSearchQuery + "|sel:" + Object.keys(selectedIds).sort().join(",");
    if (sig === renderedSig && el.innerHTML) {
      if (nearBottom) el.scrollTop = el.scrollHeight;
      return;
    }
    renderedSig = sig;
    var html = "";
    list.forEach(function (item) {
      var m = item.data, id = item.id;
      var own = m.senderId === currentUser.uid;
      var time = fmtTime(m.createdAt);
      var body = "";
      if (m.poll) body = pollHtml(m, id);
      else if (m.contact) body = contactHtml(m);
      else if (m.type === "call") body = '<div class="call-msg">' + esc(m.text || "") + '</div>';
      else if (m.type === "sticker") {
        // (?v=24, queue #18) Sticker: one large emoji, no bubble. A
        // reply quote / forwarded label still shows above it.
        var sqHtml = "";
        if (m.replyTo && m.replyTo.id) {
          sqHtml = '<div class="reply-quote" data-reply-id="' + esc(m.replyTo.id) + '"><span class="reply-quote-name">' + esc(m.replyTo.senderName || "") + '</span><span class="reply-quote-text">' + esc(m.replyTo.text || "") + '</span></div>';
        }
        var sfHtml = m.forwarded ? '<div class="forwarded-label">↪ Forwarded</div>' : "";
        body = sqHtml + sfHtml + '<div class="sticker-msg">' + esc(m.text || m.emoji || "😀") + '</div>';
      }
      else if (m.type === "image") body = '<a href="' + esc(m.fileURL) + '" target="_blank" rel="noopener"><img class="msg-img" src="' + esc(m.fileURL) + '" alt="' + esc(m.fileName || "image") + '"></a>';
      else if (m.type === "voice") body = '<audio controls src="' + esc(m.fileURL) + '"></audio>';
      else if (m.type === "file") body = '<a href="' + esc(m.fileURL) + '" target="_blank" rel="noopener">📎 ' + esc(m.fileName || "file") + '</a>';
      else {
        // Reply quote (tap to jump to the original), Forwarded label,
        // clickable links, domain chip for single-URL messages, and an
        // inline translation when one was requested (?v=22).
        var quoteHtml = "";
        if (m.replyTo && m.replyTo.id) {
          quoteHtml = '<div class="reply-quote" data-reply-id="' + esc(m.replyTo.id) + '"><span class="reply-quote-name">' + esc(m.replyTo.senderName || "") + '</span><span class="reply-quote-text">' + esc(m.replyTo.text || "") + '</span></div>';
        }
        var fwdHtml = m.forwarded ? '<div class="forwarded-label">↪ Forwarded</div>' : "";
        var textHtml = linkifyText(m.text || "");
        var chipHtml = "";
        if (/^\s*https?:\/\/[^\s]+\s*$/.test(m.text || "")) {
          var dom = (m.text.match(/https?:\/\/([^\/\s]+)/) || [])[1] || "";
          if (dom) chipHtml = '<div class="link-chip">' + ICO.link + ' ' + esc(dom) + '</div>';
        }
        var trHtml = "";
        var tr = msgTranslations[id];
        if (tr && !tr.hidden) trHtml = '<div class="msg-translation">' + esc(tr.text) + ' <button type="button" class="translation-hide" data-tr-hide="' + id + '">Hide</button></div>';
        body = quoteHtml + fwdHtml + textHtml + chipHtml + trHtml;
      }
      var read = isRead(m);
      var tick = own ? '<span class="tick' + (read ? " read" : "") + '" title="' + (read ? "Read" : "Sent") + '">' + (read ? "✓✓" : "✓") + '</span>' : "";
      // (?v=24) Admin-chat oversight: the non-admin side never sees
      // "(edited)" in an admin chat — only the admin does.
      var edited = (m.edited && !adminOversight(activeChat)) ? ' <span class="edited">(edited)</span>' : "";
      // (?v=24) A message the sender deleted for themself still shows to
      // the admin, with a small red marker beneath it.
      var delMark = (m.deletedForSender && isAdminUser()) ? '<div class="msg-deleted-mark">' + ICO.trash + ' Deleted</div>' : "";
      var pinMark = m.pinned ? ' <span title="Pinned">' + ICO.pin + '</span>' : "";
      var reacts = m.reactions || {};
      var groups = {};
      Object.keys(reacts).forEach(function (uid) { var e = reacts[uid]; if (e) groups[e] = (groups[e] || 0) + 1; });
      var chips = Object.keys(groups).map(function (e) {
        return '<span class="react-chip' + (reacts[currentUser.uid] === e ? " mine" : "") + '">' + esc(e) + " " + groups[e] + "</span>";
      }).join("");
      // No reactions on polls (?v=24).
      var reactHtml = (!m.poll && chips) ? '<div class="react-row">' + chips + "</div>" : "";
      var isNew = !renderedIds[id];
      html += '<li id="msg-' + id + '" data-ts="' + ((m.createdAt && m.createdAt.toMillis) ? m.createdAt.toMillis() : 0) + '" class="' + (own ? "msg-own" : "") + (m.type === "sticker" ? " sticker" : "") + (m.type === "call" ? " call-sys" : "") + (isNew ? " msg-new" : "") + (selectedIds[id] ? " selected" : "") + '" data-id="' + id + '">' +
        '<div class="msg-meta"><span>' + esc(m.senderName || "") + "</span><span>" + esc(time) + "</span>" + edited + pinMark + tick + "</div>" +
        '<div class="msg-text">' + body + "</div>" + reactHtml + delMark + "</li>";
    });
    el.innerHTML = html || '<li class="muted">No messages yet. Say hello!</li>';
    list.forEach(function (item) { renderedIds[item.id] = 1; });
    renderedCount = list.length;
    if (msgSearchQuery) highlightSearch();
    if (pendingJumpMsgId) { var pj = pendingJumpMsgId; pendingJumpMsgId = null; setTimeout(function () { jumpToMessage(pj); }, 150); }
    // (?v=24, queue #16) Scroll only when already near the bottom or when
    // the new messages are my own — otherwise show the "↓ New messages"
    // pill instead of yanking the user down.
    if (nearBottom || newOwn) { el.scrollTop = el.scrollHeight; hideNewMsgPill(); }
    else if (newItems.length) showNewMsgPill(newItems.length);
    // (?v=32) Open-chat jump: land on the first unread message — or the
    // bottom when everything is read — never at the top. Runs once per
    // chat open, on the first render that actually has messages.
    if (activeChat && list.length && jumpDoneForChat !== activeChat.id) {
      jumpDoneForChat = activeChat.id;
      var jumpTarget = null;
      if (pendingJumpChatId === activeChat.id && pendingJumpNeeded) {
        var lastOwnAt = 0;
        list.forEach(function (it) { var t = it.data.createdAt && it.data.createdAt.toMillis ? it.data.createdAt.toMillis() : 0; if (it.data.senderId === currentUser.uid && t > lastOwnAt) lastOwnAt = t; });
        var floor = Math.max(pendingJumpAt || 0, lastOwnAt);
        for (var ji = 0; ji < list.length; ji++) {
          var jm = list[ji].data; var jt = jm.createdAt && jm.createdAt.toMillis ? jm.createdAt.toMillis() : 0;
          if (jm.senderId !== currentUser.uid && jt > floor) { jumpTarget = list[ji].id; break; }
        }
      }
      if (jumpTarget) {
        var tli = document.getElementById("msg-" + jumpTarget);
        if (tli) { el.scrollTop = Math.max(0, tli.offsetTop - 8); hideNewMsgPill(); }
        else el.scrollTop = el.scrollHeight;
      } else {
        el.scrollTop = el.scrollHeight; hideNewMsgPill();
      }
      pendingJumpChatId = null; pendingJumpNeeded = false; pendingJumpAt = 0;
    }
    // (?v=24, queue #21) Word effects: fire once per newly arrived
    // message — never on the first render of a chat (fxPrimedChat
    // guard) and never on re-render (newItems + played set).
    if (fxPrimedChat === (activeChat && activeChat.id)) {
      newItems.forEach(function (item) { maybePlayWordFx(item); });
    }
    fxPrimedChat = activeChat && activeChat.id;
  }
  // (?v=24, queue #16) "↓ New messages" pill: shown when new messages
  // arrive while the user has scrolled up; tap scrolls to the bottom.
  function showNewMsgPill(n) {
    if (!activeChat) return;
    newBelowCount += n;
    var t = newBelowCount === 1 ? "1 new message" : (newBelowCount + " new messages");
    $("newMsgPillText").textContent = t;
    $("newMsgPill").classList.remove("hidden");
  }
  function hideNewMsgPill() {
    newBelowCount = 0;
    var p = $("newMsgPill");
    if (p) p.classList.add("hidden");
  }
  // In-chat search (?v=22): highlight matches in the current chat and
  // keep the list of matching message ids for prev/next jumping.
  function highlightSearch() {
    var q = msgSearchQuery.toLowerCase();
    searchMatches = [];
    if (!q) { updateSearchCount(); return; }
    Array.prototype.forEach.call($("chatMessages").querySelectorAll("li[data-id]"), function (li) {
      var body = li.querySelector(".msg-text");
      if (!body) return;
      var found = false;
      var walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null);
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        var rest = node.nodeValue, lower = rest.toLowerCase();
        if (lower.indexOf(q) === -1) return;
        found = true;
        var frag = document.createDocumentFragment();
        var pos = 0;
        while (true) {
          var i = lower.indexOf(q, pos);
          if (i === -1) { frag.appendChild(document.createTextNode(rest.slice(pos))); break; }
          frag.appendChild(document.createTextNode(rest.slice(pos, i)));
          var mark = document.createElement("mark");
          mark.className = "search-hit";
          mark.textContent = rest.slice(i, i + q.length);
          frag.appendChild(mark);
          pos = i + q.length;
        }
        node.parentNode.replaceChild(frag, node);
      });
      if (found) searchMatches.push(li.getAttribute("data-id"));
    });
    updateSearchCount();
  }
  function updateSearchCount() {
    var c = $("msgSearchCount");
    if (!c) return;
    c.textContent = searchMatches.length ? ((searchIdx + 1) + "/" + searchMatches.length) : "0/0";
  }
  function jumpToSearchMatch(dir) {
    if (!searchMatches.length) return;
    searchIdx = (searchIdx + dir + searchMatches.length) % searchMatches.length;
    Array.prototype.forEach.call($("chatMessages").querySelectorAll("li.search-current"), function (li) { li.classList.remove("search-current"); });
    var li = document.getElementById("msg-" + searchMatches[searchIdx]);
    if (li) {
      li.classList.add("search-current");
      li.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    updateSearchCount();
  }
  // Long-press message sheet (?v=17): the tiny per-message buttons were
  // hard to tap and their inline picker/menu vanished on every re-render.
  // The sheet lives outside #chatMessages, so it survives re-renders.
  var sheetMsgId = null;
  var confirmMsgId = null;
  var deleteChoiceMsgId = null; // (?v=24, queue #18) "Delete for me" choice sheet
  var SHEET_EMOJIS = ["❤️", "😂", "😮", "😢", "👍", "🙏"];
  // (?v=24, queue #17) Any-emoji reactions: the composer emoji picker
  // doubles as the reaction picker. When reactMsgId is set, tapping an
  // emoji in the panel reacts on that message instead of typing it.
  var reactMsgId = null;
  function hideEmojiPanel() {
    $("emojiPanel").classList.add("hidden");
    $("emojiPanel").classList.remove("react-mode");
    reactMsgId = null;
  }
  function sheetItem(id) {
    var found = null;
    chatMsgs.forEach(function (m) { if (m.id === id) found = m; });
    return found;
  }
  function openMsgSheet(id) {
    var item = sheetItem(id);
    if (!item || !currentUser) return;
    if (document.querySelector(".msg-edit-input")) return;
    sheetMsgId = id;
    var own = item.data.senderId === currentUser.uid;
    var current = (item.data.reactions || {})[currentUser.uid];
    $("msgSheetReacts").innerHTML = SHEET_EMOJIS.map(function (e) {
      return '<button type="button" data-emoji="' + e + '"' + (current === e ? ' class="mine"' : "") + ">" + e + "</button>";
    }).join("") +
      // (?v=24, queue #17) "+" opens the full 40-emoji picker for any
      // reaction. The 6 quick emojis above are unchanged. Polls never
      // reach here: the whole reacts row is hidden for poll messages.
      '<button type="button" class="react-more" data-react-more="1" aria-label="More reactions">+</button>';
    $("msgSheetEdit").classList.toggle("hidden", !own);
    $("msgSheetDelete").classList.toggle("hidden", !own);
    // (?v=24) Polls: no reactions and no edit — only Reply / Forward /
    // Pin / Star / Copy / Translate / Report / Delete.
    // (?v=24, queue #18) Stickers: no edit either (reactions stay on).
    // (?v=24, queue #20) Call log messages: no edit either.
    $("msgSheetReacts").classList.toggle("hidden", !!item.data.poll);
    if (item.data.poll || item.data.type === "sticker" || item.data.type === "call") $("msgSheetEdit").classList.add("hidden");
    // ?v=22: Pin/Unpin + Star/Unstar labels follow the message state;
    // Edit history shows only on edited messages that have a history —
    // and (?v=24) never on the non-admin side of an admin chat.
    $("msgSheetPin").innerHTML = item.data.pinned ? ICO.pin + " Unpin" : ICO.pin + " Pin";
    var starred = ((me() && me().starredMsgs) || []).some(function (s) { return s.msgId === id; });
    $("msgSheetStar").innerHTML = starred ? ICO.star + " Unstar" : ICO.star + " Star";
    $("msgSheetHistory").classList.toggle("hidden", !(item.data.edited && (item.data.history || []).length) || adminOversight(activeChat));
    $("msgSheetBackdrop").classList.remove("hidden");
    $("msgSheet").classList.remove("hidden");
  }
  function closeMsgSheet() {
    sheetMsgId = null;
    $("msgSheetBackdrop").classList.add("hidden");
    $("msgSheet").classList.add("hidden");
  }
  function openDeleteConfirm() {
    var id = sheetMsgId;
    closeMsgSheet();
    // (?v=24) Admin-chat oversight: the non-admin side deletes for
    // themself only — the admin keeps the message. No choice is offered
    // there; the single one-sided delete stays exactly as it was.
    var forMeOnly = activeChat && adminOversight(activeChat);
    if (forMeOnly) {
      openConfirm("Delete this message?", "This deletes it for you only. The admin will still see it.", "Delete", function () { if (id) doDelete(id); });
      return;
    }
    // (?v=24, queue #18) Normal chats: two choices — hard delete for
    // everyone, or hide it from my view only ("Delete for me", reusing
    // the #13 deletedForSender flag; the other side keeps seeing the
    // message normally, with NO marker). No rules change: the staged
    // #13 update branch already lets the sender set deletedForSender
    // in any direct chat — it was never scoped to admin chats.
    deleteChoiceMsgId = id;
    $("deleteChoiceBackdrop").classList.remove("hidden");
    $("deleteChoiceSheet").classList.remove("hidden");
  }
  function closeDeleteChoice() {
    deleteChoiceMsgId = null;
    $("deleteChoiceBackdrop").classList.add("hidden");
    $("deleteChoiceSheet").classList.add("hidden");
  }
  function closeDeleteConfirm() { closeConfirm(); }
  function doReact(id, emoji) {
    var item = sheetItem(id);
    if (!item || !currentUser) return;
    var current = (item.data.reactions || {})[currentUser.uid];
    var patch = {}; patch["reactions." + currentUser.uid] = (current === emoji) ? null : emoji;
    fb.updateDoc(msgRef(id), patch).catch(function () {});
  }
  function doDelete(id, forMe) {
    var item = sheetItem(id);
    if (!item || !currentUser || item.data.senderId !== currentUser.uid) return;
    // Last-message recompute uses the messages still visible to me, so a
    // sender-deleted or expired message's text never becomes the preview.
    var vis = visibleMsgs(chatMsgs);
    var wasLast = vis.length && vis[vis.length - 1].id === id;
    var prevText = (wasLast && vis.length > 1) ? (vis[vis.length - 2].data.text || "") : "";
    // (?v=24, queue #18) My own delete rewrites the chat preview — sync
    // the local last-seen text so the chats listener does not mark this
    // chat unread for my own delete.
    if (wasLast && activeChat) lastSeenMsg["direct:" + activeChat.id] = prevText;
    // (?v=24) Admin-chat oversight: when the non-admin sender deletes in
    // a chat with the admin, do NOT remove the doc — flag it instead.
    // It vanishes from the sender's view; the admin keeps the text with
    // a red "Deleted" marker. The admin's own delete keeps the old
    // behavior (hard delete for everyone).
    // (?v=24, queue #18) "Delete for me" in a normal chat uses the same
    // flag: the message vanishes from my view only, the other side keeps
    // seeing it normally with NO marker.
    if (adminOversight(activeChat) || forMe) {
      fb.updateDoc(msgRef(id), { deletedForSender: true }).then(function () {
        if (!wasLast) return;
        var parent = fb.doc(fb.db, activeChat.path.split("/")[0], activeChat.id);
        return fb.updateDoc(parent, { lastMessage: prevText, lastMessageAt: fb.serverTimestamp() });
      }).catch(function () {});
      return;
    }
    fb.deleteDoc(msgRef(id)).then(function () {
      if (!wasLast) return;
      var parent = fb.doc(fb.db, activeChat.path.split("/")[0], activeChat.id);
      return fb.updateDoc(parent, { lastMessage: prevText, lastMessageAt: fb.serverTimestamp() });
    }).catch(function () {});
  }
  function startEditMessage(id, text) {
    var li = $("chatMessages").querySelector('li[data-id="' + id + '"]');
    if (!li) return;
    var p = li.querySelector(".msg-text");
    if (!p) return;
    p.innerHTML = '<input class="msg-edit-input" type="text" value="' + esc(text) + '">' +
      '<span class="msg-edit-btns"><button type="button" class="btn small" data-edit-save="' + id + '">Save</button>' +
      '<button type="button" class="btn small secondary" data-edit-cancel="1">Cancel</button></span>';
    var input = p.querySelector(".msg-edit-input");
    input.focus();
    try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) {}
    p.querySelector("[data-edit-save]").addEventListener("click", function () {
      var v = input.value.trim();
      if (!v) return;
      // Edit history (?v=22): keep the previous text (newest first, max 10).
      var item = sheetItem(id);
      var hist = ((item && item.data.history) || []).slice();
      hist.unshift({ text: text || "", at: Date.now() });
      fb.updateDoc(msgRef(id), { text: v, edited: true, editedAt: fb.serverTimestamp(), history: hist.slice(0, 10) })
        .then(function () { renderMessages(); }).catch(function () {});
    });
    p.querySelector("[data-edit-cancel]").addEventListener("click", function () { renderMessages(); });
  }

  // (?v=24) Self-healing lastMessage: when a direct chat opens and its
  // doc lastMessage is still "" (docs that predate the field), backfill
  // it from the latest loaded message, so the list preview — and the
  // unread check in noteChatChanges — see real text. Runs once per chat
  // per session; participants may update the doc (no rules change).
  function backfillLastMessage(chat) {
    if (!chat || chat.kind !== "direct" || !currentUser || !chatMsgs.length) return;
    if (lastMsgBackfilled[chat.id]) return;
    var listChat = null;
    (chatListData.chats || []).forEach(function (cc) { if (cc.id === chat.id) listChat = cc; });
    if (!listChat || listChat.lastMessage) return;
    lastMsgBackfilled[chat.id] = true;
    // (?v=24) Heal from the latest message VISIBLE to me — never backfill
    // a sender-deleted or expired message's text into the list preview.
    var vis = visibleMsgs(chatMsgs);
    if (!vis.length) return;
    var lm = vis[vis.length - 1].data;
    var preview = msgPreviewText(lm);
    if (!preview) return;
    fb.updateDoc(fb.doc(fb.db, "chats", chat.id), { lastMessage: preview, lastMessageAt: lm.createdAt || fb.serverTimestamp() }).catch(function () {});
    listChat.lastMessage = preview;
    if (lm.createdAt) listChat.lastMessageAt = lm.createdAt;
    renderChatList();
  }

  function openChat(chat) {
    closeAllViews();
    // (?v=24, queue #16) A fresh chat starts with no pill and no
    // selection left over from another chat.
    exitSelectMode();
    hideNewMsgPill();
    activeChat = chat;
    // (?v=32) Jump target for the first render: capture the read state
    // BEFORE the unread marks are cleared below (markRead runs later).
    pendingJumpChatId = chat.id;
    pendingJumpAt = readAllAtForMe() || 0;
    pendingJumpNeeded = !!(unreadChats[chat.id] || ((me() && me().unreadChats) || []).indexOf(chat.id) !== -1);
    jumpDoneForChat = null;
    document.body.classList.add("chat-open"); // full-screen chat
    $("chatCard").classList.remove("hidden");
    $("chatTitle").textContent = chatNickname(chat.id) || chat.title;
    $("chatHint").classList.add("hidden");
    $("composer").classList.remove("hidden");
    // This chat is no longer unread (?v=22).
    // (?v=24, queue #17) Opening also clears a manual "mark as unread"
    // stored on my users doc (same as the existing read-clearing).
    delete unreadChats[chat.id];
    var mu = (me() && me().unreadChats) || [];
    if (mu.indexOf(chat.id) !== -1) {
      var keptUnread = mu.filter(function (id) { return id !== chat.id; });
      if (usersByUid[currentUser.uid]) usersByUid[currentUser.uid].unreadChats = keptUnread;
      fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), { unreadChats: keptUnread }).catch(function () {});
    }
    recalcUnreadCount();
    renderChatList();
    // Draft + wallpaper for this chat (?v=22); hide chat panels.
    $("chatInput").value = getDrafts()[chat.id] || "";
    if (window.__tbSyncSendBtn) window.__tbSyncSendBtn(); // (?v=35) send-button morph follows the restored draft
    $("chatInput").disabled = false;
    $("sendMsgBtn").disabled = false;
    applyWallpaper(chat.id);
    closeChatPanels();
    replyTo = null;
    hideReplyBar();
    var ca = $("chatAvatar");
    if (chat.kind === "direct" && chat.otherUid) { ca.classList.remove("hidden"); setAvatarEl(ca, usersByUid[chat.otherUid]); }
    else ca.classList.add("hidden");
    if (unsubMessages) unsubMessages();
    if (unsubPresence) { unsubPresence(); unsubPresence = null; }
    // Online status + typing in the chat header; read receipts from the chat doc.
    presenceUser = null;
    if (chat.kind === "direct" && chat.otherUid) {
      presenceUser = usersByUid[chat.otherUid] || null;
      updateChatStatus();
      unsubPresence = fb.onSnapshot(fb.doc(fb.db, "users", chat.otherUid), function (d) {
        if (d.exists()) { usersByUid[chat.otherUid] = d.data(); presenceUser = d.data(); updateChatStatus(); }
      });
      // Read receipts + typing live on the chat doc (participants may
      // update it — no rules change needed for these two).
      if (unsubChatDoc) { unsubChatDoc(); unsubChatDoc = null; }
      unsubChatDoc = fb.onSnapshot(fb.doc(fb.db, "chats", chat.id), function (d) {
        if (!d.exists() || !activeChat || activeChat.id !== chat.id) return;
        var data = d.data();
        chatSeenBy = data.seenBy || {};
        chatTyping = data.typing || {};
        chatDocData = data; // (?v=24) live disappearTimer for this chat
        updateDisappearNotice();
        updateChatStatus();
        renderMessages();
      });
      markRead();
    } else if (chat.kind === "group") {
      var n = chat.membersCount || 0;
      $("chatStatus").textContent = n ? ("Group · " + n + " member" + (n === 1 ? "" : "s")) : "Group";
    } else {
      $("chatStatus").textContent = "";
    }
    var q = fb.query(fb.collection(fb.db, chat.path.split("/")[0], chat.id, "messages"), fb.orderBy("createdAt", "asc"));
    unsubMessages = fb.onSnapshot(q, function (snap) {
      chatMsgs = [];
      snap.forEach(function (d) { chatMsgs.push({ id: d.id, data: d.data() }); });
      renderMessages();
      backfillLastMessage(chat); // (?v=24) heal an empty doc lastMessage from the latest message
      // Notification for messages arriving in another chat is handled by
      // the chats listener via unread badge; in-chat arrival needs no badge.
      markRead();
    });
    // (?v=24) Disappearing messages: while such a chat is open, re-render
    // once a minute so messages drop out of view when they expire (the
    // docs stay in Firestore — no server work).
    if (disappearTick) { clearInterval(disappearTick); disappearTick = null; }
    if (adminOversight(chat)) {
      disappearTick = setInterval(function () { if (activeChat) { renderMessages(); renderChatList(); } }, 60000);
    }
    updateDisappearNotice();
    updateMsgBar();
  }

  function closeChat() {
    // (?v=24, queue #16) Leave selection mode and hide the pill with the chat.
    exitSelectMode();
    hideNewMsgPill();
    hideEmojiPanel(); // (?v=24, queue #17) forget a pending reaction pick
    clearTyping();
    if (activeChat) saveDraft(activeChat.id, $("chatInput").value.trim());
    document.body.classList.remove("chat-open");
    $("chatCard").classList.add("hidden");
    if (unsubMessages) { unsubMessages(); unsubMessages = null; }
    if (unsubPresence) { unsubPresence(); unsubPresence = null; }
    if (unsubChatDoc) { unsubChatDoc(); unsubChatDoc = null; }
    if (typingTimer) { clearTimeout(typingTimer); typingTimer = null; }
    // (?v=24) Stop the disappearing-messages tick; forget the chat doc.
    if (disappearTick) { clearInterval(disappearTick); disappearTick = null; }
    chatDocData = null;
    $("disappearNotice").classList.add("hidden");
    activeChat = null;
    chatMsgs = []; chatSeenBy = {}; chatTyping = {}; presenceUser = null; renderedCount = 0;
    renderedSig = ""; renderedIds = {};
    replyTo = null;
    hideReplyBar();
    closeChatPanels();
    applyWallpaper(null);
    $("chatInput").value = "";
    if (window.__tbSyncSendBtn) window.__tbSyncSendBtn(); // (?v=35) send-button morph follows the cleared input
    updateMsgBar();
    $("chatInput").disabled = false;
    setRequestMode(null);
    $("sendMsgBtn").disabled = false;
    $("composer").classList.add("hidden");
    $("chatHint").classList.remove("hidden");
    $("chatTitle").textContent = "Select a chat";
    $("chatMessages").innerHTML = "";
    $("chatStatus").textContent = "";
  }

  /* System back button (Android, ?v=21): the APK calls this on back
     press. Returns true if the app handled it (stay in the app),
     false to exit. Order: sheet/confirm -> close chat -> close panels
     -> Messaging back to Dictionary -> Dictionary exits. */
  window.handleSystemBack = function () {
    // (?v=24, queue #20) Back during a call hangs up; back on an
    // incoming call declines it. The lock screen is never bypassed.
    if (incomingCall) { declineIncomingCall(); return true; }
    if (callState) { endCall(false); return true; }
    if ($("chatPreview") && !$("chatPreview").classList.contains("hidden")) { closeChatPreview(); return true; }
    if ($("storyViewer") && !$("storyViewer").classList.contains("hidden")) { closeStoryViewer(); return true; }
    if ($("storyCreateSheet") && !$("storyCreateSheet").classList.contains("hidden")) { closeStoryCreate(); return true; }
    if ($("chatSheet") && !$("chatSheet").classList.contains("hidden")) { closeChatSheet(); return true; }
    if ($("disappearSheet") && !$("disappearSheet").classList.contains("hidden")) { closeDisappearSheet(); return true; }
    if ($("forwardSheet") && !$("forwardSheet").classList.contains("hidden")) { closeForwardSheet(); return true; }
    if ($("forgotSheet") && !$("forgotSheet").classList.contains("hidden")) { closeForgotSheet(); return true; }
    if ($("feedbackSheet") && !$("feedbackSheet").classList.contains("hidden")) { closeFeedbackSheet(); return true; }
    if ($("secretWordSheet") && !$("secretWordSheet").classList.contains("hidden")) { closeSecretWordSheet(); return true; }
    if ($("shareAppSheet") && !$("shareAppSheet").classList.contains("hidden")) { closeShareAppSheet(); return true; }
    if ($("pollSheet") && !$("pollSheet").classList.contains("hidden")) { closePollSheet(); return true; }
    if ($("attachSheet") && !$("attachSheet").classList.contains("hidden")) { closeAttachSheet(); return true; }
    if ($("contactSheet") && !$("contactSheet").classList.contains("hidden")) { closeContactSheet(); return true; }
    if ($("privacySheet") && !$("privacySheet").classList.contains("hidden")) { closePrivacyChooser(); return true; }
    if ($("accountSheet") && !$("accountSheet").classList.contains("hidden")) { closeAccountSheet(); return true; }
    if ($("reportSheet") && !$("reportSheet").classList.contains("hidden")) { closeReportSheet(); return true; }
    if ($("historyBox") && !$("historyBox").classList.contains("hidden")) { closeHistoryBox(); return true; }
    if ($("chatMenu") && !$("chatMenu").classList.contains("hidden")) { $("chatMenu").classList.add("hidden"); return true; }
    if ($("pinnedPanel") && !$("pinnedPanel").classList.contains("hidden")) { $("pinnedPanel").classList.add("hidden"); return true; }
    if ($("wallpaperRow") && !$("wallpaperRow").classList.contains("hidden")) { $("wallpaperRow").classList.add("hidden"); $("wallpaperCustomRow").classList.add("hidden"); return true; }
    if ($("msgSearchBar") && !$("msgSearchBar").classList.contains("hidden")) { closeMsgSearch(); return true; }
    if ($("msgSheet") && !$("msgSheet").classList.contains("hidden")) { closeMsgSheet(); return true; }
    if ($("deleteChoiceSheet") && !$("deleteChoiceSheet").classList.contains("hidden")) { closeDeleteChoice(); return true; }
    if ($("pinSheet") && !$("pinSheet").classList.contains("hidden")) { closePinSheet(); return true; }
    if ($("confirmBox") && !$("confirmBox").classList.contains("hidden")) { closeConfirm(); return true; }
    if ($("msgMenu") && !$("msgMenu").classList.contains("hidden")) { closeMsgMenu(); return true; }
    // (?v=24, queue #16) Back exits selection mode before leaving the chat.
    if (selectMode) { exitSelectMode(); return true; }
    if (!$("chatProfileView").classList.contains("hidden")) { closeChatProfile(); return true; }
    if (document.body.classList.contains("chat-open")) { closeChat(); return true; }
    if (!$("previewView").classList.contains("hidden")) { closePreviewView(); return true; }
    if ($("userDetailCard") && !$("userDetailCard").classList.contains("hidden")) { closeUserDetail(); return true; }
    if (!$("adminView").classList.contains("hidden")) { closeAdminView(); return true; }
    if (!$("privacyView").classList.contains("hidden")) { closePrivacyView(); return true; }
    if (!$("accountView").classList.contains("hidden")) { closeAccountView(); return true; }
    if (!$("profileView").classList.contains("hidden")) { closeProfileView(); return true; }
    if (!$("themeView").classList.contains("hidden")) { closeThemeView(); return true; }
    if (!$("msgPrivacyView").classList.contains("hidden")) { closeMsgPrivacyView(); return true; }
    if (!$("fontSizeView").classList.contains("hidden")) { closeFontSizeView(); return true; }
    if (!$("msgSoundView").classList.contains("hidden")) { closeMsgSoundView(); return true; }
    if (!$("wordFxView").classList.contains("hidden")) { closeWordFxView(); return true; }
    if (!$("blockedView").classList.contains("hidden")) { closeBlockedView(); return true; }
    if (!$("settingsView").classList.contains("hidden")) { closeSettingsView(); return true; }
    if (!$("findView").classList.contains("hidden")) { closeFindView(); return true; }
    if (!$("newMsgView").classList.contains("hidden")) { closeNewMsgView(); return true; }
    if (!$("savedView").classList.contains("hidden")) { closeSavedView(); return true; }
    if (!$("storyArchiveView").classList.contains("hidden")) { closeStoryArchive(); return true; }
    if (!$("qrView").classList.contains("hidden")) { closeQrView(); return true; }
    if (!$("storyDraftsView").classList.contains("hidden")) { closeStoryDrafts(); return true; }
    if (!$("msgView").classList.contains("hidden")) { switchView("dict"); return true; }
    return false;
  };

  // Core send (?v=22): used by the composer, replies and forwards.
  // A failed send (blocked / privacy / banned) shows a toast.
  function sendToChat(chatId, kind, text, extra) {
    if (!currentUser) return Promise.reject(new Error("not signed in"));
    var data = {
      senderId: currentUser.uid, senderName: ownName(),
      text: text || "", type: (extra && extra.type) || "text",
      fileURL: (extra && extra.fileURL) || "", fileName: (extra && extra.fileName) || "",
      createdAt: fb.serverTimestamp()
    };
    if (extra && extra.replyTo) data.replyTo = extra.replyTo;
    if (extra && extra.forwarded) data.forwarded = true;
    // (?v=24) Polls: the message carries poll {question, options}.
    if (extra && extra.poll) data.poll = extra.poll;
    // (?v=24, queue #16) Contact cards: the payload is name + username
    // only — never email/phone. No rules change: the message-create rule
    // has no field whitelist.
    if (extra && extra.contact) data.contact = extra.contact;
    var preview = (extra && extra.contact) ? ICO.user + " Contact: " + contactDisplay(extra.contact)
      : (text || ((extra && extra.poll) ? ICO.chart + " Poll: " + extra.poll.question : ("[" + data.type + "]")));
    var coll = kind === "group" ? "groups" : "chats";
    var parent = fb.doc(fb.db, coll, chatId);
    // (?v=24) A direct chat doc is created on FIRST SEND, never on open:
    // the parent must exist before the message, or the rules (which read
    // the parent's participants) deny the send.
    var ensure = Promise.resolve();
    if (kind === "direct" && extra && extra.otherUid) {
      ensure = fb.setDoc(parent, { type: "direct", participants: [currentUser.uid, extra.otherUid],
        // (?v=24) Never write "" as lastMessage here: the follow-up update
        // normally overwrites it, but if that update fails the "" would
        // stick and the list would preview as "Personal chat" again.
        createdAt: fb.serverTimestamp(), lastMessage: preview, lastMessageAt: fb.serverTimestamp() }, { merge: true });
    }
    return ensure.then(function () {
      return fb.addDoc(fb.collection(fb.db, coll, chatId, "messages"), data);
    }).then(function () {
      fb.updateDoc(parent, { lastMessage: preview, lastMessageAt: fb.serverTimestamp() }).catch(function () {});
    }).catch(function () {
      showToast("Message could not be sent");
      throw new Error("send failed");
    });
  }
  // (?v=24, queue #18) Stickers: one large emoji, no bubble. The text
  // carries the emoji and type "sticker" drives the rendering. Reply,
  // copy and reactions work as normal; edit is hidden in the sheet.
  // Delete follows normal message delete (incl. the #13 one-sided flag
  // in admin chats). No rules change: the message-create rule has no
  // field whitelist, and "sticker" is just a type value.
  function sendSticker(emoji) {
    if (!activeChat || !currentUser || !emoji) return;
    if (requestMode === "request" || requestMode === "pending") return;
    sendMessage(emoji, { type: "sticker" });
  }
  function sendMessage(text, extra) {
    if (!activeChat || !currentUser) return;
    if (requestMode === "request") { sendRequest(text); return; }
    if (requestMode === "pending") return;
    var ex = extra || {};
    if (replyTo) { ex.replyTo = replyTo; trackFeature("reply"); }
    // (?v=24) The first send creates the chat doc (see sendToChat).
    if (activeChat.kind === "direct") ex.otherUid = activeChat.otherUid;
    sendToChat(activeChat.id, activeChat.kind, text, ex).then(function () {
      clearTyping();
      replyTo = null;
      hideReplyBar();
      clearDraft(activeChat.id);
    }).catch(function () {
      // A privacy-denied send offers the request path instead
      // (never for the admin or the TRexi bot — both are exempt).
      var other = activeChat.otherUid && usersByUid[activeChat.otherUid];
      if (other && other.msgPrivacy === "selected" && ((other.allowedUsers || []).indexOf(currentUser.uid) === -1) && !isAdminUser() && !isBotUser(other)) {
        setRequestMode("request");
        updateChatStatus();
        showToast("Send a request instead.");
      }
    });
  }

  // Notification body is NEVER the message text or the sender name —
  // it shows a random dictionary word + its Bangla meaning instead.
  function randomWordMeaning() {
    var w = DICT[Math.floor(Math.random() * DICT.length)];
    return "📖 " + w.en + " — " + w.bn;
  }

  function notifyIfHidden(title, body) {
    if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
      try { new Notification(title, { body: body }); } catch (e) {}
    }
  }

  /* ---------- Message sound (?v=24, queue #18) ----------
     Default OFF. When ON, a short soft beep (Web Audio oscillator —
     no audio files) plays when a new message arrives in a chat that is
     NOT currently open, while the app is in the foreground. Muted chats
     never beep. Per-device setting in localStorage, independent of the
     (placeholder) "Enable notifications" button. */
  var audioCtx = null;
  function msgSoundOn() {
    try { return localStorage.getItem("trexibook-msg-sound") === "1"; } catch (e) { return false; }
  }
  function renderMsgSound() {
    var on = msgSoundOn();
    $("msgSoundOnBtn").className = "btn small " + (on ? "" : "secondary");
    $("msgSoundOffBtn").className = "btn small " + (on ? "secondary" : "");
  }
  function setMsgSound(on) {
    try { localStorage.setItem("trexibook-msg-sound", on ? "1" : "0"); } catch (e) {}
    renderMsgSound();
  }
  function playMsgBeep() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine"; o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + 0.4);
    } catch (e) {}
  }

  /* ================= Voice / video calls (?v=24, queue #20) ================
     WebRTC 1:1 only, no group calls. Signaling via Firestore: one doc
     per chat in `calls/{chatId}` {fromUid, toUid, kind, state, offer,
     answer, ice: {uid: [candidateJson...]}}. Google public STUN only —
     NO TURN server on the free plan, so calls may fail on some mobile
     networks (symmetric NAT) — that limitation is honest and stated.
     Call buttons live in the chat header only; nothing leaks into the
     Dictionary view or the secret-word flow. After a call ends, the
     ender posts a system message ("📞 Voice call · 2:34", type
     "call"); missed/declined calls post nothing. */
  var CALL_ICE = [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }, { urls: "stun:stun2.l.google.com:19302" }];
  var callPc = null, callStream = null, callDocUnsub = null, callRemoteIceAdded = 0;
  var callState = null; // {chatId, otherUid, kind, role, startMs, timerInt, muted, videoOff}
  var incomingCall = null; // {chatId, fromUid, kind}
  var unsubIncomingCalls = null;
  var callSpeakerDefault = true;
  function callDocRef(chatId) { return fb.doc(fb.db, "calls", chatId); }
  function startIncomingCallListener() {
    stopIncomingCallListener();
    if (!fb || !currentUser) return;
    // Single-field query only (no composite index needed); state is
    // filtered client-side. Blocked callers never ring.
    unsubIncomingCalls = fb.onSnapshot(fb.query(fb.collection(fb.db, "calls"), fb.where("toUid", "==", currentUser.uid)), function (snap) {
      snap.forEach(function (d) {
        var c = d.data();
        if (c.state !== "ringing" || c.fromUid === currentUser.uid) return;
        if (callState || incomingCall) return; // busy: caller times out
        var my = me() || {};
        if ((my.blockedUids || []).indexOf(c.fromUid) !== -1) return;
        incomingCall = { chatId: d.id, fromUid: c.fromUid, kind: c.kind || "voice" };
        var u = usersByUid[c.fromUid];
        $("incomingCallName").textContent = (u && (u.displayName || u.username)) || "Someone";
        $("incomingCallKind").textContent = "Incoming " + (incomingCall.kind === "video" ? "video" : "voice") + " call";
        $("incomingCallSheet").classList.remove("hidden");
      });
    });
  }
  function stopIncomingCallListener() { if (unsubIncomingCalls) { try { unsubIncomingCalls(); } catch (e) {} unsubIncomingCalls = null; } }
  function showCallScreen(kind, status) {
    var u = callState ? usersByUid[callState.otherUid] : null;
    $("callName").textContent = (u && (u.displayName || u.username)) || "Call";
    $("callStatus").textContent = status;
    $("callTimer").textContent = "";
    $("callVideoBtn").classList.toggle("hidden", kind !== "video");
    $("callLocalVideo").classList.toggle("hidden", kind !== "video");
    $("callRemoteVideo").classList.toggle("hidden", kind !== "video");
    $("callMuteBtn").textContent = "🎙️ Mute";
    $("callVideoBtn").textContent = "📹 Video";
    $("callSpeakerBtn").textContent = "🔊 Speaker";
    $("callScreen").classList.remove("hidden");
  }
  function attachLocalStream() { var lv = $("callLocalVideo"); if (lv && callStream) { lv.srcObject = callStream; lv.play().catch(function () {}); } }
  function attachRemoteStream(stream) {
    if (!stream) return;
    if (callState && callState.kind === "video") { var rv = $("callRemoteVideo"); rv.srcObject = stream; rv.play().catch(function () {}); }
    else { var ra = $("callRemoteAudio"); ra.srcObject = stream; ra.play().catch(function () {}); }
  }
  function markCallActive() {
    if (!callState || callState.startMs) return;
    callState.startMs = Date.now();
    $("callStatus").textContent = "In call";
    $("callTimer").textContent = "0:00";
    if (callState.timerInt) clearInterval(callState.timerInt);
    callState.timerInt = setInterval(function () {
      if (!callState || !callState.startMs) return;
      var s = Math.floor((Date.now() - callState.startMs) / 1000);
      $("callTimer").textContent = Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
    }, 1000);
  }
  function listenCallDoc(chatId) {
    if (callDocUnsub) { try { callDocUnsub(); } catch (e) {} }
    callDocUnsub = fb.onSnapshot(callDocRef(chatId), function (d) {
      if (!callState) return;
      if (!d.exists()) { endCall(true); return; }
      var data = d.data();
      if (data.state === "declined") { showToast("Call declined."); endCall(true); return; }
      if (data.state === "ended") { endCall(true); return; }
      if (callState.role === "caller" && data.answer && callPc && !callPc.currentRemoteDescription) {
        callPc.setRemoteDescription(new RTCSessionDescription(data.answer)).then(function () { markCallActive(); }).catch(function () {});
      }
      var otherIce = (data.ice && data.ice[callState.otherUid]) || [];
      for (var i = callRemoteIceAdded; i < otherIce.length; i++) {
        callRemoteIceAdded++;
        try { var cand = JSON.parse(otherIce[i]); if (callPc) callPc.addIceCandidate(new RTCIceCandidate(cand)).catch(function () {}); } catch (e) {}
      }
    });
  }
  function cleanupCallMedia() {
    if (callStream) { callStream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} }); callStream = null; }
    if (callPc) { try { callPc.close(); } catch (e) {} callPc = null; }
    callRemoteIceAdded = 0;
    var rv = $("callRemoteVideo"); if (rv) rv.srcObject = null;
    var ra = $("callRemoteAudio"); if (ra) ra.srcObject = null;
    var lv = $("callLocalVideo"); if (lv) lv.srcObject = null;
  }
  function endCall(silent) {
    var st = callState;
    if (callDocUnsub) { try { callDocUnsub(); } catch (e) {} callDocUnsub = null; }
    if (st && st.timerInt) clearInterval(st.timerInt);
    if (st) {
      // Only an answered call posts a system message; missed/declined
      // calls post nothing. The other side's listener ends silently.
      if (!silent && st.startMs) {
        var dur = Math.floor((Date.now() - st.startMs) / 1000);
        var label = (st.kind === "video" ? "📹 Video call" : "📞 Voice call") + " · " + Math.floor(dur / 60) + ":" + ("0" + (dur % 60)).slice(-2);
        sendToChat(st.chatId, "direct", label, { type: "call", otherUid: st.otherUid }).catch(function () {});
      }
      fb.deleteDoc(callDocRef(st.chatId)).catch(function () {});
    }
    callState = null;
    cleanupCallMedia();
    $("callScreen").classList.add("hidden");
    $("callStatus").textContent = "Calling…";
    $("callTimer").textContent = "";
  }
  function startCall(kind) {
    if (!activeChat || activeChat.kind !== "direct" || !currentUser || !activeChat.otherUid) return;
    if (callState) { showToast("Already in a call."); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof RTCPeerConnection === "undefined") { showToast("Calls are not supported on this device."); return; }
    var otherUid = activeChat.otherUid, chatId = activeChat.id;
    navigator.mediaDevices.getUserMedia(kind === "video" ? { audio: true, video: true } : { audio: true, video: false }).then(function (stream) {
      callStream = stream;
      callState = { chatId: chatId, otherUid: otherUid, kind: kind, role: "caller", startMs: 0, timerInt: null, muted: false, videoOff: false };
      showCallScreen(kind, "Calling…");
      attachLocalStream();
      var pc = new RTCPeerConnection({ iceServers: CALL_ICE });
      callPc = pc;
      stream.getTracks().forEach(function (t) { pc.addTrack(t, stream); });
      pc.ontrack = function (ev) { attachRemoteStream(ev.streams[0]); };
      pc.onicecandidate = function (ev) {
        if (!ev.candidate) return;
        var patch = {}; patch["ice." + currentUser.uid] = fb.arrayUnion(JSON.stringify(ev.candidate));
        fb.updateDoc(callDocRef(chatId), patch).catch(function () {});
      };
      return pc.createOffer().then(function (offer) {
        return pc.setLocalDescription(offer).then(function () {
          return fb.setDoc(callDocRef(chatId), { fromUid: currentUser.uid, toUid: otherUid, kind: kind, state: "ringing", offer: { type: offer.type, sdp: offer.sdp }, createdAt: fb.serverTimestamp() });
        });
      }).then(function () { listenCallDoc(chatId); });
    }).catch(function () {
      cleanupCallMedia();
      callState = null;
      $("callScreen").classList.add("hidden");
      showToast("Microphone/camera permission needed for calls.");
    });
  }
  function acceptIncomingCall() {
    if (!incomingCall) return;
    var inc = incomingCall; incomingCall = null;
    $("incomingCallSheet").classList.add("hidden");
    if (callState) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof RTCPeerConnection === "undefined") { showToast("Calls are not supported on this device."); return; }
    var kind = inc.kind;
    navigator.mediaDevices.getUserMedia(kind === "video" ? { audio: true, video: true } : { audio: true, video: false }).then(function (stream) {
      callStream = stream;
      callState = { chatId: inc.chatId, otherUid: inc.fromUid, kind: kind, role: "callee", startMs: 0, timerInt: null, muted: false, videoOff: false };
      showCallScreen(kind, "Connecting…");
      attachLocalStream();
      openChatById(inc.chatId); // land in the chat under the call overlay
      return fb.getDoc(callDocRef(inc.chatId));
    }).then(function (d) {
      if (!d.exists() || !callState) throw new Error("call gone");
      var data = d.data();
      var pc = new RTCPeerConnection({ iceServers: CALL_ICE });
      callPc = pc;
      callStream.getTracks().forEach(function (t) { pc.addTrack(t, callStream); });
      pc.ontrack = function (ev) { attachRemoteStream(ev.streams[0]); };
      pc.onicecandidate = function (ev) {
        if (!ev.candidate) return;
        var patch = {}; patch["ice." + currentUser.uid] = fb.arrayUnion(JSON.stringify(ev.candidate));
        fb.updateDoc(callDocRef(inc.chatId), patch).catch(function () {});
      };
      return pc.setRemoteDescription(new RTCSessionDescription(data.offer)).then(function () {
        return pc.createAnswer();
      }).then(function (answer) {
        return pc.setLocalDescription(answer).then(function () {
          return fb.updateDoc(callDocRef(inc.chatId), { answer: { type: answer.type, sdp: answer.sdp }, state: "active" });
        });
      }).then(function () {
        markCallActive();
        listenCallDoc(inc.chatId);
      });
    }).catch(function () {
      if (callState) endCall(true);
      else showToast("Could not start the call.");
    });
  }
  function declineIncomingCall() {
    if (!incomingCall) return;
    var inc = incomingCall; incomingCall = null;
    $("incomingCallSheet").classList.add("hidden");
    fb.updateDoc(callDocRef(inc.chatId), { state: "declined" }).catch(function () {});
  }

  /* ================= Word effects (?v=24, queue #21) =================
     Messenger-style: a message containing a trigger word shows a short
     burst of that emoji floating up. Built-in map works for everyone
     (both sides); custom word → emoji pairs live in localStorage only
     (device-local, my device only). Fires once per message when it
     renders/arrives — never on first open of a chat, never on scroll
     re-render. 1:1 chats only; skipped in the read-only admin preview
     (it never calls renderMessages). Respects prefers-reduced-motion. */
  var WORD_FX_BUILTIN = {
    "congratulations": "🎉", "অভিনন্দন": "🎉",
    "happy birthday": "🎈", "শুভ জন্মদিন": "🎈",
    "love": "❤️", "ভালোবাসি": "❤️",
    "good luck": "🍀", "শুভ কামনা": "🍀",
    "thank you": "✨", "ধন্যবাদ": "✨"
  };
  var wordFxPlayed = {}; // msgId -> true (never replay)
  var fxPrimedChat = null; // chat id whose first render already passed
  function getWordFx() {
    try {
      var s = JSON.parse(localStorage.getItem("trexibook-word-fx") || "null");
      if (s && typeof s === "object") return { enabled: s.enabled !== false, custom: Array.isArray(s.custom) ? s.custom : [] };
    } catch (e) {}
    return { enabled: true, custom: [] };
  }
  function saveWordFx(v) { try { localStorage.setItem("trexibook-word-fx", JSON.stringify(v)); } catch (e) {} }
  function wordFxFor(text) {
    if (!text) return "";
    var lower = text.toLowerCase();
    var fx = getWordFx();
    var i, c;
    for (i = 0; i < fx.custom.length; i++) {
      c = fx.custom[i];
      if (c.word && c.emoji && lower.indexOf(String(c.word).toLowerCase()) !== -1) return c.emoji;
    }
    var keys = Object.keys(WORD_FX_BUILTIN);
    for (i = 0; i < keys.length; i++) {
      if (lower.indexOf(keys[i]) !== -1) return WORD_FX_BUILTIN[keys[i]];
    }
    return "";
  }
  function maybePlayWordFx(item) {
    if (!item || wordFxPlayed[item.id]) return;
    wordFxPlayed[item.id] = true;
    if (document.hidden) return;
    if (!getWordFx().enabled) return;
    try { if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch (e) { return; }
    var m = item.data;
    var text = m.poll ? (m.poll.question || "") : (m.text || "");
    var emoji = wordFxFor(text);
    if (emoji) playWordFxBurst(emoji);
  }
  function playWordFxBurst(emoji) {
    var layer = $("wordFxLayer");
    if (!layer) return;
    for (var i = 0; i < 14; i++) {
      var s = document.createElement("span");
      s.className = "word-fx-emoji";
      s.textContent = emoji;
      s.style.left = (4 + Math.random() * 88) + "%";
      s.style.fontSize = (22 + Math.random() * 18) + "px";
      s.style.animationDelay = (Math.random() * 0.35) + "s";
      s.style.animationDuration = (2.2 + Math.random() * 0.8) + "s";
      layer.appendChild(s);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3400); })(s);
    }
  }
  function renderWordFx() {
    var fx = getWordFx();
    $("wordFxOnBtn").className = "btn small " + (fx.enabled ? "" : "secondary");
    $("wordFxOffBtn").className = "btn small " + (fx.enabled ? "secondary" : "");
    $("wordFxList").innerHTML = fx.custom.map(function (c, i) {
      return '<li><span>' + esc(c.word) + ' → ' + esc(c.emoji) + '</span><button type="button" class="btn small secondary" data-wordfx-del="' + i + '">Remove</button></li>';
    }).join("") || '<li class="muted">No custom effects yet.</li>';
  }

  /* ================= v22: replies, forwards, pins, stars, search,
     wallpaper, drafts, block, privacy, reports, vocab,
     announcements, admin photo, account deletion, stories ============== */

  function showReplyBar() {
    if (!replyTo) return;
    $("replyBarName").textContent = "Replying to " + (replyTo.senderName || "");
    $("replyBarText").textContent = replyTo.text || "";
    $("replyBar").classList.remove("hidden");
  }
  // (?v=24, queue #16) Start a reply to a message — shared by the sheet
  // button and by swipe-to-reply.
  function startReplyTo(id) {
    var item = sheetItem(id);
    if (!item) return;
    replyTo = { id: id, text: item.data.poll ? item.data.poll.question : (item.data.text || ""), senderName: item.data.senderName || "" };
    showReplyBar();
    $("chatInput").focus();
  }
  function hideReplyBar() {
    replyTo = null;
    var bar = $("replyBar");
    if (bar) bar.classList.add("hidden");
  }
  function closeChatPanels() {
    $("chatMenu").classList.add("hidden");
    $("chatMenuBtn").setAttribute("aria-expanded", "false");
    $("pinnedPanel").classList.add("hidden");
    $("wallpaperRow").classList.add("hidden");
    $("wallpaperCustomRow").classList.add("hidden");
    closeMsgSearch();
  }
  function closeMsgSearch() {
    msgSearchQuery = ""; searchMatches = []; searchIdx = -1;
    var bar = $("msgSearchBar");
    if (bar) bar.classList.add("hidden");
    var inp = $("msgSearchInput");
    if (inp) inp.value = "";
    if (activeChat) renderMessages();
  }

  // Toggle one value in one of my own profile arrays (blockedUids,
  // archivedChats, mutedChats, pinnedChats, mutedStories, allowedUsers,
  // starredMsgs). Returns true when the value was added, false when removed.
  function toggleProfileList(field, value, matchFn) {
    if (!fb || !currentUser) return false;
    var my = me() || {};
    var arr = (my[field] || []).slice();
    var idx = -1;
    arr.forEach(function (v, i) { if (matchFn ? matchFn(v) : v === value) idx = i; });
    var added = idx === -1;
    if (added) arr.push(value); else arr.splice(idx, 1);
    var patch = {}; patch[field] = arr;
    fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), patch).catch(function () {});
    return added;
  }

  // Feature usage (?v=22): record the last time the user used each
  // feature, on their own users doc. Writes are throttled to one per
  // feature per hour. Only the admin ever sees this data.
  function trackFeature(name) {
    if (!fb || !currentUser) return;
    var now = Date.now();
    if (featureTrackCache[name] && (now - featureTrackCache[name]) < 3600000) return;
    var my = me() || {};
    var usage = my.featureUsage || {};
    var last = usage[name];
    var lastMs = (last && last.toMillis) ? last.toMillis() : 0;
    if (lastMs && (now - lastMs) < 3600000) return;
    featureTrackCache[name] = now;
    var patch = {};
    patch["featureUsage." + name] = fb.serverTimestamp();
    fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), patch).catch(function () {});
  }

  /* ---------- Message sheet actions (?v=22) ---------- */
  function doPinMessage(id) {
    var item = sheetItem(id);
    if (!item) return;
    trackFeature("pinMessage");
    fb.updateDoc(msgRef(id), { pinned: !item.data.pinned }).catch(function () {});
  }
  function doStarMessage(id) {
    if (!activeChat) return;
    trackFeature("starMessage");
    var added = toggleProfileList("starredMsgs", { chatId: activeChat.id, msgId: id }, function (s) { return s.msgId === id; });
    showToast(added ? "Saved to Saved Messages." : "Removed from Saved Messages.");
    renderSavedList();
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }
  function doCopyMessage(id) {
    var item = sheetItem(id);
    if (!item) return;
    var text = item.data.text || "";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast("Copied"); }).catch(function () { fallbackCopy(text); showToast("Copied"); });
    } else { fallbackCopy(text); showToast("Copied"); }
  }
  // (?v=24, queue #16) Multi-select messages: enter from the message
  // sheet ("Select"), tap bubbles to toggle, act from the bottom bar.
  function selectedCount() { return Object.keys(selectedIds).length; }
  function enterSelectMode(id) {
    if (!activeChat || !currentUser) return;
    selectMode = true;
    selectedIds = {};
    if (id) selectedIds[id] = true;
    replyTo = null; hideReplyBar();
    updateSelectUI();
    renderMessages();
  }
  function exitSelectMode() {
    if (!selectMode) return;
    selectMode = false; selectedIds = {};
    updateSelectUI();
    if (activeChat) { $("chatTitle").textContent = chatNickname(activeChat.id) || activeChat.title; renderMessages(); }
  }
  function updateSelectUI() {
    var bar = $("selectBar");
    if (!bar) return;
    bar.classList.toggle("hidden", !selectMode);
    $("selectCount").textContent = selectedCount() + " selected";
    if (activeChat) $("chatTitle").textContent = selectMode ? (selectedCount() + " selected") : (chatNickname(activeChat.id) || activeChat.title);
  }
  function toggleSelect(id) {
    if (!id) return;
    if (selectedIds[id]) delete selectedIds[id]; else selectedIds[id] = true;
    if (!selectedCount()) { exitSelectMode(); return; }
    updateSelectUI();
    renderMessages();
  }
  function doCopySelected() {
    if (!activeChat || !selectedCount()) return;
    var lines = [];
    visibleMsgs(chatMsgs).forEach(function (item) {
      if (!selectedIds[item.id]) return;
      var m = item.data;
      lines.push(m.poll ? m.poll.question : (m.text || ""));
    });
    var text = lines.join("\n");
    if (!text) { showToast("Nothing to copy"); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast("Copied"); }).catch(function () { fallbackCopy(text); showToast("Copied"); });
    } else { fallbackCopy(text); showToast("Copied"); }
  }
  function doForwardSelected() {
    if (!activeChat || !selectedCount()) return;
    forwardMsgIds = visibleMsgs(chatMsgs).filter(function (item) { return selectedIds[item.id]; }).map(function (item) { return item.id; });
    openForwardSheet(null);
  }
  function doDeleteSelected() {
    if (!activeChat || !selectedCount()) return;
    var ownIds = visibleMsgs(chatMsgs).filter(function (item) { return selectedIds[item.id] && item.data.senderId === currentUser.uid; }).map(function (item) { return item.id; });
    if (!ownIds.length) { showToast("Only your own messages can be deleted."); return; }
    // Same rules as single delete — including the #13 one-sided delete
    // flag for the non-admin sender in an admin chat (inside doDelete).
    var forMeOnly = adminOversight(activeChat);
    openConfirm("Delete " + ownIds.length + (ownIds.length === 1 ? " message?" : " messages?"), forMeOnly ? "This deletes them for you only. The admin will still see them." : "This will delete them for everyone.", "Delete", function () {
      ownIds.forEach(function (id) { doDelete(id); });
      exitSelectMode();
    });
  }
  function doTranslateMessage(id) {
    var item = sheetItem(id);
    if (!item || !item.data.text) return;
    trackFeature("translateMessage");
    var text = item.data.text;
    var hasBn = /[\u0980-\u09FF]/.test(text);
    var sl = hasBn ? "bn" : "en", tl = hasBn ? "en" : "bn";
    msgTranslations[id] = { text: "Translating…", hidden: false };
    renderMessages();
    fetch("https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=" + sl + "&tl=" + tl + "&dt=t&q=" + encodeURIComponent(text))
      .then(function (r) { if (!r.ok) throw new Error("translate failed"); return r.json(); })
      .then(function (data) {
        var out = "";
        if (data && data[0]) data[0].forEach(function (seg) { if (seg && seg[0]) out += seg[0]; });
        if (!out) throw new Error("empty");
        msgTranslations[id] = { text: out, hidden: false };
        renderMessages();
      })
      .catch(function () { delete msgTranslations[id]; renderMessages(); showToast("Translation not available right now"); });
  }
  function doShowHistory(id) {
    var item = sheetItem(id);
    if (!item) return;
    // (?v=24) Admin-chat oversight: edit history shows only on the
    // admin's side — never on the non-admin side of an admin chat.
    if (adminOversight(activeChat)) return;
    var hist = item.data.history || [];
    $("historyList").innerHTML = hist.map(function (h) {
      var when = "";
      try { when = h.at ? new Date(h.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""; } catch (e) {}
      return '<li><span>' + esc(h.text || "") + '</span><span class="small">' + esc(when) + '</span></li>';
    }).join("") || '<li class="muted">No earlier versions.</li>';
    $("historyBackdrop").classList.remove("hidden");
    $("historyBox").classList.remove("hidden");
  }
  function closeHistoryBox() { $("historyBackdrop").classList.add("hidden"); $("historyBox").classList.add("hidden"); }

  /* ---------- Forward ---------- */
  // (?v=24, queue #24) Forward picker multi-select: tap chats to
  // tick them (✓), then "Forward to selected chats" sends to all.
  // The username input below still forwards to one user immediately.
  function renderForwardList() {
    var chats = chatListData.chats.slice();
    chats.sort(function (a, b) {
      var ta = (a.lastMessageAt && a.lastMessageAt.toMillis) ? a.lastMessageAt.toMillis() : 0;
      var tb = (b.lastMessageAt && b.lastMessageAt.toMillis) ? b.lastMessageAt.toMillis() : 0;
      return tb - ta;
    });
    $("forwardChatList").innerHTML = chats.filter(function (c) { return !activeChat || c.id !== activeChat.id; }).slice(0, 8).map(function (c) {
      var otherUid = (c.participants || []).filter(function (p) { return p !== currentUser.uid; })[0] || "";
      var other = usersByUid[otherUid];
      var name = (other && other.displayName) || otherUid;
      var sel = !!fwdSelected[c.id];
      return '<li><button type="button" class="chat-item' + (sel ? " fwd-selected" : "") + '" data-fwd-chat="' + esc(c.id) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(other) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(name) + '</span></span>' +
        '<span class="fwd-check" aria-hidden="true">' + (sel ? "✓" : "") + '</span></button></li>';
    }).join("") || '<li class="muted">No recent chats.</li>';
  }
  function openForwardSheet(id) {
    forwardMsgId = id;
    fwdSelected = {};
    renderForwardList();
    $("forwardMsg").textContent = "";
    $("forwardUserInput").value = "";
    $("forwardBackdrop").classList.remove("hidden");
    $("forwardSheet").classList.remove("hidden");
  }
  function toggleFwdSelect(chatId) {
    if (fwdSelected[chatId]) delete fwdSelected[chatId]; else fwdSelected[chatId] = true;
    renderForwardList();
  }
  function closeForwardSheet() { forwardMsgId = null; forwardMsgIds = null; fwdSelected = {}; $("forwardBackdrop").classList.add("hidden"); $("forwardSheet").classList.add("hidden"); }
  // (?v=24, queue #24) A target is privacy-closed when they only
  // accept messages from selected users and I am not one of them.
  // (Admin and the TRexi bot are always exempt, like everywhere
  // else — silent.)
  function isPrivacyClosedFor(otherUid) {
    var other = otherUid && usersByUid[otherUid];
    return !!(other && other.msgPrivacy === "selected" && (other.allowedUsers || []).indexOf(currentUser.uid) === -1 && !isAdminUser() && !isBotUser(other));
  }
  // (?v=24, queue #24) Forward into a privacy-closed chat becomes a
  // message request instead (same doc shape as sendRequest; on accept
  // the text posts as a normal message). One request per target, with
  // the forwarded texts joined.
  function sendForwardRequest(toUid, text) {
    return fb.addDoc(fb.collection(fb.db, "messageRequests"), {
      fromUid: currentUser.uid, fromName: ownName(),
      fromUsername: (me() && me().username) || "", toUid: toUid,
      text: text, createdAt: fb.serverTimestamp(), status: "pending"
    }).then(function (ref) {
      myOutgoingRequests[toUid] = { id: ref.id, fromUid: currentUser.uid, toUid: toUid, text: text, status: "pending" };
    });
  }
  // (?v=24, queue #24) Sends the pending forward(s) to ONE chat and
  // returns a promise; the caller closes the sheet and toasts.
  function forwardToOneChat(chatId, otherUid) {
    // The recent-chats picker passes only the chat id: resolve the other
    // participant from the known chat (its doc already exists).
    if (!otherUid) {
      var found = null;
      (chatListData.chats || []).forEach(function (c) { if (c.id === chatId) found = c; });
      if (found) otherUid = (found.participants || []).filter(function (p) { return p !== currentUser.uid; })[0] || "";
    }
    var ids = (forwardMsgIds && forwardMsgIds.length) ? forwardMsgIds.slice() : (forwardMsgId ? [forwardMsgId] : []);
    if (!ids.length) return Promise.resolve(false);
    // Privacy-closed target: one request carrying the forwarded text(s).
    if (otherUid && isPrivacyClosedFor(otherUid)) {
      var joined = ids.map(function (mid) {
        var it = sheetItem(mid);
        if (!it) return "";
        if (it.data.poll) return ICO.chart + " Poll: " + (it.data.poll.question || "");
        return it.data.text || "";
      }).filter(function (t) { return !!t; }).join("\n");
      if (!joined) return Promise.resolve(false);
      return sendForwardRequest(otherUid, joined).then(function () { return true; }).catch(function () { return false; });
    }
    var chain = Promise.resolve();
    ids.forEach(function (mid) {
      chain = chain.then(function () {
        var item = sheetItem(mid);
        if (!item) return;
        // (?v=24, queue #24) Polls forward as a FRESH poll — same
        // question and options, votes reset. (Before this, forwarding
        // a poll sent an empty text message: its text field is "".)
        var extra = { forwarded: true, otherUid: otherUid };
        if (item.data.poll) {
          extra.poll = { question: item.data.poll.question || "", options: (item.data.poll.options || []).map(function (o) { return { text: o.text || "", votes: [] }; }) };
        }
        // One failed send must not stop the rest.
        return sendToChat(chatId, "direct", item.data.text || "", extra).catch(function () {});
      });
    });
    return chain.then(function () { return true; });
  }
  function doForwardToChat(chatId, otherUid) {
    // (?v=24, queue #16) Forwards one message (forwardMsgId) or several
    // selected ones (forwardMsgIds), in chat order, one after another.
    var wasMulti = (forwardMsgIds && forwardMsgIds.length > 1);
    forwardToOneChat(chatId, otherUid).then(function (sent) {
      trackFeature("forward");
      forwardMsgIds = null;
      closeForwardSheet();
      showToast(sent ? "Forwarded" : "Could not forward");
      if (wasMulti) exitSelectMode();
    }).catch(function () { forwardMsgIds = null; closeForwardSheet(); });
  }
  // (?v=24, queue #24) Forward to every ticked chat in the picker.
  function doForwardToSelected() {
    var targets = Object.keys(fwdSelected);
    if (!targets.length) { showToast("Select at least one chat."); return; }
    var wasMulti = (forwardMsgIds && forwardMsgIds.length > 1);
    var chain = Promise.resolve();
    var sentN = 0;
    targets.forEach(function (chatId) {
      chain = chain.then(function () {
        return forwardToOneChat(chatId).then(function (sent) { if (sent) sentN++; });
      });
    });
    chain.then(function () {
      trackFeature("forward");
      forwardMsgIds = null;
      closeForwardSheet();
      showToast(sentN === targets.length ? "Forwarded to " + sentN + (sentN === 1 ? " chat" : " chats") : "Forwarded to " + sentN + " of " + targets.length + " chats");
      if (wasMulti) exitSelectMode();
    }).catch(function () { forwardMsgIds = null; closeForwardSheet(); });
  }
  // (?v=24, queue #16) Attach sheet: Poll + Share contact, from the "＋"
  // button in the composer.
  function openAttachSheet() {
    if (!activeChat || !currentUser) return;
    $("attachBackdrop").classList.remove("hidden");
    $("attachSheet").classList.remove("hidden");
  }
  function closeAttachSheet() { $("attachBackdrop").classList.add("hidden"); $("attachSheet").classList.add("hidden"); }
  // (?v=24, queue #16) Share contact: pick whose contact to share from
  // recent chats (same pattern as the forward picker) or by username;
  // the card goes into the CURRENT chat. Self + banned are excluded.
  function openContactSheet() {
    if (!activeChat || !currentUser) return;
    var chats = chatListData.chats.slice();
    chats.sort(function (a, b) {
      var ta = (a.lastMessageAt && a.lastMessageAt.toMillis) ? a.lastMessageAt.toMillis() : 0;
      var tb = (b.lastMessageAt && b.lastMessageAt.toMillis) ? b.lastMessageAt.toMillis() : 0;
      return tb - ta;
    });
    $("contactChatList").innerHTML = chats.filter(function (c) {
      if (c.id === activeChat.id) return false;
      var otherUid = (c.participants || []).filter(function (p) { return p !== currentUser.uid; })[0] || "";
      var other = usersByUid[otherUid];
      return !!(other && !other.banned);
    }).slice(0, 8).map(function (c) {
      var otherUid = (c.participants || []).filter(function (p) { return p !== currentUser.uid; })[0] || "";
      var other = usersByUid[otherUid];
      var name = (other && other.displayName) || otherUid;
      var uname = other && other.username ? "@" + other.username : "";
      return '<li><button type="button" class="chat-item" data-contact-pick="' + esc(otherUid) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(other) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(name) + '</span><span class="chat-preview">' + esc(uname) + '</span></span></button></li>';
    }).join("") || '<li class="muted">No recent chats.</li>';
    $("contactMsg").textContent = "";
    $("contactUserInput").value = "";
    $("contactBackdrop").classList.remove("hidden");
    $("contactSheet").classList.remove("hidden");
  }
  function closeContactSheet() { $("contactBackdrop").classList.add("hidden"); $("contactSheet").classList.add("hidden"); }
  function sendContactCard(uid) {
    var u = usersByUid[uid];
    if (!u || u.uid === currentUser.uid || u.banned) { $("contactMsg").textContent = "You can't share this contact."; return; }
    var payload = { uid: u.uid, displayName: u.displayName || "", username: u.username || "" };
    var label = contactDisplay(payload);
    closeContactSheet();
    sendToChat(activeChat.id, "direct", label, { contact: payload, otherUid: activeChat.otherUid }).then(function () { trackFeature("shareContact"); }).catch(function () {});
  }
  function contactToUser() {
    var q = $("contactUserInput").value.trim().toLowerCase();
    if (!q) return;
    var found = null;
    Object.keys(usersByUid).forEach(function (uid) {
      var u = usersByUid[uid];
      if (!found && u.uid !== currentUser.uid && u.username && u.username.toLowerCase() === q) found = u;
    });
    if (!found) {
      Object.keys(usersByUid).forEach(function (uid) {
        var u = usersByUid[uid];
        if (!found && u.uid !== currentUser.uid && u.username && u.username.toLowerCase().indexOf(q) !== -1) found = u;
      });
    }
    if (!found) { $("contactMsg").textContent = "No user found with that username."; return; }
    if (found.banned) { $("contactMsg").textContent = "You can't share this contact."; return; }
    sendContactCard(found.uid);
  }
  function forwardToUser() {
    var q = $("forwardUserInput").value.trim().toLowerCase();
    if (!q) return;
    var found = null;
    Object.keys(usersByUid).forEach(function (uid) {
      var u = usersByUid[uid];
      if (!found && u.uid !== currentUser.uid && u.username && u.username.toLowerCase() === q) found = u;
    });
    if (!found) {
      Object.keys(usersByUid).forEach(function (uid) {
        var u = usersByUid[uid];
        if (!found && u.uid !== currentUser.uid && u.username && u.username.toLowerCase().indexOf(q) !== -1) found = u;
      });
    }
    if (!found) { $("forwardMsg").textContent = "No user found with that username."; return; }
    var id = directChatId(currentUser.uid, found.uid);
    // (?v=24) No chat doc on forward-open: the first send creates it.
    doForwardToChat(id, found.uid);
  }

  /* ---------- Report ---------- */
  function openReportSheet(target) {
    reportTarget = target;
    $("reportSub").textContent = "Reporting " + (target.name || "") +
      (target.msgText ? " — “" + target.msgText.slice(0, 60) + "”" : "") + (target.storyId ? " (story)" : "");
    $("reportBackdrop").classList.remove("hidden");
    $("reportSheet").classList.remove("hidden");
  }
  function closeReportSheet() { reportTarget = null; $("reportBackdrop").classList.add("hidden"); $("reportSheet").classList.add("hidden"); }
  function submitReport(reason) {
    if (!reportTarget || !fb || !currentUser) return;
    var t = reportTarget;
    var data = {
      reporterUid: currentUser.uid, reporterName: ownName(),
      reportedUid: t.uid, reportedName: t.name || "",
      messageId: t.msgId || "", messageText: t.msgText || "",
      reason: reason, createdAt: fb.serverTimestamp(), status: "open"
    };
    if (t.storyId) data.storyId = t.storyId;
    closeReportSheet();
    fb.addDoc(fb.collection(fb.db, "reports"), data).then(function () {
      trackFeature("reportSent");
      showToast("Report sent. The admin will review it.");
    }).catch(function () { showToast("Could not send the report"); });
  }

  /* ---------- Chat-row sheet: pin / archive / mute / block ---------- */
  function openChatSheet(chatId, otherUid, name) {
    sheetChat = { id: chatId, otherUid: otherUid, name: name };
    var my = me() || {};
    $("chatSheetPin").innerHTML = ((my.pinnedChats || []).indexOf(chatId) !== -1) ? ICO.pin + " Unpin chat" : ICO.pin + " Pin chat";
    $("chatSheetArchive").innerHTML = ((my.archivedChats || []).indexOf(chatId) !== -1) ? ICO.inbox + " Unarchive chat" : ICO.inbox + " Archive chat";
    $("chatSheetMute").innerHTML = ((my.mutedChats || []).indexOf(chatId) !== -1) ? ICO.volume + " Unmute chat" : ICO.volumeOff + " Mute chat";
    // (?v=24, queue #17) Mark as unread toggles to Mark as read when
    // the chat is already marked unread.
    $("chatSheetUnread").innerHTML = isMarkedUnread(chatId) ? ICO.checkCircle + " Mark as read" : ICO.dot + " Mark as unread";
    var other = usersByUid[otherUid];
    // The admin can never be blocked — the button is hidden for him.
    $("chatSheetBlock").classList.toggle("hidden", !!(other && other.uid === ADMIN_UID));
    // (?v=24) Disappearing messages: only in chats with the admin — the
    // row shows for the other user, and for the admin himself.
    var isAdminChat = otherUid === ADMIN_UID || isAdminUser();
    $("chatSheetDisappear").classList.toggle("hidden", !isAdminChat);
    if (isAdminChat) {
      var tc = null;
      (chatListData.chats || []).forEach(function (cc) { if (cc.id === chatId) tc = cc; });
      $("chatSheetDisappear").innerHTML = ICO.clock + " Disappearing messages · " + disappearLabel(tc ? (tc.disappearTimer || 0) : 0);
    }
    // (?v=24, queue #25) Admin delete: the admin gets TWO options in
    // his own chats — "Delete for me" (one-sided, like #1) and
    // "Delete for everyone" (both sides). Normal users keep only the
    // one-sided "Delete chat" from #1.
    var admin = isAdminUser();
    $("chatSheetDelete").classList.toggle("hidden", admin);
    $("chatSheetDeleteMe").classList.toggle("hidden", !admin);
    $("chatSheetDeleteEveryone").classList.toggle("hidden", !admin);
    $("chatSheetBackdrop").classList.remove("hidden");
    $("chatSheet").classList.remove("hidden");
  }
  function closeChatSheet() { sheetChat = null; $("chatSheetBackdrop").classList.add("hidden"); $("chatSheet").classList.add("hidden"); }

  /* ---------- Disappearing messages (?v=24, admin chats only) ----------
     Client-side hide only: the timer lives on the chat doc, the message
     docs stay in Firestore (which is how the admin keeps them). Any
     participant may set it — the chat-doc update rule has no field
     whitelist, so no rules change is needed. */
  var disappearChatId = null; // chat the chooser is setting the timer for
  function openDisappearSheet() {
    if (!sheetChat) return;
    var chatId = sheetChat.id;
    disappearChatId = chatId;
    var tc = null;
    (chatListData.chats || []).forEach(function (cc) { if (cc.id === chatId) tc = cc; });
    var cur = tc ? (tc.disappearTimer || 0) : 0;
    $("disappearSheetBody").innerHTML = DISAPPEAR_CHOICES.map(function (sec) {
      return '<button type="button" class="sheet-btn" data-disappear="' + sec + '">' +
        (sec === cur ? "✓ " : "") + ICO.clock + " " + (sec === 0 ? "Off" : disappearLabel(sec)) + "</button>";
    }).join("");
    closeChatSheet();
    $("disappearSheetBackdrop").classList.remove("hidden");
    $("disappearSheet").classList.remove("hidden");
  }
  function closeDisappearSheet() { disappearChatId = null; $("disappearSheetBackdrop").classList.add("hidden"); $("disappearSheet").classList.add("hidden"); }
  function setDisappearTimer(sec) {
    if (!fb || !currentUser || !disappearChatId) return;
    var chatId = disappearChatId;
    fb.updateDoc(fb.doc(fb.db, "chats", chatId), { disappearTimer: sec }).catch(function () { showToast("Could not change this setting"); });
  }
  function doBlockUser(uid) {
    var u = usersByUid[uid];
    if (!u || u.uid === ADMIN_UID) return; // the admin can never be blocked
    trackFeature("blockUser");
    toggleProfileList("blockedUids", uid);
    showToast("User blocked");
    renderFindResults(); renderBlockedList(); renderChatList();
  }

  /* ---------- Delete chat (?v=24): removes it from MY list only ----------
     The other person keeps the chat and its messages; nothing is deleted
     from the server. A new message in the chat brings it back (see
     noteChatChanges). Starred messages are untouched. */
  function doDeleteChat(chatId) {
    if (!fb || !currentUser) return;
    var my = me() || {};
    var deleted = (my.deletedChats || []).slice();
    if (deleted.indexOf(chatId) === -1) deleted.push(chatId);
    var patch = {
      deletedChats: deleted,
      pinnedChats: (my.pinnedChats || []).filter(function (id) { return id !== chatId; }),
      archivedChats: (my.archivedChats || []).filter(function (id) { return id !== chatId; }),
      mutedChats: (my.mutedChats || []).filter(function (id) { return id !== chatId; }),
      // (?v=24, queue #17) a deleted chat loses its manual unread mark too
      unreadChats: (my.unreadChats || []).filter(function (id) { return id !== chatId; })
    };
    fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), patch).catch(function () {});
    if (unreadChats[chatId]) { delete unreadChats[chatId]; recalcUnreadCount(); }
    if (activeChat && activeChat.id === chatId) closeChat();
    renderChatList();
    showToast("Chat deleted");
  }

  /* ---------- Admin delete for everyone (?v=24, queue #25) ----------
     Admin-only, only in the admin's OWN chats (never between two
     other users; the read-only admin preview has no delete button).
     "Delete for me" reuses doDeleteChat (one-sided, like queue #1).
     "Delete for everyone" deletes ALL message docs in the chat
     (chunked, 100 at a time) + the chat doc itself, so the chat
     disappears from BOTH users' lists (the other side's list
     listener drops the deleted doc). The other side's starred
     messages from that chat render as "Message no longer available"
     in Saved Messages (see renderSavedList). Rules staged (not
     deployed): allow delete on chats/{chatId} and messages/{id}
     when isAdmin(). */
  function doDeleteChatForEveryone(chatId) {
    if (!fb || !currentUser || !isAdminUser()) return;
    var coll = fb.collection(fb.db, "chats", chatId, "messages");
    function deletePage() {
      return fb.getDocs(fb.query(coll, fb.orderBy("createdAt"), fb.limit(100))).then(function (snap) {
        if (snap.empty) return fb.deleteDoc(fb.doc(fb.db, "chats", chatId));
        var jobs = [];
        snap.forEach(function (d) { jobs.push(fb.deleteDoc(fb.doc(fb.db, "chats", chatId, "messages", d.id))); });
        return Promise.all(jobs).then(deletePage);
      });
    }
    deletePage().then(function () {
      // Clear my own list entries for this chat, like doDeleteChat.
      var my = me() || {};
      fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), {
        deletedChats: (my.deletedChats || []).filter(function (id) { return id !== chatId; }),
        pinnedChats: (my.pinnedChats || []).filter(function (id) { return id !== chatId; }),
        archivedChats: (my.archivedChats || []).filter(function (id) { return id !== chatId; }),
        mutedChats: (my.mutedChats || []).filter(function (id) { return id !== chatId; }),
        unreadChats: (my.unreadChats || []).filter(function (id) { return id !== chatId; })
      }).catch(function () {});
      if (unreadChats[chatId]) { delete unreadChats[chatId]; recalcUnreadCount(); }
      if (activeChat && activeChat.id === chatId) closeChat();
      renderChatList();
      showToast("Chat deleted for everyone");
    }).catch(function () { showToast("Could not delete the chat — try again."); });
  }

  /* ---------- Clear chat (?v=24, queue #19) ----------
     Hides ALL messages in this chat from MY view only — the other
     person keeps everything, the admin is unaffected, and no doc is
     ever deleted (client-side hide via clearedChats on my users doc).
     New messages after clearing show normally. Starred messages stay
     in Saved Messages (explicit saves are untouched). Clearing also
     clears the unread badge for that chat for me. */
  function doClearChat(chatId) {
    if (!fb || !currentUser) return;
    var now = Date.now();
    var patch = {}; patch["clearedChats." + chatId] = now;
    fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), patch).catch(function () {});
    var u = usersByUid[currentUser.uid];
    if (u) { u.clearedChats = u.clearedChats || {}; u.clearedChats[chatId] = now; }
    // Clear the unread badge for this chat (in-memory + stored mark).
    delete unreadChats[chatId];
    var mu = (me() && me().unreadChats) || [];
    if (mu.indexOf(chatId) !== -1) {
      var keptUnread = mu.filter(function (id) { return id !== chatId; });
      if (usersByUid[currentUser.uid]) usersByUid[currentUser.uid].unreadChats = keptUnread;
      fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), { unreadChats: keptUnread }).catch(function () {});
    }
    recalcUnreadCount();
    // Drop the cached list-preview fallback so a cleared message never
    // shows again; the next fallback fetch skips cleared messages.
    delete lastMsgFallback[chatId]; delete lastMsgFallbackAt[chatId]; delete lastMsgFallbackDone[chatId];
    if (activeChat && activeChat.id === chatId) renderMessages();
    renderChatList();
    showToast("Chat cleared for you");
  }

  /* ---------- Chat menu: pinned / wallpaper / export / report ---------- */
  function renderPinnedList() {
    // (?v=24) Admin-chat oversight: messages hidden from me (sender-
    // deleted, expired) never show in the pinned list either.
    // (?v=24, queue #19) Cleared messages never show either.
    var pinned = chatMsgs.filter(function (item) { return item.data.pinned && !isHiddenFromMe(item.data) && !(activeChat && msgClearedForMe(item.data, activeChat.id)); });
    $("pinnedList").innerHTML = pinned.map(function (item) {
      return '<li data-pinned-msg="' + item.id + '"><span>' + esc((item.data.senderName || "") + ": " + (item.data.text || "")) + '</span></li>';
    }).join("") || '<li class="muted">No pinned messages in this chat.</li>';
  }
  var WP_NAMES = ["Default", "Teal mist", "Warm sand", "Lavender", "Ocean", "Slate"];
  function renderWallpaperRow() {
    var cur = activeChat ? (getWallpapers()[activeChat.id] || 0) : 0;
    $("wallpaperRow").innerHTML = WP_NAMES.map(function (n, i) {
      return '<button type="button" class="wp-swatch' + (i === cur ? " active" : "") + '" data-wp="' + i + '" title="' + n + '" aria-label="' + n + ' wallpaper"></button>';
    }).join("");
    // (?v=24, queue #23) Custom color input follows the saved value.
    var cc = $("wallpaperCustomColor");
    if (cc) cc.value = (typeof cur === "string" && cur) ? cur : "#eef3f2";
  }
  // (?v=24, queue #23) Wallpaper custom color: stored per-chat in
  // localStorage in the same map as the presets (a string value
  // instead of a preset number). The 6 presets stay as they are.
  function setWallpaperCustom(color) {
    if (!activeChat || !color) return;
    var all = getWallpapers();
    all[activeChat.id] = color;
    try { localStorage.setItem("trexibook-wallpaper", JSON.stringify(all)); } catch (err) {}
    trackFeature("chatWallpaper");
    applyWallpaper(activeChat.id);
    renderWallpaperRow();
  }
  function doExportChat() {
    if (!activeChat) return;
    // (?v=24) No export for chats with the admin: the other side cannot
    // export the conversation. The admin himself can still export (he
    // keeps everything, like every other admin rule in this app).
    if (adminOversight(activeChat)) { showToast("You can't export chats with the admin"); return; }
    var lines = ["TRexiBook chat with " + (activeChat.title || ""), "Exported " + new Date().toLocaleString("en-GB"), ""];
    chatMsgs.forEach(function (item) {
      var m = item.data;
      lines.push(fmtTime(m.createdAt) + " " + (m.senderName || "") + ": " + (m.text || ""));
    });
    var text = lines.join("\n");
    try {
      var blob = new Blob([text], { type: "text/plain" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = "trexibook-chat.txt";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) {}
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast("Chat transcript copied to clipboard"); }).catch(function () { showToast("Chat transcript downloaded"); });
    } else { showToast("Chat transcript downloaded"); }
  }

  /* ---------- Saved Messages ---------- */
  function renderSavedList() {
    var ul = $("savedList");
    if (!ul) return;
    if (!currentUser) { ul.innerHTML = ""; return; }
    var list = (me() && me().starredMsgs) || [];
    $("savedEmpty").classList.toggle("hidden", list.length > 0);
    if (!list.length) { ul.innerHTML = ""; savedSig = ""; return; }
    // Signature check (?v=22 quality): cached message texts are part of
    // the signature, so the list re-renders when a fetch fills in.
    var sig = list.map(function (s) {
      var c = savedCache[s.chatId + "/" + s.msgId];
      return s.chatId + "/" + s.msgId + ":" + (c ? c.chatName + "|" + c.sender + "|" + c.text : "?");
    }).join(";");
    if (sig === savedSig) return;
    savedSig = sig;
    ul.innerHTML = list.map(function (s) {
      var key = s.chatId + "/" + s.msgId;
      var c = savedCache[key];
      // (?v=24, queue #25) A chat deleted for everyone by the admin:
      // the starred entry renders neutrally, never a raw error.
      if (c && c.gone) {
        return '<li><span class="chat-text"><span class="chat-name">' + ICO.star + ' Saved message</span>' +
          '<span class="chat-preview">Message no longer available</span></span></li>';
      }
      var label = c ? (esc(c.sender) + ": " + esc(c.text)) : "Loading…";
      return '<li><button type="button" class="chat-item" data-chat="' + esc(s.chatId) + '" data-msg="' + esc(s.msgId) + '">' +
        '<span class="chat-text"><span class="chat-name">' + ICO.star + ' ' + esc(c ? c.chatName : "Saved message") + '</span>' +
        '<span class="chat-preview">' + label + '</span></span></button></li>';
    }).join("");
    list.forEach(function (s) {
      var key = s.chatId + "/" + s.msgId;
      if (savedCache[key]) return;
      fb.getDoc(fb.doc(fb.db, "chats", s.chatId)).then(function (cd) {
        if (!cd.exists()) {
          // (?v=24, queue #25) Chat deleted for everyone by the admin.
          savedCache[key] = { chatName: "Chat", sender: "", text: "Message no longer available", otherUid: "", gone: true };
          renderSavedList();
          return;
        }
        var parts = cd.data().participants || [];
        var otherUid = parts.filter(function (p) { return p !== currentUser.uid; })[0] || "";
        var other = usersByUid[otherUid];
        var chatName = publicName(other, "Chat");
        return fb.getDoc(fb.doc(fb.db, "chats", s.chatId, "messages", s.msgId)).then(function (md) {
          if (!md.exists()) {
            savedCache[key] = { chatName: chatName, sender: "", text: "Message no longer available", otherUid: otherUid, gone: true };
            renderSavedList();
            return;
          }
          var m = md.data();
          // (?v=24) Admin-chat oversight: a starred message I deleted for
          // myself, or one expired under the timer, shows only a neutral
          // line here — never its text.
          var txt = (m.text || "").slice(0, 80);
          if (!isAdminUser() && (cd.data().participants || []).indexOf(ADMIN_UID) !== -1) {
            if (m.deletedForSender && m.senderId === currentUser.uid) txt = ICO.trash + " Deleted message";
            else if ((cd.data().disappearTimer || 0) > 0 && msgExpired(m, cd.data().disappearTimer)) txt = ICO.clock + " Disappeared message";
          }
          savedCache[key] = { chatName: chatName, sender: m.senderName || "", text: txt, otherUid: otherUid };
          renderSavedList();
        });
      }).catch(function () {});
    });
  }
  function openSavedChat(chatId, msgId) {
    var c = savedCache[chatId + "/" + msgId];
    // (?v=24, queue #25) A deleted-for-everyone chat never opens.
    if (c && c.gone) return;
    function openWith(otherUid, name) {
      pendingJumpMsgId = msgId;
      openChat({ kind: "direct", id: chatId, title: name, otherUid: otherUid, path: "chats/" + chatId + "/messages" });
    }
    if (c && c.otherUid) { openWith(c.otherUid, c.chatName); return; }
    fb.getDoc(fb.doc(fb.db, "chats", chatId)).then(function (cd) {
      if (!cd.exists()) return;
      var parts = cd.data().participants || [];
      var otherUid = parts.filter(function (p) { return p !== currentUser.uid; })[0] || "";
      var other = usersByUid[otherUid];
      openWith(otherUid, publicName(other, "Chat"));
    }).catch(function () {});
  }

  /* ---------- Vocabulary Notebook ---------- */
  function saveVocab() {
    if (!lastShownWord || !lastShownWord.word) return;
    if (!fb || !currentUser) { showToast("Sign in to Messaging to save words."); return; }
    fb.setDoc(fb.doc(fb.db, "users", currentUser.uid, "vocab", lastShownWord.word.toLowerCase()), {
      word: lastShownWord.word, meaning: lastShownWord.meaning || "", pos: lastShownWord.pos || "", addedAt: fb.serverTimestamp()
    }).then(function () { trackFeature("vocabSaved"); showToast("Saved to your Vocabulary."); }).catch(function () { showToast("Could not save — try again."); });
  }
  function renderMyVocab() {
    var hint = $("myVocabHint");
    if (hint) hint.classList.toggle("hidden", !!currentUser);
    var ul = $("myVocabList");
    if (!ul) return;
    if (!currentUser) { ul.innerHTML = ""; vocabSig = ""; return; }
    // Signature check (?v=22 quality): skip the rebuild when nothing changed.
    var sig = myVocabWords.map(function (w) { return w.id + ":" + (w.data.word || "") + ":" + (w.data.meaning || "") + ":" + (w.data.pos || ""); }).join(";");
    if (sig === vocabSig) return;
    vocabSig = sig;
    ul.innerHTML = myVocabWords.map(function (w) {
      return '<li><button type="button" data-word="' + esc(w.data.word) + '">' + esc(w.data.word) +
        ' <span class="bn">— ' + esc((w.data.meaning || "").slice(0, 60)) + '</span></button>' +
        '<button type="button" class="btn small secondary" data-vocab-del="' + esc(w.id) + '">Remove</button></li>';
    }).join("") || '<li class="muted">No saved words yet.</li>';
  }

  /* ---------- Message privacy + blocked users (Settings) ---------- */
  // Read receipts toggle (?v=22): default ON. It lives in the Privacy
  // section now (?v=24); behavior unchanged — in chats with the admin
  // receipts always work both ways (silent exception).
  function renderSettingsToggles() {
    if (!currentUser) return;
    var my = me() || {};
    var rr = my.readReceipts !== false;
    $("readReceiptsOnBtn").className = "btn small " + (rr ? "" : "secondary");
    $("readReceiptsOffBtn").className = "btn small " + (rr ? "secondary" : "");
    renderMsgSound(); // (?v=24, queue #18) message-sound toggle
    renderWordFx(); // (?v=24, queue #21) word-effects toggle + custom list
  }
  /* ---------- Privacy section (?v=24) ----------
     WhatsApp-style rows under "Privacy — Who can see my personal
     info". Each row opens a small chooser sheet; the value under the
     row title always shows the current choice. Defaults: Last seen
     Everyone, Online Same as last seen, Photo/About/Links Everyone,
     Status Everyone. The old v22 "Show online status" toggle and the
     staged #6 standalone Last seen buttons are gone — the chooser
     replaces them (lastSeenPrivacy is reused, not duplicated). */
  function renderPrivacySection() {
    if (!currentUser) return;
    var my = me() || {};
    var ls = my.lastSeenPrivacy || "everyone";
    var on = my.onlinePrivacy || "same";
    $("privacyLastSeenVal").textContent = privacyValLabel(ls) + " · " + privacyValLabel(on);
    $("privacyPhotoVal").textContent = privacyValLabel(my.photoPrivacy);
    $("privacyAboutVal").textContent = privacyValLabel(my.bioPrivacy);
    $("privacyLinksVal").textContent = privacyValLabel(my.linksPrivacy);
    $("privacyStatusVal").textContent = privacyValLabel(my.statusPrivacy);
  }
  var privacySheetGroups = [];
  function openPrivacyChooser(title, groups) {
    privacySheetGroups = groups;
    $("privacySheetTitle").textContent = title;
    $("privacySheetBody").innerHTML = groups.map(function (g, gi) {
      return '<p class="muted privacy-opt-label">' + esc(g.label) + '</p>' +
        g.options.map(function (o) {
          return '<button type="button" class="sheet-btn" data-pg="' + gi + '" data-pv="' + esc(o.value) + '">' +
            (o.value === g.current ? "✓ " : "") + esc(o.label) + '</button>';
        }).join("");
    }).join("");
    $("privacySheetBackdrop").classList.remove("hidden");
    $("privacySheet").classList.remove("hidden");
  }
  function closePrivacyChooser() {
    privacySheetGroups = [];
    $("privacySheetBackdrop").classList.add("hidden");
    $("privacySheet").classList.add("hidden");
  }
  // Save one privacy field on my users doc (owner-writable — the
  // users update rule already allows it; no rules change needed).
  // Saving Last seen / Online also clears the legacy v22
  // showOnlineStatus flag so the new fields are the single source
  // of truth for users who open the chooser.
  function savePrivacyField(field, value) {
    if (!fb || !currentUser) return;
    var patch = {};
    patch[field] = value;
    if (field === "lastSeenPrivacy" || field === "onlinePrivacy") patch.showOnlineStatus = true;
    fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), patch, { merge: true }).then(function () {
      var my = usersByUid[currentUser.uid];
      if (my) {
        my[field] = value;
        if (field === "lastSeenPrivacy" || field === "onlinePrivacy") my.showOnlineStatus = true;
      }
      renderPrivacySection();
      renderFindResults(); renderChatList(); updateChatStatus(); refreshOwnAvatar();
    }).catch(function () { toast("Could not save — check your connection and try again."); });
  }
  // Profile link (?v=24): one URL on my profile. Scheme added when
  // omitted; must look like a domain. Saved on the users doc.
  function normalizeProfileLink(raw) {
    var v = (raw || "").trim();
    if (!v) return "";
    if (!/^https?:\/\//i.test(v)) v = "https://" + v;
    if (!/^https?:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/\S*)?$/i.test(v)) return null;
    return v;
  }
  function updateLinkUI() {
    var el = $("linkInput");
    if (!el) return;
    var my = me();
    // Never clobber what the user is typing when a profile snapshot lands.
    if (document.activeElement !== el) el.value = (my && my.profileLink) || "";
  }
  function saveProfileLink(raw, msgEl) {
    if (!fb || !currentUser) return;
    var v = normalizeProfileLink(raw);
    if (v === null) { msgEl.textContent = "Enter a valid link, e.g. example.com"; return; }
    fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { profileLink: v }, { merge: true }).then(function () {
      if (usersByUid[currentUser.uid]) usersByUid[currentUser.uid].profileLink = v;
      msgEl.textContent = v ? "Link saved." : "Link removed.";
      updateLinkUI();
      renderFindResults();
    }).catch(function () { msgEl.textContent = "Could not save — check your connection and try again."; });
  }
  function renderPrivacyUI() {
    if (!currentUser) return;
    var my = me() || {};
    var sel = my.msgPrivacy === "selected";
    $("privacyEveryoneBtn").className = "btn small " + (sel ? "secondary" : "");
    $("privacySelectedBtn").className = "btn small " + (sel ? "" : "secondary");
    $("allowedBox").classList.toggle("hidden", !sel);
    var allowed = my.allowedUsers || [];
    $("allowedList").innerHTML = allowed.map(function (uid) {
      var u = usersByUid[uid];
      var name = publicName(u, uid);
      var handle = u && u.username ? " @" + u.username : "";
      return '<li><span>' + esc(name) + esc(handle) + '</span><button type="button" class="btn small secondary" data-allowed-del="' + esc(uid) + '">Remove</button></li>';
    }).join("");
  }
  function renderBlockedList() {
    if (!currentUser) return;
    var blocked = (me() && me().blockedUids) || [];
    $("blockedEmpty").classList.toggle("hidden", blocked.length > 0);
    $("blockedList").innerHTML = blocked.map(function (uid) {
      var u = usersByUid[uid];
      var name = publicName(u, uid);
      return '<li><span>' + esc(name) + '</span><button type="button" class="btn small secondary" data-unblock="' + esc(uid) + '">Unblock</button></li>';
    }).join("");
  }

  /* ---------- Admin profile photo (admin only, base64, no Storage) ---------- */
  function compressImageFile(file, maxPx, quality, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxPx / Math.max(img.width, img.height));
        var w = Math.max(1, Math.round(img.width * scale));
        var h = Math.max(1, Math.round(img.height * scale));
        var canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        cb(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = function () { cb(null); };
      img.src = reader.result;
    };
    reader.onerror = function () { cb(null); };
    reader.readAsDataURL(file);
  }
  function dataUrlBytes(dataUrl) {
    var comma = dataUrl.indexOf(",");
    return Math.floor((dataUrl.length - comma - 1) * 3 / 4);
  }

  /* ---------- Account deletion ---------- */
  // (?v=24) Deleting asks for the password first: the confirm box
  // shows a password field, and this re-authenticates with it before
  // anything is deleted. Wrong password -> "Wrong password", the box
  // stays open, nothing is deleted. The password is used for this one
  // re-authentication only — never stored, logged or sent elsewhere.
  function doDeleteAccount(password) {
    if (!fb || !currentUser) return;
    var uid = currentUser.uid;
    var username = (me() && me().username) || "";
    var phone = (myContacts && myContacts.phone) || (me() && me().phone) || "";
    var email = currentUser.email || "";
    fb.reauth(currentUser, fb.emailCred(email, password || "")).then(function () {
      closeConfirm();
      var vocabQ = fb.getDocs(fb.collection(fb.db, "users", uid, "vocab"));
      var notesQ = fb.getDocs(fb.collection(fb.db, "users", uid, "notes"));
      return Promise.all([vocabQ, notesQ]).then(function (results) {
        var jobs = [];
        results[0].forEach(function (d) { jobs.push(fb.deleteDoc(d.ref)); });
        results[1].forEach(function (d) { jobs.push(fb.deleteDoc(d.ref)); });
        if (username) jobs.push(fb.deleteDoc(fb.doc(fb.db, "usernames", username)));
        if (phone) jobs.push(fb.deleteDoc(fb.doc(fb.db, "phones", phone)));
        if (email) jobs.push(fb.deleteDoc(fb.doc(fb.db, "emails", email.toLowerCase())));
        jobs.push(fb.deleteDoc(fb.doc(fb.db, "privateContacts", uid)));
        jobs.push(fb.deleteDoc(fb.doc(fb.db, "users", uid)));
        return Promise.all(jobs);
      }).then(function () {
        return fb.deleteUser(currentUser);
      }).then(function () {
        clearSavedSession(uid, email, true); // (?v=34) deleted account leaves no saved session behind
        showToast("Account deleted.");
      }).catch(function (e) {
        if (e && e.code === "auth/requires-recent-login") {
          $("deleteAccountMsg").textContent = "Please log out, log back in, then tap Delete account again to finish.";
        } else {
          $("deleteAccountMsg").textContent = "Could not delete your account — check your connection and try again.";
        }
      });
    }).catch(function (e) {
      var m = $("confirmPasswordMsg");
      if (e && (e.code === "auth/wrong-password" || e.code === "auth/invalid-credential")) {
        if (m) { m.textContent = "Wrong password."; m.classList.remove("hidden"); }
      } else if (e && e.code === "auth/too-many-requests") {
        if (m) { m.textContent = "Too many attempts — try again later."; m.classList.remove("hidden"); }
      } else {
        if (m) { m.textContent = "Could not verify — check your connection and try again."; m.classList.remove("hidden"); }
      }
      // The confirm box stays open: nothing was deleted.
    });
  }

  /* ---------- Announcements ---------- */
  function startAnnListener() {
    if (unsubAnn) unsubAnn();
    if (!fb || !currentUser) return;
    unsubAnn = fb.onSnapshot(fb.query(fb.collection(fb.db, "announcements"), fb.orderBy("createdAt", "desc")), function (snap) {
      var first = null;
      snap.forEach(function (d) { if (!first) first = { id: d.id, data: d.data() }; });
      if (!first) { $("annCard").classList.add("hidden"); return; }
      if (getDismissedAnn().indexOf(first.id) !== -1) { $("annCard").classList.add("hidden"); return; }
      $("annText").textContent = first.data.text || "";
      $("annCard").setAttribute("data-ann-id", first.id);
      // (?v=34, queue #59) Delete is admin-only; Dismiss (hide for me)
      // stays for everyone. Rules already allow admin delete.
      $("annDeleteBtn").classList.toggle("hidden", !isAdminUser());
      $("annCard").classList.remove("hidden");
    });
  }

  /* ---------- Admin reports ---------- */
  function startReportsListener() {
    if (unsubReports) unsubReports();
    if (!fb || !currentUser || !isAdminUser()) return;
    unsubReports = fb.onSnapshot(fb.query(fb.collection(fb.db, "reports"), fb.where("status", "==", "open")), function (snap) {
      var items = [];
      snap.forEach(function (d) { items.push({ id: d.id, data: d.data() }); });
      items.sort(function (a, b) {
        var ta = (a.data.createdAt && a.data.createdAt.toMillis) ? a.data.createdAt.toMillis() : 0;
        var tb = (b.data.createdAt && b.data.createdAt.toMillis) ? b.data.createdAt.toMillis() : 0;
        return tb - ta;
      });
      renderReports(items);
    });
  }
  function renderReports(items) {
    var ul = $("adminReportsList");
    if (!ul) return;
    $("reportsEmpty").classList.toggle("hidden", items.length > 0);
    // Signature check (?v=22 quality): skip the rebuild when nothing changed.
    var sig = items.map(function (r) {
      var d = r.data;
      return r.id + ":" + (d.status || "") + ":" + (d.reportedName || "") + ":" + (d.reason || "") + ":" + (d.messageText || "") + ":" + ((d.createdAt && d.createdAt.toMillis) ? d.createdAt.toMillis() : 0);
    }).join(";");
    if (sig === reportsSig) return;
    reportsSig = sig;
    ul.innerHTML = items.map(function (r) {
      var d = r.data;
      return '<li class="report-row"><span class="chat-name">' + esc(d.reportedName || d.reportedUid || "") + ' — ' + esc(d.reason || "") + '</span>' +
        '<span class="report-text">Reported by ' + esc(d.reporterName || "") + (d.storyId ? ' · Story' : '') + (d.messageText ? ' · “' + esc(d.messageText.slice(0, 120)) + '”' : '') + ' · ' + esc(fmtDate(d.createdAt)) + '</span>' +
        '<span class="report-btns"><button type="button" class="btn small danger" data-report-ban="' + esc(d.reportedUid) + '" data-report-id="' + esc(r.id) + '">Ban user</button>' +
        '<button type="button" class="btn small secondary" data-report-resolve="' + esc(r.id) + '">Resolve</button></span></li>';
    }).join("");
  }

  /* ---------- Admin user detail (admin only, ?v=22) ----------
     Tapping a user row in the admin panel opens this detail view:
     profile, true online / last-seen status, banned status, feature
     usage, and that user's 1:1 chats. Regular users never see it. */
  var FEATURE_LABELS = {
    reply: "Reply", forward: "Forward", pinMessage: "Pin message",
    starMessage: "Star message", messageSearch: "Message search",
    chatWallpaper: "Chat wallpaper", translateMessage: "Translate message",
    storyPosted: "Story posted", vocabSaved: "Vocabulary saved",
    blockUser: "Block user", reportSent: "Report sent",
    shareContact: "Contact shared"
  };
  function openUserDetail(uid, doScroll) {
    var u = usersByUid[uid];
    if (!u) return;
    renderUserDetail(uid);
    if (doScroll) $("userDetailCard").scrollIntoView({ behavior: "smooth", block: "nearest" });
    loadUserDetailChats(uid);
  }
  function renderUserDetail(uid) {
    var u = usersByUid[uid];
    if (!u) return;
    // Admin sees the real contact: privateContacts first, legacy users-doc field as fallback.
    var contact = contactsCache[uid];
    var email = (contact && contact.email) || u.email || "";
    var phone = (contact && contact.phone) || u.phone || "";
    var name = publicName(u, email);
    $("userDetailName").textContent = name;
    var joined = "";
    try { if (u.createdAt && u.createdAt.toDate) joined = u.createdAt.toDate().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); } catch (e) {}
    var meta = esc(email) + (u.username ? ' · @' + esc(u.username) : '');
    if (u.bio) meta += '<br>Bio: ' + esc(u.bio);
    if (u.profileLink) meta += '<br>Link: ' + esc(u.profileLink);
    meta += '<br>Gender: ' + esc(genderLabel(u.gender));
    if (phone) meta += '<br>Phone: ' + esc(phone);
    // (?v=24) Old numbers, with dates, for the admin.
    (contact && contact.phoneHistory || []).forEach(function (h) {
      meta += '<br>Old number: ' + esc(h.number || "") + (historyDate(h) ? ' (' + esc(historyDate(h)) + ')' : '');
    });
    meta += '<br>Joined ' + esc(joined || "—");
    $("userDetailMeta").innerHTML = meta;
    // True online / last-seen status: the admin always sees the truth.
    var st = u.banned === true ? "Banned" : (isOnline(u) ? "Online" : (statusText(u) || "Offline"));
    $("userDetailStatus").textContent = "Status: " + st;
    var usage = u.featureUsage || {};
    $("userDetailFeatures").innerHTML = Object.keys(FEATURE_LABELS).map(function (key) {
      var ts = usage[key];
      var when = (ts && ts.toDate) ? fmtDate(ts) : "never used";
      return '<li><span>' + FEATURE_LABELS[key] + '</span><span class="small">' + esc(when) + '</span></li>';
    }).join("");
    $("userDetailCard").classList.remove("hidden");
    $("userDetailCard").setAttribute("data-uid", uid);
    $("userDetailCard").setAttribute("data-name", name);
    // Fetch the private contacts once (cached) and re-render with the real ones.
    if (contactsCache[uid] === undefined) loadPrivateContact(uid, function () { renderUserDetail(uid); });
  }
  function closeUserDetail() { $("userDetailCard").classList.add("hidden"); }
  function loadUserDetailChats(uid) {
    var ul = $("userDetailChats");
    if (!ul) return;
    ul.innerHTML = '<li class="muted">Loading…</li>';
    fb.getDocs(fb.query(fb.collection(fb.db, "chats"), fb.where("participants", "array-contains", uid))).then(function (snap) {
      var rows = [];
      snap.forEach(function (d) { var c = d.data(); c.id = d.id; rows.push(c); });
      rows.sort(function (a, b) {
        var ta = (a.lastMessageAt && a.lastMessageAt.toMillis) ? a.lastMessageAt.toMillis() : 0;
        var tb = (b.lastMessageAt && b.lastMessageAt.toMillis) ? b.lastMessageAt.toMillis() : 0;
        return tb - ta;
      });
      ul.innerHTML = rows.map(function (c) {
        var otherUid = (c.participants || []).filter(function (p) { return p !== uid; })[0] || "";
        var other = usersByUid[otherUid];
        var name = (other && (other.displayName || other.username || other.email)) || otherUid;
        var handle = other && other.username ? " @" + other.username : "";
        return '<li><button type="button" class="chat-item" data-preview-chat="' + esc(c.id) + '" data-preview-title="' + esc(name) + '">' +
          '<span class="avatar-wrap">' + avatarHtml(other) + '</span>' +
          '<span class="chat-text"><span class="chat-name">' + esc(name) + esc(handle) + '</span>' +
          '<span class="chat-preview">Last message ' + esc(fmtDate(c.lastMessageAt) || "—") + '</span></span></button></li>';
      }).join("") || '<li class="muted">No chats yet.</li>';
    }).catch(function () { ul.innerHTML = '<li class="muted">Could not load chats.</li>'; });
  }

  /* ---------- Admin chat preview (read-only, ?v=22) ----------
     The admin reads any user's full conversation. No composer, no
     reactions, no edit/delete — and nothing is written (no markRead). */
  var previewUnsub = null;
  var chatPreviewSig = "";
  function openChatPreview(chatId, title) {
    $("chatPreviewTitle").textContent = title || "Chat";
    $("chatPreview").classList.remove("hidden");
    updateMsgBar();
    chatPreviewSig = "";
    if (previewUnsub) { try { previewUnsub(); } catch (e) {} previewUnsub = null; }
    previewUnsub = fb.onSnapshot(fb.query(fb.collection(fb.db, "chats", chatId, "messages"), fb.orderBy("createdAt", "asc")), function (snap) {
      var items = [];
      snap.forEach(function (d) { items.push({ id: d.id, data: d.data() }); });
      renderChatPreview(items, chatId);
    });
  }
  function closeChatPreview() {
    if (previewUnsub) { try { previewUnsub(); } catch (e) {} previewUnsub = null; }
    $("chatPreview").classList.add("hidden");
    updateMsgBar();
    $("chatPreviewMessages").innerHTML = "";
    chatPreviewSig = "";
  }
  function renderChatPreview(items, chatId) {
    fb.getDoc(fb.doc(fb.db, "chats", chatId)).then(function (cd) {
      if (!cd.exists()) return;
      var seenBy = cd.data().seenBy || {};
      var parts = cd.data().participants || [];
      // Signature check (?v=22 quality): skip the rebuild when nothing changed.
      var sig = items.map(function (item) {
        var m = item.data;
        var otherUid = parts.filter(function (p) { return p !== m.senderId; })[0] || "";
        var seen = seenBy[otherUid];
        var read = !!(seen && seen.toMillis && m.createdAt && m.createdAt.toMillis && seen.toMillis() >= m.createdAt.toMillis());
        return item.id + ":" + (m.text || "") + ":" + (m.edited ? 1 : 0) + ":" + read + ":" + (m.deletedForSender ? 1 : 0) + ":" + (m.contact ? m.contact.uid : "") + ":" + (m.poll ? m.poll.question : "");
      }).join(";");
      if (sig === chatPreviewSig) return;
      chatPreviewSig = sig;
      $("chatPreviewMessages").innerHTML = items.map(function (item) {
        var m = item.data;
        var otherUid = parts.filter(function (p) { return p !== m.senderId; })[0] || "";
        var seen = seenBy[otherUid];
        var read = !!(seen && seen.toMillis && m.createdAt && m.createdAt.toMillis && seen.toMillis() >= m.createdAt.toMillis());
        return '<li><div class="msg-meta"><span>' + esc(m.senderName || "") + "</span><span>" + esc(fmtTime(m.createdAt)) + "</span>" +
          '<span class="tick' + (read ? " read" : "") + '">' + (read ? "✓✓" : "✓") + "</span></div>" +
          '<div class="msg-text">' + (m.contact ? contactHtml(m) : (m.poll ? ICO.chart + " Poll: " + esc(m.poll.question || "") : linkifyText(m.text || ""))) + (m.edited ? ' <span class="small">(edited)</span>' : "") + "</div>" +
          // (?v=24) The admin preview shows the red marker too: this is
          // the admin reading the chat, and the sender deleted it for
          // themself. The admin always sees the full text.
          (m.deletedForSender ? '<div class="msg-deleted-mark">' + ICO.trash + ' Deleted</div>' : "") + "</li>";
      }).join("") || '<li class="muted">No messages in this chat.</li>';
      var el = $("chatPreviewMessages");
      el.scrollTop = el.scrollHeight;
    }).catch(function () {});
  }

  /* ---------- Per-user listeners ---------- */
  function startSubListeners() {
    if (!fb || !currentUser) return;
    var uid = currentUser.uid;
    if (unsubVocab) unsubVocab();
    unsubVocab = fb.onSnapshot(fb.query(fb.collection(fb.db, "users", uid, "vocab"), fb.orderBy("addedAt", "desc")), function (snap) {
      myVocabWords = [];
      snap.forEach(function (d) { myVocabWords.push({ id: d.id, data: d.data() }); });
      renderMyVocab();
    });
    renderPrivacyUI();
    renderBlockedList();
    renderMyVocab();
  }
  // Messaging-only listeners (?v=22 quality): announcements,
  // reports and stories run only while the Messaging view is on screen,
  // so Dictionary use costs no extra reads.
  function startMsgExtras() {
    if (!fb || !currentUser) return;
    var uid = currentUser.uid;
    startAnnListener();
    startReportsListener();
    startStoriesListeners();
    startRequestListeners();
    // (?v=24, queue #19) Typing in the chat list: re-render every 3s so
    // a "typing…" row clears itself once the 6s staleness passes, even
    // with no new snapshot. renderChatList is signature-guarded, so a
    // no-change tick costs almost nothing.
    if (typingListTick) clearInterval(typingListTick);
    typingListTick = setInterval(function () { renderChatList(); }, 3000);
  }
  function stopMsgExtras() {
    [unsubAnn, unsubReports].forEach(function (u) { if (u) { try { u(); } catch (e) {} } });
    unsubAnn = unsubReports = null;
    if (typingListTick) { clearInterval(typingListTick); typingListTick = null; }
    stopStoriesListeners();
    stopRequestListeners();
  }
  function stopSubListeners() {
    if (unsubVocab) { try { unsubVocab(); } catch (e) {} }
    unsubVocab = null;
    if (feedbackUnsub) { try { feedbackUnsub(); } catch (e) {} }
    feedbackUnsub = null;
    stopMsgExtras();
    myVocabWords = [];
  }

  /* ================= Message Requests (?v=23) =================
     If a user only accepts messages from selected people, anyone else
     sends ONE request instead of a normal message. The recipient sees
     it at the top of the Find user view and can Accept (adds the sender
     to their allowed list — the request text then posts as a normal
     message) or Decline (deletes it). Admin never needs requests:
     admin always messages directly (silent, never shown in the UI). */
  var myOutgoingRequests = {};   // toUid -> request doc {id, ...}
  var incomingRequests = {};     // reqId -> request doc
  var postedRequestIds = {};     // reqId -> true (delivered once)
  var requestMode = null;        // null | "request" | "pending"
  var unsubMyRequests = null, unsubIncomingRequests = null;

  function setRequestMode(mode) {
    requestMode = mode;
    var composer = $("composer"), hint = $("requestHint"), pend = $("requestPendingNote");
    var sendBtn = $("sendMsgBtn"), input = $("chatInput"), emoji = $("emojiBtn");
    if (!composer) return;
    if (mode === "pending") {
      composer.classList.add("hidden");
      if (hint) hint.classList.add("hidden");
      if (pend) pend.classList.remove("hidden");
    } else if (mode === "request") {
      composer.classList.remove("hidden");
      if (pend) pend.classList.add("hidden");
      if (hint) hint.classList.remove("hidden");
      if (sendBtn) sendBtn.textContent = "Send request";
      if (input) input.placeholder = "Write a message request…";
      if (emoji) emoji.classList.add("hidden");
    } else {
      composer.classList.remove("hidden");
      if (hint) hint.classList.add("hidden");
      if (pend) pend.classList.add("hidden");
      if (sendBtn) sendBtn.textContent = "Send";
      if (input) input.placeholder = "Type a message…";
      if (emoji) emoji.classList.remove("hidden");
    }
  }
  function sendRequest(text) {
    if (!activeChat || !currentUser || !activeChat.otherUid) return;
    var otherUid = activeChat.otherUid;
    fb.addDoc(fb.collection(fb.db, "messageRequests"), {
      fromUid: currentUser.uid, fromName: ownName(),
      fromUsername: (me() && me().username) || "", toUid: otherUid,
      text: text, createdAt: fb.serverTimestamp(), status: "pending"
    }).then(function (ref) {
      myOutgoingRequests[otherUid] = { id: ref.id, fromUid: currentUser.uid, toUid: otherUid, text: text, status: "pending" };
      clearDraft(activeChat.id);
      setRequestMode("pending");
      updateChatStatus();
      showToast("Request sent.");
    }).catch(function () { showToast("Could not send request — try again."); });
  }
  function deliverRequestMessage(r) {
    if (!r || r.status !== "accepted" || postedRequestIds[r.id] || !currentUser) return;
    postedRequestIds[r.id] = true;
    var chatId = directChatId(currentUser.uid, r.toUid);
    var data = { senderId: currentUser.uid, senderName: ownName(),
      text: r.text || "", type: "text", fileURL: "", fileName: "", createdAt: fb.serverTimestamp() };
    // Fixed message ID (req_<requestId>) so a re-delivery after a
    // restart overwrites the same message instead of duplicating it.
    // (?v=24) The parent chat doc must be created BEFORE the message:
    // the message-create rule reads the parent's participants, so a
    // message into a not-yet-created chat is denied.
    fb.setDoc(fb.doc(fb.db, "chats", chatId), { type: "direct", participants: [currentUser.uid, r.toUid],
      // (?v=24) Never write "" as lastMessage: this is the only
      // lastMessage write on the accept path, so "" would stick.
      createdAt: fb.serverTimestamp(), lastMessage: r.text || "[text]", lastMessageAt: fb.serverTimestamp() }, { merge: true }).then(function () {
      return fb.setDoc(fb.doc(fb.db, "chats", chatId, "messages", "req_" + r.id), data);
    }).then(function () {
      fb.deleteDoc(fb.doc(fb.db, "messageRequests", r.id)).catch(function () {});
    }).catch(function () { delete postedRequestIds[r.id]; });
  }
  function startRequestListeners() {
    if (!fb || !currentUser) return;
    var uid = currentUser.uid;
    if (unsubMyRequests) unsubMyRequests();
    // Single-field queries only (no composite index needed); the
    // status filter runs client-side.
    unsubMyRequests = fb.onSnapshot(fb.query(fb.collection(fb.db, "messageRequests"), fb.where("fromUid", "==", uid)), function (snap) {
      myOutgoingRequests = {};
      snap.forEach(function (d) {
        var r = d.data(); r.id = d.id;
        myOutgoingRequests[r.toUid] = r;
        if (r.status === "accepted") deliverRequestMessage(r);
      });
      if (activeChat) updateChatStatus();
    });
    if (unsubIncomingRequests) unsubIncomingRequests();
    unsubIncomingRequests = fb.onSnapshot(fb.query(fb.collection(fb.db, "messageRequests"), fb.where("toUid", "==", uid)), function (snap) {
      incomingRequests = {};
      snap.forEach(function (d) {
        var r = d.data(); r.id = d.id;
        if (r.status === "pending") incomingRequests[r.id] = r;
      });
      renderMsgRequests();
    });
  }
  function stopRequestListeners() {
    if (unsubMyRequests) { try { unsubMyRequests(); } catch (e) {} }
    if (unsubIncomingRequests) { try { unsubIncomingRequests(); } catch (e) {} }
    unsubMyRequests = unsubIncomingRequests = null;
    myOutgoingRequests = {}; incomingRequests = {};
  }
  function renderMsgRequests() {
    var box = $("msgRequestsBox");
    if (!box || !currentUser) return;
    var list = Object.keys(incomingRequests).map(function (id) { return incomingRequests[id]; });
    list.sort(function (a, b) {
      var ta = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
      var tb = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
      return tb - ta;
    });
    box.classList.toggle("hidden", list.length === 0);
    renderNewMsgList();
    $("msgRequestsList").innerHTML = list.map(function (r) {
      var name = (r.fromName || "User") + (r.fromUsername ? " @" + r.fromUsername : "");
      return '<li><span class="chat-text"><span class="chat-name">' + esc(name) + ' <span class="small">' + esc(relTime(r.createdAt)) + '</span></span>' +
        '<span class="chat-preview">' + esc((r.text || "").slice(0, 80)) + '</span></span>' +
        '<span class="note-btns"><button type="button" class="btn small" data-req-accept="' + esc(r.id) + '">Accept</button>' +
        '<button type="button" class="btn small secondary" data-req-decline="' + esc(r.id) + '">Decline</button></span></li>';
    }).join("");
  }
  function acceptMsgRequest(reqId) {
    var r = incomingRequests[reqId];
    if (!r || !currentUser) return;
    var allowed = (me() && me().allowedUsers) || [];
    if (allowed.indexOf(r.fromUid) === -1) allowed.push(r.fromUid);
    fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { allowedUsers: allowed }, { merge: true }).then(function () {
      if (me()) me().allowedUsers = allowed;
      return fb.updateDoc(fb.doc(fb.db, "messageRequests", reqId), { status: "accepted" });
    }).then(function () {
      delete incomingRequests[reqId];
      renderMsgRequests();
      closeFindView();
      closeNewMsgView();
      openDirectChat(r.fromUid, r.fromName || "Chat");
    }).catch(function () { showToast("Could not accept — try again."); });
  }
  function declineMsgRequest(reqId) {
    fb.deleteDoc(fb.doc(fb.db, "messageRequests", reqId)).then(function () {
      delete incomingRequests[reqId];
      renderMsgRequests();
    }).catch(function () { showToast("Could not decline — try again."); });
  }

  /* ================= Stories (?v=22) =================
     Text-only stories, 24h expiry, privacy Everyone / Contacts /
     Custom. No Storage, no photos, no video. Admin sees all stories;
     admin views are never recorded (silent, never shown in the UI). */
  var STORY_BGS = ["#0d9488", "#7c3aed", "#dc2626", "#d97706", "#2563eb", "#db2777"];
  // (?v=24, queue #22) Gradient backgrounds for stories: "" = none
  // (solid bgColor). The composer previews the chosen gradient live.
  var STORY_GRADS = ["", "linear-gradient(135deg,#f59e0b,#ef4444)", "linear-gradient(135deg,#8b5cf6,#ec4899)", "linear-gradient(135deg,#06b6d4,#2563eb)", "linear-gradient(135deg,#10b981,#0d9488)"];
  var STORY_REACT_EMOJIS = ["❤️", "😂", "😮", "😢", "👍", "🙏"];
  function startStoriesListeners() {
    stopStoriesListeners();
    if (!fb || !currentUser) return;
    var uid = currentUser.uid;
    function attach(q) {
      unsubStoriesList.push(fb.onSnapshot(q, function (snap) {
        snap.docChanges().forEach(function (ch) {
          if (ch.type === "removed") delete storiesById[ch.doc.id];
          else storiesById[ch.doc.id] = ch.doc.data();
        });
        // (?v=24, queue #18) Story archive: expired stories are NOT
        // deleted anymore — they just stop showing in the stories row.
        // They stay in Firestore so only I can re-view them in Archive
        // (rules already let the owner + admin read expired stories).
        renderStoriesRow();
        renderStoryArchive();
        // (?v=24, queue #23) Live reaction/poll counts in an open
        // viewer — update just those blocks, not the whole text body
        // (so the swap animation doesn't replay on every vote).
        if (storyView) {
          var cur = storyView.stories[storyView.idx];
          if (cur && storiesById[cur.id]) {
            cur.data = storiesById[cur.id];
            renderStoryPollBlock(cur, cur.data, cur.data.userId === currentUser.uid);
            renderStoryReactions(cur, cur.data, cur.data.userId === currentUser.uid);
          }
        }
      }));
    }
    if (isAdminUser()) {
      attach(fb.collection(fb.db, "stories"));
    } else {
      attach(fb.query(fb.collection(fb.db, "stories"), fb.where("privacy", "==", "everyone")));
      attach(fb.query(fb.collection(fb.db, "stories"), fb.where("allowedUids", "array-contains", uid)));
      attach(fb.query(fb.collection(fb.db, "stories"), fb.where("userId", "==", uid)));
    }
  }
  function stopStoriesListeners() {
    unsubStoriesList.forEach(function (u) { try { u(); } catch (e) {} });
    unsubStoriesList = [];
    storiesById = {};
  }
  function storyTimeMs(s) { return (s.createdAt && s.createdAt.toMillis) ? s.createdAt.toMillis() : 0; }
  function renderStoriesRow() {
    var row = $("storiesRow");
    if (!row || !currentUser) return;
    var now = Date.now();
    var my = me() || {};
    var mutedOwners = my.mutedStories || [];
    var byOwner = {};
    Object.keys(storiesById).forEach(function (id) {
      var s = storiesById[id];
      if (!s.expiresAt || !s.expiresAt.toMillis || s.expiresAt.toMillis() < now) return;
      if (mutedOwners.indexOf(s.userId) !== -1) return;
      (byOwner[s.userId] = byOwner[s.userId] || []).push({ id: id, data: s });
    });
    Object.keys(byOwner).forEach(function (uid) {
      byOwner[uid].sort(function (a, b) { return storyTimeMs(a.data) - storyTimeMs(b.data); });
    });
    var others = Object.keys(byOwner).filter(function (uid) { return uid !== currentUser.uid; });
    var unseen = [], viewed = [];
    others.forEach(function (uid) {
      var list = byOwner[uid];
      var allSeen = list.every(function (item) { return item.data.viewedBy && item.data.viewedBy[currentUser.uid]; });
      (allSeen ? viewed : unseen).push(uid);
    });
    function circleHtml(uid, ringClass) {
      var u = usersByUid[uid];
      var name = (u && u.username) ? "@" + u.username : ((u && u.displayName) || "User");
      return '<div class="story-circle" data-story-owner="' + esc(uid) + '">' +
        '<div class="story-ring ' + ringClass + '">' + avatarHtml(u) + '</div>' +
        '<span class="story-name">' + esc(name) + '</span></div>';
    }
    // (?v=31, queue #38) My Story moved to the Stories tab: the Chats
    // row shows other users' stories only. With none, hide the whole
    // card so there is no broken empty card.
    var storiesCardEl = $("storiesCard");
    if (storiesCardEl) storiesCardEl.classList.toggle("hidden", unseen.length + viewed.length === 0);
    var html = '';
    unseen.forEach(function (uid) { html += circleHtml(uid, "unseen"); });
    viewed.forEach(function (uid) { html += circleHtml(uid, "viewed"); });
    // Signature check (?v=22 quality): view-count writes must not blink the row.
    var sig = "muted:" + mutedOwners.join(",") + "|unseen:" + unseen.join(",") + "|viewed:" + viewed.join(",") + "|" + Object.keys(byOwner).map(function (uid) {
      var u = usersByUid[uid];
      var list = byOwner[uid];
      return uid + ":" + ((u && u.username) || "") + ":" + ((u && u.displayName) || "") + ":" + ((u && u.photoURL) ? 1 : 0) + ":" + list.map(function (item) { return item.id + ":" + ((item.data.viewedBy && item.data.viewedBy[currentUser.uid]) ? 1 : 0); }).join(",");
    }).join(";");
    if (sig === storiesSig) return;
    storiesSig = sig;
    row.innerHTML = html;
    renderStoriesGrid();
  }
  function renderStoryBgRow() {
    $("storyBgRow").innerHTML = STORY_BGS.map(function (c, i) {
      return '<button type="button" class="wp-swatch' + (i === storyBg ? " active" : "") + '" data-story-bg="' + i + '" style="background:' + c + '" aria-label="Background ' + (i + 1) + '"></button>';
    }).join("");
  }
  // (?v=24, queue #22) Story text styles: size (Small/Medium/Large),
  // Bold toggle, gradient background (solid colors + 4 gradients).
  // The composer previews the style live on the text box itself.
  function storyStyleFor(s) {
    return {
      bg: (s && s.bgGradient) || (s && s.bgColor) || "#0d9488",
      size: (s && s.textSize) || "medium",
      bold: !!(s && s.bold)
    };
  }
  function renderStoryStyleRow() {
    Array.prototype.forEach.call($("storyStyleRow").querySelectorAll("[data-story-size]"), function (b) {
      var on = b.getAttribute("data-story-size") === storyTextSize;
      b.className = "btn small " + (on ? "" : "secondary");
    });
    $("storyBoldBtn").className = "btn small " + (storyBold ? "" : "secondary");
    // Live preview on the composer text box.
    var t = $("storyTextInput");
    t.style.fontSize = storyTextSize === "small" ? "16px" : storyTextSize === "large" ? "26px" : "20px";
    t.style.fontWeight = storyBold ? "700" : "";
    t.style.background = storyGrad || STORY_BGS[storyBg];
    t.style.color = "#fff";
  }
  function renderStoryGradRow() {
    $("storyGradRow").innerHTML = STORY_GRADS.map(function (g, i) {
      var label = g === "" ? "Solid" : "Gradient " + i;
      return '<button type="button" class="wp-swatch' + (storyGrad === g ? " active" : "") + '" data-story-grad="' + i + '" style="background:' + (g || "#64748b") + '" aria-label="' + label + ' background"></button>';
    }).join("");
  }
  function renderStoryPollRow() {
    $("storyPollOpt3Input").classList.toggle("hidden", storyPollOptCount < 3);
    $("storyPollOpt4Input").classList.toggle("hidden", storyPollOptCount < 4);
    $("storyPollOptCount").textContent = storyPollOptCount + " options";
    $("storyPollAddOptBtn").classList.toggle("hidden", storyPollOptCount >= 4);
  }
  // (?v=24, queue #23) Poll from the composer: question + 2–4 options.
  // Empty question = no poll. Returns {error} when the question is set
  // but fewer than 2 options are filled in.
  function storyPollFromComposer() {
    var q = $("storyPollQInput").value.trim();
    if (!q) return null;
    var opts = [$("storyPollOpt1Input").value.trim(), $("storyPollOpt2Input").value.trim()];
    if (storyPollOptCount >= 3) opts.push($("storyPollOpt3Input").value.trim());
    if (storyPollOptCount >= 4) opts.push($("storyPollOpt4Input").value.trim());
    opts = opts.filter(function (t) { return !!t; });
    if (opts.length < 2) return { error: "A poll needs at least 2 options." };
    return { question: q, options: opts.map(function (t) { return { text: t, votes: [] }; }) };
  }
  function renderStoryPrivacyRow() {
    Array.prototype.forEach.call($("storyPrivacyRow").querySelectorAll("[data-story-privacy]"), function (b) {
      var on = b.getAttribute("data-story-privacy") === storyPrivacy;
      b.className = "btn small " + (on ? "" : "secondary");
    });
    $("storyCustomBox").classList.toggle("hidden", storyPrivacy !== "custom");
  }
  function renderStoryCustomList() {
    $("storyCustomList").innerHTML = storyCustomUids.map(function (uid) {
      var u = usersByUid[uid];
      var name = publicName(u, uid);
      return '<li><span>' + esc(name) + '</span><button type="button" class="btn small secondary" data-story-custom-del="' + esc(uid) + '">Remove</button></li>';
    }).join("");
  }
  function renderMyActiveStories() {
    var now = Date.now();
    var mine = [];
    Object.keys(storiesById).forEach(function (id) {
      var s = storiesById[id];
      if (s.userId === currentUser.uid && s.expiresAt && s.expiresAt.toMillis && s.expiresAt.toMillis() >= now) mine.push({ id: id, data: s });
    });
    mine.sort(function (a, b) { return storyTimeMs(a.data) - storyTimeMs(b.data); });
    var box = $("storyMyList");
    if (!box) return;
    box.innerHTML = mine.map(function (item) {
      var s = item.data;
      var label = ICO.doc + " " + (s.content || "").slice(0, 40);
      return '<li><span>' + esc(label) + ' · ' + esc(relTime(s.createdAt)) + ' · ' + ICO.eye + ' ' + (s.viewCount || 0) + '</span>' +
        '<span class="note-btns"><button type="button" class="btn small secondary" data-story-view="' + esc(item.id) + '">View</button>' +
        '<button type="button" class="btn small danger" data-story-del="' + esc(item.id) + '">Delete</button></span></li>';
    }).join("") || '<li class="muted">No active stories.</li>';
  }
  /* ---------- Story archive (?v=24, queue #18) ----------
     My expired stories stay in Firestore (no more lazy cleanup) and
     are viewable ONLY by me, in a full-screen Archive list — text on
     its bg color, caption, time, view count. Read-only, except the
     owner can delete one (long-press → confirm). Other users never see
     archived stories; the admin preview includes them marked Expired. */
  function renderStoryArchive() {
    var ul = $("storyArchiveList");
    if (!ul || !currentUser) return;
    if ($("storyArchiveView").classList.contains("hidden")) return;
    var now = Date.now();
    var mine = [];
    Object.keys(storiesById).forEach(function (id) {
      var s = storiesById[id];
      if (s.userId === currentUser.uid && s.expiresAt && s.expiresAt.toMillis && s.expiresAt.toMillis() < now) mine.push({ id: id, data: s });
    });
    mine.sort(function (a, b) { return storyTimeMs(b.data) - storyTimeMs(a.data); });
    $("storyArchiveEmpty").classList.toggle("hidden", mine.length > 0);
    ul.innerHTML = mine.map(function (item) {
      var s = item.data;
      var st = storyStyleFor(s);
      // (?v=24, queue #23) Expired stories keep their poll results in
      // the archive (read-only): question + total votes.
      var pollTxt = "";
      if (s.poll && s.poll.question) {
        var tv = 0;
        (s.poll.options || []).forEach(function (o) { tv += (o.votes || []).length; });
        pollTxt = ' · ' + ICO.chart + ' ' + esc(s.poll.question) + ' (' + tv + ' votes)';
      }
      return '<li data-archive-story="' + esc(item.id) + '"><span class="story-text-' + st.size + (st.bold ? " story-text-bold" : "") + '" style="display:inline-block;background:' + esc(st.bg) + ';color:#fff;border-radius:8px;padding:6px 10px">' + esc(s.content || "") + '</span>' +
        '<span class="small">' + (s.caption ? esc(s.caption) + ' · ' : '') + esc(s.privacy || "everyone") + ' · ' + ICO.eye + ' ' + (s.viewCount || 0) + ' views · ' + esc(relTime(s.createdAt)) + ' · ' + ICO.clock + ' Expired' + pollTxt + '</span></li>';
    }).join("");
  }
  /* ---------- Story drafts (?v=24, queue #24) ----------
     LocalStorage only ("trexibook-story-drafts"), device-local like
     chat drafts. Drafts never expire and are never visible to anyone
     else. Tapping a draft reopens it in the composer (it stays saved
     until posted or re-saved); long-press deletes it. */
  function getStoryDrafts() {
    try { var d = JSON.parse(localStorage.getItem("trexibook-story-drafts") || "[]"); return Array.isArray(d) ? d : []; } catch (e) { return []; }
  }
  function saveStoryDrafts(list) {
    try { localStorage.setItem("trexibook-story-drafts", JSON.stringify(list)); } catch (e) {}
  }
  function saveStoryDraft() {
    var text = $("storyTextInput").value.trim();
    if (!text) { $("storyCreateMsg").textContent = "Write something for your story first."; return; }
    var poll = storyPollFromComposer();
    if (poll && poll.error) { $("storyCreateMsg").textContent = poll.error; return; }
    var draft = {
      id: editingDraftId || ("d" + Date.now().toString(36)),
      text: text, bg: storyBg, grad: storyGrad, textSize: storyTextSize, bold: storyBold,
      caption: $("storyCaptionInput").value.trim(), privacy: storyPrivacy,
      poll: poll || null, savedAt: Date.now()
    };
    var list = getStoryDrafts();
    var idx = -1;
    list.forEach(function (d, i) { if (d.id === draft.id) idx = i; });
    if (idx !== -1) list[idx] = draft; else list.unshift(draft);
    saveStoryDrafts(list);
    editingDraftId = null;
    closeStoryCreate();
    showToast("Draft saved");
  }
  function loadStoryDraft(id) {
    var d = null;
    getStoryDrafts().forEach(function (x) { if (x.id === id) d = x; });
    if (!d) return;
    openStoryCreate();
    editingDraftId = d.id;
    storyBg = (typeof d.bg === "number") ? d.bg : 0;
    storyGrad = d.grad || "";
    storyTextSize = d.textSize || "medium";
    storyBold = !!d.bold;
    storyPrivacy = d.privacy || "everyone";
    $("storyTextInput").value = d.text || "";
    $("storyCaptionInput").value = d.caption || "";
    if (d.poll) {
      $("storyPollQInput").value = d.poll.question || "";
      var opts = d.poll.options || [];
      storyPollOptCount = Math.max(2, Math.min(4, opts.length));
      $("storyPollOpt1Input").value = (opts[0] && opts[0].text) || "";
      $("storyPollOpt2Input").value = (opts[1] && opts[1].text) || "";
      $("storyPollOpt3Input").value = (opts[2] && opts[2].text) || "";
      $("storyPollOpt4Input").value = (opts[3] && opts[3].text) || "";
    }
    renderStoryBgRow(); renderStoryStyleRow(); renderStoryGradRow(); renderStoryPrivacyRow(); renderStoryPollRow();
  }
  function deleteStoryDraft(id, silent) {
    saveStoryDrafts(getStoryDrafts().filter(function (d) { return d.id !== id; }));
    if (!silent) { renderStoryDrafts(); showToast("Draft deleted"); }
  }
  function renderStoryDrafts() {
    var ul = $("storyDraftsList");
    if (!ul || !currentUser) return;
    if ($("storyDraftsView").classList.contains("hidden")) return;
    var list = getStoryDrafts().slice().sort(function (a, b) { return (b.savedAt || 0) - (a.savedAt || 0); });
    $("storyDraftsEmpty").classList.toggle("hidden", list.length > 0);
    ul.innerHTML = list.map(function (d) {
      var when = "";
      try { when = new Date(d.savedAt || 0).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) {}
      return '<li data-story-draft="' + esc(d.id) + '"><span style="display:inline-block;background:' + esc(d.grad || STORY_BGS[d.bg || 0] || "#0d9488") + ';color:#fff;border-radius:8px;padding:6px 10px">' + esc((d.text || "").slice(0, 60)) + '</span>' +
        '<span class="small">' + (d.caption ? esc(d.caption) + ' · ' : '') + esc(d.privacy || "everyone") + (d.poll ? ' · ' + ICO.chart + ' Poll' : '') + ' · ' + esc(when) + '</span></li>';
    }).join("");
  }
  function openStoryDrafts() {
    closeAllViews();
    openFullView("storyDraftsView", "story-drafts-open");
    renderStoryDrafts();
  }
  function closeStoryDrafts() { closeFullView("storyDraftsView", "story-drafts-open"); }
  function openStoryArchive() {
    closeAllViews();
    openFullView("storyArchiveView", "story-archive-open");
    renderStoryArchive();
  }
  function closeStoryArchive() { closeFullView("storyArchiveView", "story-archive-open"); }
  function openStoryCreate() {
    // (?v=24) The story composer pre-selects the Status privacy
    // default (Everyone / My contacts); the per-story choice here
    // still overrides it.
    storyBg = 0;
    storyPrivacy = (me() && me().statusPrivacy === "contacts") ? "contacts" : "everyone";
    storyCustomUids = [];
    storyTextSize = "medium";
    storyBold = false;
    storyGrad = "";
    storyPollOptCount = 2;
    editingDraftId = null;
    $("storyTextInput").value = "";
    $("storyCaptionInput").value = "";
    $("storyPollQInput").value = "";
    $("storyPollOpt1Input").value = "";
    $("storyPollOpt2Input").value = "";
    $("storyPollOpt3Input").value = "";
    $("storyPollOpt4Input").value = "";
    $("storyCreateMsg").textContent = "";
    // (?v=32, Defect B) Show the sheet FIRST, then render each part
    // inside its own try/catch — one bad render can no longer stop the
    // composer from opening at all.
    $("storyCreateBackdrop").classList.remove("hidden");
    $("storyCreateSheet").classList.remove("hidden");
    [renderStoryBgRow, renderStoryStyleRow, renderStoryGradRow, renderStoryPollRow, renderStoryPrivacyRow, renderStoryCustomList, renderMyActiveStories].forEach(function (fn) { try { fn(); } catch (e) {} });
  }
  function closeStoryCreate() {
    $("storyCreateBackdrop").classList.add("hidden");
    $("storyCreateSheet").classList.add("hidden");
  }
  function postStory() {
    if (!fb || !currentUser) return;
    var my = me() || {};
    var data = {
      userId: currentUser.uid,
      userName: ownName(),
      username: my.username || "",
      type: "text",
      content: "",
      bgColor: "",
      caption: "",
      createdAt: fb.serverTimestamp(),
      expiresAt: new Date(Date.now() + 24 * 3600 * 1000),
      privacy: storyPrivacy,
      allowedUids: [],
      viewedBy: {},
      viewCount: 0
    };
    // Text stories only (?v=22): no photo option.
    var text = $("storyTextInput").value.trim();
    if (!text) { $("storyCreateMsg").textContent = "Write something for your story."; return; }
    data.content = text;
    data.bgColor = STORY_BGS[storyBg];
    data.caption = $("storyCaptionInput").value.trim();
    // (?v=24, queue #22) Text styles: size + bold + gradient (or solid bgColor).
    data.textSize = storyTextSize;
    data.bold = storyBold;
    if (storyGrad) data.bgGradient = storyGrad;
    // (?v=24, queue #23) Optional poll on the story.
    var poll = storyPollFromComposer();
    if (poll && poll.error) { $("storyCreateMsg").textContent = poll.error; return; }
    if (poll) data.poll = poll;
    if (storyPrivacy === "contacts") {
      data.allowedUids = chatListData.chats.map(function (c) {
        return (c.participants || []).filter(function (p) { return p !== currentUser.uid; })[0];
      }).filter(function (uid) { return !!uid; });
    } else if (storyPrivacy === "custom") {
      if (!storyCustomUids.length) { $("storyCreateMsg").textContent = "Pick at least one person for Custom."; return; }
      data.allowedUids = storyCustomUids.slice();
    }
    $("storyPostBtn").disabled = true;
    fb.addDoc(fb.collection(fb.db, "stories"), data).then(function () {
      trackFeature("storyPosted");
      // (?v=24, queue #24) Posting a loaded draft removes that draft.
      if (editingDraftId) { deleteStoryDraft(editingDraftId, true); editingDraftId = null; }
      $("storyPostBtn").disabled = false;
      closeStoryCreate();
      showToast("Story posted");
    }).catch(function () {
      $("storyPostBtn").disabled = false;
      $("storyCreateMsg").textContent = "Could not post — check your connection and try again.";
    });
  }
  function openStoryViewer(ownerUid) {
    var now = Date.now();
    var list = [];
    Object.keys(storiesById).forEach(function (id) {
      var s = storiesById[id];
      if (s.userId === ownerUid && s.expiresAt && s.expiresAt.toMillis && s.expiresAt.toMillis() >= now) list.push({ id: id, data: s });
    });
    list.sort(function (a, b) { return storyTimeMs(a.data) - storyTimeMs(b.data); });
    if (!list.length) return;
    storyView = { ownerUid: ownerUid, stories: list, idx: 0 };
    renderStoryViewer();
    $("storyViewer").classList.remove("hidden");
    updateMsgBar();
  }
  function closeStoryViewer() {
    storyView = null;
    $("storyViewer").classList.add("hidden");
    updateMsgBar();
  }
  function renderStoryViewer() {
    if (!storyView) return;
    var item = storyView.stories[storyView.idx];
    if (!item) { closeStoryViewer(); return; }
    var s = item.data;
    var u = usersByUid[storyView.ownerUid] || {};
    var isMine = storyView.ownerUid === currentUser.uid;
    setAvatarEl($("storyViewerAvatar"), u);
    var svName = publicName(u, "User");
    $("storyViewerName").textContent = svName + ((u.username && svName !== u.username) ? " @" + u.username : "");
    $("storyViewerTime").textContent = relTime(s.createdAt);
    $("storyViewerProgress").innerHTML = storyView.stories.map(function (_, i) {
      return '<span class="story-seg' + (i < storyView.idx ? " done" : "") + (i === storyView.idx ? " active" : "") + '"></span>';
    }).join("");
    var body = $("storyViewerBody");
    var st = storyStyleFor(s);
    body.innerHTML = '<div class="story-text-body story-swap story-text-' + st.size + (st.bold ? " story-text-bold" : "") + '" style="background:' + esc(st.bg) + '">' + esc(s.content || "") + '</div>';
    $("storyViewerCaption").textContent = s.caption || "";
    renderStoryPollBlock(item, s, isMine);
    renderStoryReactions(item, s, isMine);
    var viewsEl = $("storyViewerViews");
    if (isMine) {
      var viewers = Object.keys(s.viewedBy || {});
      viewsEl.classList.remove("hidden");
      viewsEl.innerHTML = "<strong>" + ICO.eye + " " + (s.viewCount || 0) + " views</strong>" + (viewers.length ? "<div>" + viewers.map(function (uid) { var vu = usersByUid[uid]; return esc(publicName(vu, uid)); }).join(", ") + "</div>" : "<div>No views yet.</div>");
    } else {
      viewsEl.classList.add("hidden");
    }
    $("storyViewerDeleteBtn").classList.toggle("hidden", !isMine);
    $("storyViewerMuteBtn").classList.toggle("hidden", isMine);
    $("storyViewerReportBtn").classList.toggle("hidden", isMine);
    $("storyViewerReplyInput").classList.toggle("hidden", isMine);
    $("storyViewerReplyBtn").classList.toggle("hidden", isMine);
    // Record the view — never for the owner, never for the admin (silent).
    if (!isMine && !isAdminUser() && !(s.viewedBy && s.viewedBy[currentUser.uid])) {
      var patch = {};
      patch["viewedBy." + currentUser.uid] = true;
      patch.viewCount = fb.increment(1);
      fb.updateDoc(fb.doc(fb.db, "stories", item.id), patch).catch(function () {});
    }
  }
  // (?v=24, queue #23) Story polls: question + 2–4 options, one vote
  // per user (tap another to move, same again to remove — mirror
  // message polls). Results show counts + % bars live; the owner also
  // sees voter names under each option. The poll dies with the story
  // (24h expiry); expired stories keep results in the archive view
  // (read-only). Voting UI is HIDDEN for the admin — admin sees
  // results only, admin votes are never recorded.
  function renderStoryPollBlock(item, s, isMine) {
    var block = $("storyPollBlock");
    var poll = s.poll;
    if (!poll || !poll.question) { block.classList.add("hidden"); block.innerHTML = ""; return; }
    var admin = isAdminUser();
    var total = 0;
    (poll.options || []).forEach(function (o) { total += (o.votes || []).length; });
    var html = '<p style="margin:0 0 6px"><strong>' + ICO.chart + ' ' + esc(poll.question) + '</strong></p>';
    (poll.options || []).forEach(function (o, i) {
      var votes = (o.votes || []).length;
      var pct = total ? Math.round(votes * 100 / total) : 0;
      var mine = (o.votes || []).indexOf(currentUser.uid) !== -1;
      var names = "";
      if (isMine) {
        names = (o.votes || []).map(function (uid) { var vu = usersByUid[uid]; return esc(publicName(vu, uid)); }).join(", ");
      }
      html += '<div class="story-poll-opt' + (mine ? " mine" : "") + '">' +
        (admin ? '<span class="story-poll-text">' + esc(o.text || "") + '</span>'
          : '<button type="button" class="story-poll-btn" data-story-poll-vote="' + i + '">' + esc(o.text || "") + '</button>') +
        '<div class="story-poll-bar"><span style="width:' + pct + '%"></span></div>' +
        '<span class="small">' + votes + ' vote' + (votes === 1 ? "" : "s") + ' · ' + pct + '%</span>' +
        (names ? '<span class="small">' + names + '</span>' : '') + '</div>';
    });
    html += '<p class="muted small" style="margin:4px 0 0">' + (admin ? "Admin sees results only — admin votes are never recorded." : total + ' vote' + (total === 1 ? "" : "s") + ' · tap an option to vote, tap again to remove') + '</p>';
    block.innerHTML = html;
    block.classList.remove("hidden");
    block.setAttribute("data-story-id", item.id);
  }
  function voteStoryPoll(storyId, optIdx) {
    if (!fb || !currentUser || isAdminUser()) return; // admin votes never recorded
    var s = storiesById[storyId];
    if (!s || !s.poll) return;
    var poll = JSON.parse(JSON.stringify(s.poll));
    var mine = currentUser.uid;
    var cur = -1;
    poll.options.forEach(function (o, i) { if ((o.votes || []).indexOf(mine) !== -1) cur = i; });
    if (cur === optIdx) {
      poll.options[optIdx].votes = (poll.options[optIdx].votes || []).filter(function (u) { return u !== mine; });
    } else {
      if (cur !== -1) poll.options[cur].votes = (poll.options[cur].votes || []).filter(function (u) { return u !== mine; });
      poll.options[optIdx].votes = (poll.options[optIdx].votes || []).concat([mine]);
    }
    fb.updateDoc(fb.doc(fb.db, "stories", storyId), { poll: poll }).catch(function () { showToast("Could not vote — try again."); });
  }
  // (?v=24, queue #23) Story reactions: the 6 quick emojis, same
  // pattern as message reactions {emoji: [uids]}; tapping my own
  // reaction removes it. The owner sees counts + who reacted. The
  // reaction row is HIDDEN for the admin (a reaction would be a
  // record, and admin views are never recorded — silent).
  function renderStoryReactions(item, s, isMine) {
    var row = $("storyReactionsRow");
    if (isAdminUser()) { row.classList.add("hidden"); row.innerHTML = ""; return; }
    var reactions = s.reactions || {};
    var html = STORY_REACT_EMOJIS.map(function (e) {
      var uids = reactions[e] || [];
      var mine = uids.indexOf(currentUser.uid) !== -1;
      return '<button type="button" class="story-react-btn' + (mine ? " mine" : "") + '" data-story-react="' + esc(e) + '">' + esc(e) + (uids.length ? ' <span>' + uids.length + '</span>' : '') + '</button>';
    }).join("");
    if (isMine) {
      var parts = [];
      STORY_REACT_EMOJIS.forEach(function (e) {
        var uids = reactions[e] || [];
        if (!uids.length) return;
        parts.push(e + " " + uids.map(function (uid) { var vu = usersByUid[uid]; return esc(publicName(vu, uid)); }).join(", "));
      });
      if (parts.length) html += '<div class="small" style="width:100%;text-align:center">' + parts.join(" · ") + '</div>';
    }
    row.innerHTML = html;
    row.classList.remove("hidden");
    row.setAttribute("data-story-id", item.id);
  }
  function toggleStoryReaction(storyId, emoji) {
    if (!fb || !currentUser || isAdminUser()) return;
    var s = storiesById[storyId];
    if (!s) return;
    var reactions = JSON.parse(JSON.stringify(s.reactions || {}));
    var mine = currentUser.uid;
    var had = (reactions[emoji] || []).indexOf(mine) !== -1;
    Object.keys(reactions).forEach(function (e) { reactions[e] = (reactions[e] || []).filter(function (u) { return u !== mine; }); });
    if (!had) { reactions[emoji] = (reactions[emoji] || []).concat([mine]); }
    fb.updateDoc(fb.doc(fb.db, "stories", storyId), { reactions: reactions }).catch(function () { showToast("Could not react — try again."); });
  }
  function storyNav(dir) {
    if (!storyView) return;
    var next = storyView.idx + dir;
    if (next < 0) return;
    if (next >= storyView.stories.length) { closeStoryViewer(); return; }
    storyView.idx = next;
    renderStoryViewer();
  }
  function replyToStory() {
    if (!storyView) return;
    var text = $("storyViewerReplyInput").value.trim();
    if (!text) return;
    var ownerUid = storyView.ownerUid;
    var id = directChatId(currentUser.uid, ownerUid);
    // (?v=24) No chat doc on reply-open: the first send creates it.
    sendToChat(id, "direct", text, { otherUid: ownerUid }).then(function () {
      $("storyViewerReplyInput").value = "";
      showToast("Reply sent");
    }).catch(function () {});
  }
  function muteStoryOwner() {
    if (!storyView) return;
    toggleProfileList("mutedStories", storyView.ownerUid);
    showToast("Story muted");
    closeStoryViewer();
    renderStoriesRow();
  }
  function deleteCurrentStory() {
    if (!storyView) return;
    var item = storyView.stories[storyView.idx];
    if (!item) return;
    openConfirm("Delete this story?", "This will delete it for everyone.", "Delete", function () {
      fb.deleteDoc(fb.doc(fb.db, "stories", item.id)).then(function () {
        closeStoryViewer();
        showToast("Story deleted");
      }).catch(function () { showToast("Could not delete the story"); });
    });
  }

  /* ---------- Init ---------- */
  function init() {
    // Rishú's rule (2026-12-01): the app ALWAYS starts on the Dictionary,
    // like before — even after opening Messaging via TRexiBook and
    // exiting the app, reopening shows the Dictionary again.
    switchView("dict");
    // (?v=24, queue #24) QR deep link ?u=<username>: remember it until
    // sign-in, then openFindView pre-fills it (see onAuthChanged).
    try {
      var uParam = new URLSearchParams(window.location.search).get("u");
      if (uParam) pendingFindUsername = uParam.replace(/^@/, "").trim().toLowerCase();
    } catch (e) {}
    if (!firebaseConfigured()) $("setupBanner").classList.remove("hidden");

    $("navDictBtn").addEventListener("click", function () { switchView("dict"); });
    $("navMsgBtn").addEventListener("click", function () { switchView("msg"); });
    $("chatBackBtn").addEventListener("click", closeChat);
    $("msgBackBtn").addEventListener("click", function () { switchView("dict"); });
    // (?v=29, queue #34) POC header: no account pill, no Find-user
    // button — the ⋮ menu opens Settings; search is the new icon.
    $("msgSearchToggleBtn").addEventListener("click", function () {
      var bar = $("chatListSearchBar");
      var hidden = bar.classList.toggle("hidden");
      if (!hidden) $("chatListSearchInput").focus();
      else {
        $("chatListSearchInput").value = "";
        if (chatListQuery) { chatListQuery = ""; renderChatList(); }
      }
    });
    $("chatListSearchInput").addEventListener("input", function () {
      chatListQuery = $("chatListSearchInput").value.trim().toLowerCase();
      renderChatList();
    });
    $("msgBar").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-msg-tab]") : null;
      if (!b) return;
      setMsgTab(parseInt(b.getAttribute("data-msg-tab"), 10) || 0);
    });
    $("msgFab").addEventListener("click", function () { openFindView(); });
    $("storiesGrid").addEventListener("click", function (e) {
      var c = e.target && e.target.closest ? e.target.closest("[data-story-owner]") : null;
      if (c) openStoryViewer(c.getAttribute("data-story-owner"));
    });
    $("storyArchiveBtn2").addEventListener("click", openStoryArchive);
    $("storyDraftsBtn2").addEventListener("click", openStoryDrafts);
    // (?v=36) The ⋮ button stays visible but is intentionally inert:
    // no click handler, so tapping it opens nothing. The menu markup
    // stays dormant in the DOM; openSettingsView and the You-tab
    // "Setting" button still work.
    $("msgMenuNewBtn").addEventListener("click", function () { closeMsgMenu(); openNewMsgView(); });
    $("msgMenuSavedBtn").addEventListener("click", function () { closeMsgMenu(); openSavedView(); });
    $("msgMenuSettingBtn").addEventListener("click", function () { closeMsgMenu(); openSettingsView(); });
    // (?v=34, queue #64) You tab long "Setting" button -> full-screen Settings view.
    $("youSettingBtn").addEventListener("click", function () { openSettingsView(); });
    // (?v=34, update self-check) Banner buttons; the check itself runs once
    // per session from init() (Dictionary load) and switchView (Messaging open).
    $("updateReloadBtn").addEventListener("click", function () { location.reload(); });
    $("updateDismissBtn").addEventListener("click", function () { $("updateBanner").classList.add("hidden"); });
    checkForUpdate();
    // (?v=32) One capture-phase outside-tap handler for the backdrop-less
    // menus: ⋮ menu, chat header menu, emoji picker. Tapping anywhere
    // outside closes it (no re-tap on the same button needed) and the
    // tap does NOT leak through to the element underneath.
    document.addEventListener("click", function (e) {
      var t = e.target;
      function inside(sel, btnSel) {
        return !!(t.closest && (t.closest(sel) || (btnSel && t.closest(btnSel))));
      }
      var m = $("msgMenu");
      if (m && !m.classList.contains("hidden") && !inside("#msgMenu", "#msgMenuBtn")) { closeMsgMenu(); e.stopPropagation(); return; }
      var cm = $("chatMenu");
      if (cm && !cm.classList.contains("hidden") && !inside("#chatMenu", "#chatMenuBtn")) {
        cm.classList.add("hidden"); $("chatMenuBtn").setAttribute("aria-expanded", "false"); e.stopPropagation(); return;
      }
      var ep = $("emojiPanel");
      if (ep && !ep.classList.contains("hidden") && !inside("#emojiPanel", "#emojiBtn")) { ep.classList.add("hidden"); e.stopPropagation(); return; }
    }, true);
    // (?v=32, Defect D) Tapping anywhere outside the armed Delete-account
    // row disarms it (the arm itself has no timer anymore).
    document.addEventListener("click", function (e) {
      var b = $("deleteAccountBtn");
      if (b && b.hasAttribute("data-armed") && !(e.target.closest && e.target.closest("#deleteAccountBtn"))) disarmDeleteAccount();
    });
    $("settingsBackBtn").addEventListener("click", closeSettingsView);
    $("privacyBackBtn").addEventListener("click", closePrivacyView);
    $("accountBackBtn").addEventListener("click", closeAccountView);
    $("profileBackBtn").addEventListener("click", closeProfileView);
    $("themeBackBtn").addEventListener("click", closeThemeView);
    $("msgPrivacyBackBtn").addEventListener("click", closeMsgPrivacyView);
    $("fontSizeBackBtn").addEventListener("click", closeFontSizeView);
    $("msgSoundBackBtn").addEventListener("click", closeMsgSoundView);
    $("wordFxBackBtn").addEventListener("click", closeWordFxView);
    $("blockedBackBtn").addEventListener("click", closeBlockedView);
    $("findBackBtn").addEventListener("click", closeFindView);
    $("savedBackBtn").addEventListener("click", closeSavedView);
    $("adminBackBtn").addEventListener("click", closeAdminView);
    $("settingsAdminBtn").addEventListener("click", function () { openAdminView(); });
    $("msgRequestsList").addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("[data-req-accept]") : null;
      var d = e.target.closest ? e.target.closest("[data-req-decline]") : null;
      if (a) acceptMsgRequest(a.getAttribute("data-req-accept"));
      else if (d) declineMsgRequest(d.getAttribute("data-req-decline"));
    });
    // (?v=32) New Message view: requests + new senders.
    $("newMsgBackBtn").addEventListener("click", closeNewMsgView);
    $("newMsgRequestsList").addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("[data-req-accept]") : null;
      var d = e.target.closest ? e.target.closest("[data-req-decline]") : null;
      if (a) acceptMsgRequest(a.getAttribute("data-req-accept"));
      else if (d) declineMsgRequest(d.getAttribute("data-req-decline"));
    });
    $("newMsgSendersList").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-newmsg-chat]") : null;
      if (!b) return;
      var id = b.getAttribute("data-newmsg-chat");
      var chat = ((chatListData && chatListData.chats) || []).filter(function (c) { return c.id === id; })[0];
      if (chat) { closeNewMsgView(); openChat(chat); }
    });
    // (?v=32) Chat header profile: tap the avatar or the name block.
    $("chatAvatar").addEventListener("click", openChatProfileFromHeader);
    document.querySelector(".chat-head-text").addEventListener("click", openChatProfileFromHeader);
    $("chatProfileBackBtn").addEventListener("click", closeChatProfile);
    $("chatProfileMsgBtn").addEventListener("click", closeChatProfile);
    Array.prototype.forEach.call(document.querySelectorAll(".theme-btn"), function (b) {
      b.addEventListener("click", function () { applyTheme(b.getAttribute("data-theme")); });
    });
    applyTheme(savedTheme());
    refreshCustomThemeBtn();
    // (?v=24, queue #20) Custom theme builder: native color pickers,
    // saved in localStorage; "Custom" appears in the picker once saved.
    $("customThemeBtn").addEventListener("click", function () {
      var box = $("customThemeBox");
      box.classList.toggle("hidden");
      if (!box.classList.contains("hidden")) {
        var c = getCustomTheme();
        if (c) {
          $("ctGradStart").value = c.gradStart; $("ctGradEnd").value = c.gradEnd;
          $("ctAccent").value = c.accent; $("ctBg").value = c.bg; $("ctBubble").value = c.bubble;
        }
      }
    });
    $("customThemeSaveBtn").addEventListener("click", function () {
      var c = { gradStart: $("ctGradStart").value, gradEnd: $("ctGradEnd").value, accent: $("ctAccent").value, bg: $("ctBg").value, bubble: $("ctBubble").value };
      try { localStorage.setItem("trexibook-custom-theme", JSON.stringify(c)); } catch (e) {}
      refreshCustomThemeBtn();
      applyTheme("custom");
      $("customThemeMsg").textContent = "Custom theme saved and applied.";
    });
    $("customThemeResetBtn").addEventListener("click", function () {
      try { localStorage.removeItem("trexibook-custom-theme"); } catch (e) {}
      refreshCustomThemeBtn();
      applyTheme("teal");
      $("customThemeBox").classList.add("hidden");
      $("customThemeMsg").textContent = "";
      showToast("Custom theme cleared.");
    });
    // (?v=24, queue #18) Auto theme follows the system live: when the
    // phone switches dark/light while the app is open, re-resolve.
    try {
      var __mq = window.matchMedia("(prefers-color-scheme: dark)");
      var __onSysTheme = function () { if (savedTheme() === "auto") applyTheme("auto"); };
      if (__mq.addEventListener) __mq.addEventListener("change", __onSysTheme);
      else if (__mq.addListener) __mq.addListener(__onSysTheme);
    } catch (e) {}
    applyFontSize(savedFontSize());
    renderVersionLine();
    $("findUserInput").addEventListener("input", renderFindResults);
    // Account section (?v=24): these rows are the SINGLE home for
    // password / username / phone / log out — the old standalone
    // Settings rows were removed, nothing is duplicated. The sheet
    // body is built per flow and wired by delegation (class hooks,
    // no dynamic ids).
    $("accountTabRow").addEventListener("click", openAccountView);
    // (?v=28, queue #33) Settings detail tabs — single-line rows, each
    // opens its own full-screen view (Share/Feedback/Delete/Notify keep
    // their existing sheet/flow handlers on the row button itself).
    $("profileTabRow").addEventListener("click", openProfileView);
    $("themeTabRow").addEventListener("click", openThemeView);
    $("msgPrivacyTabRow").addEventListener("click", openMsgPrivacyView);
    $("fontSizeTabRow").addEventListener("click", openFontSizeView);
    $("msgSoundTabRow").addEventListener("click", openMsgSoundView);
    $("wordFxTabRow").addEventListener("click", openWordFxView);
    $("blockedTabRow").addEventListener("click", openBlockedView);
    $("accountAddRow").addEventListener("click", openAccountSwitcher);
    $("accountPasswordRow").addEventListener("click", openChangePasswordSheet);
    $("accountEmailRow").addEventListener("click", openChangeEmailSheet);
    $("accountUsernameRow").addEventListener("click", openChangeUsernameSheet);
    $("accountPhoneRow").addEventListener("click", openChangePhoneSheet);
    // (?v=24, queue #18) App lock row + PIN sheet + lock-screen pad.
    $("accountLockRow").addEventListener("click", openPinSheet);
    // (?v=24, queue #26) Secret word: every user can change their own.
    $("accountSecretRow").addEventListener("click", openSecretWordSheet);
    $("secretWordSaveBtn").addEventListener("click", saveSecretWord);
    $("secretWordCancel").addEventListener("click", closeSecretWordSheet);
    $("secretWordBackdrop").addEventListener("click", closeSecretWordSheet);
    $("pinSaveBtn").addEventListener("click", savePin);
    $("pinRemoveBtn").addEventListener("click", removePin);
    $("pinCancelBtn").addEventListener("click", closePinSheet);
    $("pinSheetBackdrop").addEventListener("click", closePinSheet);
    $("lockPad").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button") : null;
      if (!b) return;
      if (b.hasAttribute("data-lock-digit")) lockDigit(b.getAttribute("data-lock-digit"));
      else if (b.hasAttribute("data-lock-back")) { lockBuf = lockBuf.slice(0, -1); renderLockDots(); }
      else if (b.hasAttribute("data-lock-clear")) { lockBuf = ""; renderLockDots(); $("lockMsg").textContent = ""; }
    });
    document.addEventListener("keydown", function (e) {
      if ($("lockScreen").classList.contains("hidden")) return;
      if (/^[0-9]$/.test(e.key)) lockDigit(e.key);
      else if (e.key === "Backspace") { lockBuf = lockBuf.slice(0, -1); renderLockDots(); }
    });
    $("accountLogoutRow").addEventListener("click", doLogout);
    $("settingsLogoutBtn").addEventListener("click", doLogout);
    $("accountSheetCancel").addEventListener("click", closeAccountSheet);
    $("accountSheetBackdrop").addEventListener("click", closeAccountSheet);
    $("accountSheetBody").addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("[data-email],.acct-new,.acct-email-save,.acct-pw-save,.acct-user-save,.acct-phone-save") : null;
      if (!t) return;
      var body = $("accountSheetBody");
      if (t.classList.contains("acct-switch")) switchToAccount(t.getAttribute("data-email"));
      else if (t.classList.contains("acct-new")) useAnotherAccount();
      else if (t.classList.contains("acct-email-save")) changeEmail(body.querySelector(".acct-email-input").value, body.querySelector(".acct-email-pw").value, body.querySelector(".acct-email-msg"));
      else if (t.classList.contains("acct-pw-save")) changePassword(body.querySelector(".acct-pw-old").value, body.querySelector(".acct-pw-new").value, body.querySelector(".acct-pw-confirm").value, body.querySelector(".acct-pw-msg"));
      else if (t.classList.contains("acct-user-save")) claimUsername(body.querySelector(".acct-user-input").value, body.querySelector(".acct-user-msg"));
      else if (t.classList.contains("acct-phone-save")) savePhone(body.querySelector(".acct-phone-input").value, body.querySelector(".acct-phone-msg"));
    });
    $("saveBioBtn").addEventListener("click", function () {
      saveBio($("bioInput").value, $("bioMsg"));
    });
    $("bioInput").addEventListener("input", function () {
      $("bioCount").textContent = String($("bioInput").value.length) + "/150";
    });
    // Gender (?v=24): signup choice + Settings change.
    $("authGenderMaleBtn").addEventListener("click", function () { signupGender = "male"; renderGenderUI(); });
    $("authGenderFemaleBtn").addEventListener("click", function () { signupGender = "female"; renderGenderUI(); });
    $("genderMaleBtn").addEventListener("click", function () { saveGender("male", $("genderMsg")); });
    $("genderFemaleBtn").addEventListener("click", function () { saveGender("female", $("genderMsg")); });
    // Message text size (?v=24): Small / Medium / Large, per device.
    $("fontSmallBtn").addEventListener("click", function () { applyFontSize("small"); });
    $("fontMediumBtn").addEventListener("click", function () { applyFontSize("medium"); });
    $("fontLargeBtn").addEventListener("click", function () { applyFontSize("large"); });
    // (?v=24, queue #22) Send feedback to admin.
    $("feedbackRowBtn").addEventListener("click", openFeedbackSheet);
    // (?v=25, queue #27) Share app.
    $("shareAppBtn").addEventListener("click", openShareAppSheet);
    $("shareAppCopyBtn").addEventListener("click", copyShareAppLink);
    $("shareAppShareBtn").addEventListener("click", shareAppLinkShare);
    $("shareAppCancel").addEventListener("click", closeShareAppSheet);
    $("shareAppBackdrop").addEventListener("click", closeShareAppSheet);
    loadShareAppLink();
    $("feedbackSendBtn").addEventListener("click", sendFeedback);
    $("feedbackCancel").addEventListener("click", closeFeedbackSheet);
    $("feedbackBackdrop").addEventListener("click", closeFeedbackSheet);
    // (?v=24, queue #24) My QR code.
    $("qrRowBtn").addEventListener("click", openQrView);
    $("qrBackBtn").addEventListener("click", closeQrView);
    // Attach (?v=24, queue #16): "＋" opens a sheet with Poll + Share contact.
    $("attachBtn").addEventListener("click", openAttachSheet);
    $("attachBackdrop").addEventListener("click", closeAttachSheet);
    $("attachCancelBtn").addEventListener("click", closeAttachSheet);
    $("attachPollBtn").addEventListener("click", function () { closeAttachSheet(); openPollSheet(); });
    $("attachContactBtn").addEventListener("click", function () { closeAttachSheet(); openContactSheet(); });
    // Share contact picker (?v=24, queue #16).
    $("contactChatList").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-contact-pick]") : null;
      if (b) sendContactCard(b.getAttribute("data-contact-pick"));
    });
    $("contactUserBtn").addEventListener("click", contactToUser);
    $("contactCancel").addEventListener("click", closeContactSheet);
    $("contactBackdrop").addEventListener("click", closeContactSheet);
    // Polls (?v=24): sheet + vote taps.
    $("pollCancelBtn").addEventListener("click", closePollSheet);
    $("pollBackdrop").addEventListener("click", closePollSheet);
    $("pollSendBtn").addEventListener("click", sendPoll);
    $("pollAddOptionBtn").addEventListener("click", function () { if (pollOptionInputs().length < 5) { addPollOption(""); } });
    $("pollOptions").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".poll-opt-del") : null;
      if (b && pollOptionInputs().length > 2) { b.parentNode.remove(); refreshPollAddBtn(); }
    });
    $("chatMessages").addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-poll-vote]") : null;
      if (b) votePoll(b.getAttribute("data-poll-msg"), parseInt(b.getAttribute("data-poll-vote"), 10));
    });
    $("bannerSaveUsernameBtn").addEventListener("click", function () {
      claimUsername($("bannerUsernameInput").value, $("bannerUsernameMsg"));
    });
    $("tabSearchBtn").addEventListener("click", function () { switchDictTab("search"); });
    $("tabVocabBtn").addEventListener("click", function () { switchDictTab("vocab"); });
    $("tabRecentBtn").addEventListener("click", function () { switchDictTab("recent"); });
    $("dirEnBnBtn").addEventListener("click", function () {
      direction = "en-bn";
      $("dirEnBnBtn").classList.add("active"); $("dirBnEnBtn").classList.remove("active");
      $("searchInput").placeholder = "Type an English word… e.g. happy";
    });
    $("dirBnEnBtn").addEventListener("click", function () {
      direction = "bn-en";
      $("dirBnEnBtn").classList.add("active"); $("dirEnBnBtn").classList.remove("active");
      $("searchInput").placeholder = "বাংলা শব্দ লিখুন… যেমন সুখী";
    });
    $("searchInput").addEventListener("input", function () { renderLiveResults($("searchInput").value); });
    $("searchInput").addEventListener("keydown", function (e) { if (e.key === "Enter") doSearch(); });
    $("searchBtn").addEventListener("click", doSearch);
    $("clearRecentBtn").addEventListener("click", function () {
      try { localStorage.removeItem(RECENT_KEY); } catch (e) {}
      renderRecent();
    });

    function doSearch() {
      var q = $("searchInput").value.trim();
      if (!q) return;
      // Rishú's rule (corrected 2026-12-01): ONLY searching exactly
      // "TRexiBook" in the Dictionary opens the 2nd interface
      // (Messaging). Any other word or number stays in the Dictionary
      // and shows its result normally.
      // (?v=24, queue #26) The secret word is changeable per user
      // (localStorage trexibook-secret-word); default "TRexiBook".
      // A wrong word behaves exactly like any other search — no hint.
      if (q.toLowerCase() === getSecretWord()) {
        switchView("msg");
        return;
      }
      // A sentence (more than one word) is translated online instead of
      // looked up as a word.
      if (/\s/.test(q)) { renderLiveResults(q); fetchOnlineSentence(q); return; }
      var results = searchDict(q);
      var exact = BY_EN[q.toLowerCase()];
      if (exact) { showWord(exact); renderLiveResults(q); return; }
      // No built-in match: look the word up online so ANY random word
      // shows its meaning. (If offline, the lookup fails gracefully.)
      renderLiveResults(q);
      fetchOnlineWord(q);
    }

    renderVocab(); renderDailyWord(); renderRecent();

    // Messaging wiring (safe even before Firebase loads)
    $("loginBtn").addEventListener("click", function () { if (fb) authAction("login"); });
    $("showSignupBtn").addEventListener("click", function () { showAuthPanel("signup"); });
    // (?v=24, queue #22) Forgot password: identifier → reset email.
    $("forgotPasswordLink").addEventListener("click", openForgotSheet);
    $("forgotSendBtn").addEventListener("click", sendForgotReset);
    $("forgotCancel").addEventListener("click", closeForgotSheet);
    $("forgotBackdrop").addEventListener("click", closeForgotSheet);
    $("signupBtn").addEventListener("click", function () { if (fb) authAction("signup"); });
    $("signupBackBtn").addEventListener("click", function () { showAuthPanel("login"); });
    $("showLoginLink").addEventListener("click", function () { showAuthPanel("login"); });
    $("saveNameBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      var name = $("editNameInput").value.trim();
      if (!name) return;
      fb.updateProfile(currentUser, { displayName: name }).then(function () {
        return fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { displayName: name }, { merge: true });
      }).then(function () {
        $("profileMsg").textContent = "Name updated.";
        renderYouProfile();
        $("headerUserName").textContent = name;
        $("headerAvatar").textContent = initialOf(name);
      });
    });
    // (?v=28, queue #33) Result goes to a toast now: the old target
    // #profileMsg lives inside the Profile detail view, so writing
    // there from the main list would be invisible.
    $("notifBtn").addEventListener("click", function () {
      if (typeof Notification === "undefined") { showToast("Notifications are not supported in this browser."); return; }
      Notification.requestPermission().then(function (p) {
        showToast(p === "granted" ? "Notifications enabled." : "Notifications: " + p);
      });
    });
    $("sendMsgBtn").addEventListener("click", function () {
      var t = $("chatInput").value.trim();
      if (!t) return;
      sendMessage(t); $("chatInput").value = "";
      if (window.__tbSyncSendBtn) window.__tbSyncSendBtn(); // (?v=35) mic morph returns at once after send
      hideEmojiPanel();
    });
    $("chatInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var t = $("chatInput").value.trim(); if (t) { sendMessage(t); $("chatInput").value = ""; if (window.__tbSyncSendBtn) window.__tbSyncSendBtn(); hideEmojiPanel(); } }
    });
    $("chatInput").addEventListener("input", sendTyping);
    // Drafts (?v=22): save what is typed, per chat, as it is typed.
    $("chatInput").addEventListener("input", function () {
      if (activeChat) saveDraft(activeChat.id, $("chatInput").value);
    });
    // Long-press a message to open the options sheet (WhatsApp-style).
    // Timer-based: fires after 550ms without movement; cancelled on scroll.
    var lpTimer = null, lpId = null, lpX = 0, lpY = 0;
    function lpCancel() { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } lpId = null; }
    function lpStart(e, id) {
      if (selectMode) return; // (?v=24, queue #16) no sheet in selection mode
      if (document.querySelector(".msg-edit-input")) return;
      var t = e.target;
      if (t && t.closest && t.closest("button, input, a")) return;
      lpCancel();
      lpId = id;
      var p = (e.touches && e.touches[0]) || e;
      lpX = p.clientX; lpY = p.clientY;
      lpTimer = setTimeout(function () { lpTimer = null; if (lpId) openMsgSheet(lpId); }, 550);
    }
    function lpMove(e) {
      if (!lpTimer) return;
      var p = (e.touches && e.touches[0]) || e;
      if (Math.abs(p.clientX - lpX) > 12 || Math.abs(p.clientY - lpY) > 12) lpCancel();
    }
    var cm = $("chatMessages");
    cm.addEventListener("touchstart", function (e) {
      var li = e.target && e.target.closest ? e.target.closest("li[data-id]") : null;
      if (li) lpStart(e, li.getAttribute("data-id"));
    }, { passive: true });
    cm.addEventListener("touchmove", lpMove, { passive: true });
    cm.addEventListener("touchend", lpCancel);
    cm.addEventListener("touchcancel", lpCancel);
    cm.addEventListener("mousedown", function (e) {
      var li = e.target && e.target.closest ? e.target.closest("li[data-id]") : null;
      if (li) lpStart(e, li.getAttribute("data-id"));
    });
    cm.addEventListener("mousemove", lpMove);
    cm.addEventListener("mouseup", lpCancel);
    cm.addEventListener("mouseleave", lpCancel);
    // Android WebView fires contextmenu on long-press: use it too, and
    // stop the system menu from appearing over the sheet.
    cm.addEventListener("contextmenu", function (e) {
      e.preventDefault();
      var li = e.target && e.target.closest ? e.target.closest("li[data-id]") : null;
      if (li) { lpCancel(); openMsgSheet(li.getAttribute("data-id")); }
    });
    // Swipe right on a message to reply (?v=24, queue #16): a mostly-
    // horizontal swipe past 60px starts a reply. The long-press timer is
    // cancelled by the movement itself (lpMove), so the two never fight.
    // Disabled in selection mode, and in the read-only admin preview
    // (that list is a different element, #chatPreviewMessages).
    var swStartX = 0, swStartY = 0, swId = null, swLi = null, swFired = false;
    function swReset() {
      if (swLi) { swLi.style.transform = ""; swLi.style.animation = ""; swLi.classList.remove("swipe-replying"); }
      swStartX = 0; swStartY = 0; swId = null; swLi = null; swFired = false;
    }
    cm.addEventListener("touchstart", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("button, input, a")) return;
      var li = t && t.closest ? t.closest("li[data-id]") : null;
      if (!li) return;
      var p = (e.touches && e.touches[0]) || e;
      swStartX = p.clientX; swStartY = p.clientY; swId = li.getAttribute("data-id"); swLi = li; swFired = false;
    }, { passive: true });
    cm.addEventListener("touchmove", function (e) {
      if (!swLi || !swId || swFired || selectMode) return;
      var p = (e.touches && e.touches[0]) || e;
      var dx = p.clientX - swStartX, dy = p.clientY - swStartY;
      if (Math.abs(dy) > Math.abs(dx)) return; // mostly vertical: scrolling
      if (dx > 0) {
        swLi.style.animation = "none"; // the msg-new fill would override the slide
        swLi.style.transform = "translateX(" + Math.min(dx, 70) + "px)";
        if (dx > 24) swLi.classList.add("swipe-replying"); else swLi.classList.remove("swipe-replying");
      }
      if (dx > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        swFired = true;
        var id = swId;
        swReset();
        lpCancel();
        startReplyTo(id);
      }
    }, { passive: true });
    cm.addEventListener("touchend", swReset);
    cm.addEventListener("touchcancel", swReset);
    // Long-press a chat row to open its options sheet (pin/archive/mute/block).
    var cl = $("chatList");
    var clTimer = null, clChat = null, clX = 0, clY = 0;
    function clCancel() { if (clTimer) { clearTimeout(clTimer); clTimer = null; } clChat = null; }
    function clStart(e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-id]") : null;
      if (!b) return;
      clCancel();
      clChat = { id: b.getAttribute("data-id"), otherUid: b.getAttribute("data-uid"), name: b.getAttribute("data-title") };
      var p = (e.touches && e.touches[0]) || e;
      clX = p.clientX; clY = p.clientY;
      clTimer = setTimeout(function () {
        clTimer = null;
        if (clChat) { suppressChatClickUntil = Date.now() + 800; openChatSheet(clChat.id, clChat.otherUid, clChat.name); }
      }, 550);
    }
    function clMove(e) {
      if (!clTimer) return;
      var p = (e.touches && e.touches[0]) || e;
      if (Math.abs(p.clientX - clX) > 12 || Math.abs(p.clientY - clY) > 12) clCancel();
    }
    cl.addEventListener("touchstart", clStart, { passive: true });
    cl.addEventListener("touchmove", clMove, { passive: true });
    cl.addEventListener("touchend", clCancel);
    cl.addEventListener("touchcancel", clCancel);
    cl.addEventListener("mousedown", clStart);
    cl.addEventListener("mousemove", clMove);
    cl.addEventListener("mouseup", clCancel);
    cl.addEventListener("mouseleave", clCancel);
    cl.addEventListener("contextmenu", function (e) {
      e.preventDefault();
      var b = e.target && e.target.closest ? e.target.closest("button[data-id]") : null;
      if (b) { clCancel(); suppressChatClickUntil = Date.now() + 800; openChatSheet(b.getAttribute("data-id"), b.getAttribute("data-uid"), b.getAttribute("data-title")); }
    });
    // (?v=25, queue #28) Chat-row swipe REMOVED: a swipe on a chat row
    // does nothing now (it used to slide the row aside to reveal
    // Archive + Mute). Archive/Mute live only in the long-press sheet.
    // Sheet buttons.
    $("msgSheetReacts").addEventListener("click", function (e) {
      // (?v=24, queue #17) "+" = any-emoji reaction: close the sheet and
      // open the existing composer emoji picker in react mode — tapping
      // any of the 40 emojis reacts on this message.
      var more = e.target && e.target.closest ? e.target.closest("[data-react-more]") : null;
      if (more && sheetMsgId) {
        reactMsgId = sheetMsgId;
        closeMsgSheet();
        setEmojiPanelTab("emoji"); // react mode is always the Emoji tab
        $("emojiPanel").classList.add("react-mode");
        $("emojiPanel").classList.remove("hidden");
        return;
      }
      var b = e.target && e.target.closest ? e.target.closest("[data-emoji]") : null;
      if (!b || !sheetMsgId) return;
      var id = sheetMsgId;
      closeMsgSheet();
      doReact(id, b.getAttribute("data-emoji"));
    });
    $("msgSheetReply").addEventListener("click", function () {
      var id = sheetMsgId;
      closeMsgSheet();
      if (id) startReplyTo(id);
    });
    $("msgSheetSelect").addEventListener("click", function () {
      var id = sheetMsgId;
      closeMsgSheet();
      if (id) enterSelectMode(id);
    });
    $("msgSheetForward").addEventListener("click", function () { var id = sheetMsgId; closeMsgSheet(); if (id) openForwardSheet(id); });
    $("msgSheetPin").addEventListener("click", function () { var id = sheetMsgId; closeMsgSheet(); if (id) doPinMessage(id); });
    $("msgSheetStar").addEventListener("click", function () { var id = sheetMsgId; closeMsgSheet(); if (id) doStarMessage(id); });
    $("msgSheetCopy").addEventListener("click", function () { var id = sheetMsgId; closeMsgSheet(); if (id) doCopyMessage(id); });
    $("msgSheetTranslate").addEventListener("click", function () { var id = sheetMsgId; closeMsgSheet(); if (id) doTranslateMessage(id); });
    $("msgSheetHistory").addEventListener("click", function () { var id = sheetMsgId; closeMsgSheet(); if (id) doShowHistory(id); });
    $("msgSheetReport").addEventListener("click", function () {
      var item = sheetItem(sheetMsgId);
      var id = sheetMsgId;
      closeMsgSheet();
      if (item) openReportSheet({ uid: item.data.senderId, name: item.data.senderName || "", msgId: id, msgText: item.data.text || "" });
    });
    $("msgSheetEdit").addEventListener("click", function () {
      var item = sheetItem(sheetMsgId);
      var id = sheetMsgId;
      closeMsgSheet();
      if (item) startEditMessage(id, item.data.text || "");
    });
    $("msgSheetDelete").addEventListener("click", function () { if (sheetMsgId) openDeleteConfirm(); });
    $("msgSheetCancel").addEventListener("click", closeMsgSheet);
    $("msgSheetBackdrop").addEventListener("click", closeMsgSheet);
    // (?v=24, queue #18) Delete choice sheet (normal chats only).
    $("deleteChoiceEveryone").addEventListener("click", function () { var id = deleteChoiceMsgId; closeDeleteChoice(); if (id) doDelete(id); });
    $("deleteChoiceMe").addEventListener("click", function () { var id = deleteChoiceMsgId; closeDeleteChoice(); if (id) doDelete(id, true); });
    $("deleteChoiceCancel").addEventListener("click", closeDeleteChoice);
    $("deleteChoiceBackdrop").addEventListener("click", closeDeleteChoice);
    $("confirmDelete").addEventListener("click", function () {
      var cb = confirmCallback;
      if (confirmPasswordMode) {
        // Password mode: the callback decides when the box closes.
        // A wrong password keeps it open with the error shown.
        var pw = ($("confirmPassword") && $("confirmPassword").value) || "";
        if (!pw) {
          var m = $("confirmPasswordMsg");
          if (m) { m.textContent = "Enter your password."; m.classList.remove("hidden"); }
          return;
        }
        if (cb) cb(pw);
        return;
      }
      if (confirmTextMode) {
        var v = ($("confirmTextInput") && $("confirmTextInput").value) || "";
        closeConfirm();
        if (cb) cb(v);
        return;
      }
      closeConfirm();
      if (cb) cb();
    });
    $("confirmCancel").addEventListener("click", closeConfirm);
    $("confirmBackdrop").addEventListener("click", closeConfirm);
    // Chat-row sheet: pin / archive / mute / block.
    $("chatSheetPin").addEventListener("click", function () { if (sheetChat) { toggleProfileList("pinnedChats", sheetChat.id); renderChatList(); } closeChatSheet(); });
    $("chatSheetArchive").addEventListener("click", function () { if (sheetChat) { toggleProfileList("archivedChats", sheetChat.id); renderChatList(); } closeChatSheet(); });
    $("chatSheetMute").addEventListener("click", function () { if (sheetChat) { toggleProfileList("mutedChats", sheetChat.id); renderChatList(); } closeChatSheet(); });
    // (?v=24, queue #17) Mark as unread / Mark as read toggle. The
    // local cache is updated optimistically (same pattern as username /
    // phone / bio elsewhere) so the list + badge change instantly; the
    // server snapshot confirms it right after.
    $("chatSheetUnread").addEventListener("click", function () {
      if (!sheetChat) return;
      var id = sheetChat.id;
      var added = toggleProfileList("unreadChats", id);
      var u = usersByUid[currentUser.uid];
      if (u) {
        var arr = (u.unreadChats || []).slice();
        var ix = arr.indexOf(id);
        if (added && ix === -1) arr.push(id);
        if (!added && ix !== -1) arr.splice(ix, 1);
        u.unreadChats = arr;
      }
      recalcUnreadCount();
      renderChatList();
      closeChatSheet();
    });
    // Nickname (?v=24): only I see it — chat list + chat header.
    $("chatSheetNickname").addEventListener("click", function () {
      if (!sheetChat) return;
      var chatId = sheetChat.id;
      var current = chatNickname(chatId);
      closeChatSheet();
      openTextConfirm("Set nickname", "Only you see this name — in the chat list and the chat header. Leave it empty to remove it.", "Save", current, "Nickname…", function (v) { setNickname(chatId, v); });
    });
    $("chatSheetBlock").addEventListener("click", function () { if (sheetChat) doBlockUser(sheetChat.otherUid); closeChatSheet(); });
    $("chatSheetDelete").addEventListener("click", function () {
      if (!sheetChat) return;
      var chatId = sheetChat.id, name = sheetChat.name;
      closeChatSheet();
      openConfirm("Delete this chat?", "This removes the chat from your list only. " + (name || "The other person") + " will still have it.", "Delete", function () { doDeleteChat(chatId); });
    });
    // (?v=24, queue #25) Admin delete: TWO options, admin only.
    // "Delete for me" is one-sided (like #1); "Delete for everyone"
    // removes the chat from both sides.
    $("chatSheetDeleteMe").addEventListener("click", function () {
      if (!sheetChat) return;
      var chatId = sheetChat.id, name = sheetChat.name;
      closeChatSheet();
      openConfirm("Delete this chat for you?", "This removes the chat from your list only. " + (name || "The other person") + " will still have it.", "Delete", function () { doDeleteChat(chatId); });
    });
    $("chatSheetDeleteEveryone").addEventListener("click", function () {
      if (!sheetChat) return;
      var chatId = sheetChat.id;
      closeChatSheet();
      openConfirm("Delete this chat for both sides? This cannot be undone.", "All messages in this chat will be deleted for both of you.", "Delete", function () { doDeleteChatForEveryone(chatId); });
    });
    // (?v=24, queue #19) Clear chat: two-tap inline confirm (never
    // window.confirm). Hides all messages from my view only.
    $("chatSheetClear").addEventListener("click", function () {
      if (!sheetChat) return;
      var chatId = sheetChat.id;
      closeChatSheet();
      openConfirm("Clear this chat?", "Clear all messages in this chat for you? The other person will still see them.", "Clear", function () { doClearChat(chatId); });
    });
    $("chatSheetCancel").addEventListener("click", closeChatSheet);
    $("chatSheetBackdrop").addEventListener("click", closeChatSheet);
    // Disappearing messages (?v=24, admin chats only).
    $("chatSheetDisappear").addEventListener("click", function () { if (sheetChat) openDisappearSheet(); });
    $("disappearSheetBody").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-disappear]") : null;
      if (!b) return;
      setDisappearTimer(Number(b.getAttribute("data-disappear")) || 0);
      closeDisappearSheet();
    });
    $("disappearSheetCancel").addEventListener("click", closeDisappearSheet);
    $("disappearSheetBackdrop").addEventListener("click", closeDisappearSheet);
    // Forward sheet.
    $("forwardChatList").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-fwd-chat]") : null;
      if (b) toggleFwdSelect(b.getAttribute("data-fwd-chat"));
    });
    $("forwardUserBtn").addEventListener("click", forwardToUser);
    $("forwardSendBtn").addEventListener("click", doForwardToSelected);
    $("forwardCancel").addEventListener("click", closeForwardSheet);
    $("forwardBackdrop").addEventListener("click", closeForwardSheet);
    // Report sheet.
    $("reportSheet").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-reason]") : null;
      if (b) submitReport(b.getAttribute("data-reason"));
    });
    $("reportCancel").addEventListener("click", closeReportSheet);
    $("reportBackdrop").addEventListener("click", closeReportSheet);
    // Edit history.
    $("historyClose").addEventListener("click", closeHistoryBox);
    $("historyBackdrop").addEventListener("click", closeHistoryBox);
    // Emoji picker (presentation only — message sending logic untouched).
    // Phone-keyboard emoji still works: the input is a plain text field.
    // (?v=24, queue #18) Stickers tab: the same 40 emojis shown large;
    // tapping one sends it immediately as a sticker message.
    var EMOJIS = "😀 😁 😂 🤣 😊 😍 😘 😎 🥳 🙂 😉 😅 😇 🤔 😴 🤗 😢 😭 😡 👍 👎 🙏 👏 💪 ❤️ 💔 🔥 🎉 ✨ ⭐ 💯 🌹 ☕ 📚 ✏️ 🎓 🤝 👋 ✅ ❌".split(" ");
    $("emojiPanel").innerHTML =
      '<div class="panel-tabs"><button type="button" class="panel-tab active" data-panel-tab="emoji">😊 Emoji</button>' +
      '<button type="button" class="panel-tab" data-panel-tab="sticker">🎨 Stickers</button></div>' +
      '<div class="emoji-grid">' + EMOJIS.map(function (e) {
        return '<button type="button" class="emoji">' + e + '</button>';
      }).join("") + '</div>' +
      '<div class="sticker-grid hidden">' + EMOJIS.map(function (e) {
        return '<button type="button" class="sticker-pick" data-sticker="' + e + '">' + e + '</button>';
      }).join("") + '</div>';
    function setEmojiPanelTab(tab) {
      Array.prototype.forEach.call($("emojiPanel").querySelectorAll(".panel-tab"), function (b) {
        b.classList.toggle("active", b.getAttribute("data-panel-tab") === tab);
      });
      $("emojiPanel").querySelector(".emoji-grid").classList.toggle("hidden", tab !== "emoji");
      $("emojiPanel").querySelector(".sticker-grid").classList.toggle("hidden", tab !== "sticker");
    }
    $("emojiPanel").addEventListener("click", function (e) {
      var tab = e.target && e.target.closest ? e.target.closest("[data-panel-tab]") : null;
      if (tab) {
        // In react mode (#17) the picker stays on the Emoji tab — a
        // sticker tap must never hijack a reaction pick.
        if (reactMsgId) return;
        setEmojiPanelTab(tab.getAttribute("data-panel-tab"));
        return;
      }
      var sp = e.target && e.target.closest ? e.target.closest("[data-sticker]") : null;
      if (sp && !reactMsgId) {
        // (?v=24, queue #18) Stickers: tap sends immediately as a
        // sticker message (text carries the emoji, type "sticker").
        var em = sp.getAttribute("data-sticker");
        hideEmojiPanel();
        sendSticker(em);
      }
    });
    Array.prototype.forEach.call($("emojiPanel").querySelectorAll(".emoji"), function (b) {
      b.addEventListener("click", function () {
        var e = b.textContent;
        // (?v=24, queue #17) React mode: the tap reacts on the message
        // instead of typing into the composer. doReact toggles — tapping
        // my own existing reaction removes it, as with quick emojis.
        // No whitelist anywhere: the reactions map stores any emoji
        // string, and the render groups by emoji string.
        if (reactMsgId) { var rid = reactMsgId; hideEmojiPanel(); doReact(rid, e); return; }
        var input = $("chatInput");
        var start = input.selectionStart == null ? input.value.length : input.selectionStart;
        var end = input.selectionEnd == null ? input.value.length : input.selectionEnd;
        input.value = input.value.slice(0, start) + e + input.value.slice(end);
        var pos = start + e.length;
        input.focus();
        try { input.setSelectionRange(pos, pos); } catch (err) {}
      });
    });
    $("emojiBtn").addEventListener("click", function () {
      if ($("emojiPanel").classList.contains("hidden")) $("emojiPanel").classList.remove("hidden");
      else hideEmojiPanel();
    });

    /* ---------- v22 wiring ---------- */
    // Chat filter tabs.
    // (?v=36) "Mark all as read" button removed; the Chats header now
    // has a Saved Messages icon button instead (same opener as the
    // old ⋮ menu item). doMarkAllRead stays dormant; readAllAt
    // read-side logic is untouched.
    $("savedMsgsHeaderBtn").addEventListener("click", function () { openSavedView(); });
    $("chatFilters").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-filter]") : null;
      if (!b) return;
      chatFilter = b.getAttribute("data-filter");
      Array.prototype.forEach.call($("chatFilters").querySelectorAll(".filter-btn"), function (x) { x.classList.toggle("active", x === b); });
      renderChatList();
    });
    // (?v=24, queue #20) Global search across all chats (debounced).
    $("globalSearchInput").addEventListener("input", function () {
      if (globalSearchTimer) clearTimeout(globalSearchTimer);
      globalSearchTimer = setTimeout(runGlobalSearch, 400);
    });
    $("globalSearchList").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-gs-chat]") : null;
      if (!b) return;
      var msgId = b.getAttribute("data-gs-msg");
      pendingJumpMsgId = msgId;
      $("globalSearchInput").value = "";
      $("globalSearchList").classList.add("hidden");
      $("globalSearchEmpty").classList.add("hidden");
      openChatById(b.getAttribute("data-gs-chat"));
    });
    // (?v=29, queue #34) Calls tab + header call buttons REMOVED — the
    // WebRTC signaling below stays dormant (no UI triggers it now).
    $("callEndBtn").addEventListener("click", function () { endCall(false); });
    $("callMuteBtn").addEventListener("click", function () {
      if (!callState || !callStream) return;
      callState.muted = !callState.muted;
      callStream.getAudioTracks().forEach(function (t) { t.enabled = !callState.muted; });
      $("callMuteBtn").textContent = callState.muted ? "🔇 Unmute" : "🎙️ Mute";
    });
    $("callVideoBtn").addEventListener("click", function () {
      if (!callState || !callStream || callState.kind !== "video") return;
      callState.videoOff = !callState.videoOff;
      callStream.getVideoTracks().forEach(function (t) { t.enabled = !callState.videoOff; });
      $("callVideoBtn").textContent = callState.videoOff ? "📹 Video off" : "📹 Video";
    });
    $("callSpeakerBtn").addEventListener("click", function () {
      var el = (callState && callState.kind === "video") ? $("callRemoteVideo") : $("callRemoteAudio");
      if (el && typeof el.setSinkId === "function") {
        callSpeakerDefault = !callSpeakerDefault;
        el.setSinkId(callSpeakerDefault ? "default" : "communications").then(function () {
          $("callSpeakerBtn").textContent = callSpeakerDefault ? "🔊 Speaker" : "🔈 Earpiece";
        }).catch(function () { showToast("Speaker output can't be switched on this device."); });
      } else {
        showToast("Speaker output can't be switched on this device.");
      }
    });
    $("incomingAcceptBtn").addEventListener("click", acceptIncomingCall);
    $("incomingDeclineBtn").addEventListener("click", declineIncomingCall);
    // Chat header menu / pinned / wallpaper / export / report.
    $("chatMenuBtn").addEventListener("click", function () {
      // (?v=24) No export for chats with the admin — hide the option for
      // the other side; the admin still sees it.
      $("menuExportBtn").classList.toggle("hidden", !!activeChat && adminOversight(activeChat));
      var hidden = $("chatMenu").classList.toggle("hidden");
      $("chatMenuBtn").setAttribute("aria-expanded", hidden ? "false" : "true");
    });
    $("menuPinnedBtn").addEventListener("click", function () {
      $("chatMenu").classList.add("hidden");
      renderPinnedList();
      $("pinnedPanel").classList.remove("hidden");
    });
    $("pinnedCloseBtn").addEventListener("click", function () { $("pinnedPanel").classList.add("hidden"); });
    $("pinnedList").addEventListener("click", function (e) {
      var li = e.target && e.target.closest ? e.target.closest("[data-pinned-msg]") : null;
      if (li) jumpToMessage(li.getAttribute("data-pinned-msg"));
    });
    $("menuWallpaperBtn").addEventListener("click", function () {
      $("chatMenu").classList.add("hidden");
      renderWallpaperRow();
      $("wallpaperRow").classList.remove("hidden");
      $("wallpaperCustomRow").classList.remove("hidden");
    });
    // (?v=24, queue #23) Wallpaper custom color picker.
    $("wallpaperCustomColor").addEventListener("input", function () { setWallpaperCustom($("wallpaperCustomColor").value); });
    $("wallpaperRow").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-wp]") : null;
      if (!b || !activeChat) return;
      trackFeature("chatWallpaper");
      var w = parseInt(b.getAttribute("data-wp"), 10);
      var all = getWallpapers();
      if (w === 0) delete all[activeChat.id]; else all[activeChat.id] = w;
      try { localStorage.setItem("trexibook-wallpaper", JSON.stringify(all)); } catch (err) {}
      applyWallpaper(activeChat.id);
      renderWallpaperRow();
    });
    $("menuExportBtn").addEventListener("click", function () { $("chatMenu").classList.add("hidden"); doExportChat(); });
    $("menuReportBtn").addEventListener("click", function () {
      $("chatMenu").classList.add("hidden");
      if (activeChat && activeChat.otherUid) openReportSheet({ uid: activeChat.otherUid, name: activeChat.title || "" });
    });
    // In-chat search.
    $("msgSearchBtn").addEventListener("click", function () {
      var hidden = $("msgSearchBar").classList.toggle("hidden");
      if (!hidden) $("msgSearchInput").focus();
      else closeMsgSearch();
    });
    $("msgSearchInput").addEventListener("input", function () {
      msgSearchQuery = $("msgSearchInput").value.trim();
      searchIdx = -1;
      if (msgSearchQuery) trackFeature("messageSearch");
      renderMessages();
    });
    $("msgSearchPrev").addEventListener("click", function () { jumpToSearchMatch(-1); });
    $("msgSearchNext").addEventListener("click", function () { jumpToSearchMatch(1); });
    $("msgSearchClose").addEventListener("click", closeMsgSearch);
    $("replyBarCancel").addEventListener("click", hideReplyBar);
    // "↓ New messages" pill (?v=24, queue #16): tap scrolls to the bottom.
    $("newMsgPill").addEventListener("click", function () {
      var el = $("chatMessages");
      el.scrollTop = el.scrollHeight;
      hideNewMsgPill();
    });
    $("chatMessages").addEventListener("scroll", function () {
      var el = $("chatMessages");
      if (el.scrollHeight - el.scrollTop - el.clientHeight < 120) hideNewMsgPill();
    });
    // Multi-select bottom bar (?v=24, queue #16).
    $("selectCopyBtn").addEventListener("click", doCopySelected);
    $("selectForwardBtn").addEventListener("click", doForwardSelected);
    $("selectDeleteBtn").addEventListener("click", doDeleteSelected);
    $("selectCancelBtn").addEventListener("click", exitSelectMode);
    // Delegated clicks inside messages: reply-quote jump + translation hide.
    $("chatMessages").addEventListener("click", function (e) {
      // (?v=24, queue #16) In selection mode a tap toggles the message
      // (except on buttons/links, which keep working); nothing opens.
      if (selectMode) {
        var sli = e.target && e.target.closest ? e.target.closest("li[data-id]") : null;
        var inter = e.target && e.target.closest ? e.target.closest("button, input, a") : null;
        if (sli && !inter) toggleSelect(sli.getAttribute("data-id"));
        return;
      }
      // (?v=24, queue #16) Contact card: tap opens a 1:1 chat with them.
      var cc = e.target && e.target.closest ? e.target.closest("[data-contact-uid]") : null;
      if (cc) {
        var cuid = cc.getAttribute("data-contact-uid");
        if (cuid && cuid !== currentUser.uid) openDirectChat(cuid, cc.getAttribute("data-contact-name") || "Chat");
        return;
      }
      var q = e.target && e.target.closest ? e.target.closest("[data-reply-id]") : null;
      if (q) { jumpToMessage(q.getAttribute("data-reply-id")); return; }
      var h = e.target && e.target.closest ? e.target.closest("[data-tr-hide]") : null;
      if (h) {
        var id = h.getAttribute("data-tr-hide");
        if (msgTranslations[id]) msgTranslations[id].hidden = true;
        renderMessages();
      }
    });
    // Saved Messages.
    $("savedList").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-chat]") : null;
      if (b) openSavedChat(b.getAttribute("data-chat"), b.getAttribute("data-msg"));
    });
    // Message privacy (Everyone / Selected users) + allowed users.
    $("privacyEveryoneBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { msgPrivacy: "everyone" }, { merge: true }).then(renderPrivacyUI);
    });
    $("privacySelectedBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { msgPrivacy: "selected" }, { merge: true }).then(renderPrivacyUI);
    });
    // Read receipts (?v=22, default ON) — now under the Privacy section.
    $("readReceiptsOnBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { readReceipts: true }, { merge: true }).then(renderSettingsToggles);
    });
    $("readReceiptsOffBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { readReceipts: false }, { merge: true }).then(renderSettingsToggles);
    });
    // Message sound (?v=24, queue #18, default OFF) — per-device
    // localStorage, next to the other messaging toggles.
    $("msgSoundOnBtn").addEventListener("click", function () { setMsgSound(true); });
    $("msgSoundOffBtn").addEventListener("click", function () { setMsgSound(false); });
    // Word effects (?v=24, queue #21, default ON) — device-local custom pairs.
    $("wordFxOnBtn").addEventListener("click", function () { var fx = getWordFx(); fx.enabled = true; saveWordFx(fx); renderWordFx(); });
    $("wordFxOffBtn").addEventListener("click", function () { var fx = getWordFx(); fx.enabled = false; saveWordFx(fx); renderWordFx(); });
    $("wordFxAddBtn").addEventListener("click", function () {
      var w = $("wordFxWordInput").value.trim(), e = $("wordFxEmojiInput").value.trim();
      var msg = $("wordFxMsg");
      if (!w || !e) { msg.textContent = "Enter a word and an emoji."; return; }
      var fx = getWordFx();
      fx.custom.push({ word: w, emoji: e });
      saveWordFx(fx);
      $("wordFxWordInput").value = ""; $("wordFxEmojiInput").value = "";
      msg.textContent = "Added.";
      renderWordFx();
    });
    $("wordFxList").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-wordfx-del]") : null;
      if (!b) return;
      var fx = getWordFx();
      fx.custom.splice(Number(b.getAttribute("data-wordfx-del")) || 0, 1);
      saveWordFx(fx);
      renderWordFx();
    });
    // Privacy section (?v=24): each row opens the chooser sheet.
    // The old v22 "Show online status" toggle and the staged #6
    // standalone Last seen buttons are gone — the chooser replaces
    // them; lastSeenPrivacy is reused, not duplicated.
    $("privacyTabRow").addEventListener("click", openPrivacyView);
    $("privacyLastSeenRow").addEventListener("click", function () {
      var my = me() || {};
      openPrivacyChooser("Last seen and online", [
        { label: "Last seen", current: my.lastSeenPrivacy || "everyone",
          options: [{ value: "everyone", label: "Everyone" }, { value: "nobody", label: "Nobody" }],
          onPick: function (v) { savePrivacyField("lastSeenPrivacy", v); } },
        { label: "Online", current: my.onlinePrivacy || "same",
          options: [{ value: "everyone", label: "Everyone" }, { value: "same", label: "Same as last seen" }],
          onPick: function (v) { savePrivacyField("onlinePrivacy", v); } }
      ]);
    });
    $("privacyPhotoRow").addEventListener("click", function () {
      var my = me() || {};
      openPrivacyChooser("Profile picture", [
        { label: "Who can see my profile picture", current: my.photoPrivacy || "everyone",
          options: [{ value: "everyone", label: "Everyone" }, { value: "nobody", label: "Nobody" }],
          onPick: function (v) { savePrivacyField("photoPrivacy", v); } }
      ]);
    });
    $("privacyAboutRow").addEventListener("click", function () {
      var my = me() || {};
      openPrivacyChooser("About", [
        { label: "Who can see my bio", current: my.bioPrivacy || "everyone",
          options: [{ value: "everyone", label: "Everyone" }, { value: "nobody", label: "Nobody" }],
          onPick: function (v) { savePrivacyField("bioPrivacy", v); } }
      ]);
    });
    $("privacyLinksRow").addEventListener("click", function () {
      var my = me() || {};
      openPrivacyChooser("Links", [
        { label: "Who can see my link", current: my.linksPrivacy || "everyone",
          options: [{ value: "everyone", label: "Everyone" }, { value: "nobody", label: "Nobody" }],
          onPick: function (v) { savePrivacyField("linksPrivacy", v); } }
      ]);
    });
    $("privacyStatusRow").addEventListener("click", function () {
      var my = me() || {};
      openPrivacyChooser("Status", [
        { label: "Default story privacy for new stories", current: my.statusPrivacy || "everyone",
          options: [{ value: "everyone", label: "Everyone" }, { value: "contacts", label: "My contacts" }],
          onPick: function (v) { savePrivacyField("statusPrivacy", v); } }
      ]);
    });
    // Chooser sheet: tap an option to save it at once, then close.
    $("privacySheetBody").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-pg]") : null;
      if (!b) return;
      var g = privacySheetGroups[Number(b.getAttribute("data-pg"))];
      if (!g) return;
      closePrivacyChooser();
      g.onPick(b.getAttribute("data-pv"));
    });
    $("privacySheetCancel").addEventListener("click", closePrivacyChooser);
    $("privacySheetBackdrop").addEventListener("click", closePrivacyChooser);
    // Profile link (?v=24): one URL on my profile.
    $("saveLinkBtn").addEventListener("click", function () { saveProfileLink($("linkInput").value, $("linkMsg")); });
    $("allowedAddBtn").addEventListener("click", function () {
      var q = $("allowedInput").value.trim().toLowerCase();
      if (!q) return;
      var found = null;
      Object.keys(usersByUid).forEach(function (uid) {
        var u = usersByUid[uid];
        if (!found && u.uid !== currentUser.uid && u.username && u.username.toLowerCase() === q) found = u;
      });
      if (!found) {
        Object.keys(usersByUid).forEach(function (uid) {
          var u = usersByUid[uid];
          if (!found && u.uid !== currentUser.uid && u.username && u.username.toLowerCase().indexOf(q) !== -1) found = u;
        });
      }
      if (!found) { $("allowedMsg").textContent = "No user found with that username."; return; }
      var already = ((me() && me().allowedUsers) || []).indexOf(found.uid) !== -1;
      if (already) { $("allowedMsg").textContent = "Already in your list."; return; }
      toggleProfileList("allowedUsers", found.uid);
      $("allowedMsg").textContent = "Added @" + (found.username || found.displayName) + ".";
      $("allowedInput").value = "";
      setTimeout(renderPrivacyUI, 400);
    });
    $("allowedList").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-allowed-del]") : null;
      if (b) { toggleProfileList("allowedUsers", b.getAttribute("data-allowed-del")); setTimeout(renderPrivacyUI, 400); }
    });
    $("blockedList").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-unblock]") : null;
      if (b) { toggleProfileList("blockedUids", b.getAttribute("data-unblock")); showToast("User unblocked"); setTimeout(renderBlockedList, 400); }
    });
    // Admin profile photo (admin only).
    $("photoPickBtn").addEventListener("click", function () { $("photoInput").click(); });
    $("photoInput").addEventListener("change", function () {
      var file = $("photoInput").files[0];
      if (!file || !fb || !currentUser) return;
      $("photoMsg").textContent = "Processing…";
      compressImageFile(file, 256, 0.75, function (dataUrl) {
        if (!dataUrl) { $("photoMsg").textContent = "Could not read that image."; return; }
        if (dataUrlBytes(dataUrl) > 500 * 1024) { $("photoMsg").textContent = "Image is too large even after compression — try a smaller photo."; return; }
        fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { photoURL: dataUrl }, { merge: true }).then(function () {
          $("photoMsg").textContent = "Profile photo saved.";
          refreshOwnAvatar();
        }).catch(function () { $("photoMsg").textContent = "Could not save — try again."; });
      });
      $("photoInput").value = "";
    });
    $("photoRemoveBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid), { photoURL: null }).then(function () {
        $("photoMsg").textContent = "Photo removed.";
        refreshOwnAvatar();
      }).catch(function () { $("photoMsg").textContent = "Could not remove — try again."; });
    });
    // Delete account (two-tap arm + confirm).
    // (?v=28, queue #33) The row title lives in #deleteAccountTitle:
    // arming swaps only the title text, never the row's inner HTML
    // (icon chip, subtitle, chevron must survive the arm/reset).
    // (?v=32, Defect D) The arm persists until the user confirms or
    // taps elsewhere — no timer, no re-render disarms it.
    // (?v=34, queue #57) disarmDeleteAccount now lives at top level
    // (next to closeSettingsView, which calls it); the old copy here
    // inside init() was out of scope there.
    function wireDeleteAccount(btn, titleEl) {
      if (!btn || !titleEl) return;
      btn.addEventListener("click", function () {
        if (!btn.hasAttribute("data-armed")) {
          btn.setAttribute("data-armed", "1");
          titleEl.textContent = "Sure? Delete my account";
          return;
        }
        btn.removeAttribute("data-armed");
        titleEl.textContent = "Delete account";
        openConfirm("Delete your account?", "This deletes your profile, username, saved words and notes. Your messages stay visible to the other side. Enter your password to confirm.", "Delete", doDeleteAccount, true);
      });
    }
    wireDeleteAccount($("deleteAccountBtn"), $("deleteAccountTitle"));
    // Announcements + admin search + reports.
    $("annDismissBtn").addEventListener("click", function () {
      var id = $("annCard").getAttribute("data-ann-id");
      if (id) {
        var list = getDismissedAnn();
        if (list.indexOf(id) === -1) list.push(id);
        try { localStorage.setItem("trexibook-dismissed-ann", JSON.stringify(list)); } catch (e) {}
      }
      $("annCard").classList.add("hidden");
    });
    // (?v=34, queue #59) Admin-only Delete on the announcement card:
    // unlike Dismiss (hides it for me only), this deletes the doc so
    // it disappears for everyone. Rules already allow admin delete
    // (firestore.rules announcements: create/update/delete if isAdmin).
    $("annDeleteBtn").addEventListener("click", function () {
      var id = $("annCard").getAttribute("data-ann-id");
      if (!id || !isAdminUser()) return;
      openConfirm("Delete this announcement?", "This deletes it for everyone.", "Delete", function () {
        fb.deleteDoc(fb.doc(fb.db, "announcements", id)).then(function () {
          showToast("Announcement deleted.");
        }).catch(function () { showToast("Could not delete the announcement"); });
      });
    });
    $("annSendBtn").addEventListener("click", function () {
      var t = $("annInput").value.trim();
      if (!t || !fb || !currentUser) return;
      fb.addDoc(fb.collection(fb.db, "announcements"), { text: t, createdAt: fb.serverTimestamp(), createdBy: currentUser.uid }).then(function () {
        $("annInput").value = "";
        $("annMsg").textContent = "Announcement sent.";
      }).catch(function () { $("annMsg").textContent = "Could not send — try again."; });
    });
    $("adminSearchInput").addEventListener("input", function () { adminSearchQ = $("adminSearchInput").value; renderAdminList(); });
    // (?v=24, queue #20) Admin analytics (manual load, bounded reads).
    $("analyticsLoadBtn").addEventListener("click", loadAnalytics);
    $("adminReportsList").addEventListener("click", function (e) {
      var ban = e.target && e.target.closest ? e.target.closest("[data-report-ban]") : null;
      if (ban) {
        var uid = ban.getAttribute("data-report-ban");
        var rid = ban.getAttribute("data-report-id");
        if (!fb) return;
        fb.updateDoc(fb.doc(fb.db, "users", uid), { banned: true }).then(function () {
          return fb.updateDoc(fb.doc(fb.db, "reports", rid), { status: "resolved" });
        }).then(function () { showToast("User banned"); }).catch(function () {});
        return;
      }
      var res = e.target && e.target.closest ? e.target.closest("[data-report-resolve]") : null;
      if (res && fb) fb.updateDoc(fb.doc(fb.db, "reports", res.getAttribute("data-report-resolve")), { status: "resolved" }).catch(function () {});
    });
    // Admin user detail (?v=22): close, message, preview, and the Chats list.
    $("userDetailClose").addEventListener("click", closeUserDetail);
    $("userDetailPreviewBtn").addEventListener("click", function () {
      var uid = $("userDetailCard").getAttribute("data-uid");
      if (!uid || !isAdminUser()) return;
      openPreviewView(uid);
    });
    $("previewBackBtn").addEventListener("click", closePreviewView);
    $("previewChats").addEventListener("click", function (e) {
      var c = e.target && e.target.closest ? e.target.closest("[data-preview-chat]") : null;
      if (c) openChatPreview(c.getAttribute("data-preview-chat"), c.getAttribute("data-preview-title"));
    });
    $("previewSaved").addEventListener("click", function (e) {
      var c = e.target && e.target.closest ? e.target.closest("[data-preview-chat]") : null;
      if (c) openChatPreview(c.getAttribute("data-preview-chat"), c.getAttribute("data-preview-title"));
    });
    $("userDetailMessageBtn").addEventListener("click", function () {
      var uid = $("userDetailCard").getAttribute("data-uid");
      var name = $("userDetailCard").getAttribute("data-name");
      if (!uid) return;
      closeUserDetail();
      openDirectChat(uid, name);
    });
    // (?v=32) Admin-only Mail + Delete account (never on the admin's own row).
    $("userDetailMailBtn").addEventListener("click", mailUserDetail);
    $("userDetailDeleteBtn").addEventListener("click", function () {
      var card = $("userDetailCard");
      var uid = card && card.getAttribute("data-uid");
      if (uid) adminDeleteUserAccount(uid);
    });
    $("userDetailChats").addEventListener("click", function (e) {
      var c = e.target && e.target.closest ? e.target.closest("[data-preview-chat]") : null;
      if (c) openChatPreview(c.getAttribute("data-preview-chat"), c.getAttribute("data-preview-title"));
    });
    $("chatPreviewClose").addEventListener("click", closeChatPreview);
    // Dictionary: Add to Vocabulary + pronunciation audio.
    $("wordResult").addEventListener("click", function (e) {
      var add = e.target && e.target.closest ? e.target.closest("[data-add-vocab]") : null;
      if (add) { saveVocab(); return; }
      var aud = e.target && e.target.closest ? e.target.closest("[data-audio]") : null;
      if (aud && lastShownAudio) {
        try { new Audio(lastShownAudio).play(); } catch (err) {}
      }
    });
    $("myVocabList").addEventListener("click", function (e) {
      var del = e.target && e.target.closest ? e.target.closest("[data-vocab-del]") : null;
      if (del) {
        if (fb && currentUser) fb.deleteDoc(fb.doc(fb.db, "users", currentUser.uid, "vocab", del.getAttribute("data-vocab-del"))).catch(function () {});
        return;
      }
      var b = e.target && e.target.closest ? e.target.closest("[data-word]") : null;
      if (!b) return;
      var word = b.getAttribute("data-word");
      var w = BY_EN[word];
      if (w) { showWord(w); switchDictTab("search"); return; }
      var saved = null;
      myVocabWords.forEach(function (x) { if (x.data.word === word) saved = x.data; });
      if (saved) {
        $("wordResult").innerHTML = '<div class="word-head"><span class="en">' + esc(saved.word) + '</span>' + (saved.pos ? '<span class="pos">' + esc(saved.pos) + '</span>' : '') + '</div><p class="definition">' + esc(saved.meaning || "") + '</p>';
        switchDictTab("search");
      }
    });
    // Stories.
    $("storiesRow").addEventListener("click", function (e) {
      var mine = e.target && e.target.closest ? e.target.closest("[data-story-mine]") : null;
      if (mine) { openStoryCreate(); return; }
      var c = e.target && e.target.closest ? e.target.closest("[data-story-owner]") : null;
      if (c) openStoryViewer(c.getAttribute("data-story-owner"));
    });
    // (?v=31, queue #38) My Story now lives in the Stories tab: same
    // composer opener as the Chats row's circle had.
    $("storiesMyRow").addEventListener("click", function (e) {
      var mine = e.target && e.target.closest ? e.target.closest("[data-story-mine]") : null;
      if (mine) openStoryCreate();
    });
    $("storyBgRow").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-story-bg]") : null;
      if (!b) return;
      storyBg = parseInt(b.getAttribute("data-story-bg"), 10);
      renderStoryBgRow();
    });
    $("storyPrivacyRow").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-story-privacy]") : null;
      if (!b) return;
      storyPrivacy = b.getAttribute("data-story-privacy");
      renderStoryPrivacyRow();
    });
    $("storyCustomAddBtn").addEventListener("click", function () {
      var q = $("storyCustomInput").value.trim().toLowerCase();
      if (!q) return;
      var found = null;
      Object.keys(usersByUid).forEach(function (uid) {
        var u = usersByUid[uid];
        if (!found && u.uid !== currentUser.uid && u.username && u.username.toLowerCase() === q) found = u;
      });
      if (!found) {
        Object.keys(usersByUid).forEach(function (uid) {
          var u = usersByUid[uid];
          if (!found && u.uid !== currentUser.uid && u.username && u.username.toLowerCase().indexOf(q) !== -1) found = u;
        });
      }
      if (!found) { $("storyCreateMsg").textContent = "No user found with that username."; return; }
      if (storyCustomUids.indexOf(found.uid) === -1) storyCustomUids.push(found.uid);
      $("storyCustomInput").value = "";
      $("storyCreateMsg").textContent = "";
      renderStoryCustomList();
    });
    $("storyCustomList").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-story-custom-del]") : null;
      if (!b) return;
      var uid = b.getAttribute("data-story-custom-del");
      storyCustomUids = storyCustomUids.filter(function (x) { return x !== uid; });
      renderStoryCustomList();
    });
    $("storyPostBtn").addEventListener("click", postStory);
    // (?v=24, queue #22) Story text styles: size buttons, Bold toggle,
    // gradient swatches (live preview on the composer text box).
    $("storyStyleRow").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-story-size]") : null;
      if (b) { storyTextSize = b.getAttribute("data-story-size"); renderStoryStyleRow(); return; }
      if (e.target && e.target.closest && e.target.closest("#storyBoldBtn")) { storyBold = !storyBold; renderStoryStyleRow(); }
    });
    $("storyGradRow").addEventListener("click", function (e) {
      var g = e.target && e.target.closest ? e.target.closest("[data-story-grad]") : null;
      if (!g) return;
      storyGrad = STORY_GRADS[parseInt(g.getAttribute("data-story-grad"), 10)] || "";
      renderStoryGradRow(); renderStoryStyleRow();
    });
    $("storyPollAddOptBtn").addEventListener("click", function () {
      if (storyPollOptCount < 4) { storyPollOptCount++; renderStoryPollRow(); }
    });
    // (?v=24, queue #24) Story drafts: save from the composer, open
    // from the stories section; tap a draft to edit/post it.
    $("storyDraftBtn").addEventListener("click", saveStoryDraft);
    $("storyDraftsBackBtn").addEventListener("click", closeStoryDrafts);
    var suppressDraftClickUntil = 0; // a long-press must not also open the draft
    $("storyDraftsList").addEventListener("click", function (e) {
      if (Date.now() < suppressDraftClickUntil) return;
      var li = e.target && e.target.closest ? e.target.closest("[data-story-draft]") : null;
      if (li) loadStoryDraft(li.getAttribute("data-story-draft"));
    });
    (function () {
      var t = null, did = null, sx = 0, sy = 0;
      function cancel() { if (t) { clearTimeout(t); t = null; } did = null; }
      function arm(e, x, y) {
        var li = e.target && e.target.closest ? e.target.closest("[data-story-draft]") : null;
        if (!li) return;
        did = li.getAttribute("data-story-draft"); sx = x; sy = y;
        t = setTimeout(function () {
          var id = did; cancel();
          if (!id) return;
          suppressDraftClickUntil = Date.now() + 600;
          openConfirm("Delete this draft?", "This draft will be gone.", "Delete", function () { deleteStoryDraft(id); });
        }, 550);
      }
      $("storyDraftsList").addEventListener("touchstart", function (e) { arm(e, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
      $("storyDraftsList").addEventListener("touchmove", function (e) {
        if (!t) return;
        if (Math.abs(e.touches[0].clientX - sx) > 12 || Math.abs(e.touches[0].clientY - sy) > 12) cancel();
      }, { passive: true });
      $("storyDraftsList").addEventListener("touchend", cancel);
      $("storyDraftsList").addEventListener("mousedown", function (e) { arm(e, e.clientX, e.clientY); });
      $("storyDraftsList").addEventListener("mouseup", cancel);
      $("storyDraftsList").addEventListener("mouseleave", cancel);
    })();
    $("storyCreateCancel").addEventListener("click", closeStoryCreate);
    $("storyCreateBackdrop").addEventListener("click", closeStoryCreate);
    $("storyMyList").addEventListener("click", function (e) {
      var v = e.target && e.target.closest ? e.target.closest("[data-story-view]") : null;
      if (v) {
        var sid = v.getAttribute("data-story-view");
        closeStoryCreate();
        openStoryViewer(currentUser.uid);
        if (storyView) {
          var idx = -1;
          storyView.stories.forEach(function (item, i) { if (item.id === sid) idx = i; });
          if (idx !== -1) { storyView.idx = idx; renderStoryViewer(); }
        }
        return;
      }
      var d = e.target && e.target.closest ? e.target.closest("[data-story-del]") : null;
      if (d && fb) {
        var id = d.getAttribute("data-story-del");
        fb.deleteDoc(fb.doc(fb.db, "stories", id)).then(function () { renderMyActiveStories(); showToast("Story deleted"); }).catch(function () { showToast("Could not delete the story"); });
      }
    });
    $("storyViewerClose").addEventListener("click", closeStoryViewer);
    $("storyViewerPrev").addEventListener("click", function () { storyNav(-1); });
    $("storyViewerNext").addEventListener("click", function () { storyNav(1); });
    // (?v=24, queue #18) Story archive: open from the stories section;
    // long-press a row (550ms, like message long-press) to delete it.
    $("storyArchiveBackBtn").addEventListener("click", closeStoryArchive);
    (function () {
      var t = null, sid = null, sx = 0, sy = 0;
      function cancel() { if (t) { clearTimeout(t); t = null; } sid = null; }
      $("storyArchiveList").addEventListener("touchstart", function (e) {
        var li = e.target && e.target.closest ? e.target.closest("[data-archive-story]") : null;
        if (!li) return;
        sid = li.getAttribute("data-archive-story"); sx = e.touches[0].clientX; sy = e.touches[0].clientY;
        t = setTimeout(function () {
          var id = sid; cancel();
          if (!id) return;
          openConfirm("Delete this story?", "This removes it from your archive.", "Delete", function () {
            fb.deleteDoc(fb.doc(fb.db, "stories", id)).then(function () { renderStoryArchive(); showToast("Story deleted"); }).catch(function () { showToast("Could not delete the story"); });
          });
        }, 550);
      }, { passive: true });
      $("storyArchiveList").addEventListener("touchmove", function (e) {
        if (!t) return;
        if (Math.abs(e.touches[0].clientX - sx) > 12 || Math.abs(e.touches[0].clientY - sy) > 12) cancel();
      }, { passive: true });
      $("storyArchiveList").addEventListener("touchend", cancel);
      $("storyArchiveList").addEventListener("mousedown", function (e) {
        var li = e.target && e.target.closest ? e.target.closest("[data-archive-story]") : null;
        if (!li) return;
        sid = li.getAttribute("data-archive-story");
        t = setTimeout(function () {
          var id = sid; cancel();
          if (!id) return;
          openConfirm("Delete this story?", "This removes it from your archive.", "Delete", function () {
            fb.deleteDoc(fb.doc(fb.db, "stories", id)).then(function () { renderStoryArchive(); showToast("Story deleted"); }).catch(function () { showToast("Could not delete the story"); });
          });
        }, 550);
      });
      $("storyArchiveList").addEventListener("mouseup", cancel);
      $("storyArchiveList").addEventListener("mouseleave", cancel);
    })();
    $("storyViewerReplyBtn").addEventListener("click", replyToStory);
    // (?v=24, queue #23) Story reactions + polls in the viewer.
    $("storyReactionsRow").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-story-react]") : null;
      if (!b) return;
      var id = $("storyReactionsRow").getAttribute("data-story-id");
      if (id) toggleStoryReaction(id, b.getAttribute("data-story-react"));
    });
    $("storyPollBlock").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-story-poll-vote]") : null;
      if (!b) return;
      var id = $("storyPollBlock").getAttribute("data-story-id");
      if (id) voteStoryPoll(id, parseInt(b.getAttribute("data-story-poll-vote"), 10));
    });
    $("storyViewerReplyInput").addEventListener("keydown", function (e) { if (e.key === "Enter") replyToStory(); });
    $("storyViewerMuteBtn").addEventListener("click", muteStoryOwner);
    $("storyViewerReportBtn").addEventListener("click", function () {
      if (!storyView) return;
      var item = storyView.stories[storyView.idx];
      if (!item) return;
      var u = usersByUid[storyView.ownerUid] || {};
      openReportSheet({ uid: storyView.ownerUid, name: publicName(u, ""), storyId: item.id, msgText: (item.data.content || item.data.caption || "").slice(0, 120) });
    });
    $("storyViewerDeleteBtn").addEventListener("click", deleteCurrentStory);

    initMessaging();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

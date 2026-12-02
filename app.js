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
  var usersByUid = {};   // uid -> { displayName, email } (filled by loadUsers)
  var usersLoaded = false; // true once the first users snapshot has arrived
  var ADMIN_EMAIL = "taslim.rishu@gmail.com"; // only this account sees the Admin Panel
  var lastSeenMsg = {};  // "direct:<id>" / "group:<id>" -> lastMessage (for unread badge)

  /* ---------- v22 state ---------- */
  var chatFilter = "all"; // all | unread | personal | archived
  var chatListData = { chats: [], groups: [] };
  var unreadChats = {};   // chatId -> true (unread, not muted, not open)
  var unsubNotes = null, unsubVocab = null, unsubAnn = null, unsubReports = null;
  var unsubStoriesList = [];
  // Render signatures (?v=22 quality): skip list rebuilds when nothing
  // changed, so snapshot updates never blink or jank the UI.
  var chatListSig = "", adminListSig = "", reportsSig = "", savedSig = "";
  var notesSig = "", vocabSig = "", storiesSig = "";
  var lastChatFilter = "all";
  var storiesById = {};   // storyId -> data
  var replyTo = null;     // {id, text, senderName}
  var sheetChat = null;   // {id, otherUid, name}
  var forwardMsgId = null;
  var reportTarget = null; // {uid, name, msgId, msgText, storyId}
  var msgTranslations = {}; // msgId -> {text, hidden}
  var msgSearchQuery = "";
  var searchMatches = [];
  var searchIdx = -1;
  var confirmCallback = null;
  var lastShownWord = null; // {word, meaning, pos}
  var lastShownAudio = "";
  var savedCache = {};     // chatId/msgId -> {chatName, sender, text, otherUid}
  var pendingJumpMsgId = null;
  var myVocabWords = [];   // [{id, data}]
  var myNotes = [];        // [{id, data}]
  var adminSearchQ = "";
  var suppressChatClickUntil = 0; // set on chat-row long-press so the tap doesn't also open the chat
  var featureTrackCache = {}; // feature name -> ms of last usage write (1h throttle)
  var storyBg = 0;
  var storyPrivacy = "everyone";
  var storyCustomUids = []; // picked uids for custom story privacy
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
    var audioBtn = audioUrl ? ' <button type="button" class="btn small secondary" data-audio="1">🔊 Pronunciation</button>' : "";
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
     applies it before first paint. */
  var THEMES = ["teal", "dark", "cream", "purple", "ocean"];
  function savedTheme() {
    try { var t = localStorage.getItem("trexibook-theme"); return THEMES.indexOf(t) !== -1 ? t : "teal"; }
    catch (e) { return "teal"; }
  }
  function applyTheme(name) {
    if (THEMES.indexOf(name) === -1) name = "teal";
    document.documentElement.setAttribute("data-theme", name);
    try { localStorage.setItem("trexibook-theme", name); } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll(".theme-btn"), function (b) {
      var on = b.getAttribute("data-theme") === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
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
    $("navDictBtn").classList.toggle("active", dict);
    $("navMsgBtn").classList.toggle("active", !dict);
    // Messaging-only listeners start/stop with the view (?v=22 quality).
    if (dict) { closeAllViews(); stopMsgExtras(); } else startMsgExtras();
  }
  function updateBadge() {
    var b = $("navMsgBadge");
    b.textContent = String(unreadCount);
    b.classList.toggle("hidden", unreadCount <= 0);
  }

  /* ---------- Full-screen views (?v=23) ----------
     Settings, Find user, Saved Messages and Admin Panel each open as
     their own full-screen interface sliding in from the right — never
     stacked long on the Messaging page. Only one is open at a time;
     Admin opens from Settings and its back button returns there. */
  function openFullView(id, bodyClass) {
    var el = $(id);
    el.classList.remove("hidden");
    void el.offsetWidth; // restart the slide animation
    el.classList.add("slide-in");
    document.body.classList.add(bodyClass);
  }
  function closeFullView(id, bodyClass, done) {
    var el = $(id);
    if (!el || el.classList.contains("hidden")) { if (done) done(); return; }
    el.classList.remove("slide-in");
    el.classList.add("slide-out");
    document.body.classList.remove(bodyClass);
    setTimeout(function () { el.classList.add("hidden"); el.classList.remove("slide-out"); if (done) done(); }, 240);
  }
  function closeAllViews() {
    ["settingsView", "findView", "savedView", "adminView"].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.classList.add("hidden");
      el.classList.remove("slide-in", "slide-out");
    });
    document.body.classList.remove("settings-open", "find-open", "saved-open", "admin-open");
    closeMsgMenu();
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
    renderSettingsToggles(); renderPrivacyUI(); renderBlockedList();
  }
  function closeSettingsView() { closeFullView("settingsView", "settings-open"); }
  function openFindView() {
    closeAllViews();
    openFullView("findView", "find-open");
    renderFindResults();
    var i = $("findUserInput");
    if (i) i.focus();
  }
  function closeFindView() { closeFullView("findView", "find-open"); }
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
  }
  function closeAdminView() {
    closeFullView("adminView", "admin-open", function () { openSettingsView(); });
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
  function isAdminUser() { return !!(currentUser && currentUser.email === ADMIN_EMAIL); }
  function me() { return (currentUser && usersByUid[currentUser.uid]) || null; }
  // Avatar markup: the admin's photo when set, otherwise initials.
  function avatarHtml(u) {
    if (u && u.photoURL) return '<img class="list-avatar-img" src="' + esc(u.photoURL) + '" alt="">';
    return '<span class="list-avatar">' + esc(initialOf(u && (u.displayName || u.email))) + '</span>';
  }
  function setAvatarEl(el, u) {
    if (!el) return;
    if (u && u.photoURL) el.innerHTML = '<img src="' + esc(u.photoURL) + '" alt="">';
    else el.textContent = initialOf(u && (u.displayName || u.email));
  }
  function refreshOwnAvatar() {
    var m = me();
    setAvatarEl($("headerAvatar"), m);
    setAvatarEl($("profileAvatar"), m);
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
  function openConfirm(title, text, label, cb) {
    $("confirmTitle").textContent = title;
    $("confirmText").textContent = text;
    $("confirmDelete").textContent = label || "Delete";
    confirmCallback = cb || null;
    $("confirmBackdrop").classList.remove("hidden");
    $("confirmBox").classList.remove("hidden");
  }
  function closeConfirm() {
    confirmCallback = null;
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
    el.classList.remove("wp-1", "wp-2", "wp-3", "wp-4", "wp-5");
    var w = chatId ? (getWallpapers()[chatId] || 0) : 0;
    if (w > 0) el.classList.add("wp-" + w);
  }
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
        // firestore fns
        collection: fsMod.collection, doc: fsMod.doc, setDoc: fsMod.setDoc, getDoc: fsMod.getDoc,
        addDoc: fsMod.addDoc, updateDoc: fsMod.updateDoc, deleteDoc: fsMod.deleteDoc, query: fsMod.query, where: fsMod.where,
        orderBy: fsMod.orderBy, onSnapshot: fsMod.onSnapshot, serverTimestamp: fsMod.serverTimestamp,
        getDocs: fsMod.getDocs, arrayUnion: fsMod.arrayUnion, arrayRemove: fsMod.arrayRemove,
        increment: fsMod.increment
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

  /* ---------- Online status (Firestore presence, no new services) ----------
     A user is "online" when their profile says online:true AND lastSeen is
     less than 90 seconds old — the staleness check covers abrupt closes
     where the pagehide write never runs. Rules already allow a user to
     update only their own users/{uid} doc, and any signed-in user to read
     profiles. */
  function isOnline(u) {
    if (!u || u.online !== true || !u.lastSeen || !u.lastSeen.toDate) return false;
    // Online status toggle (?v=22): a user who turned it off shows as
    // offline to everyone except the admin, who always sees the truth.
    if (!isAdminUser() && u.showOnlineStatus === false) return false;
    try { return (Date.now() - u.lastSeen.toDate().getTime()) < 90000; } catch (e) { return false; }
  }
  function statusText(u) {
    if (!u) return "";
    // Same toggle: no "Online" and no last seen when it is off
    // (unless the viewer is the admin).
    if (!isAdminUser() && u.showOnlineStatus === false) return "";
    if (isOnline(u)) return "Online";
    if (u.lastSeen && u.lastSeen.toDate) {
      var d = u.lastSeen.toDate();
      return "last seen " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
    }
    return "";
  }
  function presenceDot(u) {
    return isOnline(u) ? '<span class="online-dot" aria-label="Online"></span>' : "";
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
  function updateUsernameUI() {
    var u = currentUser && usersByUid[currentUser.uid];
    var name = u && u.username;
    if ($("usernameCurrent")) $("usernameCurrent").textContent = name ? ("@" + name) : "No username yet — others can't find you without one.";
    // Show the banner only once profiles have loaded: before the first
    // users snapshot the cache is empty, so a fresh launch used to flash
    // the banner for users who already have a username.
    $("usernameBanner").classList.toggle("hidden", !(usersLoaded && !name));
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
      if (!d.exists()) jobs.push(fb.setDoc(fb.doc(fb.db, "usernames", clean), { uid: currentUser.uid }));
      if (oldName && oldName !== clean) jobs.push(fb.deleteDoc(fb.doc(fb.db, "usernames", oldName)));
      jobs.push(fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { username: clean }, { merge: true }));
      return Promise.all(jobs).then(function () {
        if (usersByUid[currentUser.uid]) usersByUid[currentUser.uid].username = clean;
        msgEl.textContent = "Username saved: @" + clean;
        updateUsernameUI();
        renderFindResults();
        renderAdminList();
      });
    }).catch(function (e) {
      msgEl.textContent = (e && e.code === "permission-denied") ? "That username is taken — try another." : "Could not save — check your connection and try again.";
    });
  }

  function onAuthChanged(user) {
    var prevUid = currentUser && currentUser.uid;
    currentUser = user;
    if (!user) {
      stopPresence();
      markOfflineUid(prevUid);
      stopSubListeners();
      $("authCard").classList.remove("hidden");
      $("msgMain").classList.add("hidden");
      $("bannedCard").classList.add("hidden");
      $("annCard").classList.add("hidden");
      $("adminPhotoBox").classList.add("hidden");
      $("findUserIconBtn").classList.add("hidden");
      closeAllViews();
      $("headerUserName").textContent = "";
      $("headerAvatar").classList.add("hidden");
      return;
    }
    $("authCard").classList.add("hidden");
    $("msgMain").classList.remove("hidden");
    $("findUserIconBtn").classList.remove("hidden");
    var name = user.displayName || user.email.split("@")[0];
    $("headerUserName").textContent = name;
    $("headerAvatar").textContent = initialOf(name);
    $("headerAvatar").classList.remove("hidden");
    $("profileAvatar").textContent = initialOf(name);
    $("profileName").textContent = name;
    if ($("settingsName")) $("settingsName").textContent = name;
    $("profileEmail").textContent = user.email;
    $("settingsAdminBtn").classList.toggle("hidden", user.email !== ADMIN_EMAIL);
    $("adminPhotoBox").classList.toggle("hidden", user.email !== ADMIN_EMAIL);
    updateUsernameUI();
    startPresence();
    saveFcmToken();
    startSubListeners();
    loadUsers(); loadChatsAndGroups();
    if (!$("msgView").classList.contains("hidden")) startMsgExtras();
  }

  function authAction(mode) {
    setAuthError("");
    var email = $("authEmail").value.trim();
    var password = $("authPassword").value; // used only for this Firebase Auth call, never stored
    var name = $("authName").value.trim();
    if (!email || !password) { setAuthError("Enter email and password."); return; }
    if (password.length < 6) { setAuthError("Password must be at least 6 characters."); return; }
    if (mode === "signup") {
      var username = $("authUsername").value.trim().toLowerCase();
      if (!username) { setAuthError("Choose a username."); return; }
      if (!validUsername(username)) { setAuthError("Username must be 3–20 characters, start with a letter, and use only letters, numbers, dot or underscore."); return; }
      // Availability check first (rules also enforce first-come).
      fb.getDoc(fb.doc(fb.db, "usernames", username)).then(function (d) {
        if (d.exists()) { setAuthError("That username is taken — try another."); return; }
        return fb.createUser(fb.auth, email, password).then(function (cred) {
          var u = cred.user;
          var jobs = [];
          if (name) jobs.push(fb.updateProfile(u, { displayName: name }));
          // Profile doc: uid, displayName, email, photoURL, username, createdAt — NO password.
          jobs.push(fb.setDoc(fb.doc(fb.db, "users", u.uid), {
            uid: u.uid, displayName: name || email.split("@")[0], email: email,
            photoURL: u.photoURL || "", username: username, createdAt: fb.serverTimestamp()
          }));
          jobs.push(fb.setDoc(fb.doc(fb.db, "usernames", username), { uid: u.uid }));
          return Promise.all(jobs);
        });
      }).catch(function (e) { setAuthError(e.message || "Sign-up failed."); });
    } else {
      fb.signIn(fb.auth, email, password).catch(function (e) { setAuthError(e.message || "Login failed."); });
    }
  }

  function loadUsers() {
    if (unsubUsers) unsubUsers();
    unsubUsers = fb.onSnapshot(fb.collection(fb.db, "users"), function (snap) {
      snap.forEach(function (d) {
        var u = d.data();
        // Key by DOCUMENT ID, not by the uid field inside the data:
        // one account's doc has no uid field, so it used to land under
        // key "undefined" and updateUsernameUI() never found its
        // username — the banner stayed forever after choosing one.
        usersByUid[d.id] = u;
      });
      usersLoaded = true;
      updateUsernameUI();
      updateChatStatus();
      renderAdminList();
      renderFindResults();
      renderChatList();
      renderPrivacyUI();
      renderSettingsToggles();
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
    var q = input.value.trim().toLowerCase();
    var list = $("findUserList");
    var empty = $("findUserEmpty");
    // The admin is always findable: pinned at the top so anyone can
    // message him without knowing his username.
    var admin = null;
    Object.keys(usersByUid).forEach(function (uid) {
      var u = usersByUid[uid];
      if (u.email === ADMIN_EMAIL && u.uid !== currentUser.uid) admin = u;
    });
    function findRow(u, isAdmin) {
      var status = isOnline(u) ? "Online" : (statusText(u) || u.email);
      var handle = u.username ? ' · @' + esc(u.username) : "";
      var tag = isAdmin ? ' · <span style="color:var(--accent)">Admin</span>' : "";
      return '<li><button type="button" class="chat-item" data-uid="' + esc(u.uid) + '" data-name="' + esc(u.displayName || u.email) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(u) + presenceDot(u) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(u.displayName || u.email) + '</span>' +
        '<span class="chat-preview">' + esc(status) + handle + tag + '</span></span></button></li>';
    }
    var rows = admin ? findRow(admin, true) : "";
    if (!q) {
      list.innerHTML = rows;
      empty.classList.add("hidden");
    } else {
      // Blocked users never appear in Find results (?v=22).
      var myBlocked = (me() && me().blockedUids) || [];
      var matches = Object.keys(usersByUid).map(function (uid) { return usersByUid[uid]; }).filter(function (u) {
        return u.uid !== currentUser.uid && (!admin || u.uid !== admin.uid) && u.banned !== true && u.username && u.username.toLowerCase().indexOf(q) !== -1 && myBlocked.indexOf(u.uid) === -1;
      });
      rows += matches.map(function (u) { return findRow(u, false); }).join("");
      list.innerHTML = rows;
      empty.classList.toggle("hidden", matches.length > 0 || !!admin);
    }
    Array.prototype.forEach.call(list.querySelectorAll("button"), function (b) {
      b.addEventListener("click", function () { openDirectChat(b.getAttribute("data-uid"), b.getAttribute("data-name")); });
    });
  }

  /* ---------- Admin panel (?v=18): user list, Rishú only ----------
     Shown only when the signed-in email is the admin's. Reads the same
     users snapshot as the People list (rules already allow any signed-in
     user to read profiles). A row tap opens the admin detail view
     (profile, feature usage, chats) — and the admin can read any user's
     chats via the read-only preview (user's decision, 2026-12-02). */
  function renderAdminList() {
    if (!currentUser || currentUser.email !== ADMIN_EMAIL) return;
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
    // User search (?v=22): filter by name / username / email.
    var q = adminSearchQ.trim().toLowerCase();
    var shown = q ? all.filter(function (u) {
      return ((u.displayName || "") + " " + (u.username || "") + " " + (u.email || "")).toLowerCase().indexOf(q) !== -1;
    }) : all;
    $("adminCount").textContent = "Total users: " + all.length + (q ? (" · showing " + shown.length) : "");
    // Signature check (?v=22 quality): stats above stay live, but the
    // list only rebuilds when a shown row would actually change.
    var sig = adminSearchQ + "|" + shown.map(function (u) {
      var ls = (u.lastSeen && u.lastSeen.toMillis) ? Math.floor(u.lastSeen.toMillis() / 60000) : 0;
      return u.uid + ":" + (u.displayName || "") + ":" + (u.username || "") + ":" + (u.email || "") + ":" + (u.banned === true ? 1 : 0) + ":" + (isOnline(u) ? 1 : 0) + ":" + ls;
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
      var row = '<li class="admin-row"><button type="button" class="chat-item" data-uid="' + esc(u.uid) + '" data-name="' + esc(u.displayName || u.email) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(u) + presenceDot(u) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(u.displayName || u.email) + you + (banned ? ' <span style="color:var(--danger)">· Banned</span>' : '') + '</span>' +
        '<span class="chat-preview">' + esc(u.email) + (u.username ? ' · @' + esc(u.username) : '') + ' · ' + esc(status) + '</span>' +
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
    var id = directChatId(currentUser.uid, otherUid);
    fb.setDoc(fb.doc(fb.db, "chats", id), {
      type: "direct", participants: [currentUser.uid, otherUid],
      createdAt: fb.serverTimestamp(), lastMessage: "", lastMessageAt: fb.serverTimestamp()
    }, { merge: true }).then(function () {
      openChat({ kind: "direct", id: id, title: otherName, otherUid: otherUid, path: "chats/" + id + "/messages" });
    });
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
      if (lastSeenMsg[key] !== undefined && lastSeenMsg[key] !== last &&
          (!activeChat || activeChat.id !== c.id)) {
        var myMuted = (me() && me().mutedChats) || [];
        if (myMuted.indexOf(c.id) === -1) {
          unreadChats[c.id] = true;
          unreadCount = Object.keys(unreadChats).length;
          updateBadge();
          notifyIfHidden("TRexiBook — New message", randomWordMeaning());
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
    var chats = chatListData.chats.slice();
    if (chatFilter === "archived") {
      chats = chats.filter(function (c) { return archived.indexOf(c.id) !== -1; });
    } else {
      chats = chats.filter(function (c) { return archived.indexOf(c.id) === -1; });
      if (chatFilter === "unread") chats = chats.filter(function (c) { return unreadChats[c.id]; });
    }
    function msgAt(c) { var t = c.lastMessageAt; return (t && t.toMillis) ? t.toMillis() : 0; }
    chats.sort(function (a, b) {
      var pa = pinned.indexOf(a.id) !== -1, pb = pinned.indexOf(b.id) !== -1;
      if (pa !== pb) return pa ? -1 : 1;
      return msgAt(b) - msgAt(a);
    });
    var sigParts = [];
    var html = chats.map(function (c) {
      var otherUid = (c.participants || []).filter(function (p) { return p !== currentUser.uid; })[0] || "";
      var other = usersByUid[otherUid];
      var name = (other && other.displayName) || otherUid;
      var isMuted = muted.indexOf(c.id) !== -1;
      var isPinned = pinned.indexOf(c.id) !== -1;
      var isUnread = !!unreadChats[c.id];
      sigParts.push(c.id + ":" + msgAt(c) + ":" + (c.lastMessage || "") + ":" + name + ":" + (isUnread ? 1 : 0) + (isPinned ? "p" : "") + (isMuted ? "m" : "") + (other && isOnline(other) ? "o" : ""));
      return '<li><button type="button" class="chat-item' + (isUnread ? " unread" : "") + '" data-kind="direct" data-id="' + esc(c.id) + '" data-uid="' + esc(otherUid) + '" data-title="' + esc(name) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(other) + presenceDot(other) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(name) + (isPinned ? ' 📌' : '') + (isMuted ? ' 🔇' : '') + '</span>' +
        '<span class="chat-preview">' + esc(c.lastMessage || "Personal chat") + '</span></span>' +
        (isUnread ? '<span class="unread-dot" aria-label="Unread"></span>' : '') + '</button></li>';
    }).join("");
    // Signature check (?v=22 quality): skip the rebuild when nothing
    // changed — presence heartbeats must not blink the list.
    var sig = chatFilter + "|" + sigParts.join(";");
    if (sig === chatListSig) return;
    chatListSig = sig;
    el.innerHTML = html || '<li class="muted">No chats yet.</li>';
    // Tab-switch fade: only when the filter itself changed.
    if (chatFilter !== lastChatFilter) {
      lastChatFilter = chatFilter;
      el.classList.remove("list-fade"); void el.offsetWidth; el.classList.add("list-fade");
    }
    Array.prototype.forEach.call(el.querySelectorAll("button"), function (b) {
      b.addEventListener("click", function () {
        if (Date.now() < suppressChatClickUntil) return; // long-press just opened the options sheet
        openChat({ kind: "direct", id: b.getAttribute("data-id"), title: b.getAttribute("data-title"),
          otherUid: b.getAttribute("data-uid") || null,
          membersCount: 0,
          path: "chats/" + b.getAttribute("data-id") + "/messages" });
      });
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
    var adminChat = isAdminUser() || (other && other.email === ADMIN_EMAIL);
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
      // request message, then a pending notice. (The admin exemption
      // is silent — never shown in the UI.)
      var blockedMe = other && (other.blockedUids || []).indexOf(currentUser.uid) !== -1;
      var privacyClosed = other && other.msgPrivacy === "selected" && ((other.allowedUsers || []).indexOf(currentUser.uid) === -1) && !isAdminUser();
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
    var grew = chatMsgs.length > renderedCount;
    // Smooth & fast (?v=21): skip the rebuild entirely when nothing
    // changed (read receipts / typing used to re-animate every bubble),
    // and animate only genuinely new messages.
    var sig = chatMsgs.map(function (item) {
      var m = item.data, reacts = m.reactions || {};
      return item.id + "|" + (m.text || "") + "|" + (m.edited ? 1 : 0) + "|" + Object.keys(reacts).length + "|" + (isRead(m) ? 1 : 0)
        + "|" + (m.pinned ? 1 : 0) + "|" + (m.forwarded ? 1 : 0) + "|" + (m.replyTo ? m.replyTo.id : "")
        + "|" + (msgTranslations[item.id] ? (msgTranslations[item.id].hidden ? "h" : "t") : "")
        + "|" + ((m.history || []).length);
    }).join(";") + "|" + msgSearchQuery;
    if (sig === renderedSig && el.innerHTML) {
      if (nearBottom) el.scrollTop = el.scrollHeight;
      return;
    }
    renderedSig = sig;
    var html = "";
    chatMsgs.forEach(function (item) {
      var m = item.data, id = item.id;
      var own = m.senderId === currentUser.uid;
      var time = fmtTime(m.createdAt);
      var body = "";
      if (m.type === "image") body = '<a href="' + esc(m.fileURL) + '" target="_blank" rel="noopener"><img class="msg-img" src="' + esc(m.fileURL) + '" alt="' + esc(m.fileName || "image") + '"></a>';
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
          if (dom) chipHtml = '<div class="link-chip">🔗 ' + esc(dom) + '</div>';
        }
        var trHtml = "";
        var tr = msgTranslations[id];
        if (tr && !tr.hidden) trHtml = '<div class="msg-translation">' + esc(tr.text) + ' <button type="button" class="translation-hide" data-tr-hide="' + id + '">Hide</button></div>';
        body = quoteHtml + fwdHtml + textHtml + chipHtml + trHtml;
      }
      var read = isRead(m);
      var tick = own ? '<span class="tick' + (read ? " read" : "") + '" title="' + (read ? "Read" : "Sent") + '">' + (read ? "✓✓" : "✓") + '</span>' : "";
      var edited = m.edited ? ' <span class="edited">(edited)</span>' : "";
      var pinMark = m.pinned ? ' <span title="Pinned">📌</span>' : "";
      var reacts = m.reactions || {};
      var groups = {};
      Object.keys(reacts).forEach(function (uid) { var e = reacts[uid]; if (e) groups[e] = (groups[e] || 0) + 1; });
      var chips = Object.keys(groups).map(function (e) {
        return '<span class="react-chip' + (reacts[currentUser.uid] === e ? " mine" : "") + '">' + esc(e) + " " + groups[e] + "</span>";
      }).join("");
      var reactHtml = chips ? '<div class="react-row">' + chips + "</div>" : "";
      var isNew = !renderedIds[id];
      html += '<li id="msg-' + id + '" class="' + (own ? "msg-own" : "") + (isNew ? " msg-new" : "") + '" data-id="' + id + '">' +
        '<div class="msg-meta"><span>' + esc(m.senderName || "") + "</span><span>" + esc(time) + "</span>" + edited + pinMark + tick + "</div>" +
        '<div class="msg-text">' + body + "</div>" + reactHtml + "</li>";
    });
    el.innerHTML = html || '<li class="muted">No messages yet. Say hello!</li>';
    chatMsgs.forEach(function (item) { renderedIds[item.id] = 1; });
    renderedCount = chatMsgs.length;
    if (msgSearchQuery) highlightSearch();
    if (pendingJumpMsgId) { var pj = pendingJumpMsgId; pendingJumpMsgId = null; setTimeout(function () { jumpToMessage(pj); }, 150); }
    if (nearBottom || grew) el.scrollTop = el.scrollHeight;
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
  var SHEET_EMOJIS = ["❤️", "😂", "😮", "😢", "👍", "🙏"];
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
    }).join("");
    $("msgSheetEdit").classList.toggle("hidden", !own);
    $("msgSheetDelete").classList.toggle("hidden", !own);
    // ?v=22: Pin/Unpin + Star/Unstar labels follow the message state;
    // Edit history shows only on edited messages that have a history.
    $("msgSheetPin").textContent = item.data.pinned ? "📌 Unpin" : "📌 Pin";
    var starred = ((me() && me().starredMsgs) || []).some(function (s) { return s.msgId === id; });
    $("msgSheetStar").textContent = starred ? "⭐ Unstar" : "⭐ Star";
    $("msgSheetHistory").classList.toggle("hidden", !(item.data.edited && (item.data.history || []).length));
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
    openConfirm("Delete this message?", "This will delete it for everyone.", "Delete", function () { if (id) doDelete(id); });
  }
  function closeDeleteConfirm() { closeConfirm(); }
  function doReact(id, emoji) {
    var item = sheetItem(id);
    if (!item || !currentUser) return;
    var current = (item.data.reactions || {})[currentUser.uid];
    var patch = {}; patch["reactions." + currentUser.uid] = (current === emoji) ? null : emoji;
    fb.updateDoc(msgRef(id), patch).catch(function () {});
  }
  function doDelete(id) {
    var item = sheetItem(id);
    if (!item || !currentUser || item.data.senderId !== currentUser.uid) return;
    var wasLast = chatMsgs.length && chatMsgs[chatMsgs.length - 1].id === id;
    var prevText = (wasLast && chatMsgs.length > 1) ? (chatMsgs[chatMsgs.length - 2].data.text || "") : "";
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

  function openChat(chat) {
    closeAllViews();
    activeChat = chat;
    document.body.classList.add("chat-open"); // full-screen chat
    $("chatCard").classList.remove("hidden");
    $("chatTitle").textContent = chat.title;
    $("chatHint").classList.add("hidden");
    $("composer").classList.remove("hidden");
    // This chat is no longer unread (?v=22).
    delete unreadChats[chat.id];
    unreadCount = Object.keys(unreadChats).length;
    updateBadge();
    renderChatList();
    // Draft + wallpaper for this chat (?v=22); hide chat panels.
    $("chatInput").value = getDrafts()[chat.id] || "";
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
      // Notification for messages arriving in another chat is handled by
      // the chats listener via unread badge; in-chat arrival needs no badge.
      markRead();
    });
  }

  function closeChat() {
    clearTyping();
    if (activeChat) saveDraft(activeChat.id, $("chatInput").value.trim());
    document.body.classList.remove("chat-open");
    $("chatCard").classList.add("hidden");
    if (unsubMessages) { unsubMessages(); unsubMessages = null; }
    if (unsubPresence) { unsubPresence(); unsubPresence = null; }
    if (unsubChatDoc) { unsubChatDoc(); unsubChatDoc = null; }
    if (typingTimer) { clearTimeout(typingTimer); typingTimer = null; }
    activeChat = null;
    chatMsgs = []; chatSeenBy = {}; chatTyping = {}; presenceUser = null; renderedCount = 0;
    renderedSig = ""; renderedIds = {};
    replyTo = null;
    hideReplyBar();
    closeChatPanels();
    applyWallpaper(null);
    $("chatInput").value = "";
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
    if ($("chatPreview") && !$("chatPreview").classList.contains("hidden")) { closeChatPreview(); return true; }
    if ($("storyViewer") && !$("storyViewer").classList.contains("hidden")) { closeStoryViewer(); return true; }
    if ($("storyCreateSheet") && !$("storyCreateSheet").classList.contains("hidden")) { closeStoryCreate(); return true; }
    if ($("chatSheet") && !$("chatSheet").classList.contains("hidden")) { closeChatSheet(); return true; }
    if ($("forwardSheet") && !$("forwardSheet").classList.contains("hidden")) { closeForwardSheet(); return true; }
    if ($("reportSheet") && !$("reportSheet").classList.contains("hidden")) { closeReportSheet(); return true; }
    if ($("historyBox") && !$("historyBox").classList.contains("hidden")) { closeHistoryBox(); return true; }
    if ($("chatMenu") && !$("chatMenu").classList.contains("hidden")) { $("chatMenu").classList.add("hidden"); return true; }
    if ($("pinnedPanel") && !$("pinnedPanel").classList.contains("hidden")) { $("pinnedPanel").classList.add("hidden"); return true; }
    if ($("wallpaperRow") && !$("wallpaperRow").classList.contains("hidden")) { $("wallpaperRow").classList.add("hidden"); return true; }
    if ($("msgSearchBar") && !$("msgSearchBar").classList.contains("hidden")) { closeMsgSearch(); return true; }
    if ($("msgSheet") && !$("msgSheet").classList.contains("hidden")) { closeMsgSheet(); return true; }
    if ($("confirmBox") && !$("confirmBox").classList.contains("hidden")) { closeConfirm(); return true; }
    if ($("msgMenu") && !$("msgMenu").classList.contains("hidden")) { closeMsgMenu(); return true; }
    if (document.body.classList.contains("chat-open")) { closeChat(); return true; }
    if ($("userDetailCard") && !$("userDetailCard").classList.contains("hidden")) { closeUserDetail(); return true; }
    if (!$("adminView").classList.contains("hidden")) { closeAdminView(); return true; }
    if (!$("settingsView").classList.contains("hidden")) { closeSettingsView(); return true; }
    if (!$("findView").classList.contains("hidden")) { closeFindView(); return true; }
    if (!$("savedView").classList.contains("hidden")) { closeSavedView(); return true; }
    if (!$("msgView").classList.contains("hidden")) { switchView("dict"); return true; }
    return false;
  };

  // Core send (?v=22): used by the composer, replies and forwards.
  // A failed send (blocked / privacy / banned) shows a toast.
  function sendToChat(chatId, kind, text, extra) {
    if (!currentUser) return Promise.reject(new Error("not signed in"));
    var data = {
      senderId: currentUser.uid, senderName: currentUser.displayName || currentUser.email,
      text: text || "", type: (extra && extra.type) || "text",
      fileURL: (extra && extra.fileURL) || "", fileName: (extra && extra.fileName) || "",
      createdAt: fb.serverTimestamp()
    };
    if (extra && extra.replyTo) data.replyTo = extra.replyTo;
    if (extra && extra.forwarded) data.forwarded = true;
    var coll = kind === "group" ? "groups" : "chats";
    return fb.addDoc(fb.collection(fb.db, coll, chatId, "messages"), data).then(function () {
      var parent = fb.doc(fb.db, coll, chatId);
      fb.updateDoc(parent, { lastMessage: text || ("[" + data.type + "]"), lastMessageAt: fb.serverTimestamp() }).catch(function () {});
    }).catch(function () {
      showToast("Message could not be sent");
      throw new Error("send failed");
    });
  }
  function sendMessage(text, extra) {
    if (!activeChat || !currentUser) return;
    if (requestMode === "request") { sendRequest(text); return; }
    if (requestMode === "pending") return;
    var ex = extra || {};
    if (replyTo) { ex.replyTo = replyTo; trackFeature("reply"); }
    sendToChat(activeChat.id, activeChat.kind, text, ex).then(function () {
      clearTyping();
      replyTo = null;
      hideReplyBar();
      clearDraft(activeChat.id);
    }).catch(function () {
      // A privacy-denied send offers the request path instead.
      var other = activeChat.otherUid && usersByUid[activeChat.otherUid];
      if (other && other.msgPrivacy === "selected" && ((other.allowedUsers || []).indexOf(currentUser.uid) === -1) && !isAdminUser()) {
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

  /* ================= v22: replies, forwards, pins, stars, search,
     wallpaper, drafts, block, privacy, reports, notes, vocab,
     announcements, admin photo, account deletion, stories ============== */

  function showReplyBar() {
    if (!replyTo) return;
    $("replyBarName").textContent = "Replying to " + (replyTo.senderName || "");
    $("replyBarText").textContent = replyTo.text || "";
    $("replyBar").classList.remove("hidden");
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
  function openForwardSheet(id) {
    forwardMsgId = id;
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
      return '<li><button type="button" class="chat-item" data-fwd-chat="' + esc(c.id) + '">' +
        '<span class="avatar-wrap">' + avatarHtml(other) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(name) + '</span></span></button></li>';
    }).join("") || '<li class="muted">No recent chats.</li>';
    $("forwardMsg").textContent = "";
    $("forwardUserInput").value = "";
    $("forwardBackdrop").classList.remove("hidden");
    $("forwardSheet").classList.remove("hidden");
  }
  function closeForwardSheet() { forwardMsgId = null; $("forwardBackdrop").classList.add("hidden"); $("forwardSheet").classList.add("hidden"); }
  function doForwardToChat(chatId) {
    var item = sheetItem(forwardMsgId);
    if (!item) { closeForwardSheet(); return; }
    var text = item.data.text || "";
    sendToChat(chatId, "direct", text, { forwarded: true }).then(function () {
      trackFeature("forward");
      closeForwardSheet();
      showToast("Forwarded");
    }).catch(function () { closeForwardSheet(); });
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
    fb.setDoc(fb.doc(fb.db, "chats", id), { type: "direct", participants: [currentUser.uid, found.uid], createdAt: fb.serverTimestamp(), lastMessage: "", lastMessageAt: fb.serverTimestamp() }, { merge: true }).then(function () {
      doForwardToChat(id);
    }).catch(function () { $("forwardMsg").textContent = "Could not forward — try again."; });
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
      reporterUid: currentUser.uid, reporterName: currentUser.displayName || currentUser.email,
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
    $("chatSheetPin").textContent = ((my.pinnedChats || []).indexOf(chatId) !== -1) ? "📍 Unpin chat" : "📌 Pin chat";
    $("chatSheetArchive").textContent = ((my.archivedChats || []).indexOf(chatId) !== -1) ? "📤 Unarchive chat" : "📥 Archive chat";
    $("chatSheetMute").textContent = ((my.mutedChats || []).indexOf(chatId) !== -1) ? "🔊 Unmute chat" : "🔇 Mute chat";
    var other = usersByUid[otherUid];
    // The admin can never be blocked — the button is hidden for him.
    $("chatSheetBlock").classList.toggle("hidden", !!(other && other.email === ADMIN_EMAIL));
    $("chatSheetBackdrop").classList.remove("hidden");
    $("chatSheet").classList.remove("hidden");
  }
  function closeChatSheet() { sheetChat = null; $("chatSheetBackdrop").classList.add("hidden"); $("chatSheet").classList.add("hidden"); }
  function doBlockUser(uid) {
    var u = usersByUid[uid];
    if (!u || u.email === ADMIN_EMAIL) return; // the admin can never be blocked
    trackFeature("blockUser");
    toggleProfileList("blockedUids", uid);
    showToast("User blocked");
    renderFindResults(); renderBlockedList(); renderChatList();
  }

  /* ---------- Chat menu: pinned / wallpaper / export / report ---------- */
  function renderPinnedList() {
    var pinned = chatMsgs.filter(function (item) { return item.data.pinned; });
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
  }
  function doExportChat() {
    if (!activeChat) return;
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
      var label = c ? (esc(c.sender) + ": " + esc(c.text)) : "Loading…";
      return '<li><button type="button" class="chat-item" data-chat="' + esc(s.chatId) + '" data-msg="' + esc(s.msgId) + '">' +
        '<span class="chat-text"><span class="chat-name">⭐ ' + esc(c ? c.chatName : "Saved message") + '</span>' +
        '<span class="chat-preview">' + label + '</span></span></button></li>';
    }).join("");
    list.forEach(function (s) {
      var key = s.chatId + "/" + s.msgId;
      if (savedCache[key]) return;
      fb.getDoc(fb.doc(fb.db, "chats", s.chatId)).then(function (cd) {
        if (!cd.exists()) return;
        var parts = cd.data().participants || [];
        var otherUid = parts.filter(function (p) { return p !== currentUser.uid; })[0] || "";
        var other = usersByUid[otherUid];
        var chatName = (other && (other.displayName || other.email)) || "Chat";
        return fb.getDoc(fb.doc(fb.db, "chats", s.chatId, "messages", s.msgId)).then(function (md) {
          if (!md.exists()) return;
          var m = md.data();
          savedCache[key] = { chatName: chatName, sender: m.senderName || "", text: (m.text || "").slice(0, 80), otherUid: otherUid };
          renderSavedList();
        });
      }).catch(function () {});
    });
  }
  function openSavedChat(chatId, msgId) {
    var c = savedCache[chatId + "/" + msgId];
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
      openWith(otherUid, (other && (other.displayName || other.email)) || "Chat");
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

  /* ---------- My Notes ---------- */
  function renderNotesList() {
    var ul = $("notesList");
    if (!ul) return;
    // Signature check (?v=22 quality): skip the rebuild when nothing changed.
    var sig = myNotes.map(function (n) { return n.id + ":" + (n.data.text || "") + ":" + ((n.data.updatedAt && n.data.updatedAt.toMillis) ? n.data.updatedAt.toMillis() : 0); }).join(";");
    if (sig === notesSig) return;
    notesSig = sig;
    ul.innerHTML = myNotes.map(function (n) {
      return '<li data-note="' + esc(n.id) + '"><span class="note-text">' + esc(n.data.text || "") + '</span>' +
        '<span class="note-date small">' + esc(fmtDate(n.data.updatedAt || n.data.createdAt)) + '</span>' +
        '<span class="note-btns"><button type="button" class="btn small secondary" data-note-edit="' + esc(n.id) + '">Edit</button>' +
        '<button type="button" class="btn small danger" data-note-del="' + esc(n.id) + '">Delete</button></span></li>';
    }).join("") || '<li class="muted">No notes yet.</li>';
  }

  /* ---------- Message privacy + blocked users (Settings) ---------- */
  // Read receipts + online status toggles (?v=22): both default ON.
  function renderSettingsToggles() {
    if (!currentUser) return;
    var my = me() || {};
    var rr = my.readReceipts !== false;
    $("readReceiptsOnBtn").className = "btn small " + (rr ? "" : "secondary");
    $("readReceiptsOffBtn").className = "btn small " + (rr ? "secondary" : "");
    var os = my.showOnlineStatus !== false;
    $("onlineStatusOnBtn").className = "btn small " + (os ? "" : "secondary");
    $("onlineStatusOffBtn").className = "btn small " + (os ? "secondary" : "");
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
      var name = (u && (u.displayName || u.email)) || uid;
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
      var name = (u && (u.displayName || u.email)) || uid;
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
  function doDeleteAccount() {
    if (!fb || !currentUser) return;
    var uid = currentUser.uid;
    var username = (me() && me().username) || "";
    var vocabQ = fb.getDocs(fb.collection(fb.db, "users", uid, "vocab"));
    var notesQ = fb.getDocs(fb.collection(fb.db, "users", uid, "notes"));
    Promise.all([vocabQ, notesQ]).then(function (results) {
      var jobs = [];
      results[0].forEach(function (d) { jobs.push(fb.deleteDoc(d.ref)); });
      results[1].forEach(function (d) { jobs.push(fb.deleteDoc(d.ref)); });
      if (username) jobs.push(fb.deleteDoc(fb.doc(fb.db, "usernames", username)));
      jobs.push(fb.deleteDoc(fb.doc(fb.db, "users", uid)));
      return Promise.all(jobs);
    }).then(function () {
      return fb.deleteUser(currentUser);
    }).then(function () {
      showToast("Account deleted.");
    }).catch(function (e) {
      if (e && e.code === "auth/requires-recent-login") {
        $("deleteAccountMsg").textContent = "Please log out, log back in, then tap Delete account again to finish.";
      } else {
        $("deleteAccountMsg").textContent = "Could not delete your account — check your connection and try again.";
      }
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
    noteCreated: "Note created", blockUser: "Block user", reportSent: "Report sent"
  };
  function openUserDetail(uid, doScroll) {
    var u = usersByUid[uid];
    if (!u) return;
    $("userDetailName").textContent = u.displayName || u.email || "User";
    var joined = "";
    try { if (u.createdAt && u.createdAt.toDate) joined = u.createdAt.toDate().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); } catch (e) {}
    $("userDetailMeta").innerHTML = esc(u.email || "") + (u.username ? ' · @' + esc(u.username) : '') + '<br>Joined ' + esc(joined || "—");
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
    $("userDetailCard").setAttribute("data-name", u.displayName || u.email || "");
    if (doScroll) $("userDetailCard").scrollIntoView({ behavior: "smooth", block: "nearest" });
    loadUserDetailChats(uid);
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
        var name = (other && (other.displayName || other.email)) || otherUid;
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
        return item.id + ":" + (m.text || "") + ":" + (m.edited ? 1 : 0) + ":" + read;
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
          '<div class="msg-text">' + linkifyText(m.text || "") + (m.edited ? ' <span class="small">(edited)</span>' : "") + "</div></li>";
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
    renderNotesList();
  }
  // Messaging-only listeners (?v=22 quality): notes, announcements,
  // reports and stories run only while the Messaging view is on screen,
  // so Dictionary use costs no extra reads.
  function startMsgExtras() {
    if (!fb || !currentUser) return;
    var uid = currentUser.uid;
    if (unsubNotes) unsubNotes();
    unsubNotes = fb.onSnapshot(fb.query(fb.collection(fb.db, "users", uid, "notes"), fb.orderBy("updatedAt", "desc")), function (snap) {
      myNotes = [];
      snap.forEach(function (d) { myNotes.push({ id: d.id, data: d.data() }); });
      renderNotesList();
    });
    startAnnListener();
    startReportsListener();
    startStoriesListeners();
    startRequestListeners();
  }
  function stopMsgExtras() {
    [unsubNotes, unsubAnn, unsubReports].forEach(function (u) { if (u) { try { u(); } catch (e) {} } });
    unsubNotes = unsubAnn = unsubReports = null;
    stopStoriesListeners();
    stopRequestListeners();
    myNotes = [];
  }
  function stopSubListeners() {
    if (unsubVocab) { try { unsubVocab(); } catch (e) {} }
    unsubVocab = null;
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
      fromUid: currentUser.uid, fromName: currentUser.displayName || currentUser.email,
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
    var data = { senderId: currentUser.uid, senderName: currentUser.displayName || currentUser.email,
      text: r.text || "", type: "text", fileURL: "", fileName: "", createdAt: fb.serverTimestamp() };
    // Fixed message ID (req_<requestId>) so a re-delivery after a
    // restart overwrites the same message instead of duplicating it.
    fb.setDoc(fb.doc(fb.db, "chats", chatId, "messages", "req_" + r.id), data).then(function () {
      fb.setDoc(fb.doc(fb.db, "chats", chatId), { type: "direct", participants: [currentUser.uid, r.toUid],
        lastMessage: r.text || "", lastMessageAt: fb.serverTimestamp() }, { merge: true }).catch(function () {});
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
        // Lazy cleanup: delete expired stories (rules allow anyone to
        // delete a story whose expiresAt has passed).
        var now = Date.now();
        Object.keys(storiesById).forEach(function (id) {
          var s = storiesById[id];
          if (s.expiresAt && s.expiresAt.toMillis && s.expiresAt.toMillis() < now) {
            delete storiesById[id];
            fb.deleteDoc(fb.doc(fb.db, "stories", id)).catch(function () {});
          }
        });
        renderStoriesRow();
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
    var html = '<div class="story-circle" data-story-mine="1"><div class="story-ring mine">' + avatarHtml(my) + '<span class="story-plus">+</span></div><span class="story-name">My Story</span></div>';
    unseen.forEach(function (uid) { html += circleHtml(uid, "unseen"); });
    viewed.forEach(function (uid) { html += circleHtml(uid, "viewed"); });
    // Signature check (?v=22 quality): view-count writes must not blink the row.
    var sig = "mine:" + ((my.username || "") + ":" + (my.photoURL ? 1 : 0)) + "|muted:" + mutedOwners.join(",") + "|unseen:" + unseen.join(",") + "|viewed:" + viewed.join(",") + "|" + Object.keys(byOwner).map(function (uid) {
      var u = usersByUid[uid];
      var list = byOwner[uid];
      return uid + ":" + ((u && u.username) || "") + ":" + ((u && u.displayName) || "") + ":" + ((u && u.photoURL) ? 1 : 0) + ":" + list.map(function (item) { return item.id + ":" + ((item.data.viewedBy && item.data.viewedBy[currentUser.uid]) ? 1 : 0); }).join(",");
    }).join(";");
    if (sig === storiesSig) return;
    storiesSig = sig;
    row.innerHTML = html;
  }
  function renderStoryBgRow() {
    $("storyBgRow").innerHTML = STORY_BGS.map(function (c, i) {
      return '<button type="button" class="wp-swatch' + (i === storyBg ? " active" : "") + '" data-story-bg="' + i + '" style="background:' + c + '" aria-label="Background ' + (i + 1) + '"></button>';
    }).join("");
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
      var name = (u && (u.displayName || u.email)) || uid;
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
      var label = "📝 " + (s.content || "").slice(0, 40);
      return '<li><span>' + esc(label) + ' · ' + esc(relTime(s.createdAt)) + ' · 👁 ' + (s.viewCount || 0) + '</span>' +
        '<span class="note-btns"><button type="button" class="btn small secondary" data-story-view="' + esc(item.id) + '">View</button>' +
        '<button type="button" class="btn small danger" data-story-del="' + esc(item.id) + '">Delete</button></span></li>';
    }).join("") || '<li class="muted">No active stories.</li>';
  }
  function openStoryCreate() {
    storyBg = 0; storyPrivacy = "everyone"; storyCustomUids = [];
    $("storyTextInput").value = "";
    $("storyCaptionInput").value = "";
    $("storyCreateMsg").textContent = "";
    renderStoryBgRow();
    renderStoryPrivacyRow();
    renderStoryCustomList();
    renderMyActiveStories();
    $("storyCreateBackdrop").classList.remove("hidden");
    $("storyCreateSheet").classList.remove("hidden");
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
      userName: currentUser.displayName || currentUser.email,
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
  }
  function closeStoryViewer() {
    storyView = null;
    $("storyViewer").classList.add("hidden");
  }
  function renderStoryViewer() {
    if (!storyView) return;
    var item = storyView.stories[storyView.idx];
    if (!item) { closeStoryViewer(); return; }
    var s = item.data;
    var u = usersByUid[storyView.ownerUid] || {};
    var isMine = storyView.ownerUid === currentUser.uid;
    setAvatarEl($("storyViewerAvatar"), u);
    $("storyViewerName").textContent = (u.displayName || u.email || "User") + (u.username ? " @" + u.username : "");
    $("storyViewerTime").textContent = relTime(s.createdAt);
    $("storyViewerProgress").innerHTML = storyView.stories.map(function (_, i) {
      return '<span class="story-seg' + (i < storyView.idx ? " done" : "") + (i === storyView.idx ? " active" : "") + '"></span>';
    }).join("");
    var body = $("storyViewerBody");
    body.innerHTML = '<div class="story-text-body story-swap" style="background:' + esc(s.bgColor || "#0d9488") + '">' + esc(s.content || "") + '</div>';
    $("storyViewerCaption").textContent = s.caption || "";
    var viewsEl = $("storyViewerViews");
    if (isMine) {
      var viewers = Object.keys(s.viewedBy || {});
      viewsEl.classList.remove("hidden");
      viewsEl.innerHTML = "<strong>👁 " + (s.viewCount || 0) + " views</strong>" + (viewers.length ? "<div>" + viewers.map(function (uid) { var vu = usersByUid[uid]; return esc((vu && (vu.displayName || vu.email)) || uid); }).join(", ") + "</div>" : "<div>No views yet.</div>");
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
    fb.setDoc(fb.doc(fb.db, "chats", id), { type: "direct", participants: [currentUser.uid, ownerUid], createdAt: fb.serverTimestamp(), lastMessage: "", lastMessageAt: fb.serverTimestamp() }, { merge: true }).then(function () {
      return sendToChat(id, "direct", text, {});
    }).then(function () {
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
    // like before — even after opening Messaging via Rishu5426 and
    // exiting the app, reopening shows the Dictionary again.
    switchView("dict");
    if (!firebaseConfigured()) $("setupBanner").classList.remove("hidden");

    $("navDictBtn").addEventListener("click", function () { switchView("dict"); });
    $("navMsgBtn").addEventListener("click", function () { switchView("msg"); });
    $("chatBackBtn").addEventListener("click", closeChat);
    $("msgBackBtn").addEventListener("click", function () { switchView("dict"); });
    // ?v=23: the account pill opens Settings full-screen; Find user
    // opens its own full-screen view; the ⋮ menu is a small dropdown.
    $("profileToggle").addEventListener("click", function () { openSettingsView(); });
    $("findUserIconBtn").addEventListener("click", function () { openFindView(); });
    $("msgMenuBtn").addEventListener("click", function (e) {
      e.stopPropagation();
      var m = $("msgMenu");
      if (!m.classList.contains("hidden")) { closeMsgMenu(); return; }
      m.classList.remove("hidden");
      $("msgMenuBtn").setAttribute("aria-expanded", "true");
    });
    $("msgMenuNewBtn").addEventListener("click", function () { closeMsgMenu(); openFindView(); });
    $("msgMenuSavedBtn").addEventListener("click", function () { closeMsgMenu(); openSavedView(); });
    document.addEventListener("click", function (e) {
      var m = $("msgMenu");
      if (!m || m.classList.contains("hidden")) return;
      if (e.target.closest && (e.target.closest("#msgMenu") || e.target.closest("#msgMenuBtn"))) return;
      closeMsgMenu();
    });
    $("settingsBackBtn").addEventListener("click", closeSettingsView);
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
    Array.prototype.forEach.call(document.querySelectorAll(".theme-btn"), function (b) {
      b.addEventListener("click", function () { applyTheme(b.getAttribute("data-theme")); });
    });
    applyTheme(savedTheme());
    $("findUserInput").addEventListener("input", renderFindResults);
    $("saveUsernameBtn").addEventListener("click", function () {
      claimUsername($("usernameInput").value, $("usernameMsg"));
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
      // "Rishu5426" in the Dictionary opens the 2nd interface
      // (Messaging). Any other word or number stays in the Dictionary
      // and shows its result normally.
      if (q.toLowerCase() === "rishu5426") {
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
    $("signupBtn").addEventListener("click", function () { if (fb) authAction("signup"); });
    $("logoutBtn").addEventListener("click", function () { if (fb) fb.signOutFn(fb.auth); });
    $("saveNameBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      var name = $("editNameInput").value.trim();
      if (!name) return;
      fb.updateProfile(currentUser, { displayName: name }).then(function () {
        return fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { displayName: name }, { merge: true });
      }).then(function () {
        $("profileMsg").textContent = "Name updated.";
        $("profileName").textContent = name;
        $("headerUserName").textContent = name;
        $("headerAvatar").textContent = initialOf(name);
      });
    });
    $("notifBtn").addEventListener("click", function () {
      if (typeof Notification === "undefined") { $("profileMsg").textContent = "Notifications are not supported in this browser."; return; }
      Notification.requestPermission().then(function (p) {
        $("profileMsg").textContent = p === "granted" ? "Notifications enabled." : "Notifications: " + p;
      });
    });
    $("sendMsgBtn").addEventListener("click", function () {
      var t = $("chatInput").value.trim();
      if (!t) return;
      sendMessage(t); $("chatInput").value = "";
      $("emojiPanel").classList.add("hidden");
    });
    $("chatInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var t = $("chatInput").value.trim(); if (t) { sendMessage(t); $("chatInput").value = ""; $("emojiPanel").classList.add("hidden"); } }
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
    // Sheet buttons.
    $("msgSheetReacts").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-emoji]") : null;
      if (!b || !sheetMsgId) return;
      var id = sheetMsgId;
      closeMsgSheet();
      doReact(id, b.getAttribute("data-emoji"));
    });
    $("msgSheetReply").addEventListener("click", function () {
      var item = sheetItem(sheetMsgId);
      var id = sheetMsgId;
      closeMsgSheet();
      if (item) { replyTo = { id: id, text: item.data.text || "", senderName: item.data.senderName || "" }; showReplyBar(); $("chatInput").focus(); }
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
    $("confirmDelete").addEventListener("click", function () {
      var cb = confirmCallback;
      closeConfirm();
      if (cb) cb();
    });
    $("confirmCancel").addEventListener("click", closeConfirm);
    $("confirmBackdrop").addEventListener("click", closeConfirm);
    // Chat-row sheet: pin / archive / mute / block.
    $("chatSheetPin").addEventListener("click", function () { if (sheetChat) { toggleProfileList("pinnedChats", sheetChat.id); renderChatList(); } closeChatSheet(); });
    $("chatSheetArchive").addEventListener("click", function () { if (sheetChat) { toggleProfileList("archivedChats", sheetChat.id); renderChatList(); } closeChatSheet(); });
    $("chatSheetMute").addEventListener("click", function () { if (sheetChat) { toggleProfileList("mutedChats", sheetChat.id); renderChatList(); } closeChatSheet(); });
    $("chatSheetBlock").addEventListener("click", function () { if (sheetChat) doBlockUser(sheetChat.otherUid); closeChatSheet(); });
    $("chatSheetCancel").addEventListener("click", closeChatSheet);
    $("chatSheetBackdrop").addEventListener("click", closeChatSheet);
    // Forward sheet.
    $("forwardChatList").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-fwd-chat]") : null;
      if (b) doForwardToChat(b.getAttribute("data-fwd-chat"));
    });
    $("forwardUserBtn").addEventListener("click", forwardToUser);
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
    var EMOJIS = "😀 😁 😂 🤣 😊 😍 😘 😎 🥳 🙂 😉 😅 😇 🤔 😴 🤗 😢 😭 😡 👍 👎 🙏 👏 💪 ❤️ 💔 🔥 🎉 ✨ ⭐ 💯 🌹 ☕ 📚 ✏️ 🎓 🤝 👋 ✅ ❌".split(" ");
    $("emojiPanel").innerHTML = EMOJIS.map(function (e) {
      return '<button type="button" class="emoji">' + e + '</button>';
    }).join("");
    Array.prototype.forEach.call($("emojiPanel").querySelectorAll(".emoji"), function (b) {
      b.addEventListener("click", function () {
        var input = $("chatInput"), e = b.textContent;
        var start = input.selectionStart == null ? input.value.length : input.selectionStart;
        var end = input.selectionEnd == null ? input.value.length : input.selectionEnd;
        input.value = input.value.slice(0, start) + e + input.value.slice(end);
        var pos = start + e.length;
        input.focus();
        try { input.setSelectionRange(pos, pos); } catch (err) {}
      });
    });
    $("emojiBtn").addEventListener("click", function () {
      $("emojiPanel").classList.toggle("hidden");
    });

    /* ---------- v22 wiring ---------- */
    // Chat filter tabs.
    $("chatFilters").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-filter]") : null;
      if (!b) return;
      chatFilter = b.getAttribute("data-filter");
      Array.prototype.forEach.call($("chatFilters").querySelectorAll(".filter-btn"), function (x) { x.classList.toggle("active", x === b); });
      renderChatList();
    });
    // Chat header menu / pinned / wallpaper / export / report.
    $("chatMenuBtn").addEventListener("click", function () {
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
    });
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
    // Delegated clicks inside messages: reply-quote jump + translation hide.
    $("chatMessages").addEventListener("click", function (e) {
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
    // My Notes.
    $("noteAddBtn").addEventListener("click", function () {
      var t = $("noteInput").value.trim();
      if (!t || !fb || !currentUser) return;
      fb.addDoc(fb.collection(fb.db, "users", currentUser.uid, "notes"), { text: t, createdAt: fb.serverTimestamp(), updatedAt: fb.serverTimestamp() }).then(function () {
        trackFeature("noteCreated");
        $("noteInput").value = "";
      }).catch(function () { showToast("Could not save the note"); });
    });
    $("notesList").addEventListener("click", function (e) {
      var del = e.target && e.target.closest ? e.target.closest("[data-note-del]") : null;
      if (del) {
        if (fb && currentUser) fb.deleteDoc(fb.doc(fb.db, "users", currentUser.uid, "notes", del.getAttribute("data-note-del"))).catch(function () {});
        return;
      }
      var ed = e.target && e.target.closest ? e.target.closest("[data-note-edit]") : null;
      if (ed) {
        var li = ed.closest("li[data-note]");
        var note = null;
        myNotes.forEach(function (n) { if (n.id === ed.getAttribute("data-note-edit")) note = n; });
        if (!li || !note) return;
        li.innerHTML = '<input class="note-edit-input" type="text" value="' + esc(note.data.text || "") + '">' +
          '<span class="note-btns"><button type="button" class="btn small" data-note-save="' + esc(note.id) + '">Save</button>' +
          '<button type="button" class="btn small secondary" data-note-cancel="1">Cancel</button></span>';
        var input = li.querySelector(".note-edit-input");
        input.focus();
        try { input.setSelectionRange(input.value.length, input.value.length); } catch (err) {}
        return;
      }
      var save = e.target && e.target.closest ? e.target.closest("[data-note-save]") : null;
      if (save) {
        var li2 = save.closest("li[data-note]");
        var v = li2.querySelector(".note-edit-input").value.trim();
        if (!v) return;
        if (fb && currentUser) fb.updateDoc(fb.doc(fb.db, "users", currentUser.uid, "notes", save.getAttribute("data-note-save")), { text: v, updatedAt: fb.serverTimestamp() }).catch(function () {});
        return;
      }
      var cancel = e.target && e.target.closest ? e.target.closest("[data-note-cancel]") : null;
      if (cancel) renderNotesList();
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
    // Read receipts + online status toggles (?v=22, both default ON).
    $("readReceiptsOnBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { readReceipts: true }, { merge: true }).then(renderSettingsToggles);
    });
    $("readReceiptsOffBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { readReceipts: false }, { merge: true }).then(renderSettingsToggles);
    });
    $("onlineStatusOnBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { showOnlineStatus: true }, { merge: true }).then(renderSettingsToggles);
    });
    $("onlineStatusOffBtn").addEventListener("click", function () {
      if (!fb || !currentUser) return;
      fb.setDoc(fb.doc(fb.db, "users", currentUser.uid), { showOnlineStatus: false }, { merge: true }).then(renderSettingsToggles);
    });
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
    $("deleteAccountBtn").addEventListener("click", function () {
      var b = $("deleteAccountBtn");
      if (!b.hasAttribute("data-armed")) {
        b.setAttribute("data-armed", "1");
        b.textContent = "Sure? Delete my account";
        setTimeout(function () { b.removeAttribute("data-armed"); b.textContent = "Delete my account"; }, 3000);
        return;
      }
      b.removeAttribute("data-armed");
      b.textContent = "Delete my account";
      openConfirm("Delete your account?", "This deletes your profile, username, saved words and notes. Your messages stay visible to the other side.", "Delete", doDeleteAccount);
    });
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
    $("annSendBtn").addEventListener("click", function () {
      var t = $("annInput").value.trim();
      if (!t || !fb || !currentUser) return;
      fb.addDoc(fb.collection(fb.db, "announcements"), { text: t, createdAt: fb.serverTimestamp(), createdBy: currentUser.uid }).then(function () {
        $("annInput").value = "";
        $("annMsg").textContent = "Announcement sent.";
      }).catch(function () { $("annMsg").textContent = "Could not send — try again."; });
    });
    $("adminSearchInput").addEventListener("input", function () { adminSearchQ = $("adminSearchInput").value; renderAdminList(); });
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
    // Admin user detail (?v=22): close, message, and the Chats list.
    $("userDetailClose").addEventListener("click", closeUserDetail);
    $("userDetailMessageBtn").addEventListener("click", function () {
      var uid = $("userDetailCard").getAttribute("data-uid");
      var name = $("userDetailCard").getAttribute("data-name");
      if (!uid) return;
      closeUserDetail();
      openDirectChat(uid, name);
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
    $("storyViewerReplyBtn").addEventListener("click", replyToStory);
    $("storyViewerReplyInput").addEventListener("keydown", function (e) { if (e.key === "Enter") replyToStory(); });
    $("storyViewerMuteBtn").addEventListener("click", muteStoryOwner);
    $("storyViewerReportBtn").addEventListener("click", function () {
      if (!storyView) return;
      var item = storyView.stories[storyView.idx];
      if (!item) return;
      var u = usersByUid[storyView.ownerUid] || {};
      openReportSheet({ uid: storyView.ownerUid, name: u.displayName || u.email || "", storyId: item.id, msgText: (item.data.content || item.data.caption || "").slice(0, 120) });
    });
    $("storyViewerDeleteBtn").addEventListener("click", deleteCurrentStory);

    initMessaging();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

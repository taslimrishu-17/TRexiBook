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
  var ADMIN_EMAIL = "taslim.rishu@gmail.com"; // only this account sees the Admin Panel
  var lastSeenMsg = {};  // "direct:<id>" / "group:<id>" -> lastMessage (for unread badge)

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
      '<div><h4>Antonyms</h4>' + ant + '</div></div>';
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
    var html = '<div class="word-head"><span class="en">' + esc(entry.word || "") + '</span>' +
      '<span class="online-tag">Online dictionary</span>' +
      (meaning ? '<span class="pos">' + esc(meaning.partOfSpeech || "") + '</span>' : '') + '</div>';
    if (def && def.definition) html += '<p class="definition">' + esc(def.definition) + '</p>';
    if (def && def.example) html += '<p class="example">“' + esc(def.example) + '”</p>';
    html += '<div class="syn-ant"><div><h4>Synonyms</h4>' + synHtml + '</div>' +
      '<div><h4>Antonyms</h4>' + antHtml + '</div></div>';
    $("wordResult").innerHTML = html;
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
    if (!dict) { unreadCount = 0; updateBadge(); }
  }
  function updateBadge() {
    var b = $("navMsgBadge");
    b.textContent = String(unreadCount);
    b.classList.toggle("hidden", unreadCount <= 0);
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
        // firestore fns
        collection: fsMod.collection, doc: fsMod.doc, setDoc: fsMod.setDoc, getDoc: fsMod.getDoc,
        addDoc: fsMod.addDoc, updateDoc: fsMod.updateDoc, deleteDoc: fsMod.deleteDoc, query: fsMod.query, where: fsMod.where,
        orderBy: fsMod.orderBy, onSnapshot: fsMod.onSnapshot, serverTimestamp: fsMod.serverTimestamp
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
    try { return (Date.now() - u.lastSeen.toDate().getTime()) < 90000; } catch (e) { return false; }
  }
  function statusText(u) {
    if (isOnline(u)) return "Online";
    if (u && u.lastSeen && u.lastSeen.toDate) {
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
    $("usernameCurrent").textContent = name ? ("@" + name) : "No username yet — others can't find you without one.";
    $("usernameBanner").classList.toggle("hidden", !!name);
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
      $("authCard").classList.remove("hidden");
      $("msgMain").classList.add("hidden");
      $("bannedCard").classList.add("hidden");
      $("findUserIconBtn").classList.add("hidden");
      $("settingsIconBtn").classList.add("hidden");
      $("adminBtn").classList.add("hidden");
      $("headerUserName").textContent = "";
      $("headerAvatar").classList.add("hidden");
      return;
    }
    $("authCard").classList.add("hidden");
    $("msgMain").classList.remove("hidden");
    $("findUserIconBtn").classList.remove("hidden");
    $("settingsIconBtn").classList.remove("hidden");
    var name = user.displayName || user.email.split("@")[0];
    $("headerUserName").textContent = name;
    $("headerAvatar").textContent = initialOf(name);
    $("headerAvatar").classList.remove("hidden");
    $("profileAvatar").textContent = initialOf(name);
    $("profileName").textContent = name;
    $("profileEmail").textContent = user.email;
    $("adminBtn").classList.toggle("hidden", user.email !== ADMIN_EMAIL);
    updateUsernameUI();
    startPresence();
    saveFcmToken();
    loadUsers(); loadChatsAndGroups();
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
        usersByUid[u.uid] = u;
      });
      updateUsernameUI();
      renderAdminList();
      renderFindResults();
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
        '<span class="avatar-wrap"><span class="list-avatar">' + esc(initialOf(u.displayName || u.email)) + '</span>' + presenceDot(u) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(u.displayName || u.email) + '</span>' +
        '<span class="chat-preview">' + esc(status) + handle + tag + '</span></span></button></li>';
    }
    var rows = admin ? findRow(admin, true) : "";
    if (!q) {
      list.innerHTML = rows;
      empty.classList.add("hidden");
    } else {
      var matches = Object.keys(usersByUid).map(function (uid) { return usersByUid[uid]; }).filter(function (u) {
        return u.uid !== currentUser.uid && (!admin || u.uid !== admin.uid) && u.banned !== true && u.username && u.username.toLowerCase().indexOf(q) !== -1;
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
     user to read profiles). Messages are NOT shown here — chats stay
     private; a row tap just opens a 1:1 chat like the People list. */
  function renderAdminList() {
    if (!currentUser || currentUser.email !== ADMIN_EMAIL) return;
    var all = Object.keys(usersByUid).map(function (uid) { return usersByUid[uid]; });
    all.sort(function (a, b) {
      var ta = (a.createdAt && a.createdAt.toDate) ? a.createdAt.toDate().getTime() : 0;
      var tb = (b.createdAt && b.createdAt.toDate) ? b.createdAt.toDate().getTime() : 0;
      return ta - tb;
    });
    $("adminCount").textContent = "Total users: " + all.length;
    $("adminUserList").innerHTML = all.map(function (u) {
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
        '<span class="avatar-wrap"><span class="list-avatar">' + esc(initialOf(u.displayName || u.email)) + '</span>' + presenceDot(u) + '</span>' +
        '<span class="chat-text"><span class="chat-name">' + esc(u.displayName || u.email) + you + (banned ? ' <span style="color:var(--danger)">· Banned</span>' : '') + '</span>' +
        '<span class="chat-preview">' + esc(u.email) + (u.username ? ' · @' + esc(u.username) : '') + ' · ' + esc(status) + '</span>' +
        '<span class="chat-preview">Joined ' + esc(joined || "—") + '</span></span></button>';
      if (!isSelf) {
        row += '<button type="button" class="btn small ' + (banned ? "secondary" : "danger") + ' admin-ban-btn" data-uid="' + esc(u.uid) + '" data-banned="' + (banned ? "1" : "0") + '">' + (banned ? "Unban" : "Ban") + "</button>";
      }
      return row + "</li>";
    }).join("");
    Array.prototype.forEach.call($("adminUserList").querySelectorAll(".chat-item"), function (b) {
      b.addEventListener("click", function () { openDirectChat(b.getAttribute("data-uid"), b.getAttribute("data-name")); });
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
    var render = function (chats, groups) {
      var html = "";
      // Unread badge: a chat's lastMessage changed since we last saw it
      // and that chat is not the one open right now -> count it unread
      // and fire a browser notification (if permitted and tab hidden).
      function noteChange(kind, id, title, last) {
        var key = kind + ":" + id;
        if (lastSeenMsg[key] !== undefined && lastSeenMsg[key] !== last &&
            (!activeChat || activeChat.id !== id)) {
          unreadCount++;
          notifyIfHidden("TRexiBook — New message", randomWordMeaning());
        }
        lastSeenMsg[key] = last;
      }
      chats.forEach(function (c) {
        var otherUid = (c.participants || []).filter(function (p) { return p !== currentUser.uid; })[0] || "";
        var other = (usersByUid[otherUid] && usersByUid[otherUid].displayName) || otherUid;
        noteChange("direct", c.id, other, c.lastMessage || "");
        html += '<li><button type="button" class="chat-item" data-kind="direct" data-id="' + esc(c.id) + '" data-uid="' + esc(otherUid) + '" data-title="' + esc(other) + '">' +
          '<span class="avatar-wrap"><span class="list-avatar">' + esc(initialOf(other)) + '</span>' + presenceDot(usersByUid[otherUid]) + '</span>' +
          '<span class="chat-text"><span class="chat-name">' + esc(other) + '</span>' +
          '<span class="chat-preview">' + esc(c.lastMessage || "Personal chat") + '</span></span></button></li>';
      });
      updateBadge();
      $("chatList").innerHTML = html || '<li class="muted">No chats yet.</li>';
      Array.prototype.forEach.call($("chatList").querySelectorAll("button"), function (b) {
        b.addEventListener("click", function () {
          var kind = b.getAttribute("data-kind");
          openChat({ kind: kind, id: b.getAttribute("data-id"), title: b.getAttribute("data-title"),
            otherUid: b.getAttribute("data-uid") || null,
            membersCount: parseInt(b.getAttribute("data-members") || "0", 10) || 0,
            path: (kind === "group" ? "groups/" : "chats/") + b.getAttribute("data-id") + "/messages" });
        });
      });
    };
    var chats = [], groups = [];
    unsubChats = fb.onSnapshot(
      fb.query(fb.collection(fb.db, "chats"), fb.where("participants", "array-contains", currentUser.uid)),
      function (snap) { chats = []; snap.forEach(function (d) { var c = d.data(); c.id = d.id; chats.push(c); }); render(chats, groups); });
    unsubGroups = fb.onSnapshot(
      fb.query(fb.collection(fb.db, "groups"), fb.where("members", "array-contains", currentUser.uid)),
      function (snap) { groups = []; snap.forEach(function (d) { var g = d.data(); g.id = d.id; groups.push(g); }); render(chats, groups); });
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
      return item.id + "|" + (m.text || "") + "|" + (m.edited ? 1 : 0) + "|" + Object.keys(reacts).length + "|" + (isRead(m) ? 1 : 0);
    }).join(";");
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
      else body = esc(m.text || "");
      var read = isRead(m);
      var tick = own ? '<span class="tick' + (read ? " read" : "") + '" title="' + (read ? "Read" : "Sent") + '">' + (read ? "✓✓" : "✓") + '</span>' : "";
      var edited = m.edited ? ' <span class="edited">(edited)</span>' : "";
      var reacts = m.reactions || {};
      var groups = {};
      Object.keys(reacts).forEach(function (uid) { var e = reacts[uid]; if (e) groups[e] = (groups[e] || 0) + 1; });
      var chips = Object.keys(groups).map(function (e) {
        return '<span class="react-chip' + (reacts[currentUser.uid] === e ? " mine" : "") + '">' + esc(e) + " " + groups[e] + "</span>";
      }).join("");
      var reactHtml = chips ? '<div class="react-row">' + chips + "</div>" : "";
      var isNew = !renderedIds[id];
      html += '<li class="' + (own ? "msg-own" : "") + (isNew ? " msg-new" : "") + '" data-id="' + id + '">' +
        '<div class="msg-meta"><span>' + esc(m.senderName || "") + "</span><span>" + esc(time) + "</span>" + edited + tick + "</div>" +
        '<p class="msg-text">' + body + "</p>" + reactHtml + "</li>";
    });
    el.innerHTML = html || '<li class="muted">No messages yet. Say hello!</li>';
    chatMsgs.forEach(function (item) { renderedIds[item.id] = 1; });
    renderedCount = chatMsgs.length;
    if (nearBottom || grew) el.scrollTop = el.scrollHeight;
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
    $("msgSheetBackdrop").classList.remove("hidden");
    $("msgSheet").classList.remove("hidden");
  }
  function closeMsgSheet() {
    sheetMsgId = null;
    $("msgSheetBackdrop").classList.add("hidden");
    $("msgSheet").classList.add("hidden");
  }
  function openDeleteConfirm() {
    confirmMsgId = sheetMsgId;
    closeMsgSheet();
    $("confirmBackdrop").classList.remove("hidden");
    $("confirmBox").classList.remove("hidden");
  }
  function closeDeleteConfirm() {
    confirmMsgId = null;
    $("confirmBackdrop").classList.add("hidden");
    $("confirmBox").classList.add("hidden");
  }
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
      fb.updateDoc(msgRef(id), { text: v, edited: true, editedAt: fb.serverTimestamp() })
        .then(function () { renderMessages(); }).catch(function () {});
    });
    p.querySelector("[data-edit-cancel]").addEventListener("click", function () { renderMessages(); });
  }

  function openChat(chat) {
    activeChat = chat;
    document.body.classList.add("chat-open"); // full-screen chat
    $("chatCard").classList.remove("hidden");
    $("chatTitle").textContent = chat.title;
    $("chatHint").classList.add("hidden");
    $("composer").classList.remove("hidden");
    unreadCount = 0; updateBadge();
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
    document.body.classList.remove("chat-open");
    $("chatCard").classList.add("hidden");
    if (unsubMessages) { unsubMessages(); unsubMessages = null; }
    if (unsubPresence) { unsubPresence(); unsubPresence = null; }
    if (unsubChatDoc) { unsubChatDoc(); unsubChatDoc = null; }
    if (typingTimer) { clearTimeout(typingTimer); typingTimer = null; }
    activeChat = null;
    chatMsgs = []; chatSeenBy = {}; chatTyping = {}; presenceUser = null; renderedCount = 0;
    renderedSig = ""; renderedIds = {};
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
    if ($("msgSheet") && !$("msgSheet").classList.contains("hidden")) { closeMsgSheet(); return true; }
    if ($("confirmBox") && !$("confirmBox").classList.contains("hidden")) { $("confirmBox").classList.add("hidden"); return true; }
    if (document.body.classList.contains("chat-open")) { closeChat(); return true; }
    if ($("settingsCard") && !$("settingsCard").classList.contains("hidden")) { $("settingsCard").classList.add("hidden"); return true; }
    if ($("findUserCard") && !$("findUserCard").classList.contains("hidden")) { $("findUserCard").classList.add("hidden"); return true; }
    if ($("adminCard") && !$("adminCard").classList.contains("hidden")) { $("adminCard").classList.add("hidden"); return true; }
    if (!$("msgView").classList.contains("hidden")) { switchView("dict"); return true; }
    return false;
  };

  function sendMessage(text, extra) {
    if (!activeChat || !currentUser) return;
    var data = {
      senderId: currentUser.uid, senderName: currentUser.displayName || currentUser.email,
      text: text || "", type: (extra && extra.type) || "text",
      fileURL: (extra && extra.fileURL) || "", fileName: (extra && extra.fileName) || "",
      createdAt: fb.serverTimestamp()
    };
    fb.addDoc(fb.collection(fb.db, activeChat.path.split("/")[0], activeChat.id, "messages"), data).then(function () {
      clearTyping();
      var parent = fb.doc(fb.db, activeChat.path.split("/")[0], activeChat.id);
      return fb.updateDoc(parent, { lastMessage: text || ("[" + data.type + "]"), lastMessageAt: fb.serverTimestamp() });
    }).catch(function () {});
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
    $("profileToggle").addEventListener("click", function () {
      var open = $("profileBox").classList.toggle("expanded");
      $("profileToggle").setAttribute("aria-expanded", open ? "true" : "false");
    });
    $("findUserIconBtn").addEventListener("click", function () {
      var wasOpen = !$("findUserCard").classList.contains("hidden");
      $("findUserCard").classList.toggle("hidden", wasOpen);
      $("findUserIconBtn").setAttribute("aria-expanded", wasOpen ? "false" : "true");
      if (!wasOpen) { renderFindResults(); $("findUserInput").focus(); $("settingsCard").classList.add("hidden"); $("settingsIconBtn").setAttribute("aria-expanded", "false"); }
    });
    $("settingsIconBtn").addEventListener("click", function () {
      var wasOpen = !$("settingsCard").classList.contains("hidden");
      $("settingsCard").classList.toggle("hidden", wasOpen);
      $("settingsIconBtn").setAttribute("aria-expanded", wasOpen ? "false" : "true");
      if (!wasOpen) { $("findUserCard").classList.add("hidden"); $("findUserIconBtn").setAttribute("aria-expanded", "false"); }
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
    $("adminBtn").addEventListener("click", function () {
      var wasOpen = !$("adminCard").classList.contains("hidden");
      $("adminCard").classList.toggle("hidden", wasOpen);
      $("adminBtn").setAttribute("aria-expanded", wasOpen ? "false" : "true");
      if (!wasOpen) renderAdminList();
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
    // Sheet buttons.
    $("msgSheetReacts").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-emoji]") : null;
      if (!b || !sheetMsgId) return;
      var id = sheetMsgId;
      closeMsgSheet();
      doReact(id, b.getAttribute("data-emoji"));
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
      var id = confirmMsgId;
      closeDeleteConfirm();
      if (id) doDelete(id);
    });
    $("confirmCancel").addEventListener("click", closeDeleteConfirm);
    $("confirmBackdrop").addEventListener("click", closeDeleteConfirm);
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

    initMessaging();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

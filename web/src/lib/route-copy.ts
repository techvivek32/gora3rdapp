/**
 * Hand-written editorial for the routes worth ranking for.
 *
 * Every one of the 77,006 route pages carries real figures — measured road
 * distance, drive time, toll, a fare per car class. That is enough to be a
 * truthful page, and not enough to be the best page. For a query like "delhi
 * to jaipur cab" there are established sites with years of authority; the only
 * thing that beats them on a new domain is saying something they do not say.
 *
 * So the routes below get a paragraph a person wrote about that particular
 * road: which towns it goes through, what makes it slow, when to leave, what
 * is worth stopping for. A visitor gets something useful and a crawler gets a
 * page that is not a template with two names swapped.
 *
 * Three rules were followed writing this, and they matter if you add more:
 *
 *  1. **Each direction is written separately.** `/cabs/delhi-to-jaipur` and
 *     `/cabs/jaipur-to-delhi` are two pages. Giving them the same prose would
 *     make them *more* duplicate, not less — which is the opposite of why this
 *     file exists. The road is the same; what a traveller needs to know going
 *     each way is not.
 *
 *  2. **No distance or duration is stated as a flat number.** The page already
 *     shows both, measured live. Prose that says "five hours" beside a box
 *     that says "4h 30m" reads as careless. Where time is discussed it is
 *     discussed as a range with the reason for the range, which is the useful
 *     part anyway.
 *
 *  3. **A highway is named only where sources agree.** NH-48 (Delhi → Jaipur →
 *     Ajmer → Chittorgarh → Udaipur → Ahmedabad → Mumbai), the Mumbai–Pune
 *     Expressway, the Delhi–Mumbai Expressway and the Ahmedabad–Vadodara
 *     Expressway are all solid. For Jaipur–Jodhpur, Jodhpur–Udaipur and
 *     Jaipur–Kota the published route numbers disagree with each other, so
 *     those entries name the towns instead — which is what a passenger
 *     actually recognises.
 *
 * Adding a route: write both directions, keep `lede` to one or two sentences,
 * two or three `road` paragraphs, and two or three `faqs` that a generic page
 * could not answer. Routes with no entry here render exactly as before.
 *
 * Destination routes are in here too, at the bottom — Ahmedabad to Somnath,
 * Mumbai to Shirdi, Vadodara to Kevadia and the rest. They get the same
 * treatment for a different reason: a route between two cities competes with
 * other cab sites, while a route to a temple competes with travel blogs that
 * cannot quote a fare and operator sites that cannot describe the road. Saying
 * both on one page is the opening. The place itself is described once, in
 * `src/lib/destinations.ts`, and shown on every route into it; what goes here
 * is only the road.
 */

export interface RouteTip {
  title: string;
  body: string;
}

export interface RouteStop {
  name: string;
  note: string;
}

export interface RouteQa {
  q: string;
  a: string;
}

export interface RouteCopy {
  /** Replaces the generic paragraph under the h1. One or two sentences. */
  lede: string;
  /** Swapped into the meta description in place of the templated middle. */
  metaHook?: string;
  /** The road itself. Two or three paragraphs. */
  road: string[];
  /** Practical advice, specific to this direction of travel. */
  tips: RouteTip[];
  /** Worth stopping for, in the order they come up. */
  stops?: RouteStop[];
  /** Shown above the generic questions, and added to the FAQPage schema. */
  faqs?: RouteQa[];
}

const COPY: Record<string, RouteCopy> = {
  // ─────────────────────────── Delhi ↔ Jaipur ───────────────────────────
  'delhi-to-jaipur': {
    lede:
      'There are two roads from Delhi to Jaipur now, and which one your driver takes changes the ' +
      'journey by more than an hour. Both are priced the same per kilometre — only the toll differs.',
    metaHook:
      'NH-48 through Behror, or the Delhi–Mumbai Expressway and the Bandikui link. Leave before 7am to miss Gurugram.',
    road: [
      'The road almost everyone knows is NH-48: out through Gurugram and Manesar, past Dharuhera ' +
        'and Rewari, then Behror, Shahpura and Chandwaji before Jaipur. It is a wide, fast ' +
        'six-lane highway with a dhaba every few kilometres, and Behror is where most cars stop ' +
        'for parathas whether anyone planned to or not.',
      'Its weakness is the first forty kilometres. Gurugram to Manesar on a weekday morning can ' +
        'swallow as much time as the next hundred and fifty, which is why the same car and the ' +
        'same driver can clear this trip in a little over four hours on an empty road and take ' +
        'closer to six and a half in the wrong traffic, with nothing changed but the departure ' +
        'time.',
      'The alternative is the Delhi–Mumbai Expressway, joined near Sohna, and then the ' +
        'Bandikui–Jaipur link that opened at the start of 2026 and runs into the city without the ' +
        'old detour through Dausa. It is access-controlled, built for 120 kmph, and considerably ' +
        'quicker — but the toll is higher and there is far less on the way, so it suits an early ' +
        'start or a flight to catch better than a family trip with children who want a break.',
    ],
    tips: [
      {
        title: 'Leave before 7am, or after 11am',
        body:
          'Gurugram\'s morning peak is the single biggest variable on this route. An hour earlier ' +
          'at the start can save closer to two by the end.',
      },
      {
        title: 'Decide the road when you book',
        body:
          'Tell the driver if you want the expressway. The per-kilometre rate does not change, ' +
          'but the toll does, and on the Best Price fare you pay it as you pass each plaza.',
      },
      {
        title: 'Arriving as a tourist? Come in via Amer',
        body:
          'Amer Fort and Jal Mahal both sit on the northern approach, so asking the driver to ' +
          'enter that way costs nothing and saves a trip back out the next morning.',
      },
    ],
    stops: [
      { name: 'Neemrana', note: 'Fifteenth-century fort-palace and a deep step-well, just off the highway' },
      { name: 'Behror', note: 'The traditional halfway halt — dhabas on both carriageways' },
      { name: 'Shahpura', note: 'Last clean stop before the Jaipur ring road' },
    ],
    faqs: [
      {
        q: 'How long does a Delhi to Jaipur cab take?',
        a:
          'A clear run on NH-48 is a little over four hours; a bad one is closer to six and a ' +
          'half, and the difference is almost entirely the traffic out of Gurugram. The ' +
          'Delhi–Mumbai Expressway with the Bandikui link is quicker again. Leaving before 7am is ' +
          'worth more than any other decision you can make about this trip.',
      },
      {
        q: 'Can the driver take the Delhi–Mumbai Expressway instead of NH-48?',
        a:
          'Yes — mention it when you book. The fare is charged per kilometre either way, so the ' +
          'expressway mainly changes the toll, which is higher. It is the better choice if you ' +
          'have a train or flight at the other end.',
      },
      {
        q: 'Is a one way Delhi to Jaipur drop cheaper than a round trip?',
        a:
          'Yes. A one way booking is charged only for the distance you actually travel, with no ' +
          'return leg added. If you need the car in Jaipur for sightseeing, a round trip or a ' +
          'local package usually works out better than two one way trips.',
      },
    ],
  },

  'jaipur-to-delhi': {
    lede:
      'The drive out of Jaipur is the easy part. On this direction it is the last hour — the run ' +
      'into Gurugram and Delhi — that decides whether you arrive relaxed or late.',
    metaHook:
      'Easy road as far as Behror, then Gurugram. Budget an extra hour if you have a flight at IGI.',
    road: [
      'Jaipur clears quickly: the ring road, then Chandwaji and Shahpura, and you are on open ' +
        'NH-48 within half an hour. Behror arrives at roughly the halfway mark and is the natural ' +
        'place to stop, after which the highway stays fast through Rewari and Dharuhera.',
      'Then comes Gurugram. From the Kherki Daula plaza inwards this stops being a highway and ' +
        'becomes city traffic, and in the evening peak that last stretch can take as long as the ' +
        'two hours before it. Anyone connecting to a flight should treat the Jaipur-to-Behror ' +
        'half as predictable and the Behror-to-Delhi half as anything but.',
      'The Bandikui link and the Delhi–Mumbai Expressway are the way around it, coming in through ' +
        'Sohna rather than Manesar. It is the better road if your destination is south or east ' +
        'Delhi, Noida or Faridabad; for Dwarka or the airport the advantage is smaller.',
    ],
    tips: [
      {
        title: 'For a flight at IGI, add ninety minutes',
        body:
          'Not because the highway is slow but because Gurugram is unpredictable. Leaving Jaipur ' +
          'at dawn for an afternoon flight is the standard advice from drivers who do this run ' +
          'weekly.',
      },
      {
        title: 'A late-night departure is the fastest trip of the day',
        body:
          'After 10pm the Gurugram stretch behaves like the rest of the highway. Several of our ' +
          'regular Delhi drops leave Jaipur after dinner for exactly that reason.',
      },
      {
        title: 'Say which part of Delhi',
        body:
          'Delhi is big enough that the destination changes the best route. Tell the driver the ' +
          'area when you book, not when you arrive.',
      },
    ],
    stops: [
      { name: 'Behror', note: 'Halfway, and the last unhurried meal before the traffic' },
      { name: 'Neemrana', note: 'Worth an hour if you are not racing a flight' },
    ],
    faqs: [
      {
        q: 'What time should I leave Jaipur for a flight from Delhi airport?',
        a:
          'Take the driving time shown above, add a clear hour for Gurugram — more in the evening ' +
          'peak — and then the usual airport buffer. For an afternoon flight, leaving Jaipur by ' +
          '6am is comfortable; for a morning flight, travelling the night before is the safer ' +
          'plan.',
      },
      {
        q: 'Will the cab drop me inside Delhi airport?',
        a:
          'Yes, at the departure kerb of the terminal you name. Tell us the terminal when you ' +
          'book so the driver takes the correct approach road — T1 and T3 are not close together.',
      },
      {
        q: 'Is a one way Jaipur to Delhi taxi available?',
        a:
          'Yes, and it is charged for the distance travelled only. This is one of our most common ' +
          'one way drops, so a car is usually available at short notice in both directions.',
      },
    ],
  },

  // ─────────────────────────── Jaipur ↔ Jodhpur ──────────────────────────
  'jaipur-to-jodhpur': {
    lede:
      'Jaipur to Jodhpur is the drive where Rajasthan changes character: you leave green ' +
      'farmland behind at Ajmer and arrive in the desert, on a road good enough to do it in a day.',
    metaHook:
      'Through Kishangarh, Ajmer, Beawar and Pali. Ajmer Sharif and Pushkar are a short detour on the way.',
    road: [
      'The first half runs on NH-48 — Jaipur to Kishangarh, where the marble yards line the ' +
        'highway for kilometres, then the Ajmer bypass and on to Beawar. This part is fast, ' +
        'four-laned and busy with trucks.',
      'Beawar is where the Jodhpur and Udaipur roads part company. Turning west, the land flattens ' +
        'and dries with every hour: scrub replaces fields, the villages get further apart, and by ' +
        'Pali — a textile town with its own dyeing industry — you are properly in Marwar. The last ' +
        'stretch into Jodhpur is as straight and empty as any road in this list.',
      'Because the interesting part of this trip is in the middle rather than at the end, it is ' +
        'the one route here that a lot of people deliberately stretch into a full day instead of ' +
        'a transfer.',
    ],
    tips: [
      {
        title: 'Ajmer and Pushkar are ten minutes apart, and both are on the way',
        body:
          'The Ajmer Sharif dargah is a short detour off the bypass and Pushkar is a short drive ' +
          'beyond it. Adding both turns the transfer into a day out; tell the driver before you ' +
          'leave Jaipur so the timing works.',
      },
      {
        title: 'Reach Jodhpur before sunset the first time',
        body:
          'The old city inside the Sardar Market gates is narrow and hard to navigate after dark ' +
          'with luggage. Arriving in daylight makes finding a haveli far less stressful.',
      },
      {
        title: 'Carry water for the western half',
        body:
          'Past Beawar the good stops thin out considerably, and in summer this is genuinely hot ' +
          'country.',
      },
    ],
    stops: [
      { name: 'Kishangarh', note: 'India\'s marble capital — the yards are right on the highway' },
      { name: 'Ajmer', note: 'Ajmer Sharif dargah, a short detour from the bypass' },
      { name: 'Pushkar', note: 'The lake and the Brahma temple, a little beyond Ajmer' },
      { name: 'Pali', note: 'Last town of any size before Jodhpur' },
    ],
    faqs: [
      {
        q: 'Can I stop at Ajmer and Pushkar on the way to Jodhpur?',
        a:
          'Yes — both sit close to the route near its midpoint, and it is a common request. ' +
          'Mention it when you book: the fare is charged on the distance actually driven, so the ' +
          'detour is added to the trip rather than charged as a separate booking.',
      },
      {
        q: 'Is the Jaipur to Jodhpur road good?',
        a:
          'Yes. It is four-lane highway for most of the way, through Kishangarh, Ajmer, Beawar and ' +
          'Pali, and the final run into Jodhpur is straight and lightly trafficked. No part of it ' +
          'needs an SUV.',
      },
      {
        q: 'Is it better to book a one way drop or keep the car in Jodhpur?',
        a:
          'If you are only transferring, take the one way drop — you pay for your distance and ' +
          'nothing more. If you plan to see Mehrangarh, Jaswant Thada and the step-well over the ' +
          'next two days, keeping the same car on a local package is usually cheaper than booking ' +
          'separately each day.',
      },
    ],
  },

  'jodhpur-to-jaipur': {
    lede:
      'Leaving Jodhpur you get the emptiest road of any route we run — and the traffic only ' +
      'really starts once Jaipur is already in sight.',
    metaHook:
      'Open desert road to Pali and Beawar, then NH-48 through Ajmer and Kishangarh into Jaipur.',
    road: [
      'The first two hours, Jodhpur through Pali, are the quietest driving on this page: straight, ' +
        'flat and largely yours. It is the stretch where an early start pays off most, because ' +
        'leaving at six means covering a third of the trip before the trucks wake up.',
      'At Beawar you join NH-48 and the character changes — four lanes, heavy freight, and the ' +
        'Ajmer bypass. From there it is a steady run through Kishangarh and its marble yards to ' +
        'the Jaipur ring road, where the only real congestion of the day happens.',
      'Going this direction the detours come at the two-thirds mark rather than halfway, so ' +
        'Pushkar or Ajmer Sharif work better as a late-morning stop than a lunch one.',
    ],
    tips: [
      {
        title: 'Leave Jodhpur early and you will not queue anywhere',
        body:
          'A 6am departure usually reaches Ajmer before the highway fills up, which makes the ' +
          'whole trip about an hour faster than a 9am one.',
      },
      {
        title: 'Flying out of Jaipur? Allow for the ring road',
        body:
          'The airport is on the far side of the city from this approach. The highway part of the ' +
          'trip is predictable; the last twenty kilometres are not.',
      },
      {
        title: 'Pushkar fits better on the way back',
        body:
          'Coming from Jodhpur you reach Ajmer with most of the drive behind you, so a stop there ' +
          'does not cost you an evening arrival in Jaipur.',
      },
    ],
    stops: [
      { name: 'Pali', note: 'First proper halt out of Jodhpur' },
      { name: 'Beawar', note: 'Where the road meets NH-48' },
      { name: 'Ajmer', note: 'Dargah and, beyond it, Pushkar' },
      { name: 'Kishangarh', note: 'Marble yards, and a good last tea stop' },
    ],
    faqs: [
      {
        q: 'How early should I leave Jodhpur for Jaipur?',
        a:
          'Between 6am and 7am if you can. The Jodhpur–Pali–Beawar half is empty at that hour, and ' +
          'you reach the busy NH-48 section and the Jaipur ring road before either gets difficult.',
      },
      {
        q: 'Can the driver drop me at Jaipur airport?',
        a:
          'Yes. Say so when you book — the airport sits on the opposite side of the city from where ' +
          'this road arrives, and the driver will take the ring road rather than go through the ' +
          'centre.',
      },
    ],
  },

  // ────────────────────────── Jodhpur ↔ Udaipur ──────────────────────────
  'jodhpur-to-udaipur': {
    lede:
      'This is the prettiest short drive in Rajasthan: desert at one end, the Aravalli hills at ' +
      'the other, and the Ranakpur temples almost exactly in the middle.',
    metaHook:
      'Desert to the Aravallis via Pali, with Ranakpur and Kumbhalgarh close enough to add to the trip.',
    road: [
      'Out of Jodhpur the road is flat and fast as far as Pali. After that the horizon stops being ' +
        'empty — the Aravallis come up ahead, the road begins to bend, and the last part of the ' +
        'drive climbs and falls through hills near Gogunda before dropping into the Udaipur valley.',
      'The reason this route gets booked as a day rather than a transfer is Ranakpur. The ' +
        'fifteenth-century Jain temple there, cut from white marble with a famously unrepeated ' +
        'forest of carved pillars, sits close to the road and is open to visitors for most of the ' +
        'day. Kumbhalgarh fort, with its wall running for kilometres along a ridge, is a further ' +
        'detour and turns the trip into a long but very good day.',
      'The hill section is a proper two-lane road rather than a highway. It is in reasonable shape ' +
        'and perfectly comfortable in a sedan, but it is not a stretch to be rushing after dark.',
    ],
    tips: [
      {
        title: 'Leave by 8am if you want Ranakpur',
        body:
          'The temple restricts visiting hours for non-worshippers to the middle of the day. An ' +
          'early start gets you there with time to look properly rather than a token ten minutes.',
      },
      {
        title: 'Finish the hills in daylight',
        body:
          'The Gogunda stretch is winding and lightly lit. Planning to arrive in Udaipur before ' +
          'dusk is simply more pleasant, and safer.',
      },
      {
        title: 'Kumbhalgarh needs its own three hours',
        body:
          'It is worth it, but do not try to add both Ranakpur and Kumbhalgarh to an afternoon ' +
          'departure — that becomes a night arrival on hill roads.',
      },
    ],
    stops: [
      { name: 'Pali', note: 'Last flat-country town; textile mills and a good breakfast halt' },
      { name: 'Ranakpur', note: 'The marble Jain temple — the highlight of this road' },
      { name: 'Kumbhalgarh', note: 'Hill fort with an immense perimeter wall, a longer detour' },
      { name: 'Gogunda', note: 'Where the hills begin in earnest' },
    ],
    faqs: [
      {
        q: 'Can I visit Ranakpur and Kumbhalgarh on the way from Jodhpur to Udaipur?',
        a:
          'Yes, and it is the most common reason people book this route as a full day. Both are ' +
          'close to the road. Tell us when you book so the car is held for the day rather than ' +
          'treated as a straight drop — the fare is charged on the distance actually driven.',
      },
      {
        q: 'Is the Jodhpur to Udaipur road hilly?',
        a:
          'The last part is. From Pali onwards the Aravallis take over and the road winds through ' +
          'them before descending into Udaipur. A hatchback or sedan handles it comfortably; it is ' +
          'just not a road to hurry on at night.',
      },
      {
        q: 'Which is better, the direct road or the Ranakpur route?',
        a:
          'If you only want to get there, take the direct run and arrive in good time. If the ' +
          'drive is part of the holiday, go via Ranakpur — the extra distance buys you one of the ' +
          'finest temples in India and a far more interesting afternoon.',
      },
    ],
  },

  'udaipur-to-jodhpur': {
    lede:
      'Going this way the scenery is front-loaded: you climb out of Udaipur through the Aravallis ' +
      'first and finish on open desert road, arriving in Jodhpur with the fort lit above the city.',
    metaHook:
      'Aravalli hills first, then flat desert road through Pali — and Ranakpur is an easy morning stop.',
    road: [
      'Udaipur sits in a bowl, so the trip starts by climbing. The hill section past Gogunda comes ' +
        'in the first hour, which is the better way round for anyone who dislikes winding roads ' +
        'late in a journey — it is behind you while you are still fresh.',
      'Ranakpur arrives early enough on this direction to be a genuine morning stop rather than a ' +
        'rushed one, and the temple is at its best before the coaches arrive. After it the hills ' +
        'release you onto the flat, and from Pali the road is straight all the way.',
      'The arrival is the other advantage of travelling west. Mehrangarh is floodlit after dark ' +
        'and visible from a long way out, so even a late run finishes well.',
    ],
    tips: [
      {
        title: 'Ranakpur early beats Ranakpur late',
        body:
          'Leaving Udaipur at eight puts you at the temple inside visiting hours with the light ' +
          'still soft and the car park half empty.',
      },
      {
        title: 'The hard driving is done in the first ninety minutes',
        body:
          'Once past Gogunda the rest is easy highway, which makes this the better direction if ' +
          'anyone in the car gets travel sick.',
      },
      {
        title: 'A late arrival is fine here',
        body:
          'Unlike the reverse trip, finishing after dark costs you nothing — the last two hours ' +
          'are flat, straight road.',
      },
    ],
    stops: [
      { name: 'Gogunda', note: 'The climb out of the Udaipur valley' },
      { name: 'Ranakpur', note: 'Best visited on this direction, in the morning' },
      { name: 'Pali', note: 'Back on the flat; the usual lunch halt' },
    ],
    faqs: [
      {
        q: 'Is it better to do Ranakpur from Udaipur or from Jodhpur?',
        a:
          'From Udaipur. Travelling north you reach the temple within the first couple of hours, ' +
          'which lands you comfortably inside the midday visiting window with the rest of the ' +
          'drive still easy.',
      },
      {
        q: 'How long does the hill section last?',
        a:
          'Roughly the first ninety minutes out of Udaipur. After Gogunda the road straightens out ' +
          'and stays flat through Pali into Jodhpur.',
      },
    ],
  },

  // ─────────────────────────── Jaipur ↔ Udaipur ──────────────────────────
  'jaipur-to-udaipur': {
    lede:
      'The longest of our Rajasthan routes, and the one with the best single stop on it: ' +
      'Chittorgarh, the largest fort in India, sits directly on the road.',
    metaHook:
      'NH-48 through Ajmer, Bhilwara and Chittorgarh — the biggest fort in India is right on the way.',
    road: [
      'This is NH-48 almost the whole way — Jaipur to Kishangarh, round Ajmer, then south through ' +
        'Bhilwara and Chittorgarh before the final run into Udaipur. Four lanes, well surfaced and ' +
        'quick, but it is a long day in the car and worth starting early.',
      'Chittorgarh is the reason to leave at seven rather than ten. The fort covers an entire ' +
        'plateau above the town — you drive up into it — and it is big enough that an hour is a ' +
        'glance and three hours is a visit. Nothing else on this road competes with it.',
      'Past Chittorgarh the landscape softens into the hills around Udaipur, and the approach ' +
        'through Debari brings you in near the lakes rather than through the newer outskirts.',
    ],
    tips: [
      {
        title: 'Start at 7am and Chittorgarh becomes possible',
        body:
          'It is the difference between driving past a famous fort and actually seeing it. Later ' +
          'than nine and you will be choosing between the fort and arriving in daylight.',
      },
      {
        title: 'This one deserves the bigger car',
        body:
          'It is the longest route on this page. If there are four of you with luggage, the extra ' +
          'per kilometre for a sedan or SUV buys a noticeably better day.',
      },
      {
        title: 'Pushkar is an option, but not with Chittorgarh',
        body:
          'Both detours on the same day makes for a very long one. Most people pick Chittorgarh ' +
          'going south and save Pushkar for the return.',
      },
    ],
    stops: [
      { name: 'Kishangarh', note: 'Marble yards, and the Pushkar turn-off beyond' },
      { name: 'Bhilwara', note: 'Textile city, the natural halfway halt' },
      { name: 'Chittorgarh', note: 'The largest fort in India, on a plateau right beside the highway' },
      { name: 'Debari', note: 'The gateway into Udaipur, close to the lakes' },
    ],
    faqs: [
      {
        q: 'Can I see Chittorgarh Fort on the way from Jaipur to Udaipur?',
        a:
          'Yes — it is the standard stop on this route and the fort is immediately off the ' +
          'highway. Leave Jaipur by 7am to have two or three hours there and still reach Udaipur ' +
          'in daylight. Mention the stop when booking so the car is scheduled for the day.',
      },
      {
        q: 'Is Jaipur to Udaipur too far for one day by cab?',
        a:
          'No, it is comfortably a single day on good four-lane highway, and most people also fit ' +
          'in Chittorgarh. It is long enough, though, that an early start matters more here than ' +
          'on any other route we run in Rajasthan.',
      },
      {
        q: 'Should I break the journey at Bhilwara?',
        a:
          'Only if you want to. Bhilwara is a convenient lunch halt roughly halfway and we serve ' +
          'the city, so an overnight stop can be arranged — but the drive does not require it.',
      },
    ],
  },

  'udaipur-to-jaipur': {
    lede:
      'Northbound you get the hills out of the way first, and Chittorgarh arrives early enough in ' +
      'the day to be a real visit rather than a glance from the car park.',
    metaHook:
      'Chittorgarh within the first two hours, then fast NH-48 through Bhilwara and Ajmer into Jaipur.',
    road: [
      'The road climbs gently out of Udaipur and reaches Chittorgarh inside the first couple of ' +
        'hours — which is the best argument for doing this route in this direction. You can be on ' +
        'the fort plateau by mid-morning with the whole highway still ahead of you.',
      'After that it is sustained NH-48: Bhilwara, then the long run up to Ajmer and Kishangarh. ' +
        'Fast, straightforward, and busy with freight. Pushkar is a short detour near the ' +
        'three-quarter mark if the day is going well.',
      'The last obstacle is Jaipur itself. The city has grown out along this highway, so the final ' +
        'half hour is traffic rather than road, and the airport is on the far side of it.',
    ],
    tips: [
      {
        title: 'Chittorgarh first, then decide about Pushkar',
        body:
          'Taking the fort early leaves the option open. Trying to fix both before you leave ' +
          'usually means doing neither properly.',
      },
      {
        title: 'Allow for Jaipur, not for the highway',
        body:
          'The NH-48 part of this trip is predictable. The last twenty kilometres into the city, ' +
          'especially in the evening, are not.',
      },
      {
        title: 'Going on to Delhi?',
        body:
          'Plenty of people run Udaipur to Jaipur one day and Jaipur to Delhi the next. Keeping ' +
          'the same car for both is usually cheaper than two separate one way bookings.',
      },
    ],
    stops: [
      { name: 'Chittorgarh', note: 'Early on this direction — the best time to see it' },
      { name: 'Bhilwara', note: 'Halfway, and a city we serve' },
      { name: 'Ajmer', note: 'Dargah, with Pushkar a little further' },
      { name: 'Kishangarh', note: 'Last stop before the Jaipur approach' },
    ],
    faqs: [
      {
        q: 'Is Chittorgarh better seen going to Udaipur or coming from it?',
        a:
          'Coming from Udaipur. The fort is only a couple of hours up the road, so you arrive ' +
          'mid-morning with energy and daylight to spare, instead of reaching it tired in the ' +
          'afternoon.',
      },
      {
        q: 'How long does Udaipur to Jaipur take by taxi?',
        a:
          'It is the longest Rajasthan route we run, on good highway throughout. Add whatever ' +
          'time you spend at Chittorgarh or Pushkar, and allow extra for Jaipur traffic at the ' +
          'end — the city approach is slower than the highway that precedes it.',
      },
    ],
  },

  // ──────────────────────────── Jaipur ↔ Kota ────────────────────────────
  'jaipur-to-kota': {
    lede:
      'A short, straight run south through Tonk, and a trip booked far more often by parents than ' +
      'by tourists — Kota is where half of India goes to study.',
    metaHook: 'South through Tonk to the Chambal. The admission-season route, and a half-day drive.',
    road: [
      'The road leaves Jaipur southwards and settles quickly into easy two- and four-lane driving ' +
        'through Tonk, which is the one town of any size on the way and the usual tea stop. There ' +
        'is nothing difficult about this drive; it is among the shortest intercity trips we run in ' +
        'Rajasthan.',
      'Kota announces itself with the Chambal — a proper river after hours of dry country — and ' +
        'then with the coaching district, a dense grid of institutes and hostels that keeps this ' +
        'route busy in admission season and again at every break in the academic calendar.',
      'Kota also sits on the Delhi–Mumbai Expressway corridor, so if your journey continues north ' +
        'or south afterwards there are now far quicker onward options than there were a few years ' +
        'ago.',
    ],
    tips: [
      {
        title: 'Admission season books out early',
        body:
          'Late spring and the start of the academic year are the busiest weeks on this route, ' +
          'often with luggage for a year. Book a day or two ahead and ask for a sedan or SUV.',
      },
      {
        title: 'Give the hostel or institute name',
        body:
          'The coaching area is large and the landmarks are institute names rather than streets. ' +
          'The name saves a lot of circling at the end.',
      },
      {
        title: 'Easy as a same-day return',
        body:
          'It is short enough to go, deliver or collect somebody, and come back the same day — ' +
          'which is cheaper as one round trip than as two one way bookings.',
      },
    ],
    stops: [
      { name: 'Tonk', note: 'The halfway town; tea and a stretch' },
      { name: 'Chambal bridge', note: 'First real river on the route, just outside Kota' },
    ],
    faqs: [
      {
        q: 'Is Jaipur to Kota a good route for a same-day return?',
        a:
          'Yes — it is one of the shortest intercity runs we operate, and plenty of parents do it ' +
          'as a single day with a few hours in Kota. Booked as a round trip it costs less than two ' +
          'separate one way drops.',
      },
      {
        q: 'Can the driver help with luggage to a hostel?',
        a:
          'Drivers will help you load and unload. For admission season, when there is a term\'s ' +
          'worth of luggage, book a sedan or SUV rather than a hatchback — the boot is the ' +
          'constraint, not the seats.',
      },
    ],
  },

  'kota-to-jaipur': {
    lede:
      'The reverse of the student run: a quick drive north through Tonk, and usually timed around ' +
      'a train, a flight or the start of a holiday.',
    metaHook: 'North through Tonk to Jaipur — timed for trains, flights and the end of term.',
    road: [
      'Out of Kota the traffic thins as soon as the coaching district is behind you, and the road ' +
        'north through Tonk is straightforward all the way. There are no hills, no ghats and ' +
        'nothing that typically goes wrong.',
      'What varies is the end. If you are heading for Jaipur railway station or the airport, the ' +
        'city traffic is the only part of the trip worth planning around, and in the evening it ' +
        'can add a surprising amount to an otherwise quick journey.',
      'It is also a common first leg: Kota to Jaipur one day, Jaipur to Delhi or Udaipur the next. ' +
        'Keeping the same car for both is usually the cheaper arrangement.',
    ],
    tips: [
      {
        title: 'Flying or catching a train? Say so when you book',
        body:
          'The driver will start earlier and take the ring road rather than the city centre. ' +
          'Jaipur airport is not on this side of town.',
      },
      {
        title: 'End of term is the busy window',
        body:
          'When the coaching institutes break, demand on this route spikes for a few days in both ' +
          'directions. Book ahead rather than on the morning.',
      },
      {
        title: 'Continuing onward?',
        body:
          'Say where you are going after Jaipur. A single booking covering both legs is normally ' +
          'cheaper than two one way trips arranged separately.',
      },
    ],
    stops: [{ name: 'Tonk', note: 'The one substantial halt between the two cities' }],
    faqs: [
      {
        q: 'How early should I leave Kota for a flight from Jaipur?',
        a:
          'Allow the driving time plus a clear hour for Jaipur, then the airport buffer on top. ' +
          'The highway is reliable; the city at the end is what catches people out.',
      },
      {
        q: 'Can I book Kota to Jaipur and then Jaipur to Delhi together?',
        a:
          'Yes, and it is usually cheaper than booking each leg separately. Tell us the full plan ' +
          'and the same car and driver can cover both days.',
      },
    ],
  },

  // ──────────────────────────── Mumbai ↔ Pune ────────────────────────────
  'mumbai-to-pune': {
    lede:
      'India\'s busiest intercity drive, and since May 2026 a measurably quicker one — the new ' +
      'link on the expressway bypasses the Khandala ghat that used to decide how long this trip took.',
    metaHook:
      'Mumbai–Pune Expressway with the 2026 Missing Link bypassing the ghat. Avoid Friday evening.',
    road: [
      'The trip has three parts, and only the middle one is the expressway. Getting out of Mumbai ' +
        'comes first — through Vashi and Panvel if you are starting south, or down the Eastern ' +
        'Express Highway if you are starting north — and on a bad morning that can take as long as ' +
        'the expressway itself.',
      'Then the Mumbai–Pune Expressway proper: six lanes, tolled, cars only, and genuinely fast. ' +
        'Its one historic weakness was the Khandala–Lonavala ghat section, a winding descent that ' +
        'congested in the monsoon and after accidents. The Missing Link, opened on 1 May 2026, ' +
        'bypasses that stretch with tunnels and a bridge and takes roughly twenty to thirty ' +
        'minutes off the run.',
      'The last part is Pune, which has its own traffic. Whether you are going to Hinjewadi, ' +
        'Kothrud or the station changes the final half hour considerably, so it is worth naming ' +
        'the area rather than just the city.',
    ],
    tips: [
      {
        title: 'Friday evening and Sunday evening are the two worst windows',
        body:
          'Weekend traffic out of Mumbai on a Friday and back from Pune on a Sunday is heavy ' +
          'enough to undo everything the expressway gives you. Mid-morning on either day is far ' +
          'better.',
      },
      {
        title: 'Khopoli is the one good halt',
        body:
          'The food plazas around Khopoli are the natural break, and the last comfortable stop ' +
          'before the hills. Lonavala is close to the exit if you want chikki.',
      },
      {
        title: 'In heavy monsoon, allow for the old road',
        body:
          'When visibility closes in on the ghats the expressway can slow or restrict traffic, and ' +
          'the old highway through Khopoli becomes the fallback. Budget extra time in July and ' +
          'August.',
      },
    ],
    stops: [
      { name: 'Khopoli', note: 'Food plazas — the standard halfway halt' },
      { name: 'Lonavala', note: 'Just off the expressway; chikki and fudge' },
    ],
    faqs: [
      {
        q: 'How long does a Mumbai to Pune cab take now?',
        a:
          'The expressway section is quick and the Missing Link that opened in May 2026 saves ' +
          'another twenty to thirty minutes by bypassing the Khandala ghat. What decides your ' +
          'total time is the city at each end — getting out of Mumbai and across Pune — not the ' +
          'highway in between.',
      },
      {
        q: 'Is the expressway toll included in the fare?',
        a:
          'On the All Inclusive fare, yes. On the Best Price fare you pay toll to the driver as you ' +
          'pass the plaza. Either way it is shown before you confirm, and the per-kilometre rate ' +
          'is the same.',
      },
      {
        q: 'Can I book a one way Mumbai to Pune drop?',
        a:
          'Yes, and it is our most frequent one way route — you pay for your distance only, with ' +
          'no return charge. Cars run in both directions all day, so short notice is rarely a ' +
          'problem.',
      },
    ],
  },

  'pune-to-mumbai': {
    lede:
      'Quick on the expressway, slow at the end. On this direction the single most useful thing ' +
      'you can tell the driver is which part of Mumbai you are going to.',
    metaHook:
      'Fast on the expressway, then Mumbai. Name your suburb — and leave early for a flight.',
    road: [
      'Pune clears reasonably quickly outside peak hours, and the expressway begins soon after. ' +
        'The Missing Link, open since May 2026, means the climb through the old Khandala ghat is no ' +
        'longer part of the trip — a change you notice most in the monsoon, when that section used ' +
        'to be the bottleneck.',
      'The expressway ends well outside Mumbai, and everything after that is city. Navi Mumbai and ' +
        'the eastern suburbs are close; Bandra, Andheri and the western suburbs are another forty ' +
        'minutes to an hour beyond, and the airport sits between them. A trip to Vashi and a trip ' +
        'to Borivali are not the same journey.',
      'For a flight this matters more than anything about the highway. Drivers who do this run ' +
        'regularly treat the expressway as the predictable part and Mumbai as the part that needs ' +
        'the buffer.',
    ],
    tips: [
      {
        title: 'Say the suburb, not just "Mumbai"',
        body:
          'The last leg varies by up to an hour depending on whether you are stopping in Navi ' +
          'Mumbai or crossing to the western suburbs. The driver routes accordingly.',
      },
      {
        title: 'For an international flight, leave Pune early',
        body:
          'Allow the expressway time plus a generous hour and a half for Mumbai, then the airport ' +
          'buffer. Sunday evenings especially.',
      },
      {
        title: 'Sunday evening is the one to avoid',
        body:
          'The whole of Pune seems to return to Mumbai at the same time. Leaving in the morning or ' +
          'after 9pm is a different trip entirely.',
      },
    ],
    stops: [
      { name: 'Lonavala', note: 'Early enough on this direction for a proper breakfast stop' },
      { name: 'Khopoli', note: 'Last halt before the Mumbai approach' },
    ],
    faqs: [
      {
        q: 'What time should I leave Pune for a flight from Mumbai airport?',
        a:
          'Count the expressway as predictable and Mumbai as not. Allow an hour and a half for the ' +
          'city on top of the driving time, more on a Sunday evening, and then the usual check-in ' +
          'buffer. Tell us the terminal when you book.',
      },
      {
        q: 'Does the cab drop at Navi Mumbai or central Mumbai for the same fare?',
        a:
          'The fare is charged on the distance actually driven, so a Navi Mumbai drop costs less ' +
          'than one to the western suburbs. That is also why the address matters at booking time ' +
          'rather than on arrival.',
      },
    ],
  },

  // ───────────────────────── Ahmedabad ↔ Udaipur ─────────────────────────
  'ahmedabad-to-udaipur': {
    lede:
      'The easiest border crossing in this part of the country: good highway the whole way, ' +
      'Gujarat behind you by lunch and the lakes of Udaipur by evening.',
    metaHook: 'NH-48 through Himatnagar and Shamlaji into Rajasthan — comfortably a half-day drive.',
    road: [
      'This is NH-48 from end to end — the same highway that runs on south to Mumbai and north to ' +
        'Delhi. Out of Ahmedabad it passes Himatnagar, then climbs gently through the hills around ' +
        'Shamlaji, where the old stone temple beside the road is the traditional stop.',
      'The Gujarat–Rajasthan border near Ratanpur is routine — a check post and a change in the ' +
        'look of the villages. After it the road runs through the southern Aravallis to Debari and ' +
        'into Udaipur close to the lakes.',
      'There is nothing technical about this drive and no stretch that needs a big car. It is one ' +
        'of the few intercity routes here that is genuinely comfortable to start after breakfast ' +
        'rather than at dawn.',
    ],
    tips: [
      {
        title: 'Shamlaji is the stop worth making',
        body:
          'The temple sits right beside the highway at roughly the halfway point, and the hill ' +
          'country around it is the prettiest part of the drive.',
      },
      {
        title: 'Interstate tax is a real line, not a surprise',
        body:
          'Crossing between Gujarat and Rajasthan means a state tax. On the All Inclusive fare it ' +
          'is in your quote; on Best Price the driver pays it at the post and it is on your bill.',
      },
      {
        title: 'Going on to Jodhpur or Jaipur?',
        body:
          'Udaipur is the usual first night of a longer Rajasthan trip. Booking the legs together ' +
          'keeps the same driver and generally costs less than arranging each one separately.',
      },
    ],
    stops: [
      { name: 'Himatnagar', note: 'First substantial town out of Ahmedabad' },
      { name: 'Shamlaji', note: 'Old temple beside the highway, in the hills — the natural halfway halt' },
      { name: 'Ratanpur', note: 'The Gujarat–Rajasthan border post' },
    ],
    faqs: [
      {
        q: 'Is there a state tax on an Ahmedabad to Udaipur cab?',
        a:
          'Yes — the trip crosses from Gujarat into Rajasthan, so interstate tax applies. It is ' +
          'included upfront on the All Inclusive fare, or paid by the driver at the post and shown ' +
          'on your bill on the Best Price fare. Either way you see it before you confirm.',
      },
      {
        q: 'Is Ahmedabad to Udaipur a comfortable one-day drive?',
        a:
          'Very. It is four-lane highway nearly throughout with one gentle hill section near ' +
          'Shamlaji, and short enough that a mid-morning start still gets you to Udaipur for the ' +
          'evening.',
      },
      {
        q: 'Do I need an SUV for this route?',
        a:
          'No. The road is good the whole way and a hatchback or sedan is fine. Choose a larger ' +
          'car for space and luggage, not for the road.',
      },
    ],
  },

  'udaipur-to-ahmedabad': {
    lede:
      'Southbound the drive gets flatter and busier as it goes: hills at the start, the border in ' +
      'the middle, and Ahmedabad\'s traffic at the end.',
    metaHook: 'Down NH-48 past Shamlaji and Himatnagar — easy highway, with city traffic at the finish.',
    road: [
      'Leaving Udaipur you are in the Aravallis for the first stretch, then through the border near ' +
        'Ratanpur and into the hill country around Shamlaji. This is the good part of the drive and ' +
        'it comes early.',
      'From Himatnagar onwards the road flattens and the traffic thickens — this is the approach to ' +
        'one of the busiest cities in western India, and the last hour behaves accordingly. ' +
        'Ahmedabad is large, so the destination within it changes the final leg more than anything ' +
        'on the highway does.',
      'If you are connecting onward, Ahmedabad is well placed: Vadodara, Surat and Mumbai are all ' +
        'on the same NH-48 running south, and the expressway corridor beside it has made those ' +
        'legs much quicker than they used to be.',
    ],
    tips: [
      {
        title: 'Name the area in Ahmedabad',
        body:
          'SG Highway, the old city and the airport are all quite different final approaches. ' +
          'Giving the area at booking time saves the guesswork.',
      },
      {
        title: 'Flying out? Leave Udaipur in the morning',
        body:
          'The highway is reliable but the city at the end is not, and Ahmedabad airport is inside ' +
          'the traffic rather than outside it.',
      },
      {
        title: 'Shamlaji still works as the halfway stop',
        body:
          'It falls a little earlier on this direction, which makes it a better breakfast halt ' +
          'than a lunch one.',
      },
    ],
    stops: [
      { name: 'Ratanpur', note: 'The border post, early on this direction' },
      { name: 'Shamlaji', note: 'Temple and hill country — the usual halt' },
      { name: 'Himatnagar', note: 'Where the road flattens and the traffic begins' },
    ],
    faqs: [
      {
        q: 'How long does Udaipur to Ahmedabad take by taxi?',
        a:
          'It is a half-day drive on good four-lane highway. The variable is Ahmedabad itself — ' +
          'the last hour into the city can add significantly at peak times, so plan the arrival ' +
          'rather than the departure.',
      },
      {
        q: 'Can the cab drop me at Ahmedabad airport?',
        a:
          'Yes. Mention the terminal when you book. Allow extra time in the evening peak, because ' +
          'the airport approach is through city traffic, not around it.',
      },
    ],
  },

  // ───────────────────────── Ahmedabad ↔ Mumbai ──────────────────────────
  'ahmedabad-to-mumbai': {
    lede:
      'The long one — and a markedly better drive than it was two years ago. Expressway now runs ' +
      'almost the whole way to Navsari; the old highway only takes over for the final run into Mumbai.',
    metaHook:
      'Expressway as far as Navsari via Vadodara and Surat, then NH-48 into Mumbai. A full day either way.',
    road: [
      'The first part is the Ahmedabad–Vadodara Expressway, which has been there for years and is ' +
        'still one of the better roads in the country. What has changed is what comes after it: ' +
        'the Vadodara–Navsari stretch of the Delhi–Mumbai Expressway is now open to traffic, so ' +
        'the run down past Bharuch and Surat can be done on expressway rather than on the old ' +
        'four-lane NH-48.',
      'South of Navsari the expressway is still being built — the packages towards Vapi have been ' +
        'reported as running to 2028 — so the last part of the trip returns to NH-48 through Vapi ' +
        'and Palghar. That is also where the time goes: the final stretch into Mumbai is the ' +
        'slowest part of the day by a wide margin.',
      'Count on a full day whichever way you do it. The Narmada bridge at Bharuch and the Surat ' +
        'food stops are the natural breaks, and an overnight or pre-dawn start is genuinely worth ' +
        'considering, because it puts the Mumbai approach before the city wakes up.',
    ],
    tips: [
      {
        title: 'Start before dawn',
        body:
          'It is the one decision that changes this trip. Leaving Ahmedabad at 4 or 5am means ' +
          'reaching the Mumbai outskirts before the worst of it, instead of arriving into the ' +
          'evening peak.',
      },
      {
        title: 'Toll on this route is substantial',
        body:
          'Two expressways and a long stretch of national highway. On the All Inclusive fare it is ' +
          'in the quote; on Best Price you will be paying at plazas through the day.',
      },
      {
        title: 'Take the bigger car',
        body:
          'This is the longest route on this page by some distance. For four passengers with ' +
          'luggage, a sedan or SUV is worth the extra per kilometre.',
      },
    ],
    stops: [
      { name: 'Vadodara', note: 'End of the first expressway; good breakfast stop' },
      { name: 'Bharuch', note: 'The Narmada crossing' },
      { name: 'Surat', note: 'The obvious lunch halt, and a city we serve' },
      { name: 'Vapi', note: 'Back on NH-48; last stop before the Mumbai traffic' },
    ],
    faqs: [
      {
        q: 'Is the Ahmedabad to Mumbai expressway finished?',
        a:
          'Not entirely. The Ahmedabad–Vadodara Expressway and the Vadodara–Navsari section of the ' +
          'Delhi–Mumbai Expressway are open, which covers most of the distance. The stretch south ' +
          'of Navsari towards Vapi is still under construction, so the final run into Mumbai is on ' +
          'NH-48.',
      },
      {
        q: 'How long does an Ahmedabad to Mumbai cab take?',
        a:
          'A full day. The expressway portion is fast and predictable; the last few hours through ' +
          'Vapi, Palghar and into Mumbai are not, and they are what decide your arrival time. A ' +
          'pre-dawn start is the usual answer.',
      },
      {
        q: 'Is a one way Ahmedabad to Mumbai drop available?',
        a:
          'Yes, charged for the distance travelled only with no return leg added. It is a long ' +
          'single-day drive, so tell us the pickup time when you book and the driver will plan the ' +
          'breaks around it.',
      },
    ],
  },

  'mumbai-to-ahmedabad': {
    lede:
      'Getting out of Mumbai is the first hurdle and the most uncertain part of the day. Once past ' +
      'Vapi the expressway takes over and the rest is straightforward.',
    metaHook:
      'Out through Palghar and Vapi, then expressway from Navsari through Surat and Vadodara.',
    road: [
      'The trip begins with the part nobody enjoys: north out of Mumbai on the Western Express ' +
        'Highway and NH-48 through Vasai and Palghar. In the morning peak this can take hours, and ' +
        'it is the reason this route is so often started before sunrise.',
      'From around Navsari the Delhi–Mumbai Expressway is open, and the character of the day ' +
        'changes — fast, access-controlled driving through Surat and Bharuch to Vadodara, then the ' +
        'older Ahmedabad–Vadodara Expressway for the last leg.',
      'Which means the hard driving is front-loaded. Once you are on the expressway the remaining ' +
        'hours are easy, and arrival in Ahmedabad is simply a matter of which part of the city you ' +
        'are going to.',
    ],
    tips: [
      {
        title: 'Leave Mumbai before 6am',
        body:
          'The difference between a 5am and an 9am departure is not an hour — it is closer to ' +
          'three, all of it spent inside Mumbai and Palghar.',
      },
      {
        title: 'Say where in Mumbai you are starting',
        body:
          'A pickup in Borivali and one in Navi Mumbai are very different beginnings to this trip, ' +
          'and the distance you pay for reflects that.',
      },
      {
        title: 'Break at Surat or Vadodara',
        body:
          'Both are on the expressway, both are easy to get in and out of, and both are cities we ' +
          'serve if your plans change.',
      },
    ],
    stops: [
      { name: 'Vapi', note: 'The end of the slow section' },
      { name: 'Surat', note: 'First easy halt once the expressway starts' },
      { name: 'Bharuch', note: 'The Narmada crossing' },
      { name: 'Vadodara', note: 'Last stop before the Ahmedabad expressway' },
    ],
    faqs: [
      {
        q: 'What is the best time to leave Mumbai for Ahmedabad by car?',
        a:
          'Before 6am, or late at night. The first two or three hours out of Mumbai through Vasai ' +
          'and Palghar are the slowest part of the whole journey, and beating that traffic is ' +
          'worth more than anything else you can plan.',
      },
      {
        q: 'Is the whole Mumbai to Ahmedabad route expressway now?',
        a:
          'Not the Mumbai end. The expressway is open from around Navsari northwards through Surat ' +
          'and Vadodara, and the Ahmedabad–Vadodara Expressway completes it — but the stretch from ' +
          'Mumbai up to Navsari is still NH-48.',
      },
    ],
  },

  // ─────────────────────────── Surat ↔ Mumbai ────────────────────────────
  'surat-to-mumbai': {
    lede:
      'A half-day run down the coast, and one of the most frequently booked routes in Gujarat. ' +
      'The driving is easy; the arrival into Mumbai is what needs planning.',
    metaHook: 'Down NH-48 through Vapi and Palghar. Name your suburb and allow for the Mumbai approach.',
    road: [
      'Surat to Vapi is quick, with the newer expressway corridor open for part of it. The road is ' +
        'busy with freight heading for Mumbai\'s ports, but it moves.',
      'From Vapi the route is NH-48 through Palghar and Vasai, and this is where the day slows ' +
        'down. The expressway south of Navsari is still under construction, so there is no way ' +
        'around the old highway yet, and the closer you get to Mumbai the more it behaves like a ' +
        'city road.',
      'Where you are going within Mumbai then matters a great deal. Borivali and the western ' +
        'suburbs come up first; south Mumbai or Navi Mumbai can add another hour beyond that.',
    ],
    tips: [
      {
        title: 'Aim to reach Vasai before 4pm',
        body:
          'The evening peak on the northern approach is the single biggest delay on this route. ' +
          'An early-afternoon arrival is a much shorter trip than a 6pm one.',
      },
      {
        title: 'Give the suburb, not just the city',
        body:
          'The difference between a Borivali drop and a Colaba drop is substantial in both time ' +
          'and distance, and the fare is charged on distance driven.',
      },
      {
        title: 'Business trips do well as a round trip',
        body:
          'It is short enough to go down, do a day\'s work and come back. Booked as a round trip ' +
          'that costs less than two one way drops.',
      },
    ],
    stops: [
      { name: 'Vapi', note: 'The usual halfway halt' },
      { name: 'Palghar', note: 'Where the Mumbai approach really begins' },
    ],
    faqs: [
      {
        q: 'How long does a Surat to Mumbai cab take?',
        a:
          'Roughly a half-day, but the Mumbai half is the uncertain one. Surat to Vapi is quick; ' +
          'Vapi to your actual address depends on the time of day and which part of Mumbai you ' +
          'are going to.',
      },
      {
        q: 'Can I book a Surat to Mumbai airport drop?',
        a:
          'Yes, and it is a common booking. Tell us the terminal and the flight time — on this ' +
          'route the driver will want to leave earlier than the raw driving time suggests, because ' +
          'the northern approach to Mumbai is unpredictable in the evening.',
      },
    ],
  },

  'mumbai-to-surat': {
    lede:
      'Easier than the reverse, as long as you start early: once Palghar is behind you the rest of ' +
      'the drive to Surat is quick.',
    metaHook: 'Early start out of Mumbai, then a fast run up NH-48 and the expressway to Surat.',
    road: [
      'Everything difficult about this trip happens in the first two hours. North out of Mumbai ' +
        'through Vasai and Palghar on NH-48 is slow in the morning peak and can be very slow ' +
        'indeed, which is why experienced drivers on this route want to leave before six.',
      'After Vapi the road opens up, with the expressway corridor taking over for part of the ' +
        'remaining distance, and Surat arrives comfortably within the day.',
      'Because the slow part is at the start, this direction rewards an early departure more than ' +
        'almost any other route we run — the same trip can differ by two hours on departure time ' +
        'alone.',
    ],
    tips: [
      {
        title: 'Before 6am, or after 10pm',
        body:
          'Those are the two windows where the Mumbai–Palghar stretch flows. Anything in between ' +
          'is a gamble on the day.',
      },
      {
        title: 'Pickup address matters',
        body:
          'Starting from the western suburbs puts you on the right road immediately; starting from ' +
          'Navi Mumbai or south Mumbai adds a leg before the journey proper begins.',
      },
      {
        title: 'Continuing to Ahmedabad or Udaipur?',
        body:
          'Surat is on the same corridor. Booking the legs together is usually cheaper than two ' +
          'separate trips, and you keep the same driver.',
      },
    ],
    stops: [
      { name: 'Palghar', note: 'The end of the slow section' },
      { name: 'Vapi', note: 'Where the drive becomes quick' },
    ],
    faqs: [
      {
        q: 'What time should I leave Mumbai for Surat?',
        a:
          'Before 6am if you can, or late at night. The Vasai–Palghar stretch is the whole ' +
          'difficulty of this route, and clearing it early can save two hours on an otherwise ' +
          'identical trip.',
      },
      {
        q: 'Is a one way Mumbai to Surat drop cheaper than a round trip?',
        a:
          'Yes — a one way booking is charged on the distance you travel with no return leg added. ' +
          'If you need the car in Surat for a day or two, a round trip or a local package normally ' +
          'works out better.',
      },
    ],
  },
  // ───────────────────── Ahmedabad / Rajkot ↔ Somnath ─────────────────────
  'ahmedabad-to-somnath': {
    lede:
      'Almost everybody drives to Somnath the inland way, through Rajkot and Junagadh, because ' +
      'the coastal road south of Bhavnagar is prettier and costs you most of a morning.',
    metaHook:
      'Via Bagodara, Chotila, Rajkot and Junagadh. Add Gir or Dwarka and it becomes one hire instead of two trips.',
    road: [
      'The road out of Ahmedabad runs through Bagodara and Limbdi and then past Chotila, where ' +
        'the hilltop Chamunda temple sits above the highway and where more or less every car on ' +
        'this route stops for tea whether it meant to or not. It is four lanes and fast as far as ' +
        'Rajkot.',
      'After Rajkot it narrows in places through Gondal, Jetpur and Junagadh, and the last stretch ' +
        'past Keshod into Veraval is the slowest part of the day — single carriageway, villages and ' +
        'tractors. Somnath itself is on the far side of Veraval, right on the shore.',
      'The alternative, down through Bhavnagar and Talaja and along the coast, is a genuinely ' +
        'beautiful drive and a much slower one. Take it if the drive is the point; take the Rajkot ' +
        'road if the darshan is.',
    ],
    tips: [
      {
        title: 'Leave early enough to arrive before dark',
        body:
          'The temple is lit at night and there is a sound and light show after sunset, so an ' +
          'afternoon arrival gets you the evening as well as the next morning. Leaving Ahmedabad ' +
          'at first light is the difference between that and checking in tired.',
      },
      {
        title: 'Gir is a night of its own, not a stop',
        body:
          'Sasan Gir sits off the Junagadh road and a safari has to be booked for a fixed slot, so ' +
          'it does not fit into the drive down. Trying anyway means arriving at Somnath late with ' +
          'nothing seen properly.',
      },
      {
        title: 'Pair it with Dwarka in one hire',
        body:
          'The coastal road between Somnath and Dwarka is good, and the two together are the reason ' +
          'most people hire a car in Saurashtra at all. One round trip from Ahmedabad covering both ' +
          'costs less than two separate journeys and saves a day.',
      },
    ],
    stops: [
      { name: 'Chotila', note: 'Hilltop Chamunda temple above the highway; the standard tea stop.' },
      { name: 'Gondal', note: 'Naulakha Palace and the royal car collection, if you have an hour.' },
      { name: 'Junagadh', note: 'Uparkot fort and the foot of Girnar, both worth a half day of their own.' },
    ],
    faqs: [
      {
        q: 'Which route does the driver take from Ahmedabad to Somnath?',
        a:
          'The Rajkot and Junagadh road, unless you ask for otherwise. It is the fastest of the ' +
          'three and the only one that is four lanes for most of its length.',
      },
      {
        q: 'Can I visit Dwarka on the same booking?',
        a:
          'Yes, and it is the usual way to do it. Book a round trip and name both places; the car ' +
          'stays with you and the fare is worked out on the whole distance driven rather than as ' +
          'two trips.',
      },
      {
        q: 'Does the driver wait while we are at the temple?',
        a:
          'On a round trip the car and driver stay with you for the entire booking, including the ' +
          'hours the car is parked outside. A one way drop ends when you arrive.',
      },
    ],
  },
  'somnath-to-ahmedabad': {
    lede:
      'The drive back is the same road in reverse, and the only real decision is whether you leave ' +
      'after the morning darshan or after the evening one.',
    metaHook:
      'Veraval, Junagadh, Rajkot and Chotila. Leave by mid-afternoon to be off the Junagadh stretch before dark.',
    road: [
      'Getting out of Veraval and past Keshod is the slow part, and it is slower in the afternoon ' +
        'than it was on the way down. Once you are through Junagadh and Jetpur the road opens up ' +
        'and the rest of the way to Ahmedabad is easy driving.',
      'Most people underestimate this leg because the map looks the same both ways. The difference ' +
        'is that you are starting from a small town rather than a city, so the first hour is the ' +
        'worst hour instead of the best one.',
    ],
    tips: [
      {
        title: 'Staying for the evening show means a night drive',
        body:
          'It is a long way to Ahmedabad once it is dark, and the Junagadh stretch is not a road ' +
          'to hurry on at night. Either leave by mid-afternoon or plan a second night and go in ' +
          'the morning.',
      },
      {
        title: 'Diu is an add-on, not a detour',
        body:
          'Diu is east of Somnath rather than on the Ahmedabad road, so it works as a night of its ' +
          'own before you turn for home.',
      },
    ],
    faqs: [
      {
        q: 'What time should I leave Somnath for Ahmedabad?',
        a:
          'By mid-afternoon if you want to be past Junagadh in daylight. The evening sound and ' +
          'light show is worth staying for, but it turns the journey into a night drive.',
      },
      {
        q: 'Is a one way Somnath to Ahmedabad drop available?',
        a:
          'Yes. It is charged on the distance you travel with no return leg added, which is the ' +
          'right choice if you came down with a different car or arrived by train.',
      },
    ],
  },

  // ─────────────────────────── Mumbai ↔ Shirdi ────────────────────────────
  'mumbai-to-shirdi': {
    lede:
      'The whole journey turns on one climb, the ghat above Kasara. Clear it before the trucks do ' +
      'and this is a comfortable half day; sit in it and nothing afterwards makes up the time.',
    metaHook:
      'Via Kasara ghat, Igatpuri, Nashik and Sinnar. Leave before 5am to be above the ghat ahead of the truck traffic.',
    road: [
      'The route almost every driver takes is the Nashik highway out through Thane and Kalyan, up ' +
        'the ghat past Kasara and Igatpuri, then Nashik and Sinnar before the turn for Shirdi. The ' +
        'road is good throughout. The climb is the bottleneck, and it is a bottleneck made of ' +
        'trucks rather than of cars.',
      'The second option goes inland through Malshej Ghat and Narayangaon and joins the Pune road ' +
        'near Sangamner. It is longer and slower, and worth it only in the monsoon, when Malshej ' +
        'is one of the better drives in Maharashtra.',
      'Shirdi itself is a small town built entirely around the Samadhi Mandir, so the last few ' +
        'kilometres are slow at any hour and the car cannot get close to the temple. Drivers drop ' +
        'at the nearest permitted point and wait in the parking area.',
    ],
    tips: [
      {
        title: 'Leave before 5am',
        body:
          'This is the single thing that decides how long the trip takes. Before five you are ' +
          'above the ghat with clear road ahead; after seven you are behind the trucks that left ' +
          'at five.',
      },
      {
        title: 'Shani Shingnapur on the same hire',
        body:
          'Shingnapur is close enough to Shirdi that most bookings add it, and it is far cheaper ' +
          'as part of the same round trip than as a separate trip later. Saturdays there are very ' +
          'busy.',
      },
      {
        title: 'Nashik on the way back, not on the way there',
        body:
          'Trimbakeshwar and the Nashik vineyards are both on this road, but stopping on the way ' +
          'out costs you the darshan. Do Shirdi first and keep Nashik for the return.',
      },
    ],
    stops: [
      { name: 'Igatpuri', note: 'Top of the ghat; the usual breakfast halt and the last easy stop before Nashik.' },
      { name: 'Nashik', note: 'Trimbakeshwar Jyotirlinga is a short drive from the city.' },
      { name: 'Sinnar', note: 'The turn for Shirdi, and the Gondeshwar temple if you have time.' },
    ],
    faqs: [
      {
        q: 'How early should I leave Mumbai for Shirdi?',
        a:
          'Before 5am. The Kasara ghat is the only real obstacle on this route and it is clear at ' +
          'that hour; by mid-morning the same climb can take several times as long.',
      },
      {
        q: 'Can I do Mumbai to Shirdi and back in one day?',
        a:
          'It is done, but it means being in the car from before dawn until late at night with a ' +
          'queue in the middle of it. A night in Shirdi makes the same booking a far better trip.',
      },
      {
        q: 'Does the car go up to the temple?',
        a:
          'No. Shirdi restricts vehicles near the Samadhi Mandir, so the driver drops you at the ' +
          'nearest permitted point and waits in the parking area until you are done.',
      },
    ],
  },
  'shirdi-to-mumbai': {
    lede:
      'Going back you have the ghat in your favour and the Thane traffic against you, which moves ' +
      'the difficulty of the journey to the last hour instead of the first.',
    metaHook:
      'Sinnar, Nashik, down the ghat to Kasara, then Thane. Avoid a Sunday evening arrival if you can.',
    road: [
      'The road out of Shirdi through Sinnar and Nashik is quick, and the descent past Igatpuri ' +
        'and Kasara is easier downhill than up. What catches people is what happens after that: ' +
        'everything that left Nashik and Pune for Mumbai converges on the same few roads into ' +
        'Thane.',
      'Sunday evening is the worst version of this, because the whole weekend comes home at once. ' +
        'A Monday morning departure, or leaving Shirdi straight after the morning darshan, both ' +
        'avoid it.',
    ],
    tips: [
      {
        title: 'Nashik fits on this leg',
        body:
          'Trimbakeshwar, and the vineyards on the Gangapur road, are both a short detour from the ' +
          'highway and both work better on the way home than on the way out.',
      },
      {
        title: 'Say which part of Mumbai you are going to',
        body:
          'The difference between Thane, the western suburbs and south Mumbai is an hour or more ' +
          'at the end of a long day. Telling the driver early lets them pick the right way in.',
      },
    ],
    faqs: [
      {
        q: 'What time should I leave Shirdi for Mumbai?',
        a:
          'Straight after the morning darshan if you can. The highway is quick; it is the arrival ' +
          'into Thane and the suburbs that decides how long the day feels, and that is worst in ' +
          'the evening.',
      },
      {
        q: 'Can we stop at Nashik on the way back?',
        a:
          'Yes. Trimbakeshwar and the vineyards are both close to the highway, and a round trip ' +
          'booking covers the detour — the fare is worked out on the distance actually driven.',
      },
    ],
  },

  // ──────────────────────────── Pune ↔ Shirdi ─────────────────────────────
  'pune-to-shirdi': {
    lede:
      'Two roads, and which you want depends on whether Shani Shingnapur is on your list: the ' +
      'Sangamner road is faster, the Ahmednagar road passes the shrine.',
    metaHook:
      'Sangamner for speed, Ahmednagar if you want Shani Shingnapur too. Clear Chakan before 7am either way.',
    road: [
      'The quick way is the Nashik road north out of Pune through Chakan, Rajgurunagar, ' +
        'Narayangaon and Alephata, turning off at Sangamner for the last run into Shirdi. It is the ' +
        'shorter of the two and the better surface.',
      'The other way goes east to Ahmednagar and then north, which adds distance but puts Shani ' +
        'Shingnapur almost on the line. If you were going to visit the shrine anyway, this is the ' +
        'route that costs you nothing to do it.',
      'The Chakan stretch immediately out of Pune is industrial and heavy with trucks. It is the ' +
        'only genuinely slow part of either route, and it is slow in the morning rush and again in ' +
        'the evening.',
    ],
    tips: [
      {
        title: 'Decide about Shingnapur before you set off',
        body:
          'It changes the route, not just the itinerary. Adding it after you have already taken ' +
          'the Sangamner road means doubling back, and that is a real detour rather than a short ' +
          'one.',
      },
      {
        title: 'Clear Chakan early',
        body:
          'Out of Pune before 7am and the industrial belt is quiet. Leave at nine and you spend ' +
          'the first hour behind trucks for no reason.',
      },
    ],
    stops: [
      { name: 'Narayangaon', note: 'The usual breakfast halt on the Sangamner route.' },
      { name: 'Ahmednagar', note: 'On the eastern route; the fort, and Shani Shingnapur nearby.' },
    ],
    faqs: [
      {
        q: 'Can I visit Shani Shingnapur on the way to Shirdi from Pune?',
        a:
          'Yes, and it is the reason to take the Ahmednagar route rather than the Sangamner one. ' +
          'Say so when you book, so the driver plans it that way from the start.',
      },
      {
        q: 'Is Pune to Shirdi a comfortable day trip?',
        a:
          'More comfortable than the same trip from Mumbai, because there is no ghat in the way. ' +
          'Leaving early and returning the same evening is normal on this route.',
      },
    ],
  },
  'shirdi-to-pune': {
    lede:
      'The return is straightforward — Sangamner, Alephata, Narayangaon — right up to Chakan, ' +
      'where you rejoin Pune traffic and the last part takes as long as it takes.',
    metaHook:
      'Sangamner and Narayangaon, then Chakan into Pune. The industrial belt is the only slow stretch.',
    road: [
      'Shirdi to Sangamner and down the Pune road is easy, open driving most of the way. The ' +
        'landscape flattens and there is little to slow you until the Chakan belt, which is busy ' +
        'with trucks at almost any hour and worse at shift change.',
      'If you did not visit Shani Shingnapur on the way up, the Ahmednagar road home is the second ' +
        'chance. It is longer, so it is a decision rather than a detour.',
    ],
    tips: [
      {
        title: 'Shingnapur works on the return too',
        body:
          'Going back via Ahmednagar adds distance but takes in the shrine, which is usually ' +
          'cheaper than booking a separate trip for it from Pune later.',
      },
      {
        title: 'Give the driver your Pune address early',
        body:
          'Hinjawadi, Kothrud and Camp are very different arrivals. Knowing which one you want ' +
          'lets the driver choose the right entry into the city rather than crossing it.',
      },
    ],
    faqs: [
      {
        q: 'How long does Shirdi to Pune take?',
        a:
          'The highway part is quick and predictable; the variable is Chakan and the entry into ' +
          'Pune. The measured driving time is shown above, and an hour either side of it is normal ' +
          'depending on when you arrive.',
      },
      {
        q: 'Can we go back via Ahmednagar and Shani Shingnapur?',
        a:
          'Yes. It is longer than the Sangamner road, and a round trip is charged on the distance ' +
          'actually driven, so the extra shows in the fare rather than in a second booking.',
      },
    ],
  },

  // ───────────────── Vadodara ↔ Statue of Unity (Kevadia) ─────────────────
  'vadodara-to-statue-of-unity': {
    lede:
      'Kevadia is close enough to Vadodara to feel like a morning out and big enough to swallow a ' +
      'whole day, which is the mistake most first visits make.',
    metaHook:
      'An easy drive through Dabhoi and Rajpipla. Book the viewing gallery slot before you leave — it sells out at weekends.',
    road: [
      'The drive is short and uncomplicated: out of Vadodara and south-east through Dabhoi and ' +
        'Bodeli, or through Karjan, then Rajpipla before the approach to Kevadia. The last stretch ' +
        'along the Narmada is the good part, and it is two lanes with slow local traffic rather ' +
        'than highway.',
      'Private vehicles do not drive up to the statue. Cars stop at a designated parking area and ' +
        'shuttles run from there, so your driver waits with the car while you are inside — which is ' +
        'why a round trip rather than a drop is the normal booking for this one.',
    ],
    tips: [
      {
        title: 'Book the gallery slot first',
        body:
          'The viewing gallery inside the statue is a timed, separate ticket and it does sell out ' +
          'on weekends and holidays. There is nothing to be done about it once you have driven ' +
          'down, so book before you set off.',
      },
      {
        title: 'It is several attractions, not one',
        body:
          'The statue, the valley of flowers, the jungle safari, the cactus garden and the river ' +
          'cruise are spread over a few kilometres and ticketed separately. Pick two or three ' +
          'rather than trying for all of them.',
      },
      {
        title: 'Go in winter, and go early',
        body:
          'There is very little shade on the dam or the approach, and an afternoon there between ' +
          'March and June is punishing. November to February, arriving in the morning, is a ' +
          'different experience entirely.',
      },
    ],
    stops: [
      { name: 'Dabhoi', note: 'The four fortified gates, if you take that road and have twenty minutes.' },
      { name: 'Rajpipla', note: 'The old palace town just before Kevadia.' },
      { name: 'Garudeshwar', note: 'A quiet stop on the Narmada bank near the dam.' },
    ],
    faqs: [
      {
        q: 'Can the car drive up to the Statue of Unity?',
        a:
          'No. Private vehicles stop at a designated parking area and shuttles run to the statue ' +
          'from there, so the driver stays with the car and waits for you.',
      },
      {
        q: 'Is Vadodara to Kevadia a day trip?',
        a:
          'Comfortably, if you leave early. The driving is the easy half; the site itself is spread ' +
          'out and takes longer than people expect.',
      },
      {
        q: 'Which car should we take?',
        a:
          'Any of them — the road is good the whole way. Choose on the number of passengers and ' +
          'the luggage rather than on the route.',
      },
    ],
  },
  'statue-of-unity-to-vadodara': {
    lede:
      'A short, easy run back, and the only thing worth planning is whether you leave before or ' +
      'after the evening projection on the statue.',
    metaHook:
      'Rajpipla and Dabhoi back into Vadodara. The evening laser show means a dark drive — pleasant, but plan for it.',
    road: [
      'The road back through Rajpipla and Dabhoi is the same two-lane drive in reverse and takes ' +
        'about as long. There is no ghat, no highway merge, and nothing that varies much by time of ' +
        'day until you reach Vadodara itself.',
      'If you stay for the laser projection on the statue in the evening, you are driving the local ' +
        'stretch after dark. It is not difficult, but it is slower, and worth building into the ' +
        'plan rather than discovering.',
    ],
    tips: [
      {
        title: 'A train to catch changes the timing',
        body:
          'Vadodara station is well connected and the drive is short, but the last part through the ' +
          'city is the unpredictable bit. Allow an hour more than the measured drive time if you ' +
          'have a train.',
      },
      {
        title: 'Continue instead of returning',
        body:
          'Ahmedabad, Surat and Bharuch are all reachable directly from Kevadia. If you are not ' +
          'going back to Vadodara, a one way drop to where you actually need to be is charged on ' +
          'that distance alone.',
      },
    ],
    faqs: [
      {
        q: 'Can I be dropped at Vadodara airport or station?',
        a:
          'Yes, either. Say which when you book so the driver takes the right way into the city and ' +
          'allows for the traffic at that end.',
      },
      {
        q: 'Can we go on to Ahmedabad or Surat instead?',
        a:
          'Yes. A one way drop from Kevadia to anywhere is charged on the distance you travel, with ' +
          'no return fare added.',
      },
    ],
  },

  // ────────────────────────── Udaipur ↔ Nathdwara ──────────────────────────
  'udaipur-to-nathdwara': {
    lede:
      'Short enough that most people treat it as a half day, and the temples on the way make the ' +
      'case for giving it a whole one.',
    metaHook:
      'Eklingji on the way, Shrinathji at the end. Darshan runs in timed sessions, so set off by what you want to see.',
    road: [
      'The road north out of Udaipur towards Ajmer is four lanes and quick. Eklingji at Kailashpuri ' +
        'comes up early on it and Nathdwara is not much further — this is one of the easiest drives ' +
        'in Rajasthan, and the reason a car for the day is the sensible way to do it.',
      'Nathdwara has grown around the Shrinathji temple, so the approach is narrow and busy and the ' +
        'car stops short of the temple. The Statue of Belief on the edge of town is visible from a ' +
        'long way off and is its own stop rather than something you glance at.',
    ],
    tips: [
      {
        title: 'Darshan is in sessions, not all day',
        body:
          'Shrinathji opens for a series of timed viewings rather than continuously, and they shift ' +
          'through the year. Check the current ones before deciding what time to leave Udaipur — it ' +
          'is the whole plan for the day.',
      },
      {
        title: 'Make it a circuit',
        body:
          'Eklingji, Nathdwara, Haldighati and Rajsamand are all on or near the same road. As one ' +
          'round trip from Udaipur that is a full, satisfying day; as separate trips it is three ' +
          'days of the same drive.',
      },
    ],
    stops: [
      { name: 'Eklingji', note: 'Kailashpuri, on the way out of Udaipur; the old Mewar family temple.' },
      { name: 'Haldighati', note: 'The battlefield and Chetak memorial, a short detour off the road.' },
      { name: 'Rajsamand', note: 'The lake and its marble embankment, north of Nathdwara.' },
    ],
    faqs: [
      {
        q: 'Can I do Udaipur to Nathdwara and back in a day?',
        a:
          'Easily, and most bookings on this route are exactly that. The drive is short; the timing ' +
          'is decided by the darshan sessions rather than by the road.',
      },
      {
        q: 'Can we add Eklingji and Haldighati?',
        a:
          'Yes. Both are on the same road, and a round trip is charged on the distance actually ' +
          'driven, so a circuit costs less than booking the legs separately.',
      },
      {
        q: 'Does the car reach the temple?',
        a:
          'Not the gate. The streets around Shrinathji are narrow and restricted, so the driver ' +
          'parks nearby and waits while you walk the last part.',
      },
    ],
  },
  'nathdwara-to-udaipur': {
    lede:
      'A quick run south on a good road, and the one decision is whether to take in Eklingji on the ' +
      'way back rather than on the way up.',
    metaHook:
      'South on the Ajmer–Udaipur road past Eklingji. Easy driving; allow for Udaipur city traffic at the end.',
    road: [
      'The drive is almost entirely four-lane highway with nothing on it to slow you down. ' +
        'Eklingji sits beside the road about two thirds of the way, which makes it the natural stop ' +
        'if the morning darshan at Nathdwara used up the time you had planned for it.',
      'Udaipur itself is the slow part. The old city around the lake is narrow and one way in ' +
        'places, so the last twenty minutes can take as long as the previous hour.',
    ],
    tips: [
      {
        title: 'Name your hotel, not just the city',
        body:
          'A lakeside hotel in the old city and one out on the Ahmedabad road are different ' +
          'arrivals entirely. Telling the driver in advance avoids a slow loop through streets a car ' +
          'should not be in.',
      },
      {
        title: 'Going on to Mount Abu or Ahmedabad',
        body:
          'Both are a straight run from here and neither needs you to return to Udaipur first. A ' +
          'one way drop is charged on that distance alone.',
      },
    ],
    faqs: [
      {
        q: 'Is there anything worth stopping at between Nathdwara and Udaipur?',
        a:
          'Eklingji at Kailashpuri, which is right beside the road, and Haldighati a little off it. ' +
          'Both are short stops and both suit this direction if the morning was spent at ' +
          'Shrinathji.',
      },
      {
        q: 'Can I be dropped at Udaipur airport?',
        a:
          'Yes. The airport is on the far side of the city from this road, so it is worth saying so ' +
          'when you book rather than on the way.',
      },
    ],
  },

  // ─────────────────────────── Delhi ↔ Haridwar ────────────────────────────
  'delhi-to-haridwar': {
    lede:
      'The Delhi–Meerut Expressway has taken the worst of this journey away. What is left is ' +
      'Muzaffarnagar, Roorkee, and whatever the season is doing to the highway.',
    metaHook:
      'Expressway to Meerut, then Muzaffarnagar and Roorkee. Check the kanwar yatra dates before you book.',
    road: [
      'Out of Delhi the expressway to Meerut is the fast part, and it is genuinely fast. After ' +
        'Meerut the road runs through Muzaffarnagar and Roorkee on ordinary highway — four lanes, ' +
        'busy with trucks, and with towns that the road goes through rather than around.',
      'Haridwar itself is closed to cars in the centre near Har Ki Pauri, so the drop is short of ' +
        'the ghats and the rest is on foot or by rickshaw. Rishikesh is a short drive further and ' +
        'almost every booking continues there.',
      'One thing is worth knowing about this road before you book: during Shravan the kanwar yatra ' +
        'brings enormous numbers of pilgrims walking along it, and long stretches are closed or ' +
        'diverted for days at a time. That is not a delay to plan around; it is a different ' +
        'journey.',
    ],
    tips: [
      {
        title: 'Check whether the kanwar yatra is on',
        body:
          'In Shravan, roughly late July into August, this highway carries pilgrims on foot and ' +
          'traffic is diverted. If your dates fall in it, ask before you book rather than after.',
      },
      {
        title: 'The evening aarti decides your departure',
        body:
          'The Ganga aarti at Har Ki Pauri is what most people come for, and it is in the evening. ' +
          'Leaving Delhi in the morning gets you there in time without rushing the drive.',
      },
      {
        title: 'Add Rishikesh to the same booking',
        body:
          'Rishikesh is close enough that doing it separately makes little sense. One round trip ' +
          'covering both, with the car staying with you, is the normal way this is booked.',
      },
    ],
    stops: [
      { name: 'Meerut', note: 'End of the expressway; the usual first halt.' },
      { name: 'Muzaffarnagar', note: 'Highway dhabas, and the point where the road slows down.' },
      { name: 'Roorkee', note: 'The Ganga canal and the engineering town before Haridwar.' },
    ],
    faqs: [
      {
        q: 'How long does Delhi to Haridwar take by car?',
        a:
          'The expressway stretch is quick and the rest is ordinary highway through towns. The ' +
          'measured driving time is shown above; add an hour if you leave Delhi in the morning ' +
          'rush, and far more during the kanwar yatra.',
      },
      {
        q: 'Can we go on to Rishikesh?',
        a:
          'Yes, and most people do. It is a short drive beyond Haridwar, and a round trip is ' +
          'charged on the distance actually driven, so it costs much less than a second booking.',
      },
      {
        q: 'Does the car reach Har Ki Pauri?',
        a:
          'No. The area around the main ghat is closed to vehicles, so the driver drops you as ' +
          'close as cars are allowed and waits while you walk in.',
      },
    ],
  },
  'haridwar-to-delhi': {
    lede:
      'Coming back, the road improves as you go: ordinary highway through Roorkee and ' +
      'Muzaffarnagar, then the expressway from Meerut, then Delhi, which is its own problem.',
    metaHook:
      'Roorkee and Muzaffarnagar, then the Meerut expressway. Leave in the morning if you have a flight.',
    road: [
      'The slow part comes first this time — out of Haridwar and down through Roorkee and ' +
        'Muzaffarnagar, with town traffic and trucks. From Meerut the expressway takes over and the ' +
        'last part of the drive is the quickest.',
      'Sunday evening is when everyone who went up for the weekend comes down, and the Meerut ' +
        'approach into Delhi carries all of it. A morning departure is a materially different ' +
        'journey from an afternoon one.',
    ],
    tips: [
      {
        title: 'Flights need a buffer, not an estimate',
        body:
          'This route can run an hour over on a bad day, and the bad day is usually a Sunday. If ' +
          'you are driving to the airport, leave Haridwar in the morning.',
      },
      {
        title: 'Rishikesh first, then home',
        body:
          'If Rishikesh is still on the list, doing it on the morning you leave works better than ' +
          'on the way up — you are already pointed that way, and the drive home is all highway.',
      },
    ],
    faqs: [
      {
        q: 'When should I leave Haridwar for Delhi?',
        a:
          'In the morning. The first half of the road is the slow half, and a Sunday afternoon ' +
          'departure puts you into the Delhi-bound weekend traffic for the whole of the expressway.',
      },
      {
        q: 'Can I be dropped at Delhi airport?',
        a:
          'Yes. Say so when you book — the airport is on the far side of the city from the Meerut ' +
          'road, and the driver will allow for it.',
      },
    ],
  },
  'jodhpur-to-jaisalmer': {
    lede:
      'Four hundred and something kilometres of nothing much, and that is the appeal. Pokhran is ' +
      'the only real break, and the last hour is dunes on both sides.',
    metaHook:
      'Open desert highway through Pokhran. Leave early — there is very little on this road after dark.',
    road: [
      'The road out of Jodhpur past Osian is good, two lanes of well-kept highway, and it stays ' +
        'that way the whole distance. What changes is what is beside it: scrub thins into sand, ' +
        'the villages get further apart, and for long stretches there is nothing but the road and ' +
        'the power line beside it.',
      'Pokhran is the halfway point and the only place with a proper choice of food. After it the ' +
        'driving is easy but featureless, and the fort appears on the horizon well before you get ' +
        'to it.',
      'This is a road to drive in daylight. There is little traffic, which sounds like a good ' +
        'thing until something goes wrong — fuel stops are far apart, mobile coverage drops in ' +
        'places, and cattle on the carriageway at dusk are a genuine hazard.',
    ],
    tips: [
      {
        title: 'Leave Jodhpur in the morning',
        body:
          'A morning start gets you to Jaisalmer with the afternoon free for the fort and the ' +
          'evening free for the dunes, which is the whole point of going. An afternoon start ' +
          'means driving the empty half in the dark.',
      },
      {
        title: 'Osian is worth the twenty-minute stop',
        body:
          'The temple cluster at Osian is just off this road in the first hour and almost nobody ' +
          'plans for it. Tell the driver before you set off, not when you pass the turning.',
      },
      {
        title: 'The dunes are a separate drive',
        body:
          'Sam is about forty kilometres beyond Jaisalmer and Khuri further still. Both are an ' +
          'evening run from the town, so keep the car with you rather than releasing it on arrival.',
      },
    ],
    stops: [
      { name: 'Osian', note: 'Eighth-century temples and the first dunes, just off the highway.' },
      { name: 'Pokhran', note: 'The halfway town; fuel, food and the fort.' },
      { name: 'Lathi', note: 'Last useful stop before the Jaisalmer approach.' },
    ],
    faqs: [
      {
        q: 'Is the Jodhpur to Jaisalmer road good?',
        a:
          'Yes — it is one of the better long highways in Rajasthan and the surface holds up the ' +
          'whole way. The difficulty is not the road, it is how little there is along it, so ' +
          'carry water and do not leave fuel to chance.',
      },
      {
        q: 'Can we do Jaisalmer as a day trip from Jodhpur?',
        a:
          'It is possible and it is a poor idea. The driving alone fills most of a day, and the ' +
          'desert sunset — the reason people come — happens after the hour you would need to turn ' +
          'back. Two nights is the usual booking.',
      },
      {
        q: 'Will the car take us to the Sam dunes?',
        a:
          'To the dunes, yes; onto them, no. Vehicles stop at the edge and the last stretch is a ' +
          'camel or a local jeep. Say the dunes are on the plan when you book so the evening is ' +
          'allowed for.',
      },
    ],
  },
  'jaisalmer-to-jodhpur': {
    lede:
      'The same empty highway in reverse, and an easier drive for it — you know what is coming and ' +
      'Jodhpur has somewhere to be at the other end.',
    metaHook:
      'Straight run back through Pokhran. Morning departures leave the Jodhpur fort open on arrival.',
    road: [
      'Leaving Jaisalmer the road is clear from the edge of town and the first two hours are the ' +
        'emptiest. Pokhran comes at about the midpoint and is the sensible place to stop, because ' +
        'after it the villages are closer together and the traffic picks up.',
      'The last stretch into Jodhpur runs past Osian and then into city traffic, which is where ' +
        'the time goes. Mehrangarh is on the far side of the old town from this road, so allow for ' +
        'that if you are going straight there.',
      'If you are carrying on to Udaipur or Mount Abu, Jodhpur is a change of road rather than a ' +
        'night — but the two drives back to back make a long day, so most people break it here.',
    ],
    tips: [
      {
        title: 'Start early if the fort is the plan',
        body:
          'Mehrangarh takes a good two hours and closes in the evening. A morning departure from ' +
          'Jaisalmer gets you there with time; an afternoon one does not.',
      },
      {
        title: 'Keep the morning for the dunes',
        body:
          'Sunrise at Sam and then the drive back works well, and the road is at its emptiest ' +
          'early. It adds about an hour to the day.',
      },
      {
        title: 'Osian on the way in, not out',
        body:
          'Coming this direction Osian is in the last hour, when everyone is tired of the car. If ' +
          'you want it, do it on the way out instead.',
      },
    ],
    stops: [
      { name: 'Pokhran', note: 'Midpoint; fuel and a proper meal.' },
      { name: 'Osian', note: 'Temple cluster in the last hour before Jodhpur.' },
      { name: 'Mandore', note: 'Royal cenotaphs in a garden on the city edge.' },
    ],
    faqs: [
      {
        q: 'What is there to stop for on the way back?',
        a:
          'Pokhran for food, and Osian for the temples if you did not see them on the way out. ' +
          'Beyond those two the road is open desert, which is pleasant to drive and short on ' +
          'reasons to pull over.',
      },
      {
        q: 'Can we go on to Udaipur the same day?',
        a:
          'Only if you leave Jaisalmer at first light, and it makes for a very long day in the ' +
          'car. A night in Jodhpur between the two legs is how this is normally booked.',
      },
    ],
  },
  'bangalore-to-coorg': {
    lede:
      'Two usable roads and they are not the same drive. Mysore is longer and smoother; ' +
      'Kanakapura is shorter and slower.',
    metaHook:
      'Via Mysore for the smooth road, via Kanakapura for the short one. Friday evenings are the problem.',
    road: [
      'The Mysore highway is the one most drivers take: four lanes to Mysore, then Hunsur and ' +
        'Kushalnagar on good two-lane road, and the climb into Madikeri at the end. It is the ' +
        'faster route in practice even though it is the longer one on paper.',
      'The Kanakapura route cuts through Mysore district by smaller roads and is shorter in ' +
        'distance, but it is single-lane in stretches with villages on the carriageway. It is ' +
        'worth it on a weekday morning and not worth it in the rain.',
      'Getting out of Bangalore is most of the difficulty either way. A Friday evening departure ' +
        'can lose well over an hour before the city even ends, and the Mysore road carries the ' +
        'whole weekend out with it.',
    ],
    tips: [
      {
        title: 'Leave before seven, or after nine',
        body:
          'The Mysore road out of Bangalore is at its worst in the morning commute and on Friday ' +
          'evenings. Either beat it or let it pass; the difference is more than an hour.',
      },
      {
        title: 'Keep the car for the whole stay',
        body:
          'Abbey falls, Dubare, Talacauvery and Raja’s Seat are each a separate drive from ' +
          'Madikeri and there is almost no transport between them. Releasing the car on arrival ' +
          'is the mistake people make here.',
      },
      {
        title: 'The monsoon is the point, and the catch',
        body:
          'June to September is when Coorg looks like the photographs and when the ghat road is ' +
          'at its most slippery. If you are going then, allow extra time on the climb rather ' +
          'than booking a tight return.',
      },
    ],
    stops: [
      { name: 'Mysore', note: 'The natural lunch halt, and worth a night of its own.' },
      { name: 'Hunsur', note: 'Last town before the coffee country begins.' },
      { name: 'Kushalnagar', note: 'The Tibetan settlement at Bylakuppe is just off the road here.' },
    ],
    faqs: [
      {
        q: 'Which route to Coorg is better from Bangalore?',
        a:
          'Via Mysore for almost everyone — it is wider, better surfaced and quicker in real ' +
          'conditions. The Kanakapura road is shorter and makes sense only in dry weather on a ' +
          'weekday.',
      },
      {
        q: 'Is one night in Coorg enough?',
        a:
          'It is enough for Madikeri and one or two sights. Dubare and Talacauvery in opposite ' +
          'directions need a second day, which is why two nights is the common booking.',
      },
      {
        q: 'Can we add Mysore to the same trip?',
        a:
          'Yes, and it barely costs anything extra because it is on the way. A round trip that ' +
          'breaks at Mysore in one direction is charged on the distance driven, not as two ' +
          'bookings.',
      },
    ],
  },
  'coorg-to-bangalore': {
    lede:
      'Downhill out of the coffee and then the long run in. Sunday afternoon is the one thing ' +
      'worth planning around.',
    metaHook:
      'Easy road back through Kushalnagar and Mysore. Leave Coorg early on a Sunday or you will sit in it.',
    road: [
      'The descent from Madikeri is short and the road after Kushalnagar is good all the way to ' +
        'Mysore. From Mysore it is four-lane highway into Bangalore, which is the quick part and ' +
        'also the part that fills up.',
      'Sunday evening on the Mysore–Bangalore highway is the busiest stretch of road in the ' +
        'state, and the tolls back up along with it. Leaving Coorg in the morning rather than ' +
        'after lunch makes a bigger difference than any choice of route.',
      'Bylakuppe and the Namdroling monastery are just off this road near Kushalnagar and take ' +
        'about an hour, which is the best use of an early start if you have one.',
    ],
    tips: [
      {
        title: 'Out by nine on a Sunday',
        body:
          'The traffic builds from Mysore inwards through the afternoon. A morning departure gets ' +
          'you in before it; a lunchtime one does not.',
      },
      {
        title: 'Stop at Bylakuppe, not at Mysore',
        body:
          'If you only have time for one halt, the golden temple at Namdroling is the better one ' +
          'on this leg — Mysore deserves more than the hour you will give it on a drive home.',
      },
    ],
    faqs: [
      {
        q: 'When should we leave Coorg for Bangalore?',
        a:
          'In the morning, especially on a Sunday. The road is good but the last hundred ' +
          'kilometres carry the entire weekend back into the city, and that is where the time ' +
          'goes.',
      },
      {
        q: 'Can we be dropped at Bangalore airport?',
        a:
          'Yes. Mention it when you book — the airport is on the north side of the city and this ' +
          'road comes in from the south-west, so the driver will route around rather than ' +
          'through.',
      },
    ],
  },
};

/** The editorial for a route, or `undefined` when it has none. */
export function routeCopy(fromSlug: string, toSlug: string): RouteCopy | undefined {
  return COPY[`${fromSlug}-to-${toSlug}`];
}

/** How many routes carry hand-written copy — used by a test and worth knowing. */
export const ROUTES_WITH_COPY = Object.keys(COPY);

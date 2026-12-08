import type { Destination } from './types';
import { SHEKHAWATI } from './feeders';

export const RAJASTHAN: Destination[] = [
  {
    name: 'Nathdwara',
    state: 'Rajasthan',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Shrinathji — the Pushtimarg seat near Udaipur',
    blurb:
      'Nathdwara is the Shrinathji temple and little else, and that is enough — it is the principal seat of the Pushtimarg tradition and draws Gujarati and Rajasthani families in numbers all year. Darshan happens in fixed sessions through the day with the doors shut between them, so arriving at a random hour means waiting for the next one. Phones are not allowed inside and there are lockers at the gate.',
    from: ['udaipur', 'ahmedabad', 'jaipur', 'jodhpur', 'bhilwara', 'chittorgarh', 'surat', 'rajkot'],
  },
  {
    name: 'Eklingji',
    state: 'Rajasthan',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The Mewar family temple at Kailashpuri',
    blurb:
      'Eklingji is the deity the Maharanas of Mewar ruled as regents for, and the temple complex at Kailashpuri is a walled group of shrines rather than a single building. It sits right beside the Udaipur–Nathdwara road, which is the only sensible way to see it: as a stop on that drive rather than a trip of its own. Like Nathdwara it opens in sessions, and the two sets of hours do not line up, so ask the driver to plan the order.',
    from: ['udaipur', 'ahmedabad', 'jodhpur', 'bhilwara', 'chittorgarh', 'jaipur'],
  },
  {
    name: 'Pushkar',
    state: 'Rajasthan',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The Brahma temple and the lake ghats',
    blurb:
      'Pushkar holds one of the very few temples to Brahma anywhere, around a lake ringed by fifty-two ghats. It is a short hop over the hill from Ajmer, and most trips take in the Dargah there in the same run. The camel fair in Kartik turns the whole town over to it and accommodation triples — go then on purpose or avoid it on purpose, but do not arrive unaware.',
    bestTime: 'October to March; the fair falls in November.',
    from: ['ajmer', 'jaipur', 'jodhpur', 'udaipur', 'kota', 'delhi', 'bhilwara'],
  },
  {
    name: 'Ajmer Sharif',
    state: 'Rajasthan',
    slug: 'ajmer-sharif',
    kind: 'pilgrimage',
    tradition: 'sufi',
    knownFor: 'The dargah of Khwaja Moinuddin Chishti',
    blurb:
      'The dargah is in the middle of the old city and the lanes around it are closed to cars well before you reach the Nizam Gate, so every visit ends with a walk through the bazaar — which most people find is half the experience. It draws visitors of every faith, and the Urs in Rajab fills the city completely. Pushkar is over the hill and almost every booking does both on the same day.',
    bestTime: 'October to March. The Urs dates shift with the lunar calendar.',
    from: ['jaipur', 'ajmer', 'jodhpur', 'udaipur', 'kota', 'delhi', 'gurugram', 'bhilwara'],
  },
  {
    name: 'Salasar Balaji',
    state: 'Rajasthan',
    slug: 'salasar-balaji',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The Hanuman shrine in Shekhawati',
    blurb:
      'Salasar is one of the three Hanuman shrines of the Shekhawati circuit and is almost always driven together with Khatu Shyam Ji, which is in the same direction from Jaipur. The idol here is unusual in having a beard and moustache. Chaitra and Ashwin Purnima bring fairs that put a quarter of a million people on roads built for a fraction of that.',
    bestTime: 'October to March.',
    from: [...SHEKHAWATI, 'ajmer', 'hanumangarh'],
  },
  {
    name: 'Khatu Shyam Ji',
    state: 'Rajasthan',
    slug: 'khatu-shyam-ji',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The Khatushyamji temple in Sikar district',
    blurb:
      'Khatu draws crowds out of all proportion to the size of the town, particularly on Ekadashi and during the Phalgun mela, when the last few kilometres are effectively closed to vehicles and everyone walks. On an ordinary weekday it is a straightforward run from Jaipur or Delhi. Most people pair it with Salasar Balaji, which is in the same direction.',
    from: [...SHEKHAWATI, 'ajmer'],
  },
  {
    name: 'Mehandipur Balaji',
    state: 'Rajasthan',
    slug: 'mehandipur-balaji',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'A Hanuman temple on the Jaipur–Agra road',
    blurb:
      'Mehandipur sits on the Jaipur–Agra highway in Dausa district and is known for the exorcism rites performed there, which makes it unlike anywhere else on this list — visitors should know what they are walking into. Taking prasad out of the precinct, and eating anything inside the town, are both against local custom. Because it is on a main highway it is commonly a stop rather than a destination.',
    from: ['jaipur', 'agra', 'delhi', 'gurugram', 'bharatpur', 'alwar', 'kota'],
  },
  {
    name: 'Sanwaliya Seth',
    state: 'Rajasthan',
    slug: 'sanwaliya-seth',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The Krishna temple at Mandaphiya near Chittorgarh',
    blurb:
      'Sanwaliya Seth is a Krishna temple with a reputation among traders and business families, and the donation counts here are a local legend in their own right. It is at Mandaphiya on the Chittorgarh–Udaipur road, so it folds into that drive without a detour. Amavasya and the days around Diwali are when the queues stretch out of the complex.',
    from: ['chittorgarh', 'udaipur', 'bhilwara', 'kota', 'jaipur', 'ahmedabad'],
  },
  {
    name: 'Karni Mata Temple',
    state: 'Rajasthan',
    slug: 'karni-mata-temple',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The Deshnoke temple and its rats',
    blurb:
      'The temple at Deshnoke, south of Bikaner, is home to thousands of rats that are treated as sacred and are fed in the precinct — you walk barefoot among them, which is the whole reason people either go or do not. It is a short run off the Bikaner–Jodhpur road. Early morning is both the quietest time and the one the rats are most active.',
    bestTime: 'October to March.',
    from: ['bikaner', 'jodhpur', 'jaipur', 'ajmer', 'sri-ganganagar', 'hanumangarh'],
  },
  {
    name: 'Mount Abu',
    state: 'Rajasthan',
    slug: 'mount-abu',
    kind: 'hill',
    tradition: 'jain',
    sets: ['jain-tirth'],
    knownFor: "Rajasthan's only hill station, and the Dilwara temples",
    blurb:
      'Mount Abu is the one hill station Rajasthan has, and the Dilwara temples are the reason to go even if the weather were ordinary — marble carved so thin the light comes through it. The climb up is a proper ghat with a checkpost at the bottom. Dilwara admits visitors only in the afternoon window and bans phones and cameras entirely, which surprises most first-timers.',
    bestTime: 'October to March, or as a summer escape from the plains.',
    from: ['udaipur', 'ahmedabad', 'jodhpur', 'palanpur', 'jaipur', 'surat', 'gandhinagar'],
  },
  {
    name: 'Ranakpur',
    state: 'Rajasthan',
    kind: 'temple',
    tradition: 'jain',
    sets: ['jain-tirth'],
    knownFor: 'A Jain temple on 1,444 carved marble pillars',
    blurb:
      'Ranakpur is one building, and it is worth the detour for that building alone — fourteen hundred-odd pillars, no two carved the same, in a valley in the Aravallis. It falls naturally on the Udaipur–Jodhpur road, so the sensible way to see it is as a stop on that drive rather than a trip out and back. Non-Jain visitors are admitted after the morning worship.',
    from: ['udaipur', 'jodhpur', 'pali', 'jaipur', 'ahmedabad'],
  },
  {
    name: 'Nakoda',
    state: 'Rajasthan',
    kind: 'temple',
    tradition: 'jain',
    sets: ['jain-tirth'],
    knownFor: 'The Nakoda Parshvanath tirth in Barmer district',
    blurb:
      'Nakoda is a walled Jain tirth at the foot of a low hill in Barmer district, remote enough that it is a deliberate journey rather than a stop — which is part of why it feels different from Ranakpur or Dilwara. The complex runs its own dharamshala and bhojanshala, so most visitors stay the night rather than driving back. The road in from the Jodhpur side is the better of the two approaches.',
    bestTime: 'October to March. Summer here is desert heat.',
    from: ['jodhpur', 'pali', 'ahmedabad', 'udaipur', 'jaipur', 'surat'],
  },
  {
    name: 'Kumbhalgarh',
    state: 'Rajasthan',
    kind: 'heritage',
    knownFor: 'A hill fort behind the second-longest wall in the world',
    blurb:
      'Kumbhalgarh is a fort wall thirty-six kilometres long wrapped over the Aravalli ridges, with the palace at the top and a wildlife sanctuary below. It is usually driven together with Ranakpur, which is close, and the pair make a full day out of Udaipur. The evening light-and-sound show means staying until after dark, so decide that before you set off.',
    bestTime: 'October to March.',
    from: ['udaipur', 'jodhpur', 'pali', 'jaipur', 'ahmedabad', 'bhilwara'],
  },
  {
    name: 'Chittorgarh',
    state: 'Rajasthan',
    kind: 'heritage',
    knownFor: "India's largest fort, and the Vijay Stambh",
    blurb:
      'Chittorgarh fort is enormous — it is not a monument you walk around but a hill with a road over it, which is why the car goes up with you. The Vijay Stambh, the two tanks and the palaces are spread far enough apart that doing it on foot in summer is a mistake. It sits on the Udaipur–Kota road and is easy to fold into a longer Rajasthan hire.',
    from: ['udaipur', 'bhilwara', 'kota', 'jaipur', 'ajmer', 'ahmedabad'],
  },
  {
    name: 'Ranthambore',
    state: 'Rajasthan',
    kind: 'wildlife',
    knownFor: 'Tigers among the ruins of a hill fort',
    blurb:
      'Ranthambore safaris run in fixed morning and afternoon slots in park vehicles, booked online ahead — your hired car brings you to Sawai Madhopur and waits. Zones are allotted, not chosen, and the fort inside the park is open separately and free to visit. The park shuts for the monsoon.',
    bestTime: 'October to April. Closed July to September.',
    from: ['jaipur', 'kota', 'delhi', 'agra', 'ajmer', 'udaipur', 'bharatpur'],
  },
  {
    name: 'Jaisalmer',
    state: 'Rajasthan',
    kind: 'heritage',
    knownFor: 'A living fort in yellow sandstone, and the Sam dunes',
    blurb:
      'Jaisalmer is the only fort in India that people still live inside, which is why it looks nothing like Amber or Mehrangarh — lanes, shops and houses packed into the walls, with the Jain temples and Patwon ki Haveli below. The dunes at Sam and the quieter Khuri are forty kilometres out and that evening drive is half the trip. It is a long haul from anywhere, with nothing much on the road in between, so leave early.',
    bestTime: 'October to March. The desert festival is in February.',
    from: ['jodhpur', 'bikaner', 'jaipur', 'udaipur', 'ajmer', 'pali', 'ahmedabad'],
  },
  {
    name: 'Bundi',
    state: 'Rajasthan',
    kind: 'heritage',
    knownFor: 'Taragarh fort, the Garh Palace murals and stepwells',
    blurb:
      'Bundi has the painted chambers that Kipling wrote about and almost none of the crowds that go with them — the Chitrashala murals in the Garh Palace, Taragarh fort above it, and the Raniji ki Baori stepwell in the town. It is a short run from Kota and the usual way to see it is as a break on the Jaipur-to-Udaipur or Kota-to-Chittorgarh drive. Monkeys on the palace stairs are a real nuisance; carry a stick like the locals do.',
    bestTime: 'October to March.',
    from: ['kota', 'jaipur', 'udaipur', 'ajmer', 'chittorgarh', 'bhilwara', 'tonk'],
  },
  {
    name: 'Mandawa',
    state: 'Rajasthan',
    kind: 'heritage',
    knownFor: 'Painted Shekhawati havelis in the Shekhawati desert belt',
    blurb:
      'Mandawa is the easiest base in Shekhawati, a town of merchant havelis with frescoed walls inside and out, many of them half-abandoned and some converted into hotels. Nawalgarh, Fatehpur and Dundlod are the other painted towns within an hour, and seeing more than one is the point of the trip — they are too spread out for anything but a car. Entry to several havelis is through a caretaker who expects a small fee.',
    bestTime: 'October to March.',
    from: SHEKHAWATI,
  },
  {
    name: 'Sariska',
    state: 'Rajasthan',
    kind: 'wildlife',
    knownFor: 'A tiger reserve in the Aravallis, with the Kankwari fort',
    blurb:
      'Sariska is the closest tiger reserve to Delhi and the one that was repopulated after it lost its tigers entirely in 2004, so sightings are rarer than at Ranthambore but the drive is far shorter. Safaris are park gypsies from Sariska gate in fixed slots. The Pandupol Hanuman temple inside the park is open to pilgrims on Tuesdays and Saturdays, which is when the tracks are busiest.',
    bestTime: 'October to June. Core zones close in the monsoon.',
    from: ['alwar', 'jaipur', 'delhi', 'gurugram', 'bharatpur', 'ajmer', 'faridabad'],
  },
  {
    name: 'Keoladeo National Park',
    state: 'Rajasthan',
    slug: 'keoladeo',
    kind: 'wildlife',
    knownFor: 'The Bharatpur bird sanctuary, on the Agra–Jaipur road',
    blurb:
      'Keoladeo is a man-made wetland at Bharatpur and the best bird site in north India, with painted storks and thousands of winter migrants on the shallow water. No motor vehicles go inside: it is a cycle, a cycle-rickshaw with a guide, or a walk along the raised bund. It sits between Agra and Jaipur, which makes it the natural second morning of a Golden Triangle drive, and Fatehpur Sikri is twenty minutes away.',
    bestTime: 'November to February for migrants.',
    from: ['bharatpur', 'agra', 'jaipur', 'delhi', 'alwar', 'gurugram', 'mathura'],
  },
  {
    name: 'Osian',
    state: 'Rajasthan',
    kind: 'heritage',
    tradition: 'hindu',
    knownFor: 'Eighth-century temple ruins and dunes north of Jodhpur',
    blurb:
      'Osian was a Gupta-era trading town and what survives is a scatter of sandstone temples, the Sachiya Mata shrine still in worship on a hill and a Mahavira temple the Jain community maintains. The dunes behind it are the closest desert camp to Jodhpur, which is why a lot of Jaisalmer-length trips stop here instead. It is out on the Bikaner road and an easy half day.',
    bestTime: 'October to March.',
    from: ['jodhpur', 'bikaner', 'jaipur', 'pali', 'ajmer', 'jaisalmer', 'beawar'],
  },
  {
    name: 'Bhangarh',
    state: 'Rajasthan',
    kind: 'heritage',
    knownFor: 'A deserted fort town between Jaipur and Alwar',
    blurb:
      'Bhangarh is an abandoned seventeenth-century town — a bazaar street, temples and a palace at the back of the valley — and the Archaeological Survey board at the gate forbidding entry between sunset and sunrise is the reason most people have heard of it. In daylight it is simply one of the better-preserved ruined towns in India and almost empty. Abhaneri and Sariska are on the same loop.',
    bestTime: 'October to March. Gates shut at sunset, strictly.',
    from: ['jaipur', 'alwar', 'delhi', 'gurugram', 'bharatpur', 'ajmer', 'tonk'],
  },
  {
    name: 'Abhaneri',
    state: 'Rajasthan',
    kind: 'heritage',
    knownFor: 'Chand Baori, a stepwell of thirteen storeys and 3,500 steps',
    blurb:
      'Chand Baori at Abhaneri is the deepest and most photographed stepwell in India — a square shaft of criss-crossing stairs going down thirteen levels, with a pavilion on one side. The Harshat Mata temple beside it was broken up by Mahmud of Ghazni and partly reassembled. It is just off the Jaipur–Agra highway, which makes it the best possible break on that drive and one most people miss.',
    bestTime: 'October to March.',
    from: ['jaipur', 'bharatpur', 'alwar', 'agra', 'delhi', 'ajmer', 'tonk'],
  },
];

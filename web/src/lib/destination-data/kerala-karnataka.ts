import type { Destination } from './types';
import { KA_COAST, KA_SOUTH, KERALA } from './feeders';

export const KERALA_KARNATAKA: Destination[] = [
  // ── Kerala ────────────────────────────────────────────────────────────────
  {
    name: 'Sabarimala',
    state: 'Kerala',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'The Ayyappa shrine in the Periyar forest',
    blurb:
      'Sabarimala is a forest shrine and the road stops a long way short of it: vehicles go no further than Pamba, and from there it is a climb of some kilometres through the reserve on foot. The pilgrimage season is the other hard constraint — the temple opens for the Mandala Pooja weeks from mid-November to late December, for Makaravilakku in mid-January, and for a few days each Malayalam month, and is shut otherwise. Pilgrims observe a forty-one day vratham before coming.',
    bestTime: 'The Mandala season, mid-November to mid-January. Closed most of the year.',
    from: [...KERALA, 'madurai', 'coimbatore', 'bangalore', 'chennai'],
  },
  {
    name: 'Guruvayur',
    state: 'Kerala',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Guruvayurappan, and the temple elephants at Punnathur Kotta',
    blurb:
      'Guruvayur is the most visited temple in Kerala and it keeps a strict traditional discipline: entry is restricted to Hindus, men wear a dhoti with no shirt and women a sari or set-mundu, and shirts and trousers are left outside — worth knowing before you arrive rather than at the gate. It is also the most popular wedding temple in the state, so mornings in the Malayalam marriage months are extremely full. Punnathur Kotta, where the temple elephants live, is a short drive away.',
    bestTime: 'October to March.',
    from: [...KERALA, 'palakkad', 'malappuram', 'coimbatore', 'bangalore'],
  },
  {
    name: 'Padmanabhaswamy Temple',
    state: 'Kerala',
    slug: 'padmanabhaswamy-temple',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Vishnu reclining, in the heart of Thiruvananthapuram',
    blurb:
      'Padmanabhaswamy is a reclining Vishnu in a granite and gold complex in the old fort quarter of Thiruvananthapuram, and the dress code is the same strict one as Guruvayur — dhoti for men, sari or set-mundu for women, available on hire at the entrance. Entry is restricted to Hindus. It is deep in the old city, so the practical pattern is to park outside the fort walls and walk in.',
    bestTime: 'October to March.',
    from: [...KERALA, 'nagercoil', 'madurai', 'bangalore', 'coimbatore'],
  },
  {
    name: 'Munnar',
    state: 'Kerala',
    kind: 'hill',
    knownFor: 'Tea country in the Western Ghats',
    blurb:
      'Munnar is tea estates on steep hillsides, and the things worth seeing — Eravikulam, Mattupetty, Top Station — are far enough apart along narrow estate roads that the car is doing real work all day. The Kochi approach is the usual one and the climb is long. Landslide closures in heavy monsoon are a genuine consideration rather than a theoretical one.',
    bestTime: 'September to March.',
    from: [...KERALA, 'madurai', 'coimbatore', 'bangalore'],
  },

  // ── Karnataka: the coastal temple belt ────────────────────────────────────
  {
    name: 'Udupi',
    state: 'Karnataka',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The Krishna temple, seen through the Kanakana Kindi window',
    blurb:
      'At Udupi the Krishna idol is viewed through a nine-holed silver window — the Kanakana Kindi — rather than from inside the sanctum, which is unlike anywhere else and is the thing people come away talking about. The town is the seat of the Madhva tradition and the eight mathas around the temple rotate custody of it. Malpe beach and St Mary’s Island are a short drive, and the local food is a reason of its own.',
    bestTime: 'October to March.',
    from: [...KA_COAST, 'kochi', 'bangalore', 'mysore', 'kozhikode'],
  },
  {
    name: 'Dharmasthala',
    state: 'Karnataka',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Manjunatha, run by a Jain family for a Shaiva shrine',
    blurb:
      'Dharmasthala is unusual in its arrangement — a Shiva temple administered for centuries by a Jain family, with Vaishnava priests — and in the scale of what it gives away: free meals and accommodation for every visitor, in very large numbers. The temple is in the Netravati valley inland from Mangalore on a good road. Most trips carry on to Kukke Subramanya, which is close.',
    bestTime: 'October to March.',
    from: [...KA_COAST, 'bangalore', 'mysore', 'kochi', 'kozhikode'],
  },
  {
    name: 'Kukke Subramanya',
    state: 'Karnataka',
    slug: 'kukke-subramanya',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'A serpent shrine below Kumara Parvatha',
    blurb:
      'Kukke Subramanya is where people come for the Sarpa Samskara and Ashlesha Bali rites, performed for naga dosha, which are booked in advance and take a morning. The setting is the reason to stay longer than the ritual: dense Western Ghats forest with Kumara Parvatha behind it, which is also one of the hardest treks in the south. It is a short drive from Dharmasthala and the two are almost always one trip.',
    bestTime: 'October to March.',
    from: [...KA_COAST, 'bangalore', 'mysore', 'kozhikode', 'kochi'],
  },
  {
    name: 'Kollur Mookambika',
    state: 'Karnataka',
    slug: 'kollur-mookambika',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Mookambika below the Kodachadri hills',
    blurb:
      'Kollur draws a particular kind of visitor — it is the temple Kerala families bring children to for Vidyarambham, the first writing of letters — and the Saraswati association runs through everything about the place. It sits at the foot of Kodachadri in the Ghats, and the jeep trip up to the Sarvajna Peetha at the summit is the other half of the trip for many. The road in from Udupi or Shimoga is good.',
    bestTime: 'October to March.',
    from: [...KA_COAST, 'bangalore', 'kochi', 'kozhikode', 'davanagere'],
  },
  {
    name: 'Sringeri',
    state: 'Karnataka',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The first of the Shankaracharya mathas, on the Tunga',
    blurb:
      'Sringeri is the southern matha Adi Shankara is held to have established first, and the Vidyashankara temple in the complex is the building to spend time on — part Hoysala, part Vijayanagara, with twelve pillars for the zodiac. The Tunga runs beside it and the fish in it are fed and unafraid. Horanadu is a short drive further into the Ghats and the two are usually done together.',
    bestTime: 'October to March, and the monsoon if you like the Ghats wet.',
    from: ['shimoga', 'mangalore', 'udupi', 'bangalore', 'mysore', 'hubli', 'davanagere'],
  },
  {
    name: 'Horanadu',
    state: 'Karnataka',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Annapoorneshwari, deep in the Chikmagalur Ghats',
    blurb:
      'Horanadu is the Annapoorneshwari temple, and in keeping with the deity nobody leaves without being fed — the temple serves meals to every visitor and runs free lodging. It is well inside the Ghats on narrow, winding roads through coffee country, which makes the drive the memorable part. Sringeri and Kalasa are close, and most itineraries string the three together.',
    bestTime: 'October to March.',
    from: ['shimoga', 'mangalore', 'bangalore', 'mysore', 'udupi', 'hubli'],
  },
  {
    name: 'Murudeshwar',
    state: 'Karnataka',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'A Shiva colossus on a headland over the Arabian Sea',
    blurb:
      'Murudeshwar is a very large modern Shiva figure on a headland with the sea on three sides, and a twenty-storey gopuram with a lift to the top for the view — which is unlike any other temple on this list and is exactly why people stop. The old shrine below is the religious centre of it. It sits on the coastal highway between Gokarna and Udupi, so it is a stop on that drive rather than a detour.',
    bestTime: 'October to March.',
    from: [...KA_COAST, 'panaji', 'belgaum', 'bangalore'],
  },
  {
    name: 'Gokarna',
    state: 'Karnataka',
    kind: 'beach',
    tradition: 'hindu',
    knownFor: 'Mahabaleshwar temple and the beaches below it',
    blurb:
      'Gokarna is a temple town first and a beach town second, and the two halves barely overlap — the Atmalinga at Mahabaleshwar draws pilgrims while Om and Kudle beaches, reached over the headland, draw an entirely different crowd. Road access stops short of the far beaches; the last stretch is a walk or a boat.',
    bestTime: 'October to March.',
    from: ['hubli', 'panaji', 'mangalore', 'bangalore', 'belgaum', 'pune'],
  },

  // ── Interior Karnataka ────────────────────────────────────────────────────
  {
    name: 'Shravanabelagola',
    state: 'Karnataka',
    kind: 'pilgrimage',
    tradition: 'jain',
    sets: ['jain-tirth'],
    knownFor: 'The Gommateshwara colossus on Vindhyagiri',
    blurb:
      'Shravanabelagola is a single seventeen-metre figure of Bahubali carved from one rock at the top of Vindhyagiri, reached by around six hundred steps cut into the hillside — barefoot, as the whole hill is a temple. The smaller Chandragiri hill opposite holds older Jain basadis and is much quieter. The Mahamastakabhisheka, the anointing of the statue, happens roughly once every twelve years and is an event on a national scale.',
    bestTime: 'October to February. Climb early; the rock gets hot.',
    from: [...KA_SOUTH, 'hubli', 'kochi', 'hospet'],
  },
  {
    name: 'Hampi',
    state: 'Karnataka',
    kind: 'heritage',
    knownFor: 'The ruins of Vijayanagara among boulder fields',
    blurb:
      'Hampi is a landscape rather than a monument — temples, bazaars and a royal enclosure scattered across kilometres of granite boulders, which is exactly why a vehicle changes the trip here. Virupaksha is still a working temple in the middle of the ruins. The river divides the site and the crossing by coracle is seasonal.',
    bestTime: 'October to February.',
    from: ['hubli', 'hospet', 'bangalore', 'hyderabad', 'belgaum', 'mangalore', 'pune'],
  },
];

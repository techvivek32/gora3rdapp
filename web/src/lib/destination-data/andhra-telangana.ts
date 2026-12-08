import type { Destination } from './types';
import { AP_COAST, AP_RAYALASEEMA, TS } from './feeders';

export const ANDHRA_TELANGANA: Destination[] = [
  {
    name: 'Tirupati',
    state: 'Andhra Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Venkateswara at Tirumala, on the hill above the town',
    blurb:
      'The temple is not in Tirupati but at Tirumala, up a one-way ghat road above it, and that is the single most useful thing to know when hiring a car: the drive up and the drive down use different roads and both have a vehicle check at the toll gate. Darshan is a slot system — Sarva Darshan queues for hours, the paid and special entry tickets are booked online well ahead. Srikalahasti and Kanipakam are both within reach and commonly added.',
    bestTime: 'October to March. Brahmotsavam in September or October is the peak.',
    from: [...AP_RAYALASEEMA, 'chennai', 'bangalore', 'hyderabad', 'vellore'],
  },
  {
    name: 'Srikalahasti',
    state: 'Andhra Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['pancha-bhoota'],
    knownFor: 'The air element, and the Rahu–Ketu rites',
    blurb:
      'Srikalahasti is the air element of the Pancha Bhoota, and the lamp in the inner sanctum flickers without any draught you can find, which is the point. Most visitors come for the Rahu–Ketu pooja, performed here more than anywhere else and booked for a slot. It is a short drive from Tirupati, so very nearly every Tirumala trip includes it.',
    bestTime: 'October to March.',
    from: [...AP_RAYALASEEMA, 'chennai', 'bangalore', 'nellore'],
  },
  {
    name: 'Srisailam',
    state: 'Andhra Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['jyotirlinga', 'shakti-peetha'],
    knownFor: 'Mallikarjuna and Bhramaramba — a Jyotirlinga and a Shakti Peetha together',
    blurb:
      'Srisailam is the rare site that is both a Jyotirlinga and a Shakti Peetha, which is why it appears on two different pilgrimage lists. It sits in the Nallamala hills above the Krishna, and the drive in from either side goes through tiger reserve forest on a road that closes to traffic at night — that gate timing decides the whole plan. The dam and the Patala Ganga ropeway down to the river are the other half of the visit.',
    bestTime: 'October to March. Check the forest road timings before you set off.',
    from: ['hyderabad', 'kurnool', 'guntur', 'vijayawada', 'nalgonda', 'mahbubnagar', 'bangalore'],
  },
  {
    name: 'Kanaka Durga Temple',
    state: 'Andhra Pradesh',
    slug: 'kanaka-durga-temple',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'Durga on Indrakeeladri hill above the Krishna',
    blurb:
      'Kanaka Durga stands on Indrakeeladri hill in the middle of Vijayawada with the Krishna below it, and there is a road to the top as well as the steps — which matters, because the climb is steep and exposed. Dasara here is a ten-day state occasion rather than a temple festival. The barrage and the Prakasam promenade below are where most visitors end the evening.',
    bestTime: 'October to March.',
    from: [...AP_COAST, 'hyderabad', 'ongole', 'nalgonda'],
  },
  {
    name: 'Simhachalam',
    state: 'Andhra Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Varaha Lakshmi Narasimha, on a hill above Visakhapatnam',
    blurb:
      'Simhachalam is on a hill at the edge of Visakhapatnam, reached by a ghat road that climbs through what is now a reserve forest. The idol is kept covered in sandalwood paste all year and is revealed in its actual form on one day — Chandanotsavam, in April or May — which is the day the hill is impassable. The temple architecture is Kalinga rather than Dravidian, which surprises most first visits.',
    bestTime: 'October to March.',
    from: ['visakhapatnam', 'rajahmundry', 'kakinada', 'vijayawada', 'bhubaneswar', 'eluru'],
  },
  {
    name: 'Annavaram',
    state: 'Andhra Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Satyanarayana Swamy on Ratnagiri hill',
    blurb:
      'Annavaram is where people come to have the Satyanarayana Vratam performed, and the temple runs it in large organised batches through the morning — booking the slot in advance is the difference between a visit and a wait. The shrine is at the top of Ratnagiri with a road all the way up. It is directly on the Visakhapatnam–Rajahmundry highway, which makes it a stop rather than a detour.',
    bestTime: 'October to March.',
    from: ['kakinada', 'rajahmundry', 'visakhapatnam', 'vijayawada', 'eluru', 'guntur'],
  },
  {
    name: 'Ahobilam',
    state: 'Andhra Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Nine Narasimha shrines up a gorge in the Nallamalas',
    blurb:
      'Ahobilam is nine separate Narasimha shrines spread up a gorge in the Nallamala hills — Lower Ahobilam has the road and the main temple, Upper Ahobilam is a jeep track and the rest are treks of varying seriousness above it. Doing all nine is a two-day undertaking with a guide; most visitors do the lower two or three. The forest setting is the reason people who go come back.',
    bestTime: 'October to February. The upper shrines are hard going in heat.',
    from: ['kurnool', 'hyderabad', 'anantapur', 'kadapa', 'guntur', 'bangalore'],
  },
  {
    name: 'Mantralayam',
    state: 'Andhra Pradesh',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'The brindavana of Raghavendra Swamy on the Tungabhadra',
    blurb:
      'Mantralayam is the samadhi of Raghavendra Swamy, and it draws Madhva families from Karnataka and Maharashtra in a steady stream all year rather than in festival spikes. It is a small place on the Tungabhadra with the temple, the river and little else — which is the appeal. It is close to the Karnataka border and often combined with Hampi on the same hire.',
    bestTime: 'October to March.',
    from: ['kurnool', 'hospet', 'bellary', 'raichur', 'hyderabad', 'bangalore', 'anantapur'],
  },
  {
    name: 'Yadagirigutta',
    state: 'Telangana',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Yadadri — Lakshmi Narasimha, rebuilt in stone',
    blurb:
      'Yadagirigutta, now usually called Yadadri, has been rebuilt from the ground up in black granite over recent years and is the most visited temple in Telangana. The shrine is a cave temple at the core with the new complex around it, on a hill with a road to the top. It is a straightforward run from Hyderabad on the Warangal highway, which makes it the standard half-day pilgrimage out of the city.',
    bestTime: 'October to March.',
    from: [...TS, 'nalgonda', 'vijayawada', 'khammam'],
  },
  {
    name: 'Bhadrachalam',
    state: 'Telangana',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Sita Ramachandra Swamy on the Godavari',
    blurb:
      'Bhadrachalam is the Rama temple on the bank of the Godavari, and Sri Rama Navami here is a state occasion — the kalyanam is performed publicly and the town cannot hold the crowd that comes for it. The rest of the year it is quiet, and the ghats below the temple are the best part of an evening. Parnasala, where the Ramayana exile is placed, is a short run upriver.',
    bestTime: 'October to March; Rama Navami in March or April.',
    from: ['khammam', 'hyderabad', 'warangal', 'vijayawada', 'rajahmundry', 'eluru'],
  },
];

import type { Destination } from './types';
import { TN_NORTH, TN_SOUTH, TN_WEST } from './feeders';

export const TAMIL_NADU: Destination[] = [
  // ── Pancha Bhoota Stalams ─────────────────────────────────────────────────
  {
    name: 'Kanchipuram',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['pancha-bhoota', 'sapta-puri'],
    knownFor: 'Ekambareswarar — the earth element — and a city of temples',
    blurb:
      'Kanchipuram is one of the Sapta Puri and a temple town in the fullest sense: Ekambareswarar for the earth element, Kailasanathar for the oldest stonework, Varadaraja Perumal and Kamakshi Amman all within a few kilometres of each other. That spread is the reason a car for the day is the right way to do it rather than a drop. The silk weaving is the other half of most visits.',
    bestTime: 'November to February.',
    from: [...TN_NORTH, 'tiruchirappalli', 'bangalore', 'puducherry'],
  },
  {
    name: 'Thiruvanaikaval',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['pancha-bhoota'],
    knownFor: 'Jambukeswarar — the water element — beside Tiruchirappalli',
    blurb:
      'Jambukeswarar at Thiruvanaikaval represents water, and the sanctum has an underground spring that keeps the lingam permanently wet — which is the thing to look for rather than being told about afterwards. It is on Srirangam island just outside Tiruchirappalli, minutes from the Ranganathaswamy temple, so the two are always one trip. Five concentric walls make the complex larger than it looks from the road.',
    bestTime: 'November to February.',
    from: [...TN_SOUTH, 'chennai', 'coimbatore', 'thanjavur', 'salem'],
  },
  {
    name: 'Tiruvannamalai',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['pancha-bhoota'],
    knownFor: 'Arunachaleswarar — the fire element — and the Girivalam',
    blurb:
      'Tiruvannamalai is the fire element, and the temple is one of the largest in India with a gopuram you can see from well outside the town. The other half of the place is Arunachala hill itself: the Girivalam, a barefoot walk of some fourteen kilometres around its base, done through the night on full moon, and Ramana Maharshi’s ashram on the lower slope. Karthigai Deepam in November or December lights a beacon on the summit and fills the town past capacity.',
    bestTime: 'November to February. Full moon nights for the Girivalam.',
    from: [...TN_NORTH, 'puducherry', 'bangalore', 'tiruchirappalli', 'coimbatore'],
  },
  {
    name: 'Chidambaram',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['pancha-bhoota'],
    knownFor: 'Nataraja — the space element — and the Chit Sabha',
    blurb:
      'Chidambaram is the space element and the home temple of Nataraja, Shiva as the dancer; the inner shrine, the Chit Sabha, has a gold-plated roof and the Dikshitar priests who serve it are a hereditary community. The complex is enormous and the four gopurams face the cardinal directions. It is a short drive from Puducherry or Cuddalore, and Pichavaram’s mangroves are close enough to add.',
    bestTime: 'November to February.',
    from: ['cuddalore', 'puducherry', 'chennai', 'thanjavur', 'tiruchirappalli', 'vellore'],
  },

  // ── Arupadai Veedu ────────────────────────────────────────────────────────
  {
    name: 'Thiruparankundram',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['arupadai-veedu'],
    knownFor: 'The first abode of Murugan, in a rock-cut cave near Madurai',
    blurb:
      'Thiruparankundram is the first of Murugan’s six abodes and the sanctum is cut into the rock of the hill itself, which makes it feel quite different from the gopuram-and-courtyard temples around it. It is a short drive from the middle of Madurai, so it is normally done on the same day as Meenakshi rather than as a trip of its own. The approach lanes are narrow and the car parks short of the temple; the climb to the upper shrines is steps all the way.',
    bestTime: 'November to February.',
    from: [...TN_SOUTH, 'chennai', 'coimbatore', 'kochi'],
  },
  {
    name: 'Pazhamudircholai',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['arupadai-veedu'],
    knownFor: 'The sixth abode of Murugan, in forest north of Madurai',
    blurb:
      'Pazhamudircholai is the last of the six to be visited and the least built up: a small temple in forest on the Alagar hills north of Madurai, with the larger Azhagar Kovil partway up the same road. The last stretch climbs through the reserve and is narrow. Most people do this and Thiruparankundram on either side of a Madurai day, which closes the circuit.',
    bestTime: 'November to February.',
    from: [...TN_SOUTH, 'chennai', 'coimbatore'],
  },
  {
    name: 'Thiruchendur',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['arupadai-veedu'],
    knownFor: 'Murugan on the shore of the Gulf of Mannar',
    blurb:
      'Thiruchendur is the only one of the six abodes on the coast, and the temple stands with the sea directly behind it — pilgrims bathe there before darshan. It is in Thoothukudi district at the far southern end of the state, which makes it the longest single leg of the Arupadai circuit. Skanda Sashti in October or November is its biggest festival by a wide margin.',
    bestTime: 'November to February.',
    from: ['thoothukudi', 'tirunelveli', 'madurai', 'nagercoil', 'tiruchirappalli', 'chennai'],
  },
  {
    name: 'Palani',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['arupadai-veedu'],
    knownFor: 'Dandayudhapani Swamy on a hill, reached by winch train or ropeway',
    blurb:
      'Palani is the most visited of the six abodes and the temple is at the top of a hill, with steps, a winch train and a ropeway all going up — the queues for each differ wildly and the choice is worth making before you arrive. The idol is said to be made of a navapashanam alloy, and the panchamirtham prasad here has a geographical indication of its own. Thaipusam in January or February brings pada yatris on foot along every road in.',
    bestTime: 'November to February. Thaipusam is the peak.',
    from: [...TN_WEST, 'dindigul', 'madurai', 'tiruchirappalli', 'kochi', 'bangalore'],
  },
  {
    name: 'Swamimalai',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['arupadai-veedu'],
    knownFor: 'Murugan as the teacher, on a mound near Kumbakonam',
    blurb:
      'Swamimalai is the abode where Murugan is held to have taught his own father, and the shrine sits on an artificial mound reached by sixty steps, each named for a year of the Tamil cycle. It is minutes from Kumbakonam, which is the practical base and a temple town in its own right. The bronze casting workshops around the village are the other reason people stop here.',
    bestTime: 'November to February.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'karur'],
  },
  {
    name: 'Thiruthani',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['arupadai-veedu'],
    knownFor: 'The northernmost abode of Murugan, near Chennai',
    blurb:
      'Thiruthani is the closest of the six abodes to Chennai, which makes it the one most people see first and often as a half-day on its own. The temple is at the top of a hill reached by a flight of around three hundred and sixty-five steps, with a road alternative. It sits near the Andhra border, so a Thiruthani run is commonly combined with Srikalahasti and Tirupati rather than with the other Murugan temples.',
    bestTime: 'November to February.',
    from: ['chennai', 'vellore', 'tirupati', 'kanchipuram', 'chittoor', 'bangalore'],
  },

  // ── The great Chola and Pandya temples ────────────────────────────────────
  {
    name: 'Madurai',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Meenakshi Amman temple, and the oldest living city in the south',
    blurb:
      'Madurai is built in concentric streets around the Meenakshi Amman temple, which is the point of coming and takes half a day on its own — the thousand-pillar hall, the Potramarai tank and the gopurams are each a stop rather than a glance. The night ceremony, when Sundareswarar is carried to Meenakshi’s chamber, is the thing to stay for. Thirumalai Nayakkar Mahal and the Gandhi museum fill the rest of a day.',
    bestTime: 'November to February. Chithirai festival in April or May.',
    from: [...TN_SOUTH, 'chennai', 'coimbatore', 'kochi', 'thiruvananthapuram', 'bangalore'],
  },
  {
    name: 'Srirangam',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Ranganathaswamy — the largest working temple complex in the world',
    blurb:
      'Ranganathaswamy at Srirangam is the largest functioning temple complex anywhere, seven concentric walled enclosures with a town living inside the outer ones — so the car drives in through the gopurams for some way before you walk. It is on an island in the Kaveri just outside Tiruchirappalli, next to Jambukeswarar, and the two together are a full day. Vaikunta Ekadashi in December or January opens the Paramapada Vasal and draws the year’s biggest crowd.',
    bestTime: 'November to February.',
    from: [...TN_SOUTH, 'chennai', 'coimbatore', 'thanjavur', 'salem', 'bangalore'],
  },
  {
    name: 'Thanjavur',
    state: 'Tamil Nadu',
    kind: 'heritage',
    tradition: 'hindu',
    knownFor: 'The Brihadeeswarar temple, a thousand years old',
    blurb:
      'The Brihadeeswarar temple is the finest thing the Cholas built and still the reason to come to Thanjavur: a granite vimana rising more than sixty metres with a single carved capstone, and a Nandi cut from one rock. The palace and the art gallery are a short drive and hold the bronzes. Kumbakonam, Darasuram and Gangaikondacholapuram are all within reach for anyone wanting the rest of the Chola temples.',
    bestTime: 'November to February.',
    from: ['tiruchirappalli', 'madurai', 'chennai', 'cuddalore', 'karur', 'coimbatore', 'puducherry'],
  },
  {
    name: 'Rameswaram',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['jyotirlinga', 'char-dham'],
    knownFor: 'Ramanathaswamy temple and the Pamban crossing',
    blurb:
      'Rameswaram is an island reached over the Pamban bridge, and the crossing is half the reason people remember the drive. The temple has the longest pillared corridor of any in India, and the twenty-two theerthams inside are done as a sequence with a guide before darshan. Dhanushkodi, at the far tip, is a separate run out along the sandbar and worth the extra hour.',
    bestTime: 'October to March.',
    from: ['madurai', 'tiruchirappalli', 'chennai', 'coimbatore', 'tirunelveli', 'thoothukudi'],
  },
  {
    name: 'Kanyakumari',
    state: 'Tamil Nadu',
    kind: 'beach',
    knownFor: 'The southern tip, and sunrise over three seas',
    blurb:
      'Kanyakumari is the land’s end of India, and the draw is sunrise and sunset from the same stretch of shore. The Vivekananda rock and the Thiruvalluvar statue are offshore and reached by ferry, which stops running in rough weather. Most trips arrive the evening before rather than driving through the night, because the sunrise is the point.',
    bestTime: 'October to March.',
    from: ['thiruvananthapuram', 'madurai', 'tirunelveli', 'kochi', 'chennai', 'nagercoil'],
  },
  {
    name: 'Velankanni',
    state: 'Tamil Nadu',
    kind: 'pilgrimage',
    tradition: 'christian',
    knownFor: 'The Basilica of Our Lady of Good Health',
    blurb:
      'Velankanni is the largest Christian pilgrimage site in the south and draws visitors of every faith, which is unusual and is much of its character. The basilica is a short walk from the beach in Nagapattinam district, and the eleven-day feast at the end of August and start of September is when the town fills completely. It pairs with Nagore and Thanjavur on a Cauvery delta drive.',
    bestTime: 'November to February; the feast in late August.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'puducherry'],
  },
  {
    name: 'Ooty',
    state: 'Tamil Nadu',
    kind: 'hill',
    knownFor: 'The Nilgiris, tea estates and the mountain railway',
    blurb:
      'Ooty is reached by a long series of hairpins whichever way you come at it, and the Coonoor side is the gentler drive. Most itineraries do Ooty and Coonoor together with a leg of the Nilgiri Mountain Railway in between, leaving the car to meet you at the other station. Summer weekends bring queues at the ghat checkposts.',
    bestTime: 'October to June.',
    from: ['coimbatore', 'mysore', 'bangalore', 'kochi', 'chennai', 'kozhikode'],
  },
];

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
  {
    name: 'Kodaikanal',
    state: 'Tamil Nadu',
    kind: 'hill',
    knownFor: 'A lake town in the Palanis, with Coaker’s Walk and the pillar rocks',
    blurb:
      'Kodaikanal is built around a star-shaped lake and the walk along Coaker’s ledge, with the pillar rocks and Guna cave a short drive out. It is a shorter climb than Ooty and the usual approach is the Palani or Batlagundu road, both full of hairpins and both slow after dark. The kurinji flowers on the slopes bloom once in twelve years, which is why some seasons are far busier than others.',
    bestTime: 'September to May. Misted over in July and August.',
    from: [...TN_SOUTH, 'coimbatore', 'chennai', 'kochi', 'salem'],
  },
  {
    name: 'Coonoor',
    state: 'Tamil Nadu',
    kind: 'hill',
    knownFor: 'Tea estates, Sim’s Park and Dolphin’s Nose',
    blurb:
      'Coonoor sits below Ooty on the same ghat and is the quieter of the two, with Sim’s Park, the tea factories at Highfield and the Dolphin’s Nose viewpoint out past Lamb’s Rock. Most people stay here and drive up to Ooty for the day rather than the reverse, because the hotels are cheaper and the roads emptier. The toy train stops here, so one leg by rail and the car meeting you is the common plan.',
    bestTime: 'October to June.',
    from: ['coimbatore', 'mysore', 'bangalore', 'kochi', 'chennai', 'erode'],
  },
  {
    name: 'Yercaud',
    state: 'Tamil Nadu',
    kind: 'hill',
    knownFor: 'The Shevaroy hills above Salem, with a lake and Pagoda Point',
    blurb:
      'Yercaud is the hill station almost nobody outside Tamil Nadu has heard of, which is the point — a lake, Pagoda Point for the sunset, and coffee and orange estates, a climb of hairpins up from Salem. It is close enough to be a day trip from Salem or Erode and small enough to see in one. The annual summer festival in May is when it is busiest.',
    bestTime: 'All year. Best from October to June.',
    from: ['salem', 'erode', 'coimbatore', 'chennai', 'tiruppur', 'karur', 'bangalore'],
  },
  {
    name: 'Yelagiri',
    state: 'Tamil Nadu',
    kind: 'hill',
    knownFor: 'A small hill plateau off the Chennai–Bangalore highway',
    blurb:
      'Yelagiri is fourteen hairpins up from Ponneri on the Chennai–Bangalore highway, which makes it the easiest hill escape from either city — a lake, a hilltop temple on Swamimalai hill, and very little else. It is popular with trekkers and paragliders and it has none of the traffic of Ooty or Kodaikanal. One night is enough.',
    bestTime: 'All year. Cool from November to February.',
    from: ['vellore', 'chennai', 'bangalore', 'hosur', 'salem', 'kanchipuram'],
  },
  {
    name: 'Mahabalipuram',
    state: 'Tamil Nadu',
    kind: 'heritage',
    knownFor: 'Pallava shore temple and rock-cut rathas, on the ECR',
    blurb:
      'Mahabalipuram is a short run down the East Coast Road from Chennai and the whole site — the Shore Temple, the five rathas carved from single boulders, and Arjuna’s Penance on the rock face — is walkable from one car park. The drive itself is the smoothest coastal road in the state. Most trips carry on to Puducherry the same day, with Dakshinachitra and the crocodile bank as stops on the way.',
    bestTime: 'November to February. The dance festival is in December.',
    from: ['chennai', 'kanchipuram', 'puducherry', 'vellore', 'cuddalore', 'tiruchirappalli'],
  },
  {
    name: 'Auroville',
    state: 'Puducherry',
    kind: 'heritage',
    knownFor: 'The Matrimandir and the township north of Puducherry',
    blurb:
      'Auroville is an experimental township outside Puducherry and the Matrimandir at its centre is the reason people come, but the inner chamber needs a pass booked a day ahead — the walk-in option only gets you the viewing point across the gardens. The visitor centre, the bakery and the craft units are open without any of that. It is a short drive out of Puducherry town, through a stretch of planted forest that was bare scrub fifty years ago.',
    bestTime: 'November to February. Closed to visitors on some afternoons.',
    from: ['puducherry', 'chennai', 'cuddalore', 'kanchipuram', 'vellore', 'tiruchirappalli'],
  },
  {
    name: 'Hogenakkal',
    state: 'Tamil Nadu',
    kind: 'nature',
    knownFor: 'Cauvery gorge falls and coracle rides, near Dharmapuri',
    blurb:
      'Hogenakkal is where the Cauvery drops through a carbonatite gorge into a set of falls, and the way to see it is the round coracle, poled right up to the base of the water. Rates are posted but still argued over, and the boats do not run when the river is high. It is a long day trip from Bangalore or Salem; the oil massage on the rocks is the local institution nobody warns you about.',
    bestTime: 'October to February. Coracles stop in heavy flow.',
    from: ['salem', 'bangalore', 'hosur', 'erode', 'coimbatore', 'vellore', 'mysore'],
  },
  {
    name: 'Mudumalai',
    state: 'Tamil Nadu',
    kind: 'wildlife',
    knownFor: 'A tiger reserve at the foot of the Nilgiri ghat',
    blurb:
      'Mudumalai is the Tamil Nadu side of the same forest as Bandipur and Wayanad, and it sits right at the bottom of the Gudalur ghat, so it is an easy half-day stop on the way to or from Ooty. Safaris are forest-department vehicles from Theppakadu, with morning and afternoon slots and no private cars allowed inside. The Masinagudi road up to Ooty has thirty-six hairpins and is not a route for a loaded car.',
    bestTime: 'October to May.',
    from: ['coimbatore', 'mysore', 'bangalore', 'kozhikode', 'erode', 'salem'],
  },
  {
    name: 'Dhanushkodi',
    state: 'Tamil Nadu',
    kind: 'beach',
    knownFor: 'A cyclone-ruined town at the tip of Rameswaram island',
    blurb:
      'Dhanushkodi was a railway town until the 1964 cyclone took it off the map, and what is left is a church shell, a few walls and a sandbar running out towards Sri Lanka. The last stretch is now a proper road, but it is closed in the evening and in rough weather because the sea comes over it. It is twenty kilometres past Rameswaram and nearly every Rameswaram trip ends out here.',
    bestTime: 'November to February. Shut after dark.',
    from: [...TN_SOUTH, 'chennai', 'nagercoil', 'thanjavur'],
  },
  {
    name: 'Pichavaram',
    state: 'Tamil Nadu',
    kind: 'nature',
    knownFor: 'One of the largest mangrove forests in the world',
    blurb:
      'Pichavaram is a mangrove maze of narrow water lanes you row into by boat, and the small rowboats get into the tunnels the motorboats cannot. It is near Chidambaram, so the temple and the mangroves make one easy day. Go early: the boat counter sells out by mid-morning in season and the afternoon sun on open water is unpleasant.',
    bestTime: 'October to February.',
    from: ['cuddalore', 'chennai', 'puducherry', 'tiruchirappalli', 'thanjavur', 'vellore'],
  },
  {
    name: 'Kumbakonam',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'A temple town of the Cholas, and the base for the Navagraha circuit',
    blurb:
      'Kumbakonam has more working temples in walking distance than anywhere else in the delta — Sarangapani, Kumbeswarar, Ramaswamy and the Mahamaham tank between them — and the two great Chola temples at Darasuram and Gangaikonda Cholapuram are a short drive either side. It is also the base everyone uses for the nine Navagraha shrines, which are scattered across the surrounding villages and need a car for a full day. The Mahamaham festival fills the town once in twelve years.',
    bestTime: 'November to February.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'karur', 'puducherry'],
  },
  {
    name: 'Thirunallar',
    state: 'Puducherry',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['navagraha'],
    knownFor: 'The Saturn shrine of the Navagraha circuit',
    blurb:
      'Thirunallar is the Shani shrine of the nine Navagraha temples and by far the busiest of them, because people come specifically to be rid of a bad Saturn period — the custom is a bath in the Nala tirtham tank before darshan. It is a Puducherry enclave surrounded by Tamil Nadu, near Karaikal. Saturdays and the Shani Peyarchi transit draw queues that run for hours, and that transit is the day to avoid unless it is the reason you are going.',
    bestTime: 'November to February. Saturdays are the crowded day.',
    from: ['cuddalore', 'thanjavur', 'tiruchirappalli', 'chennai', 'puducherry', 'madurai'],
  },
  {
    name: 'Courtallam',
    state: 'Tamil Nadu',
    slug: 'courtallam',
    kind: 'nature',
    knownFor: 'A set of waterfalls people bathe in, in the Western Ghats',
    blurb:
      'Courtallam, or Kutralam, is nine separate falls around one small town and they are not a viewing attraction — people stand under them, which is why the season matters so much: the falls run on the south-west monsoon and the whole town works for about four months. Main Falls and Five Falls are the busy ones and Old Courtallam the quieter. The water is held locally to be medicinal because of the herbs on the slopes above.',
    bestTime: 'June to September, when the falls actually run.',
    from: [...TN_SOUTH, 'nagercoil', 'thoothukudi', 'kanyakumari', 'kollam'],
  },
  {
    name: 'Valparai',
    state: 'Tamil Nadu',
    kind: 'hill',
    knownFor: 'Forty hairpins up into tea estates above Pollachi',
    blurb:
      'Valparai is reached by forty numbered hairpins out of Aliyar, climbing through the Anamalai reserve, and the climb is the trip — lion-tailed macaques on the road, elephants in the estates and almost no tourism infrastructure at the top. There is a single small town and a great deal of tea. Forest-department rules close the road at night and the Aliyar side is where the queues build at weekends.',
    bestTime: 'September to March.',
    from: ['coimbatore', 'tiruppur', 'erode', 'palakkad', 'salem', 'kochi', 'madurai'],
  },
  {
    name: 'Vedanthangal',
    state: 'Tamil Nadu',
    kind: 'wildlife',
    knownFor: 'One of the oldest protected bird sanctuaries in India',
    blurb:
      'Vedanthangal is a village tank the farmers around it protected long before anyone used the word sanctuary, and in the winter it fills with painted storks, pelicans, ibis and herons nesting close enough to the bund to watch without a lens. It is one lake and a walkway, so an hour or two is the whole visit. It is off the Chennai–Tindivanam road and pairs with Mahabalipuram on the same day.',
    bestTime: 'December to February, early morning.',
    from: ['chennai', 'kanchipuram', 'puducherry', 'vellore', 'cuddalore', 'tiruchirappalli'],
  },
  // ── The nine Navagraha temples of the Kaveri delta ────────────────────
  // Thirunallar, the Saturn shrine and the busiest of the nine, is in
  // Puducherry and sits with the other Puducherry entry above.
  {
    name: 'Suryanar Kovil',
    state: 'Tamil Nadu',
    slug: 'suryanar-kovil',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['navagraha'],
    knownFor: 'The Sun shrine of the Navagraha circuit',
    blurb:
      'Suryanar Kovil is the only one of the nine where the planet itself is the presiding deity rather than a shrine inside somebody else’s temple, and all eight of the others have small shrines in the same compound — which is why pilgrims who cannot do the whole circuit often come only here. It is near Aduthurai on the Kumbakonam–Mayiladuthurai road. Sundays are the day for it and the Tamil month of Thai is the busiest.',
    bestTime: 'November to February. Sundays are the crowded day.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'karur', 'puducherry'],
  },
  {
    name: 'Thingalur',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['navagraha'],
    knownFor: 'The Moon shrine, at the Kailasanathar temple',
    blurb:
      'Thingalur is the Chandran shrine of the nine, in the Kailasanathar temple, and the story attached to it is Appoothi Adigal’s — the devotee whose son died of snakebite and was restored, which is why the temple is also visited by people with a sick child. It is near Thiruvaiyaru, where the Thyagaraja music festival is held, so the two are often seen together. Mondays are the day for this one.',
    bestTime: 'November to February. Mondays are the crowded day.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'karur', 'puducherry'],
  },
  {
    name: 'Vaitheeswaran Koil',
    state: 'Tamil Nadu',
    slug: 'vaitheeswaran-koil',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['navagraha'],
    knownFor: 'The Mars shrine, and a temple of healing',
    blurb:
      'Vaitheeswaran Koil is the Angaraka shrine, and it is as well known as a healing temple — the name means the lord of medicine, and the custom is to dissolve jaggery in the Siddhamirtham tank and take the water. Jatayu of the Ramayana is held to have been revived here. It is near Sirkazhi and is usually driven with Thiruvenkadu and Keezhaperumpallam, which are close by.',
    bestTime: 'November to February. Tuesdays are the crowded day.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'karur', 'puducherry'],
  },
  {
    name: 'Thiruvenkadu',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['navagraha'],
    knownFor: 'The Mercury shrine, with three sacred tanks',
    blurb:
      'Thiruvenkadu is the Budhan shrine and it is one of the larger temples of the nine, with three separate tanks — Surya, Chandra and Agni — that pilgrims bathe in before darshan. The bronze of Nataraja from here is one of the finest Chola pieces anywhere and is in the Chennai museum rather than the temple. It is near Sirkazhi, a short drive from Vaitheeswaran Koil.',
    bestTime: 'November to February. Wednesdays are the crowded day.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'karur', 'puducherry'],
  },
  {
    name: 'Alangudi',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['navagraha'],
    knownFor: 'The Jupiter shrine, at the Aabathsahayeswarar temple',
    blurb:
      'Alangudi is the Guru shrine of the nine and the busiest after Thirunallar, because a favourable Jupiter is what most families are asking for — the Guru Peyarchi transit, when Jupiter changes sign, brings enormous crowds and is the one date to either plan for or avoid. The temple is also one of the places held to be where Shiva drank the poison of the churning. It is near Needamangalam, a short run from Kumbakonam.',
    bestTime: 'November to February. Thursdays, and the Guru Peyarchi transit.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'karur', 'puducherry'],
  },
  {
    name: 'Kanjanur',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['navagraha'],
    knownFor: 'The Venus shrine, at the Agniswarar temple',
    blurb:
      'Kanjanur is the Sukran shrine, and it has a peculiarity worth knowing before you go: there is no separate idol of Venus here — the presiding Shiva is worshipped as Sukran himself, so people looking for a planet shrine in the compound will not find one. Haradatta Sivachariar’s samadhi is in the temple. It is close to Suryanar Kovil and the two are always done together.',
    bestTime: 'November to February. Fridays are the crowded day.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'karur', 'puducherry'],
  },
  {
    name: 'Thirunageswaram',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['navagraha'],
    knownFor: 'The Rahu shrine, where milk is said to turn blue',
    blurb:
      'Thirunageswaram is the Rahu shrine of the nine and what people come to watch is the Rahu Kala abhishekam, when milk poured over the idol is seen to take on a blue cast — performed daily in the Rahu Kalam slot, which shifts with the day of the week, so ask at the temple rather than guessing. Rahu here is shown with a human head, which is unusual. It is on the edge of Kumbakonam.',
    bestTime: 'November to February. Sundays and the Rahu Kalam hour.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'karur', 'puducherry'],
  },
  {
    name: 'Keezhaperumpallam',
    state: 'Tamil Nadu',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['navagraha'],
    knownFor: 'The Ketu shrine, near the old port of Poompuhar',
    blurb:
      'Keezhaperumpallam is the Ketu shrine and the last of the nine on most itineraries, a small temple where Ketu is shown with a snake body and human head, worshipping Shiva. It is near Poompuhar, the Chola port the sea took, which has a museum and a beach worth the extra few minutes. Being the furthest out, it is the one people skip when they start the circuit late.',
    bestTime: 'November to February. Tuesdays are the crowded day.',
    from: ['thanjavur', 'tiruchirappalli', 'chennai', 'madurai', 'cuddalore', 'karur', 'puducherry'],
  },
];

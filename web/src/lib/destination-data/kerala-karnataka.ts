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

  {
    name: 'Alappuzha',
    state: 'Kerala',
    slug: 'alappuzha',
    kind: 'nature',
    knownFor: 'The Alleppey backwaters and the houseboat jetties',
    blurb:
      'Alappuzha is where the backwater houseboats start, and the drive matters more than people expect: boats cast off from the Finishing Point jetty at a fixed hour, usually around noon, and a late arrival loses you a night on the water. Most bookings are an overnight stay on the boat, so the car waits or comes back the next morning. Vembanad lake behind the town is the largest in Kerala and the snake-boat races run on it in August and September.',
    bestTime: 'September to March. Boats run all year but the monsoon is wet.',
    from: ['kochi', 'kottayam', 'thiruvananthapuram', 'thrissur', 'kollam', 'madurai'],
  },
  {
    name: 'Kumarakom',
    state: 'Kerala',
    kind: 'nature',
    knownFor: 'A bird sanctuary and quiet backwaters on Vembanad lake',
    blurb:
      'Kumarakom is the quieter side of the same lake as Alappuzha — a bird sanctuary on a bend of the Kavanattinkara, resorts strung along the water, and far less boat traffic. People who want the backwaters without the jetty crowds come here instead, and it is closer to Kottayam than to Kochi. A day cruise out of Kumarakom and a houseboat night out of Alappuzha are often combined in one trip.',
    bestTime: 'November to February for birds; the lake is good all year.',
    from: ['kottayam', 'kochi', 'alappuzha', 'thrissur', 'thiruvananthapuram', 'kollam'],
  },
  {
    name: 'Thekkady',
    state: 'Kerala',
    kind: 'wildlife',
    knownFor: 'Periyar tiger reserve and the lake boat ride',
    blurb:
      'Thekkady is the town at the gate of Periyar, and the thing almost everyone comes for is the boat on the reservoir, which is where the elephants and gaur are actually seen. Tickets are sold the same morning from a counter inside the reserve and the early sailings go first, so an overnight stay beats a day trip. The road up from Kottayam climbs through cardamom estates and is slow in the last stretch.',
    bestTime: 'October to March. Boats are cancelled in heavy rain.',
    from: [...KERALA, 'madurai', 'coimbatore', 'dindigul'],
  },
  {
    name: 'Wayanad',
    state: 'Kerala',
    kind: 'hill',
    knownFor: 'Coffee and pepper country with Edakkal caves and Banasura dam',
    blurb:
      'Wayanad is a plateau rather than a single town — Kalpetta, Sulthan Bathery and Mananthavady are the three bases and sights sit half an hour apart, which is why a car stays hired for the whole stay here. Edakkal caves need a steep walk, Banasura is the earth dam, and Chembra has the heart-shaped lake. The ghat road up from Kozhikode has nine hairpins and the one from Mysore passes through Bandipur, which shuts to traffic at night.',
    bestTime: 'October to May. Landslide closures are possible in the monsoon.',
    from: ['kozhikode', 'kannur', 'kochi', 'mysore', 'bangalore', 'malappuram', 'thrissur'],
  },
  {
    name: 'Vagamon',
    state: 'Kerala',
    kind: 'hill',
    knownFor: 'Grass hills, a pine forest and paragliding above Idukki',
    blurb:
      'Vagamon is the least built-up of the Kerala hill stations — rolling meadows, a planted pine forest, and a cluster of hills that people drive up for the view and the paragliding season. There is very little town, which is the appeal and also the catch: eat where you stay. It is an easy detour between Kottayam and Thekkady, and most people fold it into a Munnar trip rather than visiting on its own.',
    bestTime: 'September to February.',
    from: ['kottayam', 'kochi', 'thiruvananthapuram', 'thrissur', 'alappuzha', 'kollam'],
  },
  {
    name: 'Athirappilly',
    state: 'Kerala',
    kind: 'nature',
    knownFor: 'Kerala’s widest waterfall, on the Chalakudy river',
    blurb:
      'Athirappilly is the one waterfall in Kerala that looks like the pictures, and the run of road beyond it to Vazhachal and Malakkappara is as much of the trip as the falls themselves. The viewing path down to the base is closed when the river is high, which is most of the monsoon. Forest-department gates on the Malakkappara road shut in the evening, so start early if you mean to drive through.',
    bestTime: 'September to January. Full flow just after the monsoon.',
    from: ['thrissur', 'kochi', 'palakkad', 'kottayam', 'kozhikode', 'coimbatore'],
  },
  {
    name: 'Varkala',
    state: 'Kerala',
    kind: 'beach',
    knownFor: 'A beach under red laterite cliffs, with Janardanaswamy temple',
    blurb:
      'Varkala is the one Kerala beach with a cliff above it, and the whole strip of cafes and rooms sits on that ledge with steps down to Papanasam beach. The beach has a religious side too — ashes are immersed here and the Janardanaswamy temple above it is old. Currents are strong and the lifeguard flags are worth taking seriously; the north cliff is calmer than the main stretch.',
    bestTime: 'October to March.',
    from: ['thiruvananthapuram', 'kollam', 'kochi', 'kottayam', 'alappuzha', 'nagercoil'],
  },
  {
    name: 'Kovalam',
    state: 'Kerala',
    kind: 'beach',
    knownFor: 'Lighthouse beach, just south of Thiruvananthapuram',
    blurb:
      'Kovalam is three small coves in a row below a red-and-white lighthouse, and it is close enough to Thiruvananthapuram that people stay here and drive into the city rather than the other way round. Lighthouse beach is the busy one, Hawa and Samudra quieter. Being this close to the airport makes it the usual first and last night of a Kerala trip.',
    bestTime: 'September to March.',
    from: ['thiruvananthapuram', 'kollam', 'nagercoil', 'kottayam', 'alappuzha', 'tirunelveli'],
  },
  {
    name: 'Bekal Fort',
    state: 'Kerala',
    kind: 'heritage',
    knownFor: 'A sea fort on the Kasaragod coast',
    blurb:
      'Bekal is the largest fort in Kerala and sits right on the water, with an observation tower you can walk up and a beach on either side. It is the far north of the state and far closer to Mangalore than to Kochi, which is why it usually appears on a Karnataka coastal drive rather than a Kerala one. There is almost nothing else to do nearby, so pair it with Ranipuram or the Valiyaparamba backwaters.',
    bestTime: 'October to March.',
    from: ['kannur', 'mangalore', 'kozhikode', 'udupi', 'malappuram', 'kochi'],
  },
  {
    name: 'Ponmudi',
    state: 'Kerala',
    kind: 'hill',
    knownFor: 'The golden hills above Thiruvananthapuram, with twenty-two hairpins',
    blurb:
      'Ponmudi is the nearest hill station to Thiruvananthapuram and the climb is twenty-two hairpins through rubber and then tea, ending on grassy slopes with a short walk to the top. The upper road is narrow and the forest gate below it closes in the evening. Golden Valley on the Kallar river at the bottom of the climb is where most people stop on the way back down.',
    bestTime: 'September to March. Misted over in heavy rain.',
    from: ['thiruvananthapuram', 'kollam', 'kottayam', 'alappuzha', 'kochi', 'nagercoil'],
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
  {
    name: 'Coorg',
    state: 'Karnataka',
    slug: 'coorg',
    kind: 'hill',
    knownFor: 'Coffee estates around Madikeri, with Abbey and Iruppu falls',
    blurb:
      'Coorg is Kodagu district, and Madikeri is the town people mean when they say they are going there — coffee and pepper estates, Abbey falls a short drive out, Raja’s Seat for the evening, and Dubare on the river where the elephants are. Talacauvery, where the Cauvery rises, is an hour further up. Sights are spread across the district and public transport barely connects them, so the car stays with you for the whole stay.',
    bestTime: 'October to March. Lush but wet from June to September.',
    from: ['bangalore', 'mysore', 'mangalore', 'kozhikode', 'kannur', 'tumkur'],
  },
  {
    name: 'Chikmagalur',
    state: 'Karnataka',
    kind: 'hill',
    knownFor: 'The first coffee hills in India, with Mullayanagiri and Baba Budangiri',
    blurb:
      'Chikmagalur is where coffee was first planted in India, and the drive up Mullayanagiri — the highest point in Karnataka — is the reason most people hire a car rather than take a bus. Baba Budangiri, Hebbe falls and Kemmangundi are each a separate half-day from town, and the Hebbe stretch needs a jeep transfer the last few kilometres. It is a shorter run from Bangalore than Coorg and quieter at weekends.',
    bestTime: 'September to February.',
    from: ['bangalore', 'mysore', 'mangalore', 'shimoga', 'davanagere', 'hubli', 'udupi'],
  },
  {
    name: 'Jog Falls',
    state: 'Karnataka',
    kind: 'nature',
    knownFor: 'India’s tallest unbroken waterfall, at 253 metres',
    blurb:
      'Jog is four separate falls dropping off one cliff and, unlike most Indian waterfalls, it falls in a single unbroken sheet. Flow depends on releases from the Linganamakki dam upstream, so it can be thunderous in August and a trickle in March — go in or just after the monsoon. The staircase to the base is long and often closed when the rock is wet.',
    bestTime: 'August to December.',
    from: ['shimoga', 'hubli', 'mangalore', 'udupi', 'bangalore', 'belgaum', 'davanagere'],
  },
  {
    name: 'Belur and Halebidu',
    state: 'Karnataka',
    slug: 'belur-halebidu',
    kind: 'heritage',
    tradition: 'hindu',
    knownFor: 'Hoysala temples carved in soapstone, sixteen kilometres apart',
    blurb:
      'Belur’s Chennakeshava and Halebidu’s Hoysaleswara are the two finest Hoysala temples and they are sixteen kilometres apart, which makes them one trip and a genuinely awkward one without a car. Belur is still a working temple; Halebidu is a monument, and its wall friezes are the detailed ones. Both are usually combined with Shravanabelagola, and the three together are a comfortable day out of Hassan or a long one from Bangalore.',
    bestTime: 'October to February.',
    from: ['bangalore', 'mysore', 'mangalore', 'shimoga', 'tumkur', 'davanagere', 'udupi'],
  },
  {
    name: 'Badami',
    state: 'Karnataka',
    kind: 'heritage',
    knownFor: 'Chalukya cave temples cut into a red sandstone gorge',
    blurb:
      'Badami is four cave temples cut into the cliff above Agastya lake, and it is the oldest of the Chalukya sites — the rock-cut work here came before the free-standing temples at Pattadakal and Aihole. The caves are a climb of a few hundred steps in full sun. Badami, Aihole and Pattadakal are one circuit of about forty kilometres and nobody does them without a vehicle.',
    bestTime: 'November to February. Avoid April and May.',
    from: ['hubli', 'belgaum', 'bijapur', 'bellary', 'hospet', 'bangalore', 'gulbarga'],
  },
  {
    name: 'Pattadakal',
    state: 'Karnataka',
    kind: 'heritage',
    tradition: 'hindu',
    knownFor: 'A UNESCO group of Chalukya temples beside the Malaprabha',
    blurb:
      'Pattadakal is where the Chalukyas tried both temple styles side by side — northern shikhara and southern vimana within one compound — which is why it carries the UNESCO listing rather than the larger site at Badami. It is compact and flat, so an hour covers it. Aihole, with more than a hundred temples scattered across a village, is fourteen kilometres away and belongs to the same drive.',
    bestTime: 'November to February.',
    from: ['hubli', 'belgaum', 'bijapur', 'bellary', 'hospet', 'bangalore', 'gulbarga'],
  },
  {
    name: 'Chitradurga Fort',
    state: 'Karnataka',
    slug: 'chitradurga',
    kind: 'heritage',
    knownFor: 'A hill fort of seven walls, on the Bangalore–Hubli highway',
    blurb:
      'Chitradurga is a fort built into a boulder hill with seven concentric walls and nineteen gateways, and it was never taken by siege — only by Hyder Ali, and only after a long one. The climb inside is steep and takes a couple of hours to do properly. It sits directly on the Bangalore–Hubli highway, which makes it the obvious break on a long drive north rather than a destination on its own.',
    bestTime: 'October to February. Start early; there is no shade.',
    from: ['bangalore', 'davanagere', 'hubli', 'tumkur', 'bellary', 'shimoga', 'hospet'],
  },
  {
    name: 'Bandipur',
    state: 'Karnataka',
    kind: 'wildlife',
    knownFor: 'A tiger reserve on the Mysore–Ooty road',
    blurb:
      'Bandipur is the Karnataka half of a block of forest that runs on into Mudumalai and Wayanad, and it has as good a chance of a tiger or a leopard as anywhere in the south. Safaris are forest-department jeeps or the bus, booked at the gate for the morning and late-afternoon slots. The highway through the reserve is shut to traffic between nine at night and six in the morning, which catches out anyone planning a late drive to Ooty.',
    bestTime: 'October to May. Gates can close in peak summer.',
    from: ['mysore', 'bangalore', 'mangalore', 'kozhikode', 'coimbatore', 'tumkur'],
  },
  {
    name: 'Nandi Hills',
    state: 'Karnataka',
    kind: 'hill',
    knownFor: 'The sunrise viewpoint north of Bangalore',
    blurb:
      'Nandi Hills is the standard early-morning drive out of Bangalore — up before four, at the top for the cloud layer at sunrise, back in the city by mid-morning. The gate opens at six and the last few kilometres are a narrow one-way loop that jams solid at weekends. Tipu’s Drop and the Bhoga Nandeeshwara temple at the base are the other two stops.',
    bestTime: 'All year. Weekdays, and only at sunrise.',
    from: ['bangalore', 'tumkur', 'mysore', 'davanagere', 'bellary', 'hosur'],
  },
  {
    name: 'Shivanasamudra Falls',
    state: 'Karnataka',
    slug: 'shivanasamudra',
    kind: 'nature',
    knownFor: 'The Cauvery splitting into the Gaganachukki and Bharachukki falls',
    blurb:
      'The Cauvery divides around an island here and comes down as two separate falls — Gaganachukki, seen from a watchtower, and Bharachukki, which you can walk down to. They are on opposite banks and the road between them is about twenty kilometres, so people often see one and assume that was all of it. Asia’s first hydroelectric station was built at this spot in 1902 and still runs.',
    bestTime: 'August to January.',
    from: ['bangalore', 'mysore', 'tumkur', 'hosur', 'davanagere', 'salem'],
  },
  {
    name: 'Srirangapatna',
    state: 'Karnataka',
    kind: 'heritage',
    knownFor: 'Tipu Sultan’s island capital, with Daria Daulat and the Gumbaz',
    blurb:
      'Srirangapatna is an island in the Kaveri that was Tipu Sultan’s capital, and the set pieces are spread around it — the Ranganathaswamy temple, the Daria Daulat summer palace with its painted walls, the Gumbaz where he is buried, and the breach in the fort wall where the British came through in 1799. It is just off the Bangalore–Mysore highway, so it costs almost nothing to add to that drive, and Ranganathittu bird sanctuary is a few minutes away.',
    bestTime: 'October to February. Ranganathittu is best from June to October.',
    from: ['mysore', 'bangalore', 'tumkur', 'mangalore', 'hosur', 'davanagere', 'shimoga'],
  },
  {
    name: 'Dandeli',
    state: 'Karnataka',
    kind: 'nature',
    knownFor: 'White-water rafting on the Kali, and hornbill forest',
    blurb:
      'Dandeli is the rafting town of the south — grade two and three rapids on the Kali below the dam, with the releases deciding whether there is any water to run at all, so confirm before you drive. The surrounding forest is one of the best places in India for hornbills and the Syntheri rock and Kavala caves are the other half-days. It is an easy run from Hubli or Belgaum and the usual booking is two nights.',
    bestTime: 'October to May. Rafting depends on the dam release.',
    from: ['hubli', 'belgaum', 'panaji', 'bangalore', 'shimoga', 'mangalore', 'margao'],
  },
  {
    name: 'Aihole',
    state: 'Karnataka',
    kind: 'heritage',
    tradition: 'hindu',
    knownFor: 'More than a hundred early Chalukya temples across one village',
    blurb:
      'Aihole is where the Chalukyas worked out how to build a temple, and the results are scattered through and around a working village — the Durga temple with its apse, the Lad Khan which looks like a hall more than a shrine, and dozens of smaller ones in fields and courtyards. It is the oldest of the three Chalukya sites and the least visited. Pattadakal and Badami complete the circuit and no part of it works without a car.',
    bestTime: 'November to February.',
    from: ['hubli', 'belgaum', 'bijapur', 'bellary', 'hospet', 'bangalore', 'gulbarga'],
  },
];

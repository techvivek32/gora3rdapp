/**
 * Shared origin lists, so a `from` line stays readable.
 *
 * Every slug here is checked against the real city list by
 * `check-slugs.js` — a feeder that is not a published city is a link to a
 * 404, and the hub page is exactly where a crawler would find it first.
 */

// ── West ────────────────────────────────────────────────────────────────────
export const GUJ = ['ahmedabad', 'surat', 'vadodara', 'rajkot', 'gandhinagar', 'bhavnagar'];
export const SAURASHTRA = ['rajkot', 'jamnagar', 'junagadh', 'bhavnagar', 'porbandar'];
export const MUM_PUNE = ['mumbai', 'pune', 'thane', 'nashik'];
export const MUM = ['mumbai', 'thane', 'navi-mumbai', 'kalyan', 'vasai-virar'];
/** Pune, Ahmednagar and Satara — the catchment for the Ashtavinayak circuit. */
export const PUNE_BELT = ['pune', 'mumbai', 'thane', 'ahmednagar', 'nashik', 'satara'];
export const MARATHWADA = ['aurangabad', 'nanded', 'latur', 'parbhani', 'solapur'];

// ── North ───────────────────────────────────────────────────────────────────
export const NCR = ['delhi', 'gurugram', 'noida', 'faridabad', 'ghaziabad'];
export const PUNJAB = ['amritsar', 'jalandhar', 'ludhiana', 'patiala', 'bathinda', 'pathankot'];
/** The plains and foothill towns a Himachal hill trip is driven from. */
export const HP_PLAINS = ['chandigarh', 'panchkula', 'ambala', 'mohali', 'shimla', 'mandi', 'solan'];
export const DOON = ['dehradun', 'haridwar', 'rishikesh', 'roorkee'];
/** The plains cities a Himalayan yatra is actually driven from. */
export const YATRA_PLAINS = [...NCR, 'dehradun', 'haridwar', 'rishikesh', 'chandigarh', 'meerut'];
export const UP_WEST = ['agra', 'mathura', 'aligarh', 'meerut', 'moradabad', 'bareilly'];
export const UP_EAST = ['varanasi', 'prayagraj', 'lucknow', 'kanpur', 'gorakhpur', 'ayodhya'];

// ── Rajasthan ───────────────────────────────────────────────────────────────
export const RAJ = ['jaipur', 'jodhpur', 'udaipur', 'ajmer', 'kota', 'bhilwara'];
export const SHEKHAWATI = ['jaipur', 'sikar', 'bikaner', 'delhi', 'gurugram', 'jodhpur'];

// ── South ───────────────────────────────────────────────────────────────────
export const TN_NORTH = ['chennai', 'vellore', 'kanchipuram', 'cuddalore', 'salem'];
export const TN_SOUTH = ['madurai', 'tiruchirappalli', 'tirunelveli', 'thoothukudi', 'dindigul'];
export const TN_WEST = ['coimbatore', 'erode', 'salem', 'tiruppur', 'karur'];
export const KERALA = ['kochi', 'thrissur', 'thiruvananthapuram', 'kottayam', 'kozhikode', 'alappuzha'];
export const KA_SOUTH = ['bangalore', 'mysore', 'mangalore', 'tumkur', 'davanagere'];
export const KA_COAST = ['mangalore', 'udupi', 'shimoga', 'bangalore', 'hubli'];
export const AP_COAST = ['vijayawada', 'guntur', 'visakhapatnam', 'rajahmundry', 'eluru'];
export const AP_RAYALASEEMA = ['tirupati', 'chittoor', 'kadapa', 'anantapur', 'kurnool', 'nellore'];
export const TS = ['hyderabad', 'secunderabad', 'warangal', 'karimnagar', 'nizamabad'];

// ── East ────────────────────────────────────────────────────────────────────
export const BIHAR = ['patna', 'gaya', 'muzaffarpur', 'bhagalpur', 'darbhanga', 'bihar-sharif'];
export const WB = ['kolkata', 'howrah', 'durgapur', 'asansol', 'siliguri', 'bardhaman'];
export const ODISHA = ['bhubaneswar', 'cuttack', 'puri', 'berhampur', 'rourkela', 'balasore'];

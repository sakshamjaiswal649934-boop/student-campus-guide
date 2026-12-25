require('dotenv').config();
const { Pool } = require('pg');
const crypto = require('crypto');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wY91oaMTzFZg@ep-rapid-lab-azmxsg4b-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Seed data with all 18 authentic KL University Vijayawada campus buildings
const INITIAL_LOCATIONS = [
  {
    id: "gate",
    name: "Main Campus Gate & Welcome Arch",
    cat: "Landmark",
    department: "Security, Visitor Pass & Transit",
    floor: "Ground Level",
    destination: "K L University Main Gate, Vaddeswaram, Andhra Pradesh",
    facilities: ["Security checkpoint", "Visitor pass registration desk", "Auto / RTC bus & cab pickup", "ATM & waiting lounge"]
  },
  {
    id: "admin",
    name: "Administrative Block",
    cat: "Academic",
    department: "Executive Offices & Central Administration",
    floor: "Ground to 3rd Floor",
    destination: "K L University Administration Block, Vaddeswaram, Andhra Pradesh",
    facilities: ["Chancellor & Vice-Chancellor offices", "Admissions counseling cell", "Registrar & Controller of Examinations (CoE)", "Finance & Accounts department"]
  },
  {
    id: "cblock",
    name: "C-Block (CSE & Management)",
    cat: "Academic",
    department: "Computer Science & Engineering (CSE) / KLUBS",
    floor: "Ground to 5th Floor",
    destination: "K L University C Block, Vaddeswaram, Andhra Pradesh",
    facilities: ["KL Adda Cafeteria (Ground Floor)", "Sunflower Hall (Auditorium & Seminars)", "Advanced Computing & AI Labs", "KLU Business School (KLUBS)"]
  },
  {
    id: "fed",
    name: "FED Block (Freshman Engineering Department)",
    cat: "Academic",
    department: "1st Year B.Tech & Foundational Sciences",
    floor: "Ground to 4th Floor",
    destination: "K L University FED Block, Vaddeswaram, Andhra Pradesh",
    facilities: ["US Pizza & Food Court (Ground Floor)", "University Central Book Store & Stationery", "Physics, Chemistry & English Communication Labs", "Conference Hall F008 & KL-ACE Cell"]
  },
  {
    id: "rblock",
    name: "R-Block (Research & Development / R&D)",
    cat: "Labs",
    department: "AI, Data Science & Innovation Hub",
    floor: "Ground to 6th Floor",
    destination: "K L University R Block, Vaddeswaram, Andhra Pradesh",
    facilities: ["Department of AI & Data Science", "Center for Innovation, Incubation & Entrepreneurship", "High Performance Computing & IoT Labs", "Skill Development Offices & Ph.D. Research Centers"]
  },
  {
    id: "mblock",
    name: "M-Block (Mechanical Engineering Block)",
    cat: "Academic",
    department: "Mechanical & Mechatronics Engineering",
    floor: "Ground to 4th Floor",
    destination: "K L University Mechanical Block, Vaddeswaram, Andhra Pradesh",
    facilities: ["Mechanical Department Library (Room M001A)", "CAD/CAM, Robotics & Thermal Engineering Labs", "Central Machine Shop, Welding & Foundry", "Mini Cafeteria & Refreshment Kiosk"]
  },
  {
    id: "eblock",
    name: "E-Block (EEE & ECE Block)",
    cat: "Academic",
    department: "Electrical & Electronics / Communication Engg",
    floor: "Ground to 4th Floor",
    destination: "K L University E Block, Vaddeswaram, Andhra Pradesh",
    facilities: ["Rice & Spice Cafeteria (Ground Floor)", "VLSI Design & Embedded Systems Labs", "Power Systems & Control Systems Labs", "Communication Systems & Antenna Lab"]
  },
  {
    id: "library",
    name: "Central Library (Dr. A.P.J. Abdul Kalam Block)",
    cat: "Library",
    department: "Knowledge & Learning Resource Centre",
    floor: "Ground to 4th Floor",
    destination: "K L University Central Library, Vaddeswaram, Andhra Pradesh",
    facilities: ["2,20,000+ Volumes with RFID automated kiosks", "Digital Library & IEEE/ScienceDirect e-Journals", "Air-conditioned Reading Halls & Discussion Rooms", "ERLT Lab (L413 & L414) & Research Carrels"]
  },
  {
    id: "sdc",
    name: "SDC Block (Skill Development Centre & Commerce)",
    cat: "Academic",
    department: "Skill Development, Arts & Commerce",
    floor: "Ground to 4th Floor",
    destination: "K L University SDC Block, Vaddeswaram, Andhra Pradesh",
    facilities: ["Sai Sahithya Canteen (Ground Floor)", "Industry Relations & Placements (IRP Office)", "Professional Certification & Soft Skills Labs", "Department of Commerce & Arts"]
  },
  {
    id: "arch",
    name: "School of Architecture & Planning",
    cat: "Academic",
    department: "Architecture & Design",
    floor: "Floors 1 to 3",
    destination: "K L University Architecture Block, Vaddeswaram, Andhra Pradesh",
    facilities: ["Architectural Design Studios", "Computer Lab (Room E207)", "Building Materials & Model Making Workshop", "Climatology & Surveying Labs"]
  },
  {
    id: "law_pharm",
    name: "School of Law & School of Pharmacy",
    cat: "Academic",
    department: "Legal Studies & Pharmaceutical Sciences",
    floor: "Ground to 3rd Floor",
    destination: "K L University Law and Pharmacy, Vaddeswaram, Andhra Pradesh",
    facilities: ["Moot Court Hall & Free Legal Aid Clinic", "Pharmaceutics & Pharmacology Labs", "Medicinal Chemistry & Pharmacognosy Labs", "Departmental Seminar Hall"]
  },
  {
    id: "sac",
    name: "SAC (Student Activity Center)",
    cat: "Sports",
    department: "Student Affairs, Clubs & Cultural Wings",
    floor: "Ground & 1st Floor",
    destination: "K L University Student Activity Center, Vaddeswaram, Andhra Pradesh",
    facilities: ["SAC Event Hall & Orientation Stage", "Samyak & Surabhi Fest Organizing Hub", "Music, Dance, Dramatics & Photography Clubs", "Student Council & Leadership Council Room"]
  },
  {
    id: "sports",
    name: "Indoor Stadium & Sports Complex",
    cat: "Sports",
    department: "Physical Education & Athletics",
    floor: "Indoor Stadium + Outdoor Grounds",
    destination: "K L University Sports Complex, Vaddeswaram, Andhra Pradesh",
    facilities: ["30,000 sq.ft. Multi-purpose Indoor Stadium", "Synthetic Badminton Courts, Table Tennis & Squash", "Modern Fitness Center & Gymnasium", "Cricket Ground, Football Pitch & 400m Athletic Track"]
  },
  {
    id: "oat",
    name: "Open Air Theatre (OAT)",
    cat: "Landmark",
    department: "Cultural & University Mega Events",
    floor: "Open Arena",
    destination: "K L University Open Air Theatre, Vaddeswaram, Andhra Pradesh",
    facilities: ["5,000+ Seating Capacity Amphitheatre", "Annual Cultural Fests & Celebrity Nights", "Convocation & University Celebrations Stage"]
  },
  {
    id: "canteen",
    name: "Central Food Court & Cafeterias",
    cat: "Canteen",
    department: "University Dining Services",
    floor: "Ground & 1st Floor",
    destination: "K L University Central Canteen, Vaddeswaram, Andhra Pradesh",
    facilities: ["Multi-cuisine Central Food Court", "KL Adda (C-Block) & Rice & Spice (E-Block)", "US Pizza (FED Block) & Sai Sahithya (SDC)", "Juice Counters, Bakery & Amul Parlour"]
  },
  {
    id: "hostel_boys",
    name: "Boys Hostels (Aravali, Vindhya & Tulip)",
    cat: "Hostel",
    department: "Student Residential Services — Men",
    floor: "Multi-storey Residential Blocks",
    destination: "K L University Boys Hostel, Vaddeswaram, Andhra Pradesh",
    facilities: ["Aravali, Vindhya & Tulip Residency blocks", "Mess halls serving North & South Indian meals", "Wi-Fi enabled study rooms & 24/7 security", "Indoor sports, gym & laundry facilities"]
  },
  {
    id: "hostel_girls",
    name: "Girls Hostels (Himalaya, Lotus & Tulasi)",
    cat: "Hostel",
    department: "Student Residential Services — Women",
    floor: "Multi-storey Residential Blocks",
    destination: "K L University Girls Hostel, Vaddeswaram, Andhra Pradesh",
    facilities: ["Himalaya, Lotus & Tulasi Residency blocks", "Hygienic dining hall with dietician-approved menu", "Biometric access security & CCTV surveillance", "Recreation hall, fitness room & on-call doctor"]
  },
  {
    id: "health",
    name: "University Health Centre & Hospital",
    cat: "Landmark",
    department: "Medical & Emergency Services",
    floor: "Ground Floor",
    destination: "K L University Health Centre, Vaddeswaram, Andhra Pradesh",
    facilities: ["24/7 Resident Doctors & Nursing Staff", "Emergency care beds & first aid unit", "Free basic medicines & diagnostic care", "Dedicated 24/7 on-campus ambulance"]
  }
];

// Seed Data for 6 New Modules
const SEED_TIMETABLES = [
  { branch: "CSE", year: 2, section: "A", day: "Monday", start: "09:00", end: "09:50", course_code: "23CS2101", course: "Design & Analysis of Algorithms", room: "C-302", building_id: "cblock", faculty: "Dr. K. Srinivas", type: "Lecture" },
  { branch: "CSE", year: 2, section: "A", day: "Monday", start: "10:00", end: "10:50", course_code: "23CS2102", course: "Database Management Systems", room: "C-302", building_id: "cblock", faculty: "Dr. P. Radha", type: "Lecture" },
  { branch: "CSE", year: 2, section: "A", day: "Monday", start: "11:00", end: "12:40", course_code: "23CS2102L", course: "DBMS Hands-on Lab", room: "C-Ground Computer Lab 4", building_id: "cblock", faculty: "Mr. V. Mahesh", type: "Lab" },
  { branch: "CSE", year: 2, section: "A", day: "Monday", start: "13:30", end: "14:20", course_code: "23CS2103", course: "Computer Networks & Protocols", room: "C-304", building_id: "cblock", faculty: "Dr. A. Sudhir", type: "Lecture" },
  { branch: "CSE", year: 2, section: "A", day: "Monday", start: "14:30", end: "16:10", course_code: "23SD1101", course: "Skill Development (SDP-1 Full Stack)", room: "R-502 (R&D Block)", building_id: "rblock", faculty: "Industry Mentor", type: "Lab" },

  { branch: "CSE", year: 2, section: "A", day: "Tuesday", start: "09:00", end: "10:40", course_code: "23CS2104", course: "Operating Systems Principles", room: "C-302", building_id: "cblock", faculty: "Dr. B. Venkat", type: "Lecture" },
  { branch: "CSE", year: 2, section: "A", day: "Tuesday", start: "11:00", end: "11:50", course_code: "23CS2101", course: "Algorithms Problem Solving", room: "C-302", building_id: "cblock", faculty: "Dr. K. Srinivas", type: "Tutorial" },
  { branch: "CSE", year: 2, section: "A", day: "Tuesday", start: "13:30", end: "15:10", course_code: "23AI2101", course: "Artificial Intelligence Fundamentals", room: "R-401 (AI & Data Science)", building_id: "rblock", faculty: "Dr. N. Hemalatha", type: "Lecture" },

  { branch: "CSE", year: 1, section: "A", day: "Monday", start: "09:00", end: "09:50", course_code: "23SC1101", course: "Linear Algebra & Calculus", room: "FED F-204", building_id: "fed", faculty: "Dr. S. Ramanujam", type: "Lecture" },
  { branch: "CSE", year: 1, section: "A", day: "Monday", start: "10:00", end: "11:40", course_code: "23CS1101L", course: "Problem Solving through C Lab", room: "FED F-Ground Computing Lab", building_id: "fed", faculty: "Mrs. T. Anitha", type: "Lab" },
  { branch: "CSE", year: 1, section: "A", day: "Monday", start: "13:30", end: "14:20", course_code: "23PH1101", course: "Engineering Physics", room: "FED F-208", building_id: "fed", faculty: "Dr. C. Mohan", type: "Lecture" },

  { branch: "ECE", year: 2, section: "A", day: "Monday", start: "09:00", end: "09:50", course_code: "23EC2101", course: "Signals and Systems", room: "E-201", building_id: "eblock", faculty: "Dr. M. Kishore", type: "Lecture" },
  { branch: "ECE", year: 2, section: "A", day: "Monday", start: "10:00", end: "11:40", course_code: "23EC2102L", course: "Digital Logic Design Lab", room: "E-105 Circuits Lab", building_id: "eblock", faculty: "Mr. G. Rajesh", type: "Lab" }
];

const SEED_STUDY_SPACES = [
  { name: "Dr. Kalam Central Library — 2nd Floor Quiet Hall", building_id: "library", floor: "2nd Floor", total_seats: 120, available_seats: 48, status: "Available Now", amenities: ["AC", "Power Outlets", "High-speed Wi-Fi", "Quiet Zone"], available_until: "21:00" },
  { name: "Central Library — Group Discussion Pod 3", building_id: "library", floor: "1st Floor", total_seats: 8, available_seats: 8, status: "Available Now", amenities: ["Whiteboard", "TV Screen", "Power Outlets", "Discussion Allowed"], available_until: "18:00" },
  { name: "C-Block Smart Classroom C-205", building_id: "cblock", floor: "2nd Floor", total_seats: 60, available_seats: 35, status: "Vacant until 15:30", amenities: ["AC", "Projector", "Podium Outlets"], available_until: "15:30" },
  { name: "R-Block Innovation Courtyard & Open Desks", building_id: "rblock", floor: "Ground Floor", total_seats: 40, available_seats: 18, status: "Open Seating", amenities: ["High-speed Wi-Fi", "Coffee Kiosk", "Charging Stations"], available_until: "20:00" },
  { name: "SDC Block Study Lounge", building_id: "sdc", floor: "3rd Floor", total_seats: 50, available_seats: 22, status: "Available Now", amenities: ["Quiet Zone", "Natural Light", "Power Sockets"], available_until: "17:30" },
  { name: "FED Block Open Seminar Hall F-008", building_id: "fed", floor: "Ground Floor", total_seats: 100, available_seats: 65, status: "Vacant until 16:00", amenities: ["AC", "Large Seating", "Good Acoustics"], available_until: "16:00" }
];

const SEED_CANTEENS = [
  {
    name: "KL Adda (C-Block Cafeteria)",
    building_id: "cblock",
    crowd_level: "Moderate",
    crowd_pct: 55,
    wait_time_mins: 8,
    status: "Open Now",
    timings: "08:00 AM – 08:30 PM",
    signature_dishes: ["KitKat Thickshake", "Paneer Grilled Sandwich", "Cold Coffee", "Peri Peri Fries"],
    menu: [
      { item: "Cold Coffee with Ice Cream", price: 60, veg: true },
      { item: "Grilled Paneer Sandwich", price: 80, veg: true },
      { item: "Veg Cheese Burger", price: 75, veg: true },
      { item: "KitKat Thick Shake", price: 90, veg: true },
      { item: "French Fries (Peri Peri)", price: 65, veg: true },
      { item: "Maggi Double Masala", price: 45, veg: true }
    ]
  },
  {
    name: "Central Food Court",
    building_id: "canteen",
    crowd_level: "High Rush",
    crowd_pct: 82,
    wait_time_mins: 15,
    status: "Peak Lunch Hours",
    timings: "07:30 AM – 09:30 PM",
    signature_dishes: ["South Indian Thali", "Chicken Biryani", "Egg Fried Rice", "Fruit Juices"],
    menu: [
      { item: "Full Meals (South Indian)", price: 80, veg: true },
      { item: "Special Dum Biryani (Chicken)", price: 160, veg: false },
      { item: "Paneer Butter Masala + 2 Roti", price: 120, veg: true },
      { item: "Egg Fried Rice + Manchurian", price: 110, veg: false },
      { item: "Fresh Mosambi / Orange Juice", price: 50, veg: true },
      { item: "Curd Rice with Pomegranate", price: 50, veg: true }
    ]
  },
  {
    name: "US Pizza & Cafe (FED Block)",
    building_id: "fed",
    crowd_level: "Low",
    crowd_pct: 25,
    wait_time_mins: 5,
    status: "Open Now",
    timings: "09:30 AM – 07:00 PM",
    signature_dishes: ["Farmhouse Pizza", "Garlic Bread Supreme", "Choco Lava Cake"],
    menu: [
      { item: "Margherita Personal Pizza", price: 99, veg: true },
      { item: "Farm Fresh Supreme Pizza", price: 169, veg: true },
      { item: "Garlic Bread with Cheese", price: 79, veg: true },
      { item: "Choco Lava Cake", price: 65, veg: true },
      { item: "Iced Lemon Tea", price: 40, veg: true }
    ]
  },
  {
    name: "Rice & Spice (E-Block)",
    building_id: "eblock",
    crowd_level: "Moderate",
    crowd_pct: 45,
    wait_time_mins: 7,
    status: "Open Now",
    timings: "08:30 AM – 06:30 PM",
    signature_dishes: ["Ghee Dosa", "Chole Bhature", "Filter Coffee"],
    menu: [
      { item: "Ghee Podi Dosa", price: 55, veg: true },
      { item: "Chole Bhature (2 Pcs)", price: 70, veg: true },
      { item: "Idli Sambar (3 Pcs)", price: 40, veg: true },
      { item: "Authentic Kumbakonam Degree Coffee", price: 25, veg: true }
    ]
  },
  {
    name: "Sai Sahithya Food Point (SDC Block)",
    building_id: "sdc",
    crowd_level: "Low",
    crowd_pct: 30,
    wait_time_mins: 4,
    status: "Open Now",
    timings: "09:00 AM – 06:00 PM",
    signature_dishes: ["Veg Pulao Combo", "Mirchi Bajji", "Tea & Snacks"],
    menu: [
      { item: "Veg Pulao with Raitha", price: 65, veg: true },
      { item: "Hot Samosa (2 Pcs) & Chai", price: 35, veg: true },
      { item: "Andhra Special Mirchi Bajji", price: 30, veg: true }
    ]
  }
];

const SEED_EVENTS = [
  {
    title: "KL HackIndia 2026: 24-Hour National Hackathon",
    category: "Hackathon",
    date_str: "Oct 24–25, 2026",
    time_str: "10:00 AM onwards",
    venue: "Sunflower Hall, C-Block",
    building_id: "cblock",
    organizer: "KL Center for Innovation & CIIE",
    description: "Build cutting-edge solutions in AI/ML, Web3, FinTech, and IoT. Mentors from Google, Microsoft, and AWS.",
    prize_pool: "₹2,50,000 Cash Prize",
    reg_status: "Open Now"
  },
  {
    title: "Samyak 2026: Annual National Cultural Fest",
    category: "Cultural",
    date_str: "Nov 12–14, 2026",
    time_str: "5:00 PM – 10:00 PM",
    venue: "Open Air Theatre (OAT)",
    building_id: "oat",
    organizer: "KL Student Activity Center (SAC)",
    description: "3 days of electrifying celebrity concert nights, dance battles, battle of bands, fashion showcase, and 40+ club competitions.",
    prize_pool: "Trophies & ₹5,00,000",
    reg_status: "Upcoming"
  },
  {
    title: "Google Cloud & Generative AI Workshop",
    category: "Workshop",
    date_str: "Oct 18, 2026",
    time_str: "02:00 PM – 05:00 PM",
    venue: "R-Block Auditorium (R-601)",
    building_id: "rblock",
    organizer: "KL Google Developer Student Club (GDSC)",
    description: "Hands-on implementation of Vertex AI, Gemini APIs, and cloud architecture deployment for student engineers.",
    prize_pool: "Swag & Google Vouchers",
    reg_status: "Filling Fast"
  },
  {
    title: "KL Intra-University Badminton Championship",
    category: "Sports",
    date_str: "Oct 20–22, 2026",
    time_str: "04:30 PM – 08:30 PM",
    venue: "Indoor Stadium & Sports Complex",
    building_id: "sports",
    organizer: "Department of Physical Education",
    description: "Men's and Women's Singles and Doubles tournaments across synthetic tournament courts.",
    prize_pool: "Medals & Certificates",
    reg_status: "Open Now"
  }
];

const SEED_BUS_ROUTES = [
  {
    route_no: "Route 01",
    destination: "Vijayawada — Benz Circle & Auto Nagar",
    pickup_time: "07:15 AM",
    departure_time: "05:15 PM",
    stops: ["Auto Nagar Gate", "Benz Circle", "DV Manor", "Governorpet", "Sitaiah Hotel", "Varadhi Bridge", "KL Campus"],
    bay_no: "Bay 01–03",
    incharge_phone: "+91 98480 12301"
  },
  {
    route_no: "Route 02",
    destination: "Vijayawada — Bhavanipuram & Station",
    pickup_time: "07:10 AM",
    departure_time: "05:15 PM",
    stops: ["Bhavanipuram", "Gollapudi Y-Junction", "Vijayawada Rly Station", "Prakasam Barrage", "KL Campus"],
    bay_no: "Bay 04–06",
    incharge_phone: "+91 98480 12302"
  },
  {
    route_no: "Route 03",
    destination: "Guntur — Old Bus Stand & Brodipet",
    pickup_time: "07:05 AM",
    departure_time: "05:15 PM",
    stops: ["Lodge Centre", "Old Bus Stand", "Brodipet 4/2", "Chuttugunta", "Autonagar Guntur", "KL Campus"],
    bay_no: "Bay 07–10",
    incharge_phone: "+91 98480 12303"
  },
  {
    route_no: "Route 04",
    destination: "Tenali — Bus Station & Chenchupet",
    pickup_time: "07:00 AM",
    departure_time: "05:15 PM",
    stops: ["Chenchupet", "Tenali RTC Bus Station", "Sultanabad", "Angalakuduru", "Duggirala", "KL Campus"],
    bay_no: "Bay 11–13",
    incharge_phone: "+91 98480 12304"
  },
  {
    route_no: "Route 05",
    destination: "Mangalagiri & Tadepalli",
    pickup_time: "07:30 AM",
    departure_time: "05:15 PM",
    stops: ["Mangalagiri Temple Gate", "Old Toll Gate", "Undavalli Centre", "Tadepalli Bypass", "Kunchanapalli", "KL Campus"],
    bay_no: "Bay 14–15",
    incharge_phone: "+91 98480 12305"
  },
  {
    route_no: "Route 06",
    destination: "Poranki, Penamaluru & Bandar Road",
    pickup_time: "07:10 AM",
    departure_time: "05:15 PM",
    stops: ["Penamaluru", "Poranki Centre", "Tadigadapa", "Kanuru", "Patamata", "KL Campus"],
    bay_no: "Bay 16–18",
    incharge_phone: "+91 98480 12306"
  }
];

const SEED_EMERGENCY = [
  {
    title: "24/7 Campus Health Centre & Ambulance",
    phone: "+91 86323 99999",
    alt_phone: "+91 99630 11111",
    department: "Medical Emergency Unit",
    location: "Health Centre Building (Near Girls Hostel)",
    available_hours: "24 Hours / 7 Days",
    category: "Medical"
  },
  {
    title: "Main Gate Campus Security Control",
    phone: "+91 86323 99901",
    alt_phone: "+91 98499 88801",
    department: "Security & Safety Desk",
    location: "Main Campus Gate (Green Fields)",
    available_hours: "24 Hours / 7 Days",
    category: "Security"
  },
  {
    title: "Women's Safety & Anti-Ragging Cell",
    phone: "1800 180 5522",
    alt_phone: "+91 86323 99905",
    department: "Disciplinary & Student Welfare",
    location: "Administrative Block, 1st Floor",
    available_hours: "24 Hours Toll-Free",
    category: "Helpline"
  },
  {
    title: "Chief Warden — Boys Hostels (Aravali/Vindhya)",
    phone: "+91 86323 99920",
    alt_phone: "+91 98480 55520",
    department: "Residential Facilities — Men",
    location: "Aravali Hostel Office, Ground Floor",
    available_hours: "24 Hours On-Duty",
    category: "Hostel"
  },
  {
    title: "Chief Warden — Girls Hostels (Himalaya/Lotus)",
    phone: "+91 86323 99925",
    alt_phone: "+91 98480 55525",
    department: "Residential Facilities — Women",
    location: "Himalaya Hostel Office, Ground Floor",
    available_hours: "24 Hours On-Duty",
    category: "Hostel"
  },
  {
    title: "Controller of Examinations (CoE)",
    phone: "+91 86323 99940",
    alt_phone: "+91 86323 99941",
    department: "Examination & Hall Ticket Desk",
    location: "Administrative Block, 2nd Floor",
    available_hours: "09:00 AM – 05:00 PM",
    category: "Academic"
  },
  {
    title: "Campus IT Helpdesk & ERP Support",
    phone: "+91 86323 99955",
    alt_phone: "helpdesk@kluniversity.in",
    department: "Information Technology Services",
    location: "C-Block Ground Floor (Opposite Sunflower Hall)",
    available_hours: "08:30 AM – 06:00 PM",
    category: "Academic"
  }
];

// Secure Password Hashing
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, originalHash] = storedHash.split(':');
  const computedHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return originalHash === computedHash;
}

async function initDatabase() {
  try {
    const client = await pool.connect();
    console.log('⚡ Connected to Neon PostgreSQL Database successfully!');

    // 1. Campus locations table
    await client.query(`
      CREATE TABLE IF NOT EXISTS campus_locations (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        cat VARCHAR(50) NOT NULL,
        department VARCHAR(255),
        floor VARCHAR(100),
        destination TEXT NOT NULL,
        facilities TEXT[] NOT NULL DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255),
        full_name VARCHAR(255) NOT NULL,
        auth_provider VARCHAR(50) DEFAULT 'email',
        google_id VARCHAR(255),
        avatar_url TEXT,
        role VARCHAR(50) DEFAULT 'Student',
        department VARCHAR(100) DEFAULT 'General',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. User sessions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        token VARCHAR(128) PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 4. User activities table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_activities (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        activity_type VARCHAR(50) NOT NULL,
        activity_details JSONB DEFAULT '{}',
        ip_address VARCHAR(100),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 5. Chat queries table
    await client.query(`
      CREATE TABLE IF NOT EXISTS chat_queries (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        query TEXT NOT NULL,
        matched_location_id VARCHAR(50),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 6. Academic Timetables Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS academic_timetables (
        id SERIAL PRIMARY KEY,
        branch VARCHAR(50) NOT NULL,
        year_level INTEGER NOT NULL,
        section VARCHAR(10) NOT NULL,
        day_of_week VARCHAR(15) NOT NULL,
        start_time VARCHAR(10) NOT NULL,
        end_time VARCHAR(10) NOT NULL,
        course_code VARCHAR(20) NOT NULL,
        course_name VARCHAR(150) NOT NULL,
        room_no VARCHAR(50) NOT NULL,
        building_id VARCHAR(50) REFERENCES campus_locations(id) ON DELETE SET NULL,
        faculty_name VARCHAR(150),
        class_type VARCHAR(20) DEFAULT 'Lecture'
      );
    `);

    // 7. Empty Study Spaces Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS study_spaces (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        building_id VARCHAR(50) REFERENCES campus_locations(id) ON DELETE SET NULL,
        floor VARCHAR(50),
        total_seats INTEGER NOT NULL,
        available_seats INTEGER NOT NULL,
        status VARCHAR(50) NOT NULL,
        amenities TEXT[] DEFAULT '{}',
        available_until VARCHAR(20)
      );
    `);

    // 8. Canteen Outlets Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS canteen_outlets (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        building_id VARCHAR(50) REFERENCES campus_locations(id) ON DELETE SET NULL,
        crowd_level VARCHAR(20) NOT NULL,
        crowd_pct INTEGER NOT NULL,
        wait_time_mins INTEGER NOT NULL,
        status VARCHAR(50) NOT NULL,
        timings VARCHAR(50),
        signature_dishes TEXT[] DEFAULT '{}',
        menu JSONB DEFAULT '[]'
      );
    `);

    // 9. Campus Events Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS campus_events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        category VARCHAR(50) NOT NULL,
        date_str VARCHAR(50) NOT NULL,
        time_str VARCHAR(50) NOT NULL,
        venue VARCHAR(150) NOT NULL,
        building_id VARCHAR(50) REFERENCES campus_locations(id) ON DELETE SET NULL,
        organizer VARCHAR(150),
        description TEXT,
        prize_pool VARCHAR(50),
        reg_status VARCHAR(50) DEFAULT 'Open'
      );
    `);

    // 10. Bus Routes Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS bus_routes (
        route_no VARCHAR(20) PRIMARY KEY,
        destination VARCHAR(100) NOT NULL,
        pickup_time VARCHAR(20) NOT NULL,
        departure_time VARCHAR(20) NOT NULL,
        stops TEXT[] DEFAULT '{}',
        bay_no VARCHAR(20),
        incharge_phone VARCHAR(50)
      );
    `);

    // 11. Emergency Contacts Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS emergency_contacts (
        id SERIAL PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        alt_phone VARCHAR(50),
        department VARCHAR(150),
        location VARCHAR(150),
        available_hours VARCHAR(50),
        category VARCHAR(50) NOT NULL
      );
    `);

    // Seed buildings if empty
    const countRes = await client.query('SELECT COUNT(*) FROM campus_locations');
    if (parseInt(countRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding KL University building locations into Neon PostgreSQL...');
      for (const loc of INITIAL_LOCATIONS) {
        await client.query(
          `INSERT INTO campus_locations (id, name, cat, department, floor, destination, facilities)
           VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING;`,
          [loc.id, loc.name, loc.cat, loc.department, loc.floor, loc.destination, loc.facilities]
        );
      }
    }

    // Seed Timetables
    const timeRes = await client.query('SELECT COUNT(*) FROM academic_timetables');
    if (parseInt(timeRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding Academic Timetables...');
      for (const t of SEED_TIMETABLES) {
        await client.query(
          `INSERT INTO academic_timetables (branch, year_level, section, day_of_week, start_time, end_time, course_code, course_name, room_no, building_id, faculty_name, class_type)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12);`,
          [t.branch, t.year, t.section, t.day, t.start, t.end, t.course_code, t.course, t.room, t.building_id, t.faculty, t.type]
        );
      }
    }

    // Seed Study Spaces
    const studyRes = await client.query('SELECT COUNT(*) FROM study_spaces');
    if (parseInt(studyRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding Empty Study Spaces...');
      for (const s of SEED_STUDY_SPACES) {
        await client.query(
          `INSERT INTO study_spaces (name, building_id, floor, total_seats, available_seats, status, amenities, available_until)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8);`,
          [s.name, s.building_id, s.floor, s.total_seats, s.available_seats, s.status, s.amenities, s.available_until]
        );
      }
    }

    // Seed Canteens
    const cantRes = await client.query('SELECT COUNT(*) FROM canteen_outlets');
    if (parseInt(cantRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding Canteen Crowd & Menus...');
      for (const c of SEED_CANTEENS) {
        await client.query(
          `INSERT INTO canteen_outlets (name, building_id, crowd_level, crowd_pct, wait_time_mins, status, timings, signature_dishes, menu)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);`,
          [c.name, c.building_id, c.crowd_level, c.crowd_pct, c.wait_time_mins, c.status, c.timings, c.signature_dishes, JSON.stringify(c.menu)]
        );
      }
    }

    // Seed Events
    const evRes = await client.query('SELECT COUNT(*) FROM campus_events');
    if (parseInt(evRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding Campus Events & Hackathons...');
      for (const e of SEED_EVENTS) {
        await client.query(
          `INSERT INTO campus_events (title, category, date_str, time_str, venue, building_id, organizer, description, prize_pool, reg_status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);`,
          [e.title, e.category, e.date_str, e.time_str, e.venue, e.building_id, e.organizer, e.description, e.prize_pool, e.reg_status]
        );
      }
    }

    // Seed Bus Routes
    const busRes = await client.query('SELECT COUNT(*) FROM bus_routes');
    if (parseInt(busRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding Campus Bus Transport Routes...');
      for (const b of SEED_BUS_ROUTES) {
        await client.query(
          `INSERT INTO bus_routes (route_no, destination, pickup_time, departure_time, stops, bay_no, incharge_phone)
           VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (route_no) DO NOTHING;`,
          [b.route_no, b.destination, b.pickup_time, b.departure_time, b.stops, b.bay_no, b.incharge_phone]
        );
      }
    }

    // Seed Emergency Contacts
    const emRes = await client.query('SELECT COUNT(*) FROM emergency_contacts');
    if (parseInt(emRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding Emergency & Quick Contacts...');
      for (const em of SEED_EMERGENCY) {
        await client.query(
          `INSERT INTO emergency_contacts (title, phone, alt_phone, department, location, available_hours, category)
           VALUES ($1, $2, $3, $4, $5, $6, $7);`,
          [em.title, em.phone, em.alt_phone, em.department, em.location, em.available_hours, em.category]
        );
      }
    }

    console.log('✅ All 6 Campus Modules initialized & verified in Neon DB!');
    client.release();
    return true;
  } catch (err) {
    console.error('❌ Neon PostgreSQL initialization error:', err.message);
    return false;
  }
}

// User Registration
async function registerUser({ email, password, full_name, role, department }) {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
  if (existing.rows.length > 0) {
    throw new Error('An account with this email already exists.');
  }

  const passHash = hashPassword(password);
  const avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(full_name)}&backgroundColor=0f2a47,00f3ff`;

  const res = await pool.query(
    `INSERT INTO users (email, password_hash, full_name, auth_provider, role, department, avatar_url)
     VALUES ($1, $2, $3, 'email', $4, $5, $6)
     RETURNING id, email, full_name, role, department, avatar_url, auth_provider, created_at`,
    [normalizedEmail, passHash, full_name.trim(), role || 'Student', department || 'Computer Science & Engineering', avatar]
  );

  const user = res.rows[0];
  const token = await createSession(user.id);
  await logUserActivity(user.id, 'register', { method: 'email', email: normalizedEmail });
  return { user, token };
}

// User Login
async function loginUser(email, password, ip = '') {
  const normalizedEmail = email.toLowerCase().trim();
  const res = await pool.query(
    'SELECT id, email, password_hash, full_name, role, department, avatar_url, auth_provider FROM users WHERE email = $1',
    [normalizedEmail]
  );

  if (res.rows.length === 0) {
    throw new Error('Invalid email or password.');
  }

  const user = res.rows[0];

  if (user.auth_provider === 'google' && !user.password_hash) {
    throw new Error('This account was registered using Google Sign-In. Please click Continue with Google.');
  }

  const valid = verifyPassword(password, user.password_hash);
  if (!valid) {
    throw new Error('Invalid email or password.');
  }

  await pool.query('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1', [user.id]);
  const token = await createSession(user.id);
  await logUserActivity(user.id, 'login', { method: 'email', ip });

  delete user.password_hash;
  return { user, token };
}

// Google Login
async function handleGoogleLogin({ email, name, google_id, avatar_url, role = 'Student', department = 'General' }, ip = '') {
  const normalizedEmail = email.toLowerCase().trim();
  const avatar = avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=0f2a47,00f3ff`;

  let res = await pool.query('SELECT id, email, full_name, role, department, avatar_url, auth_provider FROM users WHERE email = $1', [normalizedEmail]);

  let user;
  if (res.rows.length > 0) {
    user = res.rows[0];
    await pool.query(
      `UPDATE users 
       SET google_id = COALESCE(google_id, $1), 
           avatar_url = COALESCE($2, avatar_url),
           last_login = CURRENT_TIMESTAMP 
       WHERE id = $3`,
      [google_id, avatar, user.id]
    );
    await logUserActivity(user.id, 'login', { method: 'google', ip });
  } else {
    const insertRes = await pool.query(
      `INSERT INTO users (email, full_name, auth_provider, google_id, avatar_url, role, department)
       VALUES ($1, $2, 'google', $3, $4, $5, $6)
       RETURNING id, email, full_name, role, department, avatar_url, auth_provider, created_at`,
      [normalizedEmail, name, google_id || `g_${Date.now()}`, avatar, role, department]
    );
    user = insertRes.rows[0];
    await logUserActivity(user.id, 'register', { method: 'google', email: normalizedEmail, ip });
  }

  const token = await createSession(user.id);
  return { user, token };
}

// Session Helpers
async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await pool.query(
    'INSERT INTO user_sessions (token, user_id, expires_at) VALUES ($1, $2, $3)',
    [token, userId, expiresAt]
  );
  return token;
}

async function getUserByToken(token) {
  if (!token) return null;
  const res = await pool.query(
    `SELECT u.id, u.email, u.full_name, u.role, u.department, u.avatar_url, u.auth_provider, u.created_at, u.last_login
     FROM user_sessions s
     JOIN users u ON s.user_id = u.id
     WHERE s.token = $1 AND s.expires_at > CURRENT_TIMESTAMP`,
    [token]
  );
  return res.rows[0] || null;
}

async function deleteSession(token) {
  if (!token) return;
  await pool.query('DELETE FROM user_sessions WHERE token = $1', [token]);
}

// Activity Logging
async function logUserActivity(userId, activityType, details = {}, ip = '') {
  try {
    await pool.query(
      'INSERT INTO user_activities (user_id, activity_type, activity_details, ip_address) VALUES ($1, $2, $3, $4)',
      [userId || null, activityType, JSON.stringify(details), ip || null]
    );
  } catch (err) {
    console.error('Error logging user activity:', err.message);
  }
}

async function getUserActivities(userId, limit = 25) {
  try {
    const res = await pool.query(
      `SELECT id, activity_type, activity_details, ip_address, created_at
       FROM user_activities
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, limit]
    );
    return res.rows;
  } catch (err) {
    console.error('Error fetching activities:', err.message);
    return [];
  }
}

// Campus Locations API
async function getLocations() {
  try {
    const res = await pool.query('SELECT id, name, cat, department, floor, destination, facilities FROM campus_locations ORDER BY id ASC');
    return res.rows;
  } catch (err) {
    return INITIAL_LOCATIONS;
  }
}

async function logChatQuery(userId, query, matchedId) {
  try {
    await pool.query(
      'INSERT INTO chat_queries (user_id, query, matched_location_id) VALUES ($1, $2, $3)',
      [userId || null, query, matchedId || null]
    );
    if (userId) {
      await logUserActivity(userId, 'ai_chat', { query, matched_building: matchedId });
    }
  } catch (err) {
    console.error('Error logging chat query:', err.message);
  }
}

// 6 New Modules Queries
async function getTimetable(branch = 'CSE', year = 2, day = 'Monday') {
  try {
    const res = await pool.query(
      `SELECT * FROM academic_timetables 
       WHERE branch = $1 AND year_level = $2 AND day_of_week = $3 
       ORDER BY start_time ASC`,
      [branch, year, day]
    );
    return res.rows.length > 0 ? res.rows : SEED_TIMETABLES.filter(t => t.branch === branch && t.year === year && t.day === day);
  } catch (err) {
    return SEED_TIMETABLES.filter(t => t.branch === branch && t.year === year);
  }
}

async function getCurrentClass(branch = 'CSE', year = 2) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const now = new Date();
  const dayName = days[now.getDay()] === 'Sunday' ? 'Monday' : days[now.getDay()];
  const currentHours = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

  const classes = await getTimetable(branch, year, dayName);
  
  // Find current class or next upcoming class
  let current = classes.find(c => currentHours >= c.start_time && currentHours <= c.end_time);
  let next = classes.find(c => c.start_time > currentHours);

  return {
    day: dayName,
    current_time: currentHours,
    is_live: !!current,
    current_class: current || null,
    next_class: next || classes[0] || null,
    all_today: classes
  };
}

async function getStudySpaces() {
  try {
    const res = await pool.query('SELECT * FROM study_spaces ORDER BY available_seats DESC');
    return res.rows.length > 0 ? res.rows : SEED_STUDY_SPACES;
  } catch (err) {
    return SEED_STUDY_SPACES;
  }
}

async function getCanteens() {
  try {
    const res = await pool.query('SELECT * FROM canteen_outlets ORDER BY crowd_pct ASC');
    return res.rows.length > 0 ? res.rows : SEED_CANTEENS;
  } catch (err) {
    return SEED_CANTEENS;
  }
}

async function getEvents() {
  try {
    const res = await pool.query('SELECT * FROM campus_events ORDER BY id ASC');
    return res.rows.length > 0 ? res.rows : SEED_EVENTS;
  } catch (err) {
    return SEED_EVENTS;
  }
}

async function getBusRoutes() {
  try {
    const res = await pool.query('SELECT * FROM bus_routes ORDER BY route_no ASC');
    return res.rows.length > 0 ? res.rows : SEED_BUS_ROUTES;
  } catch (err) {
    return SEED_BUS_ROUTES;
  }
}

async function getEmergencyContacts() {
  try {
    const res = await pool.query('SELECT * FROM emergency_contacts ORDER BY id ASC');
    return res.rows.length > 0 ? res.rows : SEED_EMERGENCY;
  } catch (err) {
    return SEED_EMERGENCY;
  }
}

module.exports = {
  pool,
  initDatabase,
  registerUser,
  loginUser,
  handleGoogleLogin,
  getUserByToken,
  deleteSession,
  logUserActivity,
  getUserActivities,
  getLocations,
  logChatQuery,
  INITIAL_LOCATIONS,
  getTimetable,
  getCurrentClass,
  getStudySpaces,
  getCanteens,
  getEvents,
  getBusRoutes,
  getEmergencyContacts,
  SEED_TIMETABLES,
  SEED_STUDY_SPACES,
  SEED_CANTEENS,
  SEED_EVENTS,
  SEED_BUS_ROUTES,
  SEED_EMERGENCY
};

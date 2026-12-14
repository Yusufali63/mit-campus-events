export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Business Administration',
  'Biotechnology',
  'Humanities & Design',
];

const SEEDED_STUDENT_FIRST_NAMES = [
  'Aayush',
  'Aastha',
  'Anisha',
  'Bimal',
  'Bina',
  'Dipesh',
  'Gita',
  'Kiran',
  'Manish',
  'Nabin',
];

const SEEDED_STUDENT_SURNAMES = [
  'Adhikari',
  'Aryal',
  'Basnet',
  'Bhandari',
  'Bhattarai',
  'Chaudhary',
  'Dahal',
  'Ghimire',
  'Gurung',
  'Karki',
  'Khadka',
  'Lama',
  'Magar',
  'Maharjan',
  'Poudel',
  'Rai',
  'Shrestha',
  'Tamang',
  'Thapa',
  'Yadav',
];

const SEEDED_REGISTRATION_COUNTS = {
  'EVT-1001': 25,
  'EVT-1002': 60,
  'EVT-1003': 41,
  'EVT-1004': 12,
  'EVT-1005': 47,
  'EVT-1006': 28,
  'EVT-1007': 63,
  'EVT-1008': 54,
  'EVT-1009': 35,
  'EVT-1010': 37,
  'EVT-1011': 50,
  'EVT-1012': 21,
  'EVT-1013': 40,
  'EVT-1015': 24,
};

function getSeededRegistrationDate(event, registrationIndex, targetCount) {
  const daysBeforeEvent = targetCount - registrationIndex;
  const registeredAt = new Date(`${event.date}T${event.time || '23:59'}:00Z`);

  registeredAt.setUTCDate(registeredAt.getUTCDate() - daysBeforeEvent);
  registeredAt.setUTCHours(9, 0, 0, 0);
  return registeredAt.toISOString();
}

export const EVENT_CATEGORIES = [
  'Technology',
  'Workshop',
  'Sports',
  'Seminar',
  'Cultural',
  'Arts & Media',
  'Business',
  'Community',
  'Academic',
];

export const SAMPLE_IMAGE_PRESETS = [
  {
    label: 'Tech Conference / Auditorium',
    url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Coding Workshop / Lab',
    url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Campus Sports / Field',
    url: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Cultural Stage / Concert',
    url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80',
  },
];

export const INITIAL_USERS = [
  {
    id: 'USR-STU-1',
    name: 'Yusuf Ali',
    email: 'yusuf@mit.edu',
    password: 'student123',
    role: 'student',
    studentId: 'MIT-2026-0412',
    department: 'Computer Science & Engineering',
    phone: '+1 (555) 234-8910',
    bio: 'Junior undergraduate passionate about distributed systems, hackathons, and campus robotics.',
    status: 'active',
    createdAt: '2026-08-15T09:00:00Z',
  },
  {
    id: 'USR-ORG-1',
    name: 'Tanka Joshi',
    email: 'organizer@mit.edu',
    password: 'organizer123',
    role: 'organizer',
    studentId: 'FAC-MIT-108',
    department: 'Computer Science & Engineering',
    phone: '+1 (555) 390-4412',
    bio: 'Associate Professor & Faculty Coordinator for MIT Technical Societies and Innovation Labs.',
    status: 'active',
    createdAt: '2026-08-01T08:30:00Z',
  },
  {
    id: 'USR-ADM-1',
    name: 'Roj Shrestha',
    email: 'admin@mit.edu',
    password: 'admin123',
    role: 'admin',
    studentId: 'ADM-MIT-001',
    department: 'Office of Student Affairs',
    phone: '+1 (555) 100-2200',
    bio: 'Dean of Campus Life & Student Governance at MIT College.',
    status: 'active',
    createdAt: '2026-07-20T08:00:00Z',
  },
  {
    id: 'USR-STU-2',
    name: 'Sita Gurung',
    email: 'sita.gurung@mit.edu',
    password: 'student123',
    role: 'student',
    studentId: 'MIT-2026-0519',
    department: 'Information Technology',
    phone: '+977 9841-229088',
    bio: 'Full-stack developer and design club lead.',
    status: 'active',
    createdAt: '2026-08-18T10:15:00Z',
  },
  {
    id: 'USR-STU-3',
    name: 'Bikash Thapa',
    email: 'bikash.thapa@mit.edu',
    password: 'student123',
    role: 'student',
    studentId: 'MIT-2026-0604',
    department: 'Electronics & Communication',
    phone: '+977 9841-673302',
    bio: 'Embedded systems enthusiast and varsity football midfielder.',
    status: 'active',
    createdAt: '2026-08-22T14:20:00Z',
  },
  {
    id: 'USR-STU-4',
    name: 'Anjali Shrestha',
    email: 'anjali.shrestha@mit.edu',
    password: 'student123',
    role: 'student',
    studentId: 'MIT-2026-0731',
    department: 'Business Administration',
    phone: '+977 9851-812041',
    bio: 'President of the MIT Entrepreneurship Cell.',
    status: 'active',
    createdAt: '2026-09-02T11:45:00Z',
  },
  {
    id: 'USR-STU-5',
    name: 'Ramesh Adhikari',
    email: 'ramesh.adhikari@mit.edu',
    password: 'student123',
    role: 'student',
    studentId: 'MIT-2026-0820',
    department: 'Humanities & Design',
    phone: '+977 9849-541987',
    bio: 'Documentary photographer and student newspaper editor.',
    status: 'active',
    createdAt: '2026-09-05T16:10:00Z',
  },
  {
    id: 'USR-ORG-2',
    name: 'Coach Prakash Karki',
    email: 'p.karki@mit.edu',
    password: 'organizer123',
    role: 'organizer',
    studentId: 'FAC-MIT-214',
    department: 'Department of Athletics',
    phone: '+977 9851-775520',
    bio: 'Director of Intercollegiate Sports and Campus Recreation.',
    status: 'active',
    createdAt: '2026-08-05T09:30:00Z',
  },
  ...Array.from({ length: 195 }, (_, index) => {
    const firstName = SEEDED_STUDENT_FIRST_NAMES[index % SEEDED_STUDENT_FIRST_NAMES.length];
    const lastName =
      SEEDED_STUDENT_SURNAMES[Math.floor(index / SEEDED_STUDENT_FIRST_NAMES.length)];
    const studentNumber = index + 6;
    const department = DEPARTMENTS[index % DEPARTMENTS.length];

    return {
      id: `USR-STU-${studentNumber}`,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${String(studentNumber).padStart(
        3,
        '0'
      )}@student.mit.edu`,
      password: 'student123',
      role: 'student',
      studentId: `MIT-2026-${String(1000 + index).padStart(4, '0')}`,
      department,
      phone: '',
      bio: `${department} student at MIT College.`,
      status: 'active',
      createdAt: '2026-09-10T09:00:00Z',
    };
  }),
];

export const INITIAL_EVENTS = [
  {
    id: 'EVT-1001',
    title: 'Annual Tech Fest 2026',
    description:
      'MIT College’s flagship three-day technology festival featuring keynote addresses from industry leaders, hardware showcases, coding challenges, and live robotics demonstrations across the main campus.',
    category: 'Technology',
    date: '2026-12-18',
    time: '09:30',
    venue: 'Main Auditorium & Innovation Plaza',
    organizerId: 'USR-ORG-1',
    organizerName: 'Tanka Joshi',
    organizerDepartment: 'Computer Science & Engineering',
    organizerEmail: 'organizer@mit.edu',
    maxParticipants: 300,
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-11-10T10:00:00Z',
  },
  {
    id: 'EVT-1002',
    title: 'Web Development Workshop',
    description:
      'Hands-on full-day workshop covering modern React architecture, responsive CSS grid systems, state management patterns, and deploying production-ready web apps. Laptops required.',
    category: 'Workshop',
    date: '2026-12-22',
    time: '13:30',
    venue: 'Innovation Lab 302, CS Block',
    organizerId: 'USR-ORG-1',
    organizerName: 'Tanka Joshi',
    organizerDepartment: 'Computer Science & Engineering',
    organizerEmail: 'organizer@mit.edu',
    maxParticipants: 60,
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-11-14T14:20:00Z',
  },
  {
    id: 'EVT-1003',
    title: 'Inter-College Football Tournament',
    description:
      'Twelve regional engineering and arts colleges compete in the annual knockout football championship hosted at MIT Sports Complex. Register your squad or reserve spectator grandstand passes.',
    category: 'Sports',
    date: '2027-01-08',
    time: '15:00',
    venue: 'MIT Sports Complex & Main Turf',
    organizerId: 'USR-ORG-2',
    organizerName: 'Coach Prakash Karki',
    organizerDepartment: 'Department of Athletics',
    organizerEmail: 'p.karki@mit.edu',
    maxParticipants: 180,
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-11-18T09:10:00Z',
  },
  {
    id: 'EVT-1004',
    title: 'AI and Machine Learning Seminar',
    description:
      'An academic seminar exploring transformer architectures, applied machine learning in healthcare, and ethical AI deployment with Q&A sessions hosted by visiting researchers.',
    category: 'Seminar',
    date: '2027-01-14',
    time: '11:00',
    venue: 'Turing Hall B, Academic Wing',
    organizerId: 'USR-ORG-1',
    organizerName: 'Tanka Joshi',
    organizerDepartment: 'Computer Science & Engineering',
    organizerEmail: 'organizer@mit.edu',
    maxParticipants: 140,
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-11-20T12:00:00Z',
  },
  {
    id: 'EVT-1005',
    title: 'Cultural Night 2026',
    description:
      'An evening celebrating student diversity through live orchestral music, contemporary theater, traditional folk performances, and culinary stalls curated by MIT cultural clubs.',
    category: 'Cultural',
    date: '2026-12-28',
    time: '18:30',
    venue: 'Open Air Amphitheater',
    organizerId: 'USR-ADM-1',
    organizerName: 'Roj',
    organizerDepartment: 'Office of Student Affairs',
    organizerEmail: 'admin@mit.edu',
    maxParticipants: 200,
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-11-05T11:30:00Z',
  },
  {
    id: 'EVT-1006',
    title: 'Photography Competition',
    description:
      'Capture life at MIT College under the theme "Architecture & Human Stories". Selected entries will be exhibited in the Central Gallery and judged by acclaimed photojournalists.',
    category: 'Arts & Media',
    date: '2027-01-20',
    time: '10:00',
    venue: 'Central Lawn & Fine Arts Gallery',
    organizerId: 'USR-ADM-1',
    organizerName: 'Roj',
    organizerDepartment: 'Office of Student Affairs',
    organizerEmail: 'admin@mit.edu',
    maxParticipants: 80,
    image: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-11-22T15:00:00Z',
  },
  {
    id: 'EVT-1007',
    title: 'Entrepreneurship and Startup Meetup',
    description:
      'Connect with alumni founders, venture mentors, and student builders. Includes rapid 3-minute pitch clinics, co-founder speed networking, and seed grant office hours.',
    category: 'Business',
    date: '2027-01-25',
    time: '16:00',
    venue: 'MIT Incubation Center, Room 101',
    organizerId: 'USR-ORG-1',
    organizerName: 'Tanka Joshi',
    organizerDepartment: 'Computer Science & Engineering',
    organizerEmail: 'organizer@mit.edu',
    maxParticipants: 100,
    image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-11-25T13:15:00Z',
  },
  {
    id: 'EVT-1008',
    title: 'Programming Hackathon',
    description:
      '24-hour campus coding marathon where teams of 2–4 students build software prototypes addressing civic sustainability, EdTech, and campus accessibility challenges.',
    category: 'Technology',
    date: '2027-02-05',
    time: '09:00',
    venue: 'CS Block Hall A & Collaborative Atrium',
    organizerId: 'USR-ORG-1',
    organizerName: 'Tanka Joshi',
    organizerDepartment: 'Computer Science & Engineering',
    organizerEmail: 'organizer@mit.edu',
    maxParticipants: 120,
    image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-11-28T09:45:00Z',
  },
  {
    id: 'EVT-1009',
    title: 'Blood Donation Program',
    description:
      'Annual voluntary blood donation drive organized in partnership with the City Medical Center. Registered donors receive health screenings, refreshments, and community service credits.',
    category: 'Community',
    date: '2026-12-15',
    time: '08:30',
    venue: 'Campus Health Center, Ground Floor',
    organizerId: 'USR-ADM-1',
    organizerName: 'Roj',
    organizerDepartment: 'Office of Student Affairs',
    organizerEmail: 'admin@mit.edu',
    maxParticipants: 150,
    image: 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-11-29T08:20:00Z',
  },
  {
    id: 'EVT-1010',
    title: 'Music and Dance Competition',
    description:
      'Showcase vocal, instrumental, solo choreography, and group dance talent in front of a panel of performing arts faculty and guest artists.',
    category: 'Cultural',
    date: '2027-02-12',
    time: '17:00',
    venue: 'Student Union Auditorium',
    organizerId: 'USR-ADM-1',
    organizerName: 'Roj',
    organizerDepartment: 'Office of Student Affairs',
    organizerEmail: 'admin@mit.edu',
    maxParticipants: 160,
    image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-12-01T10:30:00Z',
  },
  {
    id: 'EVT-1011',
    title: 'Cybersecurity Awareness Workshop',
    description:
      'Practical lab covering OWASP Top 10 vulnerabilities, phishing defense, password hygiene, and Capture-The-Flag (CTF) network forensics exercises.',
    category: 'Workshop',
    date: '2027-02-19',
    time: '14:00',
    venue: 'Cyber Security Lab 104',
    organizerId: 'USR-ORG-1',
    organizerName: 'Tanka Joshi',
    organizerDepartment: 'Computer Science & Engineering',
    organizerEmail: 'organizer@mit.edu',
    maxParticipants: 50,
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-12-02T11:00:00Z',
  },
  {
    id: 'EVT-1012',
    title: 'Annual Sports Week',
    description:
      'Five days of track and field events, basketball, badminton, volleyball, and relay championships across all academic departments at MIT College.',
    category: 'Sports',
    date: '2027-03-02',
    time: '08:00',
    venue: 'Athletics Track & Indoor Stadium',
    organizerId: 'USR-ORG-2',
    organizerName: 'Coach Prakash Karki',
    organizerDepartment: 'Department of Athletics',
    organizerEmail: 'p.karki@mit.edu',
    maxParticipants: 250,
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'approved',
    registrationOpen: true,
    createdAt: '2026-12-03T15:40:00Z',
  },
  {
    id: 'EVT-1013',
    title: 'Robotics & IoT Expo 2026',
    description:
      'Exhibition of autonomous rovers, smart campus sensor networks, and drone prototypes engineered by MIT final-year undergraduate teams.',
    category: 'Technology',
    date: '2026-11-18',
    time: '10:00',
    venue: 'Engineering Atrium',
    organizerId: 'USR-ORG-1',
    organizerName: 'Tanka Joshi',
    organizerDepartment: 'Computer Science & Engineering',
    organizerEmail: 'organizer@mit.edu',
    maxParticipants: 110,
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80',
    status: 'completed',
    approvalStatus: 'approved',
    registrationOpen: false,
    createdAt: '2026-10-12T09:00:00Z',
  },
  {
    id: 'EVT-1014',
    title: 'Data Visualization Bootcamp',
    description:
      'Interactive bootcamp introducing storytelling with data, D3 fundamentals, and executive dashboard design principles for engineering and business students.',
    category: 'Workshop',
    date: '2027-02-26',
    time: '13:00',
    venue: 'Seminar Room 201',
    organizerId: 'USR-ORG-1',
    organizerName: 'Tanka Joshi',
    organizerDepartment: 'Computer Science & Engineering',
    organizerEmail: 'organizer@mit.edu',
    maxParticipants: 45,
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    status: 'upcoming',
    approvalStatus: 'pending',
    registrationOpen: true,
    createdAt: '2026-12-05T16:15:00Z',
  },
  {
    id: 'EVT-1015',
    title: 'Campus Literature & Debate Symposium',
    description:
      'Inter-departmental parliamentary debate and creative writing panel exploring modern science communication and civic journalism.',
    category: 'Academic',
    date: '2026-10-24',
    time: '14:30',
    venue: 'Humanities Lecture Hall',
    organizerId: 'USR-ADM-1',
    organizerName: 'Roj',
    organizerDepartment: 'Office of Student Affairs',
    organizerEmail: 'admin@mit.edu',
    maxParticipants: 90,
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80',
    status: 'completed',
    approvalStatus: 'approved',
    registrationOpen: false,
    createdAt: '2026-09-30T11:00:00Z',
  },
];

const BASE_REGISTRATIONS = [
  {
    id: 'REG-5001',
    eventId: 'EVT-1001',
    userId: 'USR-STU-1',
    registeredAt: '2026-11-21T10:15:00Z',
    status: 'confirmed',
    attendanceStatus: 'attended',
  },
  {
    id: 'REG-5002',
    eventId: 'EVT-1002',
    userId: 'USR-STU-1',
    registeredAt: '2026-11-24T14:40:00Z',
    status: 'confirmed',
    attendanceStatus: 'attended',
  },
  {
    id: 'REG-5003',
    eventId: 'EVT-1013',
    userId: 'USR-STU-1',
    registeredAt: '2026-11-02T09:12:00Z',
    status: 'confirmed',
    attendanceStatus: 'attended',
  },
  {
    id: 'REG-5004',
    eventId: 'EVT-1001',
    userId: 'USR-STU-2',
    registeredAt: '2026-11-22T11:05:00Z',
    status: 'confirmed',
  },
  {
    id: 'REG-5005',
    eventId: 'EVT-1002',
    userId: 'USR-STU-2',
    registeredAt: '2026-11-25T16:20:00Z',
    status: 'confirmed',
  },
  {
    id: 'REG-5006',
    eventId: 'EVT-1003',
    userId: 'USR-STU-3',
    registeredAt: '2026-11-26T08:50:00Z',
    status: 'confirmed',
  },
  {
    id: 'REG-5007',
    eventId: 'EVT-1005',
    userId: 'USR-STU-2',
    registeredAt: '2026-11-27T13:10:00Z',
    status: 'confirmed',
  },
  {
    id: 'REG-5008',
    eventId: 'EVT-1005',
    userId: 'USR-STU-4',
    registeredAt: '2026-11-28T15:35:00Z',
    status: 'confirmed',
  },
  {
    id: 'REG-5009',
    eventId: 'EVT-1005',
    userId: 'USR-STU-5',
    registeredAt: '2026-11-29T18:05:00Z',
    status: 'confirmed',
  },
  {
    id: 'REG-5010',
    eventId: 'EVT-1008',
    userId: 'USR-STU-2',
    registeredAt: '2026-12-01T12:25:00Z',
    status: 'confirmed',
  },
  {
    id: 'REG-5011',
    eventId: 'EVT-1007',
    userId: 'USR-STU-4',
    registeredAt: '2026-12-02T17:10:00Z',
    status: 'confirmed',
  },
  {
    id: 'REG-5012',
    eventId: 'EVT-1006',
    userId: 'USR-STU-5',
    registeredAt: '2026-12-03T10:00:00Z',
    status: 'confirmed',
  },
];

const SEEDED_STUDENT_REGISTRATIONS = (() => {
  const seededStudents = INITIAL_USERS.filter(
    (user) => user.role === 'student' && Number(user.id.slice('USR-STU-'.length)) >= 6
  );
  const eligibleEvents = INITIAL_EVENTS.filter((event) => event.approvalStatus === 'approved');
  const registrationCounts = new Map(
    eligibleEvents.map((event) => [
      event.id,
      BASE_REGISTRATIONS.filter(
        (registration) =>
          registration.eventId === event.id && registration.status !== 'cancelled'
      ).length,
    ])
  );
  const seededRegistrations = [];
  const registeredStudentEvents = new Set(
    BASE_REGISTRATIONS.filter((registration) => registration.status !== 'cancelled').map(
      (registration) => `${registration.eventId}:${registration.userId}`
    )
  );
  let studentCursor = 0;

  eligibleEvents.forEach((event) => {
    const configuredTargetCount = SEEDED_REGISTRATION_COUNTS[event.id];
    if (!Number.isInteger(configuredTargetCount)) {
      throw new Error(`Missing seeded registration count for ${event.id}.`);
    }

    const targetCount = Math.min(configuredTargetCount, Number(event.maxParticipants));
    let registrationsForEvent = registrationCounts.get(event.id);

    while (registrationsForEvent < targetCount) {
      let selectedStudent = null;
      let selectedStudentIndex = -1;

      for (let offset = 0; offset < seededStudents.length; offset += 1) {
        const studentIndex = (studentCursor + offset) % seededStudents.length;
        const student = seededStudents[studentIndex];
        const registrationKey = `${event.id}:${student.id}`;
        if (!registeredStudentEvents.has(registrationKey)) {
          selectedStudent = student;
          selectedStudentIndex = studentIndex;
          registeredStudentEvents.add(registrationKey);
          break;
        }
      }

      if (!selectedStudent) {
        throw new Error(`Not enough demo students to fill registrations for ${event.id}.`);
      }

      seededRegistrations.push({
        id: `REG-SEED-${String(seededRegistrations.length + 1).padStart(3, '0')}`,
        eventId: event.id,
        userId: selectedStudent.id,
        registeredAt: getSeededRegistrationDate(event, registrationsForEvent, targetCount),
        status: 'confirmed',
        attendanceStatus:
          event.status === 'completed' ||
          new Date(`${event.date}T${event.time || '23:59'}`).getTime() < Date.now()
            ? 'attended'
            : 'pending',
      });
      studentCursor = (selectedStudentIndex + 1) % seededStudents.length;
      registrationsForEvent += 1;
      registrationCounts.set(event.id, registrationsForEvent);
    }
  });

  return seededRegistrations;
})();

export const INITIAL_REGISTRATIONS = [...BASE_REGISTRATIONS, ...SEEDED_STUDENT_REGISTRATIONS];

export const INITIAL_ACTIVITIES = [
  {
    id: 'ACT-1',
    type: 'event_submitted',
    message: 'Tanka Joshi submitted "Data Visualization Bootcamp" for admin review.',
    timestamp: '2026-12-05T16:15:00Z',
  },
  {
    id: 'ACT-2',
    type: 'registration',
    message: 'Ramesh Adhikari registered for "Photography Competition".',
    timestamp: '2026-12-03T10:00:00Z',
  },
  {
    id: 'ACT-3',
    type: 'registration',
    message: 'Anjali Shrestha registered for "Entrepreneurship and Startup Meetup".',
    timestamp: '2026-12-02T17:10:00Z',
  },
  {
    id: 'ACT-4',
    type: 'event_approved',
    message: 'Roj approved "Cybersecurity Awareness Workshop".',
    timestamp: '2026-12-02T14:00:00Z',
  },
  {
    id: 'ACT-5',
    type: 'registration',
    message: 'Yusuf Ali registered for "Web Development Workshop".',
    timestamp: '2026-11-24T14:40:00Z',
  },
];

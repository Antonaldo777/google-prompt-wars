import type {
  CohortStudent,
  PlacementDrive,
  QuizAttempt,
  QuizQuestion,
  StudentProfile,
  TargetRole,
} from '../types';

export const TARGET_ROLES: TargetRole[] = [
  'Software Engineer (SDE)',
  'Full-Stack Developer',
  'Data Analyst',
  'ML / AI Engineer',
  'Product Analyst',
];

export const TARGET_COMPANIES: string[] = [
  'Google',
  'Microsoft',
  'Amazon',
  'Atlassian',
  'Flipkart',
  'Razorpay',
  'Zoho',
  'TCS Digital',
  'Accenture',
  'Deloitte',
];

export const SKILL_CATALOG: string[] = [
  'Data Structures & Algorithms',
  'Java',
  'Python',
  'C++',
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'SQL',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'System Design',
  'REST APIs',
  'Docker',
  'Git & GitHub',
  'Machine Learning',
  'Pandas & NumPy',
  'Power BI / Tableau',
  'Statistics & Probability',
  'Product Metrics',
  'Communication & STAR',
];

export const ROLE_REQUIREMENTS: Record<
  TargetRole,
  { critical: string[]; recommended: string[] }
> = {
  'Software Engineer (SDE)': {
    critical: [
      'Data Structures & Algorithms',
      'SQL',
      'DBMS',
      'Operating Systems',
      'Git & GitHub',
    ],
    recommended: [
      'Java',
      'C++',
      'Python',
      'Computer Networks',
      'System Design',
      'REST APIs',
    ],
  },
  'Full-Stack Developer': {
    critical: [
      'JavaScript',
      'TypeScript',
      'React',
      'Node.js',
      'REST APIs',
      'SQL',
      'Git & GitHub',
    ],
    recommended: ['Data Structures & Algorithms', 'Docker', 'DBMS', 'System Design'],
  },
  'Data Analyst': {
    critical: [
      'SQL',
      'Python',
      'Pandas & NumPy',
      'Power BI / Tableau',
      'Statistics & Probability',
    ],
    recommended: ['DBMS', 'Product Metrics', 'Communication & STAR', 'Git & GitHub'],
  },
  'ML / AI Engineer': {
    critical: [
      'Python',
      'Machine Learning',
      'Pandas & NumPy',
      'Statistics & Probability',
      'Data Structures & Algorithms',
    ],
    recommended: ['SQL', 'REST APIs', 'Docker', 'Git & GitHub'],
  },
  'Product Analyst': {
    critical: [
      'SQL',
      'Product Metrics',
      'Statistics & Probability',
      'Power BI / Tableau',
      'Communication & STAR',
    ],
    recommended: ['Python', 'Pandas & NumPy', 'REST APIs'],
  },
};

export const DEMO_STUDENT_PROFILE: StudentProfile = {
  id: 'stu-active-1',
  name: 'Aarav Sharma',
  email: 'aarav.sharma@campusedge.edu',
  branch: 'CSE',
  year: 'Final Year (4th Year)',
  cgpa: 8.3,
  targetRole: 'Software Engineer (SDE)',
  targetCompanies: ['Amazon', 'Microsoft', 'Razorpay', 'Flipkart'],
  skills: [
    'Java',
    'Python',
    'Data Structures & Algorithms',
    'React',
    'SQL',
    'Git & GitHub',
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Distributed URL Shortener & Analytics',
      description:
        'Built a URL shortener handling 1,200 req/min using Redis caching and PostgreSQL with click-through telemetry.',
      techStack: ['Node.js', 'SQL', 'React'],
      hasLiveLink: true,
      hasMetrics: true,
    },
    {
      id: 'proj-2',
      title: 'Campus Event Hub',
      description:
        'Full-stack portal for college club registrations and attendance QR scanning.',
      techStack: ['React', 'Java', 'SQL'],
      hasLiveLink: false,
      hasMetrics: false,
    },
  ],
  resumeText: `AARAV SHARMA | B.Tech CSE (CGPA: 8.3)
Skills: Java, Python, Data Structures & Algorithms, React, SQL, Git & GitHub, REST APIs
Projects:
- Distributed URL Shortener & Analytics: Reduced lookup latency by 42% using Redis caching; deployed live on Vercel.
- Campus Event Hub: Built student registration portal used by 400+ peers.
Achievements: Solved 180+ LeetCode problems; Finalist at Smart India Hackathon 2025.
Links: github.com/aaravsharma | linkedin.com/in/aaravsharma`,
  resumeFileName: 'Aarav_Sharma_SDE_Resume.pdf',
  communicationSelfRating: 3,
  onboardingComplete: false,
};

export const QUIZ_BANK: QuizQuestion[] = [
  // Coding & DSA
  {
    id: 'q-dsa-1',
    track: 'Coding & DSA',
    topic: 'Time Complexity',
    difficulty: 'Easy',
    question:
      'What is the worst-case time complexity of searching for an element in a balanced Binary Search Tree (AVL) with n nodes?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation:
      'A balanced BST maintains height O(log n), so search traverses at most O(log n) nodes.',
  },
  {
    id: 'q-dsa-2',
    track: 'Coding & DSA',
    topic: 'Arrays & Hashing',
    difficulty: 'Medium',
    question:
      'To find if an unsorted array of n integers contains a pair summing to target K in O(n) average time, which data structure is optimal?',
    options: ['Min-Heap', 'Hash Set / Hash Map', 'Linked List', 'Binary Tree'],
    correctIndex: 1,
    explanation:
      'A Hash Set lets you check if (K - arr[i]) has been seen in O(1) average time per element, giving O(n) total.',
  },
  {
    id: 'q-dsa-3',
    track: 'Coding & DSA',
    topic: 'Graphs',
    difficulty: 'Medium',
    question:
      'Which algorithm finds the shortest path from a single source in a graph with non-negative edge weights?',
    options: [
      'Kruskal’s Algorithm',
      'Dijkstra’s Algorithm',
      'Depth-First Search',
      'Topological Sort',
    ],
    correctIndex: 1,
    explanation:
      'Dijkstra’s Algorithm greedily relaxes the closest unvisited vertex and guarantees shortest paths for non-negative weights.',
  },
  {
    id: 'q-dsa-4',
    track: 'Coding & DSA',
    topic: 'DBMS & SQL',
    difficulty: 'Easy',
    question:
      'Which SQL clause is used to filter aggregated groups created by GROUP BY?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correctIndex: 1,
    explanation:
      'WHERE filters individual rows before grouping; HAVING filters groups after GROUP BY aggregation.',
  },
  {
    id: 'q-dsa-5',
    track: 'Coding & DSA',
    topic: 'Operating Systems',
    difficulty: 'Medium',
    question:
      'Which of the following is NOT one of the four Coffman conditions required for a deadlock to occur?',
    options: [
      'Mutual Exclusion',
      'Hold and Wait',
      'Preemption Allowed',
      'Circular Wait',
    ],
    correctIndex: 2,
    explanation:
      'Deadlock requires NO preemption (resources cannot be forcibly taken away), along with Mutual Exclusion, Hold and Wait, and Circular Wait.',
  },
  {
    id: 'q-dsa-6',
    track: 'Coding & DSA',
    topic: 'Dynamic Programming',
    difficulty: 'Hard',
    question:
      'For the 0/1 Knapsack problem with n items and capacity W, what is the standard bottom-up DP time complexity?',
    options: ['O(n + W)', 'O(n * W)', 'O(2^n)', 'O(n log W)'],
    correctIndex: 1,
    explanation:
      'We fill a DP table of size n × W where each state takes O(1) time, yielding O(n * W) pseudo-polynomial time.',
  },
  {
    id: 'q-dsa-7',
    track: 'Coding & DSA',
    topic: 'System Design',
    difficulty: 'Medium',
    question:
      'Which caching eviction policy removes the item that has not been accessed for the longest period of time?',
    options: ['FIFO', 'LFU', 'LRU', 'Random Replacement'],
    correctIndex: 2,
    explanation:
      'LRU (Least Recently Used) evicts the entry with the oldest last-access timestamp, typically implemented with a Hash Map + Doubly Linked List.',
  },
  {
    id: 'q-dsa-8',
    track: 'Coding & DSA',
    topic: 'DBMS & SQL',
    difficulty: 'Medium',
    question:
      'What does ACID stand for in relational database transactions?',
    options: [
      'Atomicity, Consistency, Isolation, Durability',
      'Availability, Consistency, Integrity, Durability',
      'Atomicity, Concurrency, Isolation, Distribution',
      'Accuracy, Consistency, Isolation, Dependability',
    ],
    correctIndex: 0,
    explanation:
      'ACID stands for Atomicity, Consistency, Isolation, and Durability—the four guarantees of reliable database transactions.',
  },

  // Aptitude & Logic
  {
    id: 'q-apt-1',
    track: 'Aptitude & Logic',
    topic: 'Time & Work',
    difficulty: 'Easy',
    question:
      'A can complete a task in 12 days and B can complete the same task in 18 days. Working together, in how many days will they finish?',
    options: ['6.5 days', '7.2 days', '8.0 days', '9.0 days'],
    correctIndex: 1,
    explanation:
      'Combined rate = 1/12 + 1/18 = 5/36 per day. Total time = 36/5 = 7.2 days.',
  },
  {
    id: 'q-apt-2',
    track: 'Aptitude & Logic',
    topic: 'Percentages & Profit',
    difficulty: 'Easy',
    question:
      'If a product’s price increases by 25% and then decreases by 20%, what is the net percentage change?',
    options: ['+5%', '0% (No change)', '-5%', '+2.5%'],
    correctIndex: 1,
    explanation:
      '100 → +25% = 125 → -20% of 125 (25) = 100. Net change is 0%.',
  },
  {
    id: 'q-apt-3',
    track: 'Aptitude & Logic',
    topic: 'Probability',
    difficulty: 'Medium',
    question:
      'Two fair six-sided dice are rolled. What is the probability that the sum of the numbers is 9?',
    options: ['1/9', '1/6', '1/12', '5/36'],
    correctIndex: 0,
    explanation:
      'Favorable pairs: (3,6), (4,5), (5,4), (6,3) = 4 outcomes out of 36. 4/36 = 1/9.',
  },
  {
    id: 'q-apt-4',
    track: 'Aptitude & Logic',
    topic: 'Speed & Distance',
    difficulty: 'Medium',
    question:
      'A train 180 m long passes a pole in 9 seconds. What is its speed in km/h?',
    options: ['64 km/h', '72 km/h', '80 km/h', '60 km/h'],
    correctIndex: 1,
    explanation:
      'Speed = 180 / 9 = 20 m/s. Convert to km/h: 20 × (18/5) = 72 km/h.',
  },
  {
    id: 'q-apt-5',
    track: 'Aptitude & Logic',
    topic: 'Logical Reasoning',
    difficulty: 'Easy',
    question:
      'Find the next number in the series: 3, 8, 15, 24, 35, __',
    options: ['46', '48', '49', '50'],
    correctIndex: 1,
    explanation:
      'Differences are +5, +7, +9, +11, so the next difference is +13: 35 + 13 = 48.',
  },
  {
    id: 'q-apt-6',
    track: 'Aptitude & Logic',
    topic: 'Permutations',
    difficulty: 'Medium',
    question:
      'In how many distinct ways can the letters of the word "DATA" be arranged?',
    options: ['24', '12', '6', '16'],
    correctIndex: 1,
    explanation:
      '4 letters with "A" repeated twice: 4! / 2! = 24 / 2 = 12 distinct arrangements.',
  },
  {
    id: 'q-apt-7',
    track: 'Aptitude & Logic',
    topic: 'Ratios & Averages',
    difficulty: 'Easy',
    question:
      'The average of 5 consecutive even numbers is 26. What is the largest of these numbers?',
    options: ['28', '30', '32', '34'],
    correctIndex: 1,
    explanation:
      'The middle (3rd) number equals the average 26. The numbers are 22, 24, 26, 28, 30. Largest is 30.',
  },
  {
    id: 'q-apt-8',
    track: 'Aptitude & Logic',
    topic: 'Logical Reasoning',
    difficulty: 'Medium',
    question:
      'All engineers are logical. Some logical people are musicians. Which conclusion MUST follow?',
    options: [
      'All musicians are engineers',
      'Some engineers are musicians',
      'No musician is an engineer',
      'None of the above necessarily follows',
    ],
    correctIndex: 3,
    explanation:
      'The musicians who are logical could be completely outside the subset of engineers, so none of the first three conclusions must follow.',
  },
];

export const INITIAL_QUIZ_ATTEMPTS: QuizAttempt[] = [
  {
    id: 'att-1',
    date: '2026-12-01',
    track: 'Aptitude & Logic',
    score: 5,
    total: 8,
    percentage: 63,
    timeSpentSec: 340,
    topicBreakdown: {
      'Time & Work': { correct: 1, total: 1 },
      'Percentages & Profit': { correct: 1, total: 1 },
      Probability: { correct: 0, total: 1 },
      'Speed & Distance': { correct: 1, total: 1 },
      'Logical Reasoning': { correct: 1, total: 2 },
      Permutations: { correct: 0, total: 1 },
      'Ratios & Averages': { correct: 1, total: 1 },
    },
  },
  {
    id: 'att-2',
    date: '2026-12-04',
    track: 'Coding & DSA',
    score: 6,
    total: 8,
    percentage: 75,
    timeSpentSec: 410,
    topicBreakdown: {
      'Time Complexity': { correct: 1, total: 1 },
      'Arrays & Hashing': { correct: 1, total: 1 },
      Graphs: { correct: 1, total: 1 },
      'DBMS & SQL': { correct: 2, total: 2 },
      'Operating Systems': { correct: 1, total: 1 },
      'Dynamic Programming': { correct: 0, total: 1 },
      'System Design': { correct: 0, total: 1 },
    },
  },
];

function addDays(days: number): string {
  const d = new Date('2026-12-07T12:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export const INITIAL_DRIVES: PlacementDrive[] = [
  {
    id: 'drv-1',
    company: 'Amazon',
    role: 'Software Engineer (SDE)',
    packageLpa: '26 LPA',
    deadline: addDays(3),
    driveDate: addDays(9),
    minCgpa: 7.5,
    requiredSkills: ['Data Structures & Algorithms', 'Java', 'DBMS', 'Operating Systems'],
    location: 'Bengaluru / Hyderabad',
    status: 'Upcoming',
    notes: 'Online Assessment (2 DSA + Work Simulation) followed by 3 technical rounds.',
  },
  {
    id: 'drv-2',
    company: 'Razorpay',
    role: 'Full-Stack Developer',
    packageLpa: '21 LPA',
    deadline: addDays(5),
    driveDate: addDays(12),
    minCgpa: 7.0,
    requiredSkills: ['JavaScript', 'React', 'Node.js', 'SQL', 'REST APIs'],
    location: 'Bengaluru',
    status: 'Applied',
    notes: 'Take-home machine coding round or live API build.',
  },
  {
    id: 'drv-3',
    company: 'Microsoft',
    role: 'Software Engineer (SDE)',
    packageLpa: '32 LPA',
    deadline: addDays(8),
    driveDate: addDays(16),
    minCgpa: 8.0,
    requiredSkills: ['Data Structures & Algorithms', 'C++', 'System Design', 'SQL'],
    location: 'Hyderabad / Noida',
    status: 'Upcoming',
    notes: 'Codility OA + 2 Technical + 1 AA (As Appropriate) round.',
  },
  {
    id: 'drv-4',
    company: 'Flipkart',
    role: 'Software Engineer (SDE)',
    packageLpa: '24 LPA',
    deadline: addDays(11),
    driveDate: addDays(19),
    minCgpa: 7.5,
    requiredSkills: ['Data Structures & Algorithms', 'Java', 'DBMS', 'System Design'],
    location: 'Bengaluru',
    status: 'Shortlisted',
    notes: 'Machine coding round focuses on clean OOP & concurrency.',
  },
  {
    id: 'drv-5',
    company: 'Deloitte',
    role: 'Data Analyst',
    packageLpa: '9.5 LPA',
    deadline: addDays(2),
    driveDate: addDays(7),
    minCgpa: 6.5,
    requiredSkills: ['SQL', 'Python', 'Power BI / Tableau', 'Communication & STAR'],
    location: 'Mumbai / Gurugram',
    status: 'Upcoming',
    notes: 'Aptitude + SQL test + Case study interview.',
  },
  {
    id: 'drv-6',
    company: 'TCS Digital',
    role: 'Software Engineer (SDE)',
    packageLpa: '7.5 LPA',
    deadline: addDays(14),
    driveDate: addDays(22),
    minCgpa: 6.5,
    requiredSkills: ['Java', 'Python', 'SQL', 'Data Structures & Algorithms'],
    location: 'Pan India',
    status: 'Upcoming',
    notes: 'NQT Advanced section + Technical/HR interview.',
  },
];

export const COHORT_SEED_STUDENTS: CohortStudent[] = [
  {
    id: 'c-1',
    name: 'Priya Nair',
    branch: 'CSE',
    year: '4th Year',
    cgpa: 9.1,
    targetRole: 'Software Engineer (SDE)',
    readiness: 86,
    coding: 88,
    aptitude: 84,
    communication: 82,
    resume: 90,
    projectEvidence: 85,
    missingSkills: ['System Design'],
    applicationsCount: 6,
  },
  {
    id: 'c-2',
    name: 'Rohan Verma',
    branch: 'IT',
    year: '4th Year',
    cgpa: 7.8,
    targetRole: 'Full-Stack Developer',
    readiness: 74,
    coding: 72,
    aptitude: 68,
    communication: 76,
    resume: 78,
    projectEvidence: 80,
    missingSkills: ['TypeScript', 'Docker'],
    applicationsCount: 4,
  },
  {
    id: 'c-3',
    name: 'Sneha Kulkarni',
    branch: 'ECE',
    year: '4th Year',
    cgpa: 8.4,
    targetRole: 'Data Analyst',
    readiness: 61,
    coding: 55,
    aptitude: 76,
    communication: 70,
    resume: 58,
    projectEvidence: 48,
    missingSkills: ['SQL', 'Power BI / Tableau', 'Pandas & NumPy'],
    applicationsCount: 3,
  },
  {
    id: 'c-4',
    name: 'Vikram Singh',
    branch: 'CSE',
    year: '4th Year',
    cgpa: 7.2,
    targetRole: 'Software Engineer (SDE)',
    readiness: 46,
    coding: 42,
    aptitude: 50,
    communication: 48,
    resume: 45,
    projectEvidence: 44,
    missingSkills: ['Data Structures & Algorithms', 'DBMS', 'Operating Systems', 'SQL'],
    applicationsCount: 2,
  },
  {
    id: 'c-5',
    name: 'Ananya Iyer',
    branch: 'CSE',
    year: '4th Year',
    cgpa: 8.9,
    targetRole: 'ML / AI Engineer',
    readiness: 81,
    coding: 80,
    aptitude: 79,
    communication: 84,
    resume: 82,
    projectEvidence: 82,
    missingSkills: ['Docker', 'Data Structures & Algorithms'],
    applicationsCount: 5,
  },
  {
    id: 'c-6',
    name: 'Kabir Mehta',
    branch: 'IT',
    year: '4th Year',
    cgpa: 7.6,
    targetRole: 'Product Analyst',
    readiness: 68,
    coding: 58,
    aptitude: 78,
    communication: 80,
    resume: 66,
    projectEvidence: 60,
    missingSkills: ['SQL', 'Product Metrics'],
    applicationsCount: 4,
  },
  {
    id: 'c-7',
    name: 'Meera Krishnan',
    branch: 'ECE',
    year: '4th Year',
    cgpa: 7.1,
    targetRole: 'Software Engineer (SDE)',
    readiness: 52,
    coding: 48,
    aptitude: 62,
    communication: 56,
    resume: 48,
    projectEvidence: 46,
    missingSkills: ['Data Structures & Algorithms', 'DBMS', 'Operating Systems'],
    applicationsCount: 1,
  },
  {
    id: 'c-8',
    name: 'Aditya Joshi',
    branch: 'MECH',
    year: '4th Year',
    cgpa: 7.4,
    targetRole: 'Data Analyst',
    readiness: 43,
    coding: 35,
    aptitude: 64,
    communication: 54,
    resume: 38,
    projectEvidence: 30,
    missingSkills: ['SQL', 'Python', 'Power BI / Tableau', 'Statistics & Probability'],
    applicationsCount: 1,
  },
  {
    id: 'c-9',
    name: 'Divya Menon',
    branch: 'IT',
    year: '4th Year',
    cgpa: 8.6,
    targetRole: 'Full-Stack Developer',
    readiness: 83,
    coding: 82,
    aptitude: 77,
    communication: 86,
    resume: 85,
    projectEvidence: 88,
    missingSkills: ['System Design'],
    applicationsCount: 6,
  },
  {
    id: 'c-10',
    name: 'Siddharth Rao',
    branch: 'CSE',
    year: '4th Year',
    cgpa: 6.9,
    targetRole: 'Software Engineer (SDE)',
    readiness: 58,
    coding: 60,
    aptitude: 54,
    communication: 55,
    resume: 62,
    projectEvidence: 58,
    missingSkills: ['Operating Systems', 'Computer Networks', 'SQL'],
    applicationsCount: 3,
  },
];

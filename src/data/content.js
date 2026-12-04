// Single source of truth for every piece of text and every link on the site.
// Edit here; the sections read from this file.

export const profile = {
  name: 'Lalit Kumar Singh',
  firstLine: 'LALIT KUMAR',
  lastLine: 'SINGH',
  roles: ['AI & ML STUDENT', 'FULL-STACK DEVELOPER', 'AI & ROBOTICS ENTHUSIAST'],
  tagline: 'Building Intelligent Systems. Exploring Beyond Code.',
};

export const links = {
  github: 'https://github.com/lalit71718-bit',
  linkedin: 'https://www.linkedin.com/in/lalit-kumar-singh-aiml',
  whatsapp: 'https://wa.me/919632995271',
  phoneDisplay: '+91 96329 95271',
  email: 'lalit717118@gmail.com',
};

export const sections = [
  { id: 'home', label: 'Core' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'robotics', label: 'Robotics Lab' },
  { id: 'contact', label: 'Contact' },
];

export const projects = [
  {
    id: 'campuscast',
    index: '01',
    name: 'CampusCast',
    kind: 'Campus platform',
    description:
      'A campus-focused platform designed to help students stay connected and access college-related updates and information.',
    focus: ['Student connectivity', 'College updates', 'Campus information'],
    url: 'https://campus-cast-bay.vercel.app/dashboard',
    linkLabel: 'Open live project',
    host: 'campus-cast-bay.vercel.app',
    accent: '#4d8dff',
    shot: { src: '/shots/campuscast.webp', caption: 'CampusCast sign-in screen' },
    exhibit: 'A floating digital campus with interconnected information panels and light architectural forms.',
  },
  {
    id: 'fieldpilot',
    index: '02',
    name: 'FieldPilot',
    kind: 'AI assistance & automation',
    description:
      'An AI-powered project focused on intelligent assistance and automation for practical, real-world workflows.',
    focus: ['AI-powered', 'Intelligent assistance', 'Workflow automation'],
    url: 'https://lnkd.in/gA_aEhnf',
    linkLabel: 'Open project link',
    host: 'lnkd.in/gA_aEhnf',
    accent: '#38cfff',
    exhibit: 'An automation console where workflow nodes pass signals to one another.',
  },
  {
    id: 'gitcontext',
    index: '03',
    name: 'GitContext',
    kind: 'AI developer assistant · RAG',
    description:
      'An AI-powered developer assistant using Retrieval-Augmented Generation (RAG) to understand GitHub repositories, explain code, search documentation, and help developers understand complex codebases.',
    focus: ['Retrieval-Augmented Generation', 'Code explanation', 'Documentation search', 'GitHub repositories'],
    url: 'https://gitcontext-livid.vercel.app/login',
    linkLabel: 'Open live project',
    host: 'gitcontext-livid.vercel.app',
    accent: '#8aa8ff',
    shot: { src: '/shots/gitcontext.webp', caption: 'GitContext log-in screen' },
    exhibit: 'A code universe: a knowledge graph with retrieval paths lighting up around floating code fragments.',
  },
  {
    id: 'truthlens',
    index: '04',
    name: 'TruthLens AI',
    kind: 'AI content verification',
    description:
      'An AI-based project focused on identifying potentially AI-generated or manipulated digital content.',
    focus: ['AI-based analysis', 'AI-generated content', 'Manipulated media'],
    url: 'https://verishield-ai-web.vercel.app/meetingguard.html',
    linkLabel: 'Open live project',
    host: 'verishield-ai-web.vercel.app',
    accent: '#5ff0e0',
    shot: { src: '/shots/truthlens.webp', caption: 'Meeting Guard page, shown on the site as VeriShield AI' },
    exhibit: 'A verification chamber that sweeps a scanning plane through layers of visual data.',
  },
];

// `state: 'working'` = technologies Lalit has worked with.
// `state: 'exploring'` = technologies Lalit wants to learn.
export const skillGroups = [
  { id: 'programming', label: 'Programming', color: '#4d8dff', items: ['C', 'C++', 'Python', 'Java', 'JavaScript', 'HTML', 'CSS'] },
  { id: 'frontend', label: 'Frontend', color: '#38cfff', items: ['React.js', 'Tailwind CSS'] },
  { id: 'backend', label: 'Backend', color: '#8aa8ff', items: ['Node.js', 'Express.js', 'REST APIs'] },
  { id: 'databases', label: 'Databases', color: '#6fb7ff', items: ['MongoDB', 'PostgreSQL', 'Supabase'] },
  { id: 'ai', label: 'AI & Machine Learning', color: '#5ff0e0', items: ['Machine Learning', 'NLP', 'RAG', 'LLMs', 'Embeddings', 'Semantic Search'] },
  { id: 'tools', label: 'Tools & Platforms', color: '#a9bcd8', items: ['Git', 'GitHub', 'VS Code', 'Vercel', 'Render'] },
];

// Computer Vision is shown as "exploring": it is named as an area Lalit wants to grow into.
export const exploringGroup = {
  id: 'exploring',
  label: 'Exploring Next',
  color: '#7de7ff',
  items: ['Computer Vision', 'ROS', 'OpenCV', 'Arduino', 'Raspberry Pi', 'Embedded Systems', 'Autonomous Navigation'],
};

export const roboticsInterests = [
  { name: 'ROS', note: 'Robot Operating System' },
  { name: 'Arduino', note: 'Prototyping boards' },
  { name: 'Raspberry Pi', note: 'Single-board computing' },
  { name: 'OpenCV', note: 'Vision library' },
  { name: 'Embedded Systems', note: 'Software close to hardware' },
  { name: 'Microcontrollers', note: 'Real-time control' },
  { name: 'Sensors', note: 'Perceiving the world' },
  { name: 'Computer Vision', note: 'Machines that see' },
  { name: 'Autonomous Navigation', note: 'Machines that move' },
  { name: 'Robotics Automation', note: 'Machines that act' },
];

export const roboticsIntro =
  'I am fascinated by the intersection of software, intelligence, and physical machines. My goal is to understand how AI and software engineering can power real-world robotic systems, from computer vision and sensor integration to autonomous navigation and intelligent automation.';

export const about = {
  lead: 'I am an AI & ML student interested in software engineering, artificial intelligence, automation, and robotics.',
  body: [
    'My experience is primarily in software development and AI/ML. I enjoy building practical applications and exploring how intelligent software can solve real-world problems.',
    'I want to expand my knowledge into robotics, computer vision, embedded systems, and autonomous technologies.',
  ],
};

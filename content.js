export const projects = [
  { id: 'chordbook', name: 'ChordBook', category: 'Music', icon: 'music', description: 'A little space to explore chord progressions, with piano and guitar diagrams. Pick a key, find a feeling, play a loop.', url: 'https://chordbook.ljding.com', source: 'https://github.com/ljding94/ChordBook' },
  { id: 'stl2sas', name: 'STL2SAS', category: 'Science', icon: 'science', description: 'Turn STL and OBJ models into interactive small-angle scattering patterns. A bridge between shapes you can see and the patterns they leave behind.', url: 'https://stl2sas.ljding.app/', source: 'https://github.com/ljding94/STL2SAS' },
  { id: 'learn-ai', name: 'Learn Some AI', category: 'Learning', icon: 'spark', description: 'Bite-sized lessons and interactive demos for learning AI concepts.', url: 'https://learn.ljding.app', source: 'https://github.com/znding04/learn-some-ai' },
  { id: 'arcade', name: 'Play Arcade Games', category: 'Play', icon: 'game', description: 'A collection of classic browser games. Take a small detour.', url: 'https://arcade.ljding.app', source: 'https://github.com/znding04/play-arcade-games' },
  { id: 'hangwith', name: 'Who To Hang With', category: 'Life', icon: 'spark', description: 'A small tool to help decide who to hang out with next.', url: 'https://hangwith.ljding.app/#/', source: 'https://github.com/znding04/who-to-hang-with' },
  { id: 'mandarin', name: 'Learn Mandarin', category: 'Learning', icon: 'book', description: 'Mandarin Chinese lessons for ABC kids.', url: 'https://mandarin.ljding.app', source: 'https://github.com/znding04/learn-mandarin' },
  { id: 'korean', name: 'Learn Korean', category: 'Learning', icon: 'book', description: 'Korean lessons through a Chinese-speaker’s bridge.', url: 'https://korean.ljding.app', source: 'https://github.com/znding04/learn-korean' },
  { id: 'survivor', name: 'Pickle Survivor', category: 'Play', icon: 'game', description: 'A browser survival game. See how long you can outlast the onslaught.', url: 'https://survivor.ljding.app', source: 'https://github.com/znding04/survivor-game' },
];

export const papers = [
  { title: 'SasAgent', subtitle: 'AI agents for small-angle scattering data analysis', year: '2026', url: 'https://doi.org/10.1107/S1600576726001299' },
  { title: 'ToPolyAgent', subtitle: 'AI agents for topological polymer simulations', year: '2026', url: 'https://doi.org/10.1039/D5DD00471C' },
  { title: 'ColPackAgent', subtitle: 'Agent-guided Monte Carlo workflows for colloidal packing', year: '2026', url: 'https://doi.org/10.1039/D6DD00285D' },
  { title: 'Chiral fluid membranes', subtitle: 'Orientational order and multiple edges', year: '2023', url: 'https://doi.org/10.1039/D3SM01158E' },
  { title: 'Shapes of fluid membranes', subtitle: 'Exploring membranes with chiral edges', year: '2020', url: 'https://doi.org/10.1103/PhysRevE.102.032608' },
];

export const chapters = [
  { id: 'ustc', number: '01', name: 'First principles', place: 'USTC', date: '2013 — 2017', shortDate: '2013', type: 'Education', icon: 'book', x: -12, z: 4, color: '#bb744d', title: 'A beginning in physics.', text: 'I studied Applied Physics at the University of Science and Technology of China. My undergraduate thesis explored irreversible Monte Carlo algorithms—the beginning of a thread of simulation and curiosity that runs through my work.', facts: ['B.Sc. in Applied Physics', 'Undergraduate advisor: Youjin Deng', 'Thesis: Irreversible Monte Carlo Algorithms'], link: { label: 'Read my CV', url: './file/cv_resume/cv_lding.pdf' } },
  { id: 'brown', number: '02', name: 'A world of soft matter', place: 'Brown University', date: '2017 — 2022', shortDate: '2017', type: 'Education', icon: 'book', x: -5, z: -6, color: '#a35a48', title: 'Small things. Rich worlds.', text: 'At Brown, I used Monte Carlo simulations to study chiral liquid crystals on deformable surfaces. My Ph.D. explored how shape and orientational order emerge together in soft matter.', facts: ['Ph.D. in Physics', 'Advisors: Robert A. Pelcovits & Thomas R. Powers', 'Dissertation: Chiral Liquid Crystal on Deformable Surfaces: A Monte Carlo Study'], papers: ['Chiral fluid membranes', 'Shapes of fluid membranes'] },
  { id: 'finance', number: '03', name: 'A different kind of model', place: 'Goldman Sachs', date: '2022 — 2024', shortDate: '2022', type: 'A detour', icon: 'chart', x: 2.5, z: 4, color: '#587f87', title: 'From physics to finance.', text: 'A chapter as a quantitative strategist at Goldman Sachs, applying mathematical and computational thinking in a different setting. I joined as an Associate in 2022 and became a Vice President in January 2024.', facts: ['Associate, Quantitative Strategist · Jun 2022–Dec 2023', 'Vice President, Quantitative Strategist · Jan–May 2024'], link: { label: 'View the full trajectory', url: './file/cv_resume/cv_lding.pdf' } },
  { id: 'ornl', number: '04', name: 'The research woodland', place: 'Oak Ridge National Laboratory', date: 'Joined in 2024', shortDate: '2024', type: 'Research', icon: 'science', x: 9, z: -6, color: '#657c50', title: 'Physics meets possibility.', text: 'I joined Oak Ridge National Laboratory as a postdoctoral researcher in May 2024. My work connects soft matter, simulations, small-angle scattering, machine learning, and AI agents for scientific research.', facts: ['Neutron Scattering Division', 'Soft matter & small-angle scattering', 'Machine learning & agentic AI'], papers: ['SasAgent', 'ToPolyAgent', 'ColPackAgent'], projects: ['stl2sas'] },
  { id: 'playground', number: '05', name: 'The curious playground', place: 'Side quests', date: 'Along the way', shortDate: 'Always', type: 'Make & play', icon: 'music', x: 12, z: 9, color: '#c88145', title: 'Room for a little play.', text: 'Some paths lead to a paper. Others lead to a chord progression, a game, or a small tool for everyday life. This is where those experiments live.', projects: ['chordbook', 'arcade', 'learn-ai'], youtube: true },
];

// WGS84 [longitude, latitude]. School years were confirmed by Lijie; attended campuses remain unconfirmed.
// See work/geography-notes.md for coordinate sources and the distinction between locations and illustrative routes.
const locations = {
  hefei: [117.283, 31.861],
  elementary: [117.3082, 31.8738],
  middle: [117.2880, 31.8649],
  high: [117.2018, 31.8111],
  ustc: [117.2642, 31.8391],
  changsha: [112.93, 28.23],
  jilin: [126.55, 43.85],
  harvard: [-71.1167, 42.3744],
  kaust: [39.11047, 22.312602],
  brown: [-71.4025, 41.8268],
  finance: [-74.0143, 40.7148],
  ornl: [-84.311, 35.931],
};

// An illustrative great-circle connection, not a claim about airports, airlines, or connections.
function greatCircle(from, to, samples = 60) {
  const rad = Math.PI / 180;
  const vector = ([lng, lat]) => [Math.cos(lat * rad) * Math.cos(lng * rad), Math.cos(lat * rad) * Math.sin(lng * rad), Math.sin(lat * rad)];
  const a = vector(from), b = vector(to);
  const angle = Math.acos(Math.max(-1, Math.min(1, a.reduce((sum, value, i) => sum + value * b[i], 0))));
  return Array.from({ length: samples + 1 }, (_, i) => {
    const t = i / samples;
    const first = Math.sin((1 - t) * angle) / Math.sin(angle);
    const second = Math.sin(t * angle) / Math.sin(angle);
    const v = a.map((value, j) => first * value + second * b[j]);
    return [Math.atan2(v[1], v[0]) / rad, Math.atan2(v[2], Math.hypot(v[0], v[1])) / rad];
  });
}
const flightPath = greatCircle(locations.ustc, locations.brown);
const northeastDrive = [
  locations.brown, [-71.4495, 41.7749], [-71.824, 41.502], [-72.106, 41.365],
  [-72.681, 41.276], [-72.9279, 41.3083], [-73.195, 41.179], [-73.54, 41.055],
  [-73.751, 40.969], [-73.927, 40.85], [-73.985, 40.822], [-73.993, 40.77], [-74.011, 40.735], locations.finance,
];
const tennesseeDrive = [
  locations.finance, [-74.026, 40.727], [-74.168, 40.735], [-74.582, 40.624], [-75.028, 40.622],
  [-75.491, 40.602], [-76.284, 40.505], [-76.8867, 40.2732], [-77.185, 40.201],
  [-77.666, 39.949], [-77.965, 39.644], [-78.163, 39.185], [-78.868, 38.449],
  [-79.072, 38.149], [-79.443, 37.784], [-79.941, 37.292], [-80.417, 37.12],
  [-81.085, 36.948], [-81.977, 36.602], [-82.188, 36.595], [-82.768, 36.347],
  [-83.295, 36.177], [-83.921, 35.96], [-84.173, 35.906], locations.ornl,
];

export const journeyStops = [
  {
    id: 'intro', type: 'intro', coords: [-25, 31], zoom: 1.4, pitch: 0, bearing: 0,
    label: 'A small world', title: 'Life is an adventure.', eyebrow: 'LIJIE DING / A GEOGRAPHICAL AUTOBIOGRAPHY', date: 'Here, now',
    body: 'Physics, code, and the occasional detour. Follow the places that connect my life and the things I make.',
    secondary: 'From a hometown in China to research in Tennessee. Scroll to follow the journey.',
  },
  {
    id: 'hefei', type: 'place', coords: locations.hefei, zoom: 11.3, pitch: 28, bearing: -12,
    label: 'Hefei, Anhui', title: 'First, a place called home.', eyebrow: '01 / THE BEGINNING', date: 'Early years',
    body: 'My story begins in Hefei, Anhui, China. My first schools and my undergraduate university are all here, within the same city.',
    secondary: '合肥 · 安徽 · 中国', facts: ['Hometown: Hefei', 'One city. The first four chapters of an education.'],
  },
  {
    id: 'elementary', type: 'place', coords: locations.elementary, zoom: 15.2, pitch: 40, bearing: -18,
    label: '瑶海实验小学', title: 'The first school days.', eyebrow: '02 / ELEMENTARY SCHOOL', date: '1999 — 2006',
    body: 'I went to 瑶海实验小学—Yaohai Experimental Primary School—in Hefei. This is the first school on the trail.',
    secondary: '瑶海实验小学 · Yaohai Experimental Primary School',
  },
  {
    id: 'middle', type: 'place', coords: locations.middle, zoom: 15.1, pitch: 42, bearing: 12,
    label: 'Hefei No. 42', title: 'The next chapter, nearby.', eyebrow: '03 / MIDDLE SCHOOL', date: '2006 — 2010',
    body: 'I continued my education at Hefei No. 42 Middle School, here in Hefei.',
    secondary: '合肥市第四十二中学 · Hefei No. 42 Middle School',
  },
  {
    id: 'high', type: 'place', period: 'high', periodKind: 'High school', eventLabel: 'School', coords: locations.high, zoom: 14.5, pitch: 42, bearing: -15,
    label: 'Hefei No. 8', title: 'Before university.', eyebrow: '04 / HIGH SCHOOL', date: '2010 — 2013',
    body: 'I attended Hefei No. 8 High School in my hometown, before going on to study physics at USTC.',
    secondary: '合肥市第八中学 · Hefei No. 8 High School',
  },
  {
    id: 'cpho', type: 'place', period: 'high', eventLabel: 'CPhO · Jilin',
    coords: locations.jilin, zoom: 11.2, pitch: 24, bearing: 0,
    label: 'CPhO final · Jilin City', mapLabel: 'CPhO · 吉林市 Jilin City', title: 'A physics final, far from home.', eyebrow: 'A HIGH-SCHOOL DETOUR', date: 'Third year',
    body: 'In my third year at Hefei No. 8 High School, I went to Jilin City in Jilin Province for the CPhO final.',
    secondary: '吉林市 · 吉林省 · 中国',
    connection: { mode: 'visit', coordinates: [locations.high, locations.jilin] },
  },
  {
    id: 'high-return', type: 'place', period: 'high', eventLabel: 'Back to Hefei', interlude: true,
    coords: locations.high, zoom: 14.5, pitch: 42, bearing: -15,
    label: 'Hefei No. 8', title: 'From school days to university.', eyebrow: 'BACK IN HEFEI', date: '2013',
    body: 'My high-school years in Hefei came to an end before I went on to study physics at USTC.',
    secondary: '合肥市第八中学 · Hefei No. 8 High School',
    connection: { mode: 'visit', coordinates: [locations.jilin, locations.high] },
  },
  {
    id: 'ustc', type: 'place', period: 'ustc', periodKind: 'Undergraduate years', eventLabel: 'Campus', researchStage: false, coords: locations.ustc, zoom: 14.7, pitch: 48, bearing: 18,
    label: 'USTC', title: 'A beginning in physics.', eyebrow: '05 / FIRST PRINCIPLES', date: '2013 — 2017',
    body: 'At the University of Science and Technology of China, I studied Applied Physics. My undergraduate years began here in Hefei, with new questions and a wider world to explore.',
    secondary: '中国科学技术大学 · University of Science and Technology of China',
    facts: ['B.Sc. in Applied Physics', 'Undergraduate advisor: Youjin Deng'],
  },
  {
    id: 'cupt', type: 'place', period: 'ustc', eventLabel: '2015 · CUPT', coords: locations.changsha, frameWith: 'ustc', zoom: 7, pitch: 0, bearing: 0,
    label: 'CUPT · Changsha', mapLabel: 'CUPT · 长沙 Changsha', title: 'Physics, beyond campus.', eyebrow: 'A SUMMER DETOUR', date: 'Summer 2015',
    body: 'In the summer of 2015, my second summer at USTC, I went to Changsha for CUPT.',
    secondary: '长沙 · Changsha, Hunan',
    connection: { mode: 'visit', coordinates: [locations.ustc, locations.changsha] },
  },
  {
    id: 'ustc-after-cupt', type: 'place', period: 'ustc', periodNav: false, periodEvent: 'cupt', interlude: true,
    coords: locations.ustc, zoom: 14.7, pitch: 42, bearing: 18,
    label: 'USTC · Hefei', title: 'Back on campus.', eyebrow: 'THE UNDERGRADUATE YEARS', date: '2015 — 2016',
    body: 'Back in Hefei, my undergraduate studies at USTC continued.',
    secondary: '中国科学技术大学 · University of Science and Technology of China',
    connection: { mode: 'visit', coordinates: [locations.changsha, locations.ustc] },
  },
  {
    id: 'harvard', type: 'place', period: 'ustc', eventLabel: '2016 · Harvard',
    coords: locations.harvard, zoom: 15.8, pitch: 42, bearing: -15,
    label: 'Harvard University', title: 'A summer of research at Harvard.', eyebrow: 'SUMMER RESEARCH INTERNSHIP', date: 'Summer 2016',
    body: 'In the summer of my third year at USTC, I went to Harvard University for a summer research internship.',
    secondary: 'Cambridge, Massachusetts · United States',
    connection: { mode: 'flight', coordinates: greatCircle(locations.ustc, locations.harvard) },
  },
  {
    id: 'ustc-after-harvard', type: 'place', period: 'ustc', periodNav: false, periodEvent: 'harvard', interlude: true,
    coords: locations.ustc, zoom: 14.7, pitch: 42, bearing: 18,
    label: 'USTC · Hefei', title: 'The final undergraduate year.', eyebrow: 'BACK AT USTC', date: '2016 — 2017',
    body: 'I returned to USTC for the final year of my undergraduate studies.',
    secondary: '中国科学技术大学 · University of Science and Technology of China',
    connection: { mode: 'flight', coordinates: greatCircle(locations.harvard, locations.ustc) },
  },
  {
    id: 'kaust', type: 'place', period: 'ustc', eventLabel: '2017 · KAUST',
    coords: locations.kaust, zoom: 14.8, pitch: 40, bearing: -15,
    label: 'KAUST', mapLabel: 'KAUST · Thuwal', title: 'A final semester by the Red Sea.', eyebrow: 'THE FINAL SEMESTER', date: '2017',
    body: 'In the final semester of my undergraduate degree in 2017, I went to King Abdullah University of Science and Technology (KAUST) in Saudi Arabia.',
    secondary: 'Thuwal · Saudi Arabia',
    connection: { mode: 'flight', coordinates: greatCircle(locations.ustc, locations.kaust) },
  },
  {
    id: 'ustc-research', type: 'place', period: 'ustc', eventLabel: 'Research', researchStage: 'ustc', coords: locations.ustc, zoom: 14.7, pitch: 48, bearing: 18,
    label: 'USTC', title: 'USTC, and what came next.', eyebrow: 'UNDERGRADUATE RESEARCH', date: '2017',
    body: 'I completed my undergraduate studies at USTC in 2017. My thesis explored irreversible Monte Carlo algorithms.',
    secondary: '中国科学技术大学 · University of Science and Technology of China',
    connection: { mode: 'flight', coordinates: greatCircle(locations.kaust, locations.ustc) },
  },
  {
    id: 'flight', type: 'travel', coords: [160, 55], zoom: .7, pitch: 0, bearing: 0,
    label: 'Hefei → Providence', title: 'A much wider world.', eyebrow: '06 / ACROSS THE WORLD', date: '2017',
    body: 'The next chapter took me from Hefei to Providence, Rhode Island, for a Ph.D. at Brown University.',
    secondary: 'China → United States',
    route: { mode: 'flight', coordinates: flightPath },
  },
  {
    id: 'brown', type: 'place', coords: locations.brown, zoom: 16.3, pitch: 47, bearing: -20,
    label: 'Brown University', title: 'Small things. Rich worlds.', eyebrow: '07 / SOFT MATTER', date: '2017 — 2022',
    body: 'At Brown, I used Monte Carlo simulations to study chiral liquid crystals on deformable surfaces. My Ph.D. explored how shape and orientational order emerge together in soft matter.',
    secondary: 'Providence, Rhode Island', facts: ['Ph.D. in Physics', 'Advisors: Robert A. Pelcovits & Thomas R. Powers'],
    papers: ['Shapes of fluid membranes', 'Chiral fluid membranes'],
  },
  {
    id: 'drive-nyc', type: 'travel', coords: [-72.94, 41.31], zoom: 7, pitch: 20, bearing: -20,
    label: 'Providence → New York', title: 'Down the Northeast coast.', eyebrow: '08 / ON THE ROAD', date: '2022',
    body: 'From Providence, the journey continues toward New York City—and a different kind of mathematical model.',
    secondary: 'Providence → New York City',
    route: { mode: 'drive', coordinates: northeastDrive },
  },
  {
    id: 'finance', type: 'place', coords: locations.finance, zoom: 16, pitch: 52, bearing: -25,
    label: 'Goldman Sachs, NYC', mapLabel: 'Goldman Sachs · 200 West Street', title: 'From physics to finance.', eyebrow: '09 / A DIFFERENT KIND OF MODEL', date: '2022 — 2024',
    body: 'A chapter as a quantitative strategist at Goldman Sachs, applying mathematical and computational thinking in a different setting.',
    secondary: '200 West Street · New York City',
    facts: ['Associate · Jun 2022–Dec 2023', 'Vice President · Jan–May 2024'],
  },
  {
    id: 'drive-tn', type: 'travel', coords: [-79.2, 38.4], zoom: 5.6, pitch: 22, bearing: -24,
    label: 'New York → Tennessee', title: 'A road toward research.', eyebrow: '10 / HEADING SOUTH', date: '2024',
    body: 'The next move led south, from the New York area to Oak Ridge National Laboratory, Tennessee. Physics and scientific research were coming back into focus.',
    secondary: 'New York City → Oak Ridge National Laboratory',
    route: { mode: 'drive', coordinates: tennesseeDrive },
  },
  {
    id: 'ornl', type: 'place', coords: locations.ornl, zoom: 12.8, pitch: 45, bearing: -18,
    label: 'Oak Ridge National Laboratory', title: 'Physics meets possibility.', eyebrow: '11 / RESEARCH, RECONNECTED', date: 'Joined in 2024',
    body: 'I joined Oak Ridge National Laboratory as a postdoctoral researcher in May 2024. My work connects soft matter, simulations, small-angle scattering, machine learning, and AI agents for scientific research.',
    secondary: 'Oak Ridge National Laboratory, Tennessee', facts: ['Neutron Scattering Division', 'Soft matter · scattering · machine learning · agentic AI'],
    papers: ['SasAgent', 'ToPolyAgent', 'ColPackAgent'], projects: ['stl2sas'],
  },
  {
    id: 'playground', type: 'place', coords: [-84.253, 36.01], zoom: 9.7, pitch: 15, bearing: 0,
    label: 'Along the way', title: 'Room for a little play.', eyebrow: '12 / THE SIDE QUESTS', date: 'Along the way',
    body: 'Some paths lead to a paper. Others lead to a chord progression, a game, or a small tool for everyday life. These experiments travel with me.',
    secondary: 'Music, learning, games & small useful things', projects: ['chordbook', 'learn-ai', 'arcade'],
  },
  {
    id: 'horizon', type: 'outro', coords: [-53, 31], zoom: 1.7, pitch: 0, bearing: 0,
    label: 'An open horizon', title: 'Keep exploring.', eyebrow: '13 / THE NEXT CHAPTER', date: 'Here, now',
    body: 'The geography changes. The questions keep coming. There is more to make, more to learn, and room for another detour.',
    secondary: 'Be useful & interesting.',
  },
];

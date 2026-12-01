// Only material approved for the public site belongs in this file.
export const profile = {
  name: 'Vedha',
  repository: 'https://github.com/PearlPearl/Personalwebsite',
  role: 'Full-stack engineer & product-minded builder.',
  intro: 'I trace the path from a business rule to the person using the screen. I build enterprise software, untangle booking workflows, and sketch ideas for products of my own.',
  story: {
    title: 'The person behind the code.',
    intro: 'I like understanding how things fit together. A booking screen might look simple, but behind it are fares, passengers, tickets and people trying to get somewhere.',
    chapters: [
      { title: 'My starting point', text: 'Working on HR software with .NET introduced me to the details of everyday business processes. Those details still shape the questions I ask before I write code.' },
      { title: 'Across the stack', text: 'Travel technology brought a different kind of complexity. Portal migration led me into booking interfaces, reporting and the safeguards around a request.' },
      { title: 'Looking ahead', text: 'I want to develop my architectural judgment and learn what it takes to build a product of my own. I’m especially interested in tools that make an ordinary day easier.' },
    ],
  },
};

export const cases = [
  {
    id: 'modernization', category: 'Modernization', title: 'Rethinking a travel portal', art: 'stack',
    summary: 'Following a booking workflow through a changing enterprise application.',
    question: 'How do you change a familiar application while keeping the work people depend on intact?',
    contribution: 'My work on a portal migration expanded into booking-interface changes, logging and auditing. Tracing a booking from its screen through the request helped me understand which behavior needed to carry forward.',
    scope: 'Migration, interface behavior and application traceability.', stack: ['Enterprise applications', 'Booking workflows'],
  },
  {
    id: 'airline', category: 'Travel engineering', title: 'Making sense of a fare', art: 'route',
    summary: 'Connecting flight results, passenger groups and ticket logic in Angular.',
    question: 'How does a booking interface keep the right fare, passenger and ticket together?',
    contribution: 'I worked through existing Angular components that process flight results, group passengers and calculate cancellation amounts. I followed the response data through each transformation to understand what appeared on screen.',
    scope: 'Flight-response processing and existing booking logic.', stack: ['Angular', 'TypeScript', 'API integration'],
  },
  {
    id: 'reporting', category: 'Data & reporting', title: 'Reading a booking across products', art: 'data',
    summary: 'Working with SQL result sets that bring several booking types into one view.',
    question: 'How can bookings from different products be read consistently in a report?',
    contribution: 'I worked with SQL Server stored procedures for product counts, status summaries and weekly and monthly trends. Date handling was part of that work because product records could use different time conventions.',
    scope: 'Reporting datasets, aggregations and date handling.', stack: ['SQL Server', 'T-SQL'],
  },
  {
    id: 'utility', category: 'Legacy systems', title: 'From PHP to .NET', art: 'stack',
    summary: 'Revisiting an administration utility in a different application stack.',
    question: 'Which parts of an existing tool need to carry across to a new implementation?',
    contribution: 'I worked on moving a legacy PHP administration utility to .NET. Understanding the original operations was the starting point for building the new version.',
    scope: 'Application migration and legacy behavior.', stack: ['PHP', '.NET'],
  },
  {
    id: 'security', category: 'Reliability', title: 'The life of a verification request', art: 'route',
    summary: 'Thinking through temporary state and validation in an ASP.NET application.',
    question: 'What should happen when a verification code expires or is submitted repeatedly?',
    contribution: 'I worked with hashed verification codes, short-lived cache entries, expiration and attempt limits. I also investigated antiforgery validation for JSON requests.',
    scope: 'Application-level request validation and temporary state.', stack: ['ASP.NET Core', 'IMemoryCache'],
  },
];

export const practice = [
  ['Backend & APIs', 'C#, ASP.NET Core MVC, Razor, REST integration'],
  ['Frontend', 'Angular, TypeScript, JavaScript, responsive interfaces'],
  ['Data & reporting', 'SQL Server, T-SQL, stored procedures'],
  ['Security & reliability', 'Request validation, caching, logging'],
  ['Tools & deployment', 'Git, Azure Repos, Postman, IIS'],
  ['Exploration', 'System design, motion design, automated testing'],
];

export const concept = {
  name: 'LifeHub',
  description: 'I’m exploring a small question. What would it feel like to bring work, personal routines and money habits into one calm daily ritual?',
  detail: 'My starting point is a “Today” view. I’m thinking through which decisions belong there and which ones can wait. The idea is still in planning.',
};

// Resume-grounded Q&A chatbot. 100% client-side, no network calls.
// The keyword-matched knowledge base below is ported faithfully from the
// original single-file build.

import { escapeHtml, prefersReducedMotion, qs } from './utils.js';

function norm(s) {
  return s
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9%$. ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function stripTags(h) {
  return h.replace(/<[^>]*>/g, ' ');
}

const STOPWORDS = {
  the: 1, his: 1, her: 1, him: 1, what: 1, whats: 1, does: 1, did: 1, do: 1, is: 1, are: 1, was: 1,
  were: 1, has: 1, have: 1, had: 1, with: 1, for: 1, and: 1, or: 1, about: 1, tell: 1, me: 1, can: 1,
  you: 1, how: 1, where: 1, when: 1, which: 1, that: 1, this: 1, a: 1, an: 1, of: 1, to: 1, in: 1,
  on: 1, at: 1, he: 1, she: 1, they: 1, it: 1, its: 1, your: 1, their: 1, there: 1, been: 1, being: 1,
  who: 1, whom: 1, will: 1, would: 1, could: 1, should: 1, any: 1, some: 1, all: 1, such: 1, than: 1,
  then: 1, them: 1, these: 1, those: 1, out: 1, not: 1, but: 1, if: 1, so: 1, just: 1, like: 1,
};

function tokenize(s) {
  return norm(s)
    .split(' ')
    .filter((w) => w.length >= 3 && !STOPWORDS[w]);
}

const KB = [
  { id: 'current', kw: ['current role', 'what is he doing now', 'research assistant', 'western university', 'doing now', 'currently working', 'infor', 'what did he do at western', 'most recent job', 'latest role', 'recent job'],
    a: "Right now Vyom is a <b>Research Assistant at Western University</b> (Nov 2026 - Present), collaborating on a project that evaluates LLM-generated cloud infrastructure recommendations against documented human engineering decisions." },
  { id: 'teamlead', kw: ['team lead', 'manage people', 'management experience', 'led a team', 'how many engineers', 'mentoring', 'mentor', 'people has he managed'],
    a: "As Team Lead, Software Engineer at Infor (Apr 2025 - Aug 2026), he <b>led and mentored a team of 9 engineers</b>, owning sprint planning, code reviews and technical design decisions across 5 microservices." },
  { id: 'savings', kw: ['cost saving', 'save money', 'cloud saving', 'money saved', '550k', 'how much did he save', 'budget'],
    a: "He's delivered <b>$550K+ in annual cloud cost savings</b>: $400K from a redesigned data ingestion pipeline, and $150K from a zero-downtime AWS OpenSearch cluster upgrade." },
  { id: 'years', kw: ['years of experience', 'how long has he', 'experience level', 'how senior'],
    a: "Vyom has <b>4+ years</b> of professional backend and cloud engineering experience, progressing from Associate Software Engineer to Team Lead at Infor." },
  { id: 'languages', kw: ['programming language', 'what language', 'coding language', 'java python', 'languages does he know'],
    a: "His core languages are <b>Java, Python, JavaScript, TypeScript and SQL</b>." },
  { id: 'frameworks', kw: ['framework', 'spring boot', 'angular', 'django', 'kafka', 'rabbitmq', 'messaging'],
    a: "On the framework and messaging side: <b>Angular, Spring Boot, Django, Apache Kafka and RabbitMQ</b> for event-driven systems." },
  { id: 'cloud', kw: ['cloud', 'aws', 'infrastructure stack', 'kubernetes', 'terraform', 'devops tooling', 'monitoring', 'grafana', 'prometheus'],
    a: "His cloud and infra stack is <b>AWS, Docker, Kubernetes, Terraform, CI/CD, Grafana, Prometheus, Sumologic and Splunk</b>." },
  { id: 'databases', kw: ['database', 'databases', 'sql database', 'postgres', 'mongo', 'opensearch', 'redis', 'nosql'],
    a: "Database experience spans <b>PostgreSQL, MSSQL, MongoDB, OpenSearch and Redis</b>, including pgvector for vector embeddings." },
  { id: 'education', kw: ['education', 'degree', 'university', 'school', 'msc', 'btech', 'bachelor', 'masters', 'studying', 'study', 'studied', 'major'],
    a: "He's currently pursuing an <b>MSc in Computer Science (AI) at Western University</b> (Sep 2026 - Dec 2027), and holds a <b>B.Tech in Computer Science from Nirma University</b> (Aug 2018 - May 2022)." },
  { id: 'rag', kw: ['rag', 'retrieval augmented', 'langchain', 'bedrock', 'vector embedding', 'pgvector', 'report automation'],
    a: "He built a <b>RAG-powered chatbot</b> using LangChain and Amazon Bedrock to automate report generation, storing entity-specific vector embeddings in PostgreSQL with pgvector." },
  { id: 'pranalyzer', kw: ['pr analyzer', 'pull request', 'claude code', 'ai agent', 'impact summary', 'post-merge regression'],
    a: "He shipped an <b>AI-powered PR impact analyzer</b> built with Python and Claude Code that generates impact summaries and recommends targeted tests before merge, cutting post-merge regressions by 50% and pipeline time by 2 hours." },
  { id: 'migration', kw: ['migration', 'fsx', 's3 migration', '500tb', 'data migration'],
    a: "He led a <b>500TB Amazon FSx-to-S3 migration</b> using the Visitor and Factory design patterns in Java, reducing file-system failures from 10% to 2% and improving performance by 20%." },
  { id: 'opensearch', kw: ['opensearch', 'zero downtime', 'zero-downtime', 'cluster upgrade'],
    a: "He owned a <b>zero-downtime AWS OpenSearch cluster upgrade</b> across 6 production sites, delivering $150K in savings and a 30% performance improvement." },
  { id: 'charting', kw: ['charting', 'chart engine', 'birst', 'visualization', 'data viz', 'angular project'],
    a: "He launched a new <b>in-house charting engine for Birst in Angular</b>, shipping 10 new chart types in 5 months while maintaining 18 existing visualizations, now adopted across 6 Infor products." },
  { id: 'cicd', kw: ['ci/cd', 'deployment pipeline', 'deployment time', 'eks', 'automation pipeline', 'terraform pipeline'],
    a: "He automated a <b>CI/CD pipeline on AWS EKS</b> using Terraform and Bash, cutting deployment time by 85% (3-4 hours down to 30 minutes) across 7 production environments." },
  { id: 'docker', kw: ['docker', 'containeriz', 'onboarding time', 'dev environment'],
    a: "He <b>containerized the data platform's dev environment with Docker</b>, replacing VM-based setups and cutting developer onboarding time by 92%, from 12 hours to 1 hour." },
  { id: 'security', kw: ['security', 'vulnerabilit', 'secrets manager', 'playwright migration'],
    a: "He eliminated <b>10+ security vulnerabilities</b> across report-export and notification services by migrating Node.js workflows to Playwright and moving 100K+ customer passwords to AWS Secrets Manager." },
  { id: 'ga4', kw: ['google analytics', 'ga4', 'oauth', 'rest api integration'],
    a: "He owned end-to-end development of the <b>Google Analytics 4 connector</b>, building REST API integrations and custom OAuth auth, delivering the migration within 4 weeks of GA3's deprecation and retaining 10 customers." },
  { id: 'incidents', kw: ['incident', 'production issue', 'on-call', 'mttr', 'root cause'],
    a: "He resolved <b>25+ production incidents</b> through root-cause investigation and on-call debugging, cutting mean time to resolution by 25% and preventing recurrence." },
  { id: 'contact', kw: ['contact', 'email', 'reach him', 'phone number', 'get in touch', 'reach out', 'how do i contact', 'message him'],
    a: 'You can reach him at <a href="mailto:vyomshah2327@gmail.com">vyomshah2327@gmail.com</a> or +1 (226) 792-3768. He also replies to messages on <a href="https://www.linkedin.com/in/vyomshah45/" target="_blank" rel="noopener">LinkedIn</a>.' },
  { id: 'location', kw: ['location', 'located', 'lives in', 'city', 'where is he based', 'where does he live', 'toronto', 'based in'],
    a: "He's based in <b>Toronto, ON</b>." },
  { id: 'linkedin', kw: ['linkedin'],
    a: 'Here\'s his <a href="https://www.linkedin.com/in/vyomshah45/" target="_blank" rel="noopener">LinkedIn profile</a>.' },
  { id: 'github', kw: ['github', 'code samples', 'repositories', 'open source'],
    a: 'Here\'s his <a href="https://github.com/vyomshah2327" target="_blank" rel="noopener">GitHub profile</a>.' },
  { id: 'availability', kw: ['available', 'hire him', 'looking for work', 'open to work', 'job search', 'opportunity'],
    a: "Yes, he's <b>open to backend, cloud and infrastructure engineering roles</b>. Email is the fastest way to reach him." },
  { id: 'about', kw: ['who is vyom', 'tell me about him', 'summary', 'about him', 'overview', 'introduce'],
    a: "Vyom is a <b>backend/cloud software engineer and technical lead</b> with 4+ years scaling distributed systems and cloud infrastructure on AWS. He led a team of 9 engineers, delivered $550K+ in annual cloud savings, improved performance by up to 70%, and cut production failures from 16% to 2%. He's now pursuing an MSc in Computer Science (AI) at Western University." },
  { id: 'whyhire', kw: ['why hire', 'why should i hire', 'strengths', 'what makes him stand out', 'biggest strength'],
    a: "He pairs hands-on systems engineering (distributed pipelines, cloud migrations, zero-downtime upgrades) with proven technical leadership of a 9-person team, plus hands-on GenAI/LLM tooling experience, RAG systems, and an AI agent that automates PR review." },
  { id: 'practices', kw: ['agile', 'scrum', 'jira', 'code review', 'system design', 'api design', 'best practices'],
    a: "His day-to-day practices include <b>Git, Jira, Agile/Scrum, system design, code review, API design, AI-assisted coding and GenAI integration</b>." },
  { id: 'research', kw: ['research', 'llm research', 'thesis', 'masters research', 'what is he researching'],
    a: "His current research at Western University evaluates <b>LLM-based cloud infrastructure recommendations</b> against documented human engineering decisions, including methodologies for assessing LLM-generated technical recommendations." },
  { id: 'biggest', kw: ['biggest achievement', 'proudest', 'most impressive', 'standout result', 'best result'],
    a: "Probably the combination of leading a 9-person team while personally shipping the data ingestion pipeline that cut costs by $400K/year and processes 200M+ rows daily: both leadership and hands-on engineering at once." },
  { id: 'projects', kw: ['project', 'projects', 'portfolio', 'case study', 'examples of his work', 'notable work'],
    a: "He's shipped several notable projects: a <b>RAG-powered reporting assistant</b> (LangChain + Bedrock), an <b>AI PR impact analyzer</b> (Python + Claude Code), a <b>500TB cloud migration</b>, a <b>real-time data ingestion pipeline</b>, a <b>zero-downtime OpenSearch upgrade</b>, and an <b>in-house charting engine</b>. Ask about any one by name, or scroll to the Selected Work section." },
  { id: 'skills_overview', kw: ['tech stack', 'skillset', 'skill set', 'skills', 'what tools does he use', 'technology stack', 'technologies he knows', 'programming skills', 'what can he do'],
    a: "His stack spans <b>Java, Python, JavaScript, TypeScript, SQL</b> (languages), <b>Angular, Spring Boot, Django, Kafka, RabbitMQ</b> (frameworks/messaging), <b>AWS, Docker, Kubernetes, Terraform, Grafana, Prometheus</b> (cloud/infra), and <b>PostgreSQL, MongoDB, OpenSearch, Redis</b> (databases). Ask about any one category for specifics." },
  { id: 'certifications', kw: ['certification', 'certified', 'certificate', 'cert he has'],
    a: "He doesn't list formal certifications, but he has hands-on production experience with AWS, Kubernetes, Terraform and most of the stack those certifications cover. Happy to go into specifics if useful." },
  { id: 'otherframeworks', kw: ['react', 'reactjs', 'vue', 'vuejs', 'next.js', 'svelte'],
    a: "Not specifically; his frontend framework experience is with <b>Angular</b>, where he led development of a charting engine shipping 10 new chart types across 6 Infor products. His background doesn't mention React, Vue or similar." },
  { id: 'experience_overview', kw: ['work experience', 'overall experience', 'professional experience', 'his background', 'career history', 'job history', 'work history'],
    a: "He has <b>4+ years</b> of backend and cloud engineering experience at Infor, progressing from Associate Software Engineer to Team Lead, and is now a Research Assistant at Western University. Ask about a specific role, project, or skill for more detail." },
];

const GREETINGS = ['hi', 'hello', 'hey', 'yo', 'sup', 'good morning', 'good afternoon', 'good evening'];
const THANKS = ['thanks', 'thank you', 'thx', 'appreciate it', 'cheers'];

const STARTER_CHIPS = [
  "What's his current role?",
  "What's his biggest cost saving?",
  "What's his tech stack?",
  'Is he open to new roles?',
];

KB.forEach((e) => {
  const seen = {};
  tokenize(e.kw.join(' ') + ' ' + stripTags(e.a)).forEach((t) => {
    seen[t] = true;
  });
  e._tokens = Object.keys(seen);
});

function matchKB(raw) {
  const q = norm(raw);
  if (!q) return null;
  for (const g of GREETINGS) if (q === g || q.indexOf(g) === 0) return { greeting: true };
  for (const t of THANKS) if (q.indexOf(t) !== -1) return { thanks: true };

  const qTokens = tokenize(raw);
  let best = null, bestScore = 0;
  for (const entry of KB) {
    let score = 0;
    for (const kw of entry.kw) {
      if (q.indexOf(kw) !== -1) score += kw.indexOf(' ') !== -1 ? 4 : 2;
    }
    for (const w of qTokens) {
      if (entry._tokens.includes(w)) score += w.length >= 6 ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  return bestScore >= 2 ? best : null;
}

export function initChatbot() {
  const chatLog = qs('#chatLog');
  const chatChips = qs('#chatChips');
  const chatForm = qs('#chatForm');
  const chatInput = qs('#chatInput');
  const chatPanel = qs('#chatPanel');
  const chatLauncher = qs('#chatLauncher');
  const chatClose = qs('#chatClose');
  if (!chatLog || !chatForm || !chatPanel || !chatLauncher) return;

  const reduced = prefersReducedMotion();
  let hasGreeted = false;

  function scrollLog() {
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function addMsg(html, who) {
    const row = document.createElement('div');
    row.className = `chat-msg ${who}`;
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = html;
    if (who === 'bot') {
      const av = document.createElement('div');
      av.className = 'chat-avatar';
      av.innerHTML = botAvatarSvg();
      row.appendChild(av);
    }
    row.appendChild(bubble);
    chatLog.appendChild(row);
    scrollLog();
  }

  function addTyping() {
    const row = document.createElement('div');
    row.className = 'chat-msg bot';
    row.id = 'typingRow';
    const av = document.createElement('div');
    av.className = 'chat-avatar';
    av.innerHTML = botAvatarSvg();
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = '<span class="typing-dots"><span></span><span></span><span></span></span>';
    row.appendChild(av);
    row.appendChild(bubble);
    chatLog.appendChild(row);
    scrollLog();
  }
  function removeTyping() {
    qs('#typingRow')?.remove();
  }

  function respond(userText) {
    addMsg(escapeHtml(userText), 'user');
    chatInput.value = '';
    addTyping();
    const delay = reduced ? 50 : 420 + Math.random() * 500;
    setTimeout(() => {
      removeTyping();
      const result = matchKB(userText);
      if (result && result.greeting) {
        addMsg("Hey! I'm a little Q&amp;A assistant trained only on Vyom's resume. Ask me about his experience, skills, projects, education, or how to reach him.", 'bot');
      } else if (result && result.thanks) {
        addMsg("Anytime! Anything else you'd like to know about his background?", 'bot');
      } else if (result) {
        addMsg(result.a, 'bot');
      } else {
        addMsg('I don\'t have that in Vyom\'s resume. Try asking about his <b>experience</b>, <b>skills</b>, <b>projects</b>, <b>education</b>, or how to <b>contact</b> him, or email him directly at <a href="mailto:vyomshah2327@gmail.com">vyomshah2327@gmail.com</a>.', 'bot');
      }
    }, delay);
  }

  function renderChips() {
    if (!chatChips) return;
    chatChips.innerHTML = '';
    STARTER_CHIPS.forEach((q) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chat-chip';
      b.textContent = q;
      b.addEventListener('click', () => respond(q));
      chatChips.appendChild(b);
    });
  }
  renderChips();

  function openChat() {
    chatPanel.classList.add('open');
    chatPanel.setAttribute('aria-hidden', 'false');
    chatLauncher.setAttribute('aria-expanded', 'true');
    if (!hasGreeted) {
      hasGreeted = true;
      setTimeout(() => {
        addMsg("Hi, I'm Vyom's resume assistant. Ask me anything about his experience, skills, or projects, or tap a suggestion below.", 'bot');
      }, 250);
    }
    setTimeout(() => chatInput.focus(), 300);
  }
  function closeChat() {
    chatPanel.classList.remove('open');
    chatPanel.setAttribute('aria-hidden', 'true');
    chatLauncher.setAttribute('aria-expanded', 'false');
  }

  chatLauncher.addEventListener('click', () => {
    chatPanel.classList.contains('open') ? closeChat() : openChat();
  });
  chatClose?.addEventListener('click', closeChat);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && chatPanel.classList.contains('open')) closeChat();
  });

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = chatInput.value.trim();
    if (!v) return;
    respond(v);
  });
}

function botAvatarSvg() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="10" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1.2" fill="currentColor" stroke="none"/><path d="M8 15c1.2 1 2.6 1.5 4 1.5s2.8-.5 4-1.5"/></svg>';
}

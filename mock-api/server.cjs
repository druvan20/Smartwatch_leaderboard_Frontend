const jsonServer = require('json-server');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', 'json-server.json');
const router = jsonServer.router(dbPath);
const db = router.db;
const server = jsonServer.create();
const sessions = new Map();

const BADGE_CATALOG = [
  { name: 'Early Bird', description: 'Log 5 activities before 9 AM' },
  { name: 'Weekend Warrior', description: 'Log activity on 3 consecutive weekends' },
  { name: 'Consistent Performer', description: 'Log activity 14 consecutive days' },
  { name: 'Goal-Getter', description: 'Hit 10,000-step goal 10 days/month' },
  { name: 'Night Owl', description: 'Log activity after 9 PM, 5 times' },
  { name: 'Step Master', description: 'Log 15,000 steps in a single day' },
];

const platformJobMeta = {
  rank: {
    lastRun: '2026-05-27T10:00:00.000Z',
    status: 'Success',
    detail: '20 records updated',
  },
  game: {
    lastRun: '2026-05-27T09:55:00.000Z',
    status: 'Success',
    detail: '12 badges awarded',
  },
};

function badgeMeta(name) {
  const colors = ['orange', 'purple', 'green', 'blue', 'indigo', 'teal'];
  const idx = BADGE_CATALOG.findIndex((b) => b.name === name);
  const def = BADGE_CATALOG[idx] || { name, description: 'Achievement unlocked' };
  return {
    name: def.name,
    description: def.description,
    color: colors[(idx >= 0 ? idx : 0) % colors.length],
    earnedAt: '2026-05-20',
    challengeName: 'Summer Run',
  };
}

function buildEarnedBadges(rewards) {
  return (rewards || []).map((name, i) => ({
    ...badgeMeta(name),
    earnedAt: new Date(Date.now() - i * 3 * 86400000).toISOString().slice(0, 10),
    challengeName: i % 2 === 0 ? 'Summer Run' : 'Morning Journey',
  }));
}

function buildLockedBadges(rewards) {
  const earned = new Set(rewards || []);
  return BADGE_CATALOG.filter((b) => !earned.has(b.name)).map((b, i) => ({
    id: b.name.toLowerCase().replace(/\s+/g, '-'),
    ...b,
    color: ['blue', 'indigo', 'teal'][i % 3],
  }));
}

function ensureDemoUsers() {
  const users = db.get('users').value();
  const roleUsers = users.filter((u) => u.role === 'ROLE_USER');
  if (roleUsers.length >= 20) return;
  const firstNames = [
    'Chris',
    'Jane',
    'David',
    'Emma',
    'Noah',
    'Olivia',
    'Liam',
    'Sophia',
    'Mason',
    'Ava',
    'Ethan',
    'Mia',
    'Lucas',
    'Harper',
    'Logan',
    'Ella',
  ];
  const lastNames = ['Jones', 'Wilson', 'Brown', 'Davis', 'Miller', 'Garcia', 'Martinez', 'Anderson'];
  const regions = ['APAC', 'EMEA', 'AMER'];
  let nextId = Math.max(0, ...users.map((u) => u.id)) + 1;
  for (let i = roleUsers.length; i < 20; i += 1) {
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[i % lastNames.length];
    const region = regions[i % regions.length];
    const id = nextId++;
    db.get('users')
      .push({
        id,
        fullName: `${fn} ${ln}`,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}${id}@example.com`,
        phone: `+1-555-${String(1000 + id).slice(-4)}`,
        city: 'Bengaluru',
        region,
        password: 'Password@123',
        role: 'ROLE_USER',
      })
      .write();
    db.get('userProgress')
      .push({
        userId: id,
        totalPoints: 3200 - i * 120,
        activities: Array.from({ length: 25 + (i % 10) }, (_, j) => ({
          id: j + 1,
          activityDate: `2026-05-${String(28 - j).padStart(2, '0')}`,
          stepCountValue: 5000 + j * 100,
        })),
        rewards: BADGE_CATALOG.slice(0, Math.max(0, 4 - Math.floor(i / 5))).map((b) => b.name),
      })
      .write();
  }
}

server.use(jsonServer.defaults());
server.use(jsonServer.bodyParser);

server.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Session-Id',
  );
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

function errorResponse(res, status, code, message, errors) {
  const body = {
    code,
    message,
    timestamp: new Date().toISOString(),
  };
  if (errors?.length) body.errors = errors;
  return res.status(status).json(body);
}

function getOrCreateUserProgress(userId) {
  const collection = db.get('userProgress');
  let progress = collection.find({ userId }).value();
  if (!progress) {
    progress = {
      userId,
      totalPoints: 1200 + userId * 400,
      activities: [],
      rewards: ['Early Bird'],
    };
    collection.push(progress).write();
  }
  return progress;
}

function goalStatus(steps) {
  if (steps >= 10000) return 'Goal Met';
  if (steps >= 6000) return 'Near Goal';
  return 'Near Goal';
}

function estimatePoints(steps) {
  return Math.round(steps / 100);
}

function paginate(items, page, size) {
  const p = Math.max(0, parseInt(page, 10) || 0);
  const s = Math.max(1, parseInt(size, 10) || 5);
  const start = p * s;
  const content = items.slice(start, start + s);
  return {
    content,
    totalElements: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / s)),
    page: p,
    size: s,
  };
}

function sortItems(items, sort, sortDir) {
  if (!sort) return items;
  const dir = sortDir === 'desc' ? -1 : 1;
  return [...items].sort((a, b) => {
    const av = a[sort];
    const bv = b[sort];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === 'string' && typeof bv === 'string') {
      return dir * av.localeCompare(bv);
    }
    return dir * (Number(av) - Number(bv));
  });
}

function taskPoints(task) {
  return task.points ?? Math.round(task.targetSteps / 10);
}

function summarizeUserTasks(tasks) {
  const activeTasks = tasks.filter((t) => t.active && !t.completed).length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalPoints = tasks.reduce((sum, t) => {
    const points = taskPoints(t);
    const ratio = t.targetSteps ? Math.min(1, t.currentSteps / t.targetSteps) : 0;
    return sum + Math.round(ratio * points);
  }, 0);
  return { activeTasks, completedTasks, totalPoints };
}

function applyStepsToUserTasks(userId, steps) {
  const tasks = db.get('tasks').value();
  const collection = db.get('taskUserProgress');
  const added = Number(steps);
  if (!added || Number.isNaN(added)) return;

  tasks
    .filter((task) => task.active && (task.requiredTags || []).includes('STEPS'))
    .forEach((task) => {
      let row = collection.find({ userId, taskId: task.id });
      const existing = row.value();
      const currentSteps = Math.min(
        task.targetSteps,
        (existing?.currentSteps ?? 0) + added,
      );
      const completed = currentSteps >= task.targetSteps;
      if (existing) {
        row.assign({ currentSteps, completed }).write();
      } else {
        collection.push({ userId, taskId: task.id, currentSteps, completed }).write();
      }
    });
}

function getSessionUserId(req) {
  const sessionId = req.headers['x-session-id'];
  if (!sessionId || !sessions.has(sessionId)) {
    return null;
  }
  return sessions.get(sessionId).userId;
}

function enrichTask(task) {
  return {
    ...task,
    points: task.points ?? Math.round((task.targetSteps || 0) / 10),
  };
}

function getUserDeviceTags(userId) {
  const assignments = db.get('userDevices').filter({ userId }).value();
  const devices = db.get('devices').value();
  const tags = new Set();
  assignments.forEach((a) => {
    const device = devices.find((d) => d.id === a.deviceId);
    device?.featureTags?.forEach((t) => tags.add(t));
  });
  if (tags.size === 0) {
    ['STEPS', 'HRM'].forEach((t) => tags.add(t));
  }
  return [...tags];
}

function isChallengeCompatible(challenge, userId) {
  const userTags = getUserDeviceTags(userId);
  return (challenge.requiredTags || []).every((tag) => userTags.includes(tag));
}

server.get('/health', (_req, res) => {
  res.json({
    status: 'UP',
    api: 'smartwatch-mock-v1',
    timestamp: new Date().toISOString(),
  });
});

server.post('/auth/register', (req, res) => {
  const { fullName, email, phone, city, region, password } = req.body ?? {};
  if (!fullName || !email || !phone || !city || !region || !password) {
    return errorResponse(res, 400, 'VALIDATION_ERROR', 'All registration fields are required.');
  }
  const users = db.get('users');
  if (users.find({ email }).value()) {
    return errorResponse(res, 400, 'EMAIL_EXISTS', 'Email is already registered.');
  }
  const allUsers = users.value();
  const nextId = allUsers.length ? Math.max(...allUsers.map((u) => u.id)) + 1 : 1;
  const newUser = { id: nextId, fullName, email, phone, city, region, password, role: 'ROLE_USER' };
  users.push(newUser).write();
  const { password: _p, ...safeUser } = newUser;
  return res.status(201).json(safeUser);
});

server.post('/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const user = db.get('users').find({ email }).value();
  if (!user || user.password !== password) {
    return errorResponse(res, 401, 'AUTH_FAILED', 'Invalid email or password.');
  }
  const sessionId = `sess-${user.id}-${Date.now()}`;
  sessions.set(sessionId, { userId: user.id, role: user.role ?? 'ROLE_USER' });
  const { password: _p, ...safeUser } = user;
  return res.json({ sessionId, accessToken: sessionId, tokenType: 'Session', user: safeUser });
});

server.post('/auth/logout', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (sessionId) sessions.delete(sessionId);
  return res.json({ message: 'Logged out successfully.' });
});

const protectedPrefixes = [
  '/task',
  '/tasks',
  '/challenge',
  '/challenges',
  '/device',
  '/devices',
  '/userProgress',
  '/user/',
  '/rank',
  '/rankings',
  '/game',
  '/platform/',
  '/admin/',
];

server.use((req, res, next) => {
  const requestPath = req.path;
  if (requestPath === '/health' || requestPath.startsWith('/auth/')) {
    return next();
  }
  const isProtected = protectedPrefixes.some(
    (prefix) => requestPath === prefix || requestPath.startsWith(`${prefix}/`),
  );
  if (!isProtected) return next();
  const sessionId = req.headers['x-session-id'];
  if (!sessionId || !sessions.has(sessionId)) {
    return errorResponse(res, 401, 'UNAUTHORIZED', 'Your session is invalid. Please sign in again.');
  }
  return next();
});

// --- Tasks ---
server.get('/task', (req, res) => {
  const { search, status, page, size } = req.query;
  let tasks = db.get('tasks').value().map(enrichTask);
  if (search) {
    const q = String(search).toLowerCase();
    tasks = tasks.filter(
      (t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q),
    );
  }
  if (status === 'active') tasks = tasks.filter((t) => t.active);
  if (status === 'inactive') tasks = tasks.filter((t) => !t.active);
  tasks = sortItems(tasks, req.query.sort, req.query.sortDir);
  res.json(paginate(tasks, page, size));
});

server.get('/task/:id', (req, res) => {
  const task = db.get('tasks').find({ id: Number(req.params.id) }).value();
  if (!task) return errorResponse(res, 404, 'NOT_FOUND', 'Task not found');
  res.json(enrichTask(task));
});

server.get('/task/:id/user', (req, res) => {
  const taskId = Number(req.params.id);
  const users = db.get('users').value();
  const fromJoin = db.get('taskParticipants').filter({ taskId }).value();
  const fromProgress = db.get('taskUserProgress').filter({ taskId }).value();
  const userIds = new Set([
    ...fromJoin.map((p) => p.userId),
    ...fromProgress.map((p) => p.userId),
  ]);
  const participants = [...userIds].map((userId) => {
    const user = users.find((u) => u.id === userId);
    const join = fromJoin.find((p) => p.userId === userId);
    return {
      userId,
      fullName: user?.fullName ?? 'User',
      email: user?.email ?? '',
      region: user?.region ?? 'APAC',
      joinedAt: join?.joinedAt ?? new Date().toISOString(),
    };
  });
  res.json(paginate(participants, req.query.page, req.query.size));
});

server.post('/task', (req, res) => {
  const body = req.body ?? {};
  const tasks = db.get('tasks');
  const all = tasks.value();
  const nextId = all.length ? Math.max(...all.map((t) => t.id)) + 1 : 1;
  const task = {
    id: nextId,
    name: body.name,
    description: body.description,
    targetSteps: Number(body.targetSteps),
    duration: Number(body.duration) || 1,
    active: body.active !== false,
    requiredTags: body.requiredTags || ['STEPS'],
    points: Number(body.points) || Math.round(Number(body.targetSteps) / 10),
    outcome: body.outcome || { reward: 'Level1' },
    region: body.region || 'APAC',
  };
  tasks.push(task).write();
  res.status(201).json(enrichTask(task));
});

server.put('/task/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.get('tasks').find({ id });
  if (!existing.value()) return errorResponse(res, 404, 'NOT_FOUND', 'Task not found');
  const updated = {
    ...existing.value(),
    ...req.body,
    id,
    targetSteps: Number(req.body.targetSteps ?? existing.value().targetSteps),
    points: Number(req.body.points) || Math.round(Number(req.body.targetSteps) / 10),
  };
  existing.assign(updated).write();
  res.json(enrichTask(updated));
});

server.delete('/task/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.get('tasks').find({ id });
  if (!existing.value()) return errorResponse(res, 404, 'NOT_FOUND', 'Task not found');
  existing.remove().write();
  db.get('taskUserProgress').remove({ taskId: id }).write();
  db.get('taskParticipants').remove({ taskId: id }).write();
  res.status(204).send();
});

server.get('/user/:userId/task-progress', (req, res) => {
  const userId = Number(req.params.userId);
  const progress = db.get('taskUserProgress').filter({ userId }).value();
  const tasks = db.get('tasks').value().map(enrichTask);
  const merged = tasks.map((task) => {
    const p = progress.find((x) => x.taskId === task.id);
    const currentSteps = p?.currentSteps ?? 0;
    const progressPercent = task.targetSteps
      ? Math.min(100, Math.round((currentSteps / task.targetSteps) * 100))
      : 0;
    const completed = !!(p?.completed) || currentSteps >= task.targetSteps;
    return {
      ...task,
      currentSteps,
      progressPercent,
      completed,
    };
  });
  const summary = {
    activeTasks: merged.filter((t) => t.active && !t.completed).length,
    completedTasks: merged.filter((t) => t.completed).length,
    totalPoints: merged.reduce((sum, t) => {
      const points = t.points ?? Math.round(t.targetSteps / 10);
      const ratio = t.targetSteps ? Math.min(1, t.currentSteps / t.targetSteps) : 0;
      return sum + Math.round(ratio * points);
    }, 0),
  };
  const { search, status, page, size } = req.query;
  let filtered = merged;
  if (search) {
    const q = String(search).toLowerCase();
    filtered = filtered.filter(
      (t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q),
    );
  }
  if (status === 'active') filtered = filtered.filter((t) => t.active && !t.completed);
  if (status === 'completed') filtered = filtered.filter((t) => t.completed);
  filtered = sortItems(filtered, req.query.sort, req.query.sortDir);
  res.json({ ...paginate(filtered, page, size), summary });
});

// --- Challenges ---
server.get('/challenge', (req, res) => {
  const userId = getSessionUserId(req);
  const { search, status, scope, page, size } = req.query;
  const tasks = db.get('tasks').value();
  let challenges = db.get('challenges').value().map((c) => {
    const task = tasks.find((t) => t.id === c.taskId);
    const end = new Date(c.endAt);
    const derivedStatus = end < new Date() ? 'CLOSED' : c.status || 'ACTIVE';
    return {
      ...c,
      status: derivedStatus,
      taskName: task?.name,
      compatible: userId ? isChallengeCompatible(c, userId) : true,
    };
  });
  if (search) {
    const q = String(search).toLowerCase();
    challenges = challenges.filter(
      (c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q),
    );
  }
  const participants = userId ? db.get('challengeParticipants').filter({ userId }).value() : [];
  const joinedIds = new Set(participants.map((p) => p.challengeId));
  challenges = challenges.map((c) => ({
    ...c,
    joined: joinedIds.has(c.id),
  }));

  const summary = {
    activeChallenges: challenges.filter((c) => c.status === 'ACTIVE').length,
    joined: challenges.filter((c) => c.joined).length,
    completed: challenges.filter((c) => c.joined && c.status === 'CLOSED').length,
  };

  if (status === 'active') challenges = challenges.filter((c) => c.status === 'ACTIVE');
  if (status === 'closed') challenges = challenges.filter((c) => c.status === 'CLOSED');
  if (status === 'joined') challenges = challenges.filter((c) => c.joined);
  if (scope) challenges = challenges.filter((c) => c.scope === scope);
  challenges = sortItems(challenges, req.query.sort, req.query.sortDir);
  res.json({ ...paginate(challenges, page, size), summary });
});

server.get('/challenge/:id', (req, res) => {
  const userId = getSessionUserId(req);
  const challenge = db.get('challenges').find({ id: Number(req.params.id) }).value();
  if (!challenge) return errorResponse(res, 404, 'NOT_FOUND', 'Challenge not found');
  const end = new Date(challenge.endAt);
  res.json({
    ...challenge,
    status: end < new Date() ? 'CLOSED' : challenge.status,
    taskName: db.get('tasks').find({ id: challenge.taskId }).value()?.name,
    compatible: userId ? isChallengeCompatible(challenge, userId) : true,
  });
});

server.get('/challenge/:id/user', (req, res) => {
  const challengeId = Number(req.params.id);
  const challenge = db.get('challenges').find({ id: challengeId }).value();
  if (!challenge) return errorResponse(res, 404, 'NOT_FOUND', 'Challenge not found');

  if (req.query.leaderboard === 'true') {
    const users = db.get('users').value();
    const participants = db
      .get('challengeParticipants')
      .filter({ challengeId })
      .value()
      .map((p) => {
        const user = users.find((u) => u.id === p.userId);
        const progress = getOrCreateUserProgress(p.userId);
        const points = progress.totalPoints || 0;
        return {
          userId: p.userId,
          fullName: user?.fullName ?? 'User',
          email: user?.email ?? '',
          phone: user?.phone ?? '',
          region: user?.region ?? 'APAC',
          totalPoints: points,
          activities: (progress.activities || []).length || 30,
          badges: Math.min(5, (progress.rewards || []).length + 1),
          trend: 'up',
        };
      })
      .sort((a, b) => b.totalPoints - a.totalPoints)
      .map((row, idx) => ({ ...row, rank: idx + 1, trend: idx % 3 === 0 ? 'down' : 'up' }));

    const sorted = sortItems(participants, req.query.sort, req.query.sortDir);
    return res.json(paginate(sorted, req.query.page, req.query.size));
  }

  const users = db.get('users').value();
  const participants = db
    .get('challengeParticipants')
    .filter({ challengeId })
    .value()
    .map((p) => {
      const user = users.find((u) => u.id === p.userId);
      return {
        userId: p.userId,
        fullName: user?.fullName ?? 'User',
        email: user?.email ?? '',
        region: user?.region ?? '',
        joinedAt: p.joinedAt,
      };
    });
  res.json(paginate(participants, req.query.page, req.query.size));
});

server.post('/challenge', (req, res) => {
  const body = req.body ?? {};
  const challenges = db.get('challenges');
  const all = challenges.value();
  const nextId = all.length ? Math.max(...all.map((c) => c.id)) + 1 : 1;
  const challenge = {
    id: nextId,
    name: body.name,
    description: body.description,
    scope: body.scope || 'FRIENDLY',
    status: 'ACTIVE',
    ownerUserId: body.ownerUserId || 1,
    taskId: Number(body.taskId),
    region: body.region || 'APAC',
    startAt: body.startAt,
    endAt: body.endAt,
    requiredTags: body.requiredTags || ['STEPS'],
  };
  challenges.push(challenge).write();
  res.status(201).json(challenge);
});

server.put('/challenge/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.get('challenges').find({ id });
  if (!existing.value()) return errorResponse(res, 404, 'NOT_FOUND', 'Challenge not found');
  const updated = { ...existing.value(), ...req.body, id };
  existing.assign(updated).write();
  res.json(updated);
});

server.delete('/challenge/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.get('challenges').find({ id });
  if (!existing.value()) return errorResponse(res, 404, 'NOT_FOUND', 'Challenge not found');
  existing.remove().write();
  db.get('challengeParticipants').remove({ challengeId: id }).write();
  res.status(204).send();
});

server.post('/challenge/:challengeId/:userId', (req, res) => {
  const challengeId = Number(req.params.challengeId);
  const userId = Number(req.params.userId);
  const challenge = db.get('challenges').find({ id: challengeId }).value();
  if (!challenge) return errorResponse(res, 404, 'NOT_FOUND', 'Challenge not found');
  if (!isChallengeCompatible(challenge, userId)) {
    return errorResponse(res, 400, 'INCOMPATIBLE', 'Device tags do not match challenge requirements.');
  }
  const participants = db.get('challengeParticipants');
  if (participants.find({ challengeId, userId }).value()) {
    return errorResponse(res, 400, 'ALREADY_JOINED', 'You already joined this challenge.');
  }
  participants.push({ challengeId, userId, joinedAt: new Date().toISOString() }).write();
  res.status(201).json({ message: 'Joined challenge successfully.' });
});

// --- Devices ---
server.get('/device', (req, res) => {
  const { search, manufacturer, tag, page, size } = req.query;
  let devices = db.get('devices').value();
  if (search) {
    const q = String(search).toLowerCase();
    devices = devices.filter(
      (d) => d.name.toLowerCase().includes(q) || d.manufacturer.toLowerCase().includes(q),
    );
  }
  if (manufacturer) devices = devices.filter((d) => d.manufacturer === manufacturer);
  if (tag) devices = devices.filter((d) => (d.featureTags || []).includes(String(tag)));
  devices = sortItems(devices, req.query.sort, req.query.sortDir);
  res.json(paginate(devices, page, size));
});

server.get('/device/:id', (req, res) => {
  const device = db.get('devices').find({ id: Number(req.params.id) }).value();
  if (!device) return errorResponse(res, 404, 'NOT_FOUND', 'Device not found');
  const assignedUserIds = db
    .get('userDevices')
    .filter({ deviceId: device.id })
    .value()
    .map((a) => a.userId);
  res.json({ ...device, assignedUserIds });
});

server.post('/device', (req, res) => {
  const body = req.body ?? {};
  const devices = db.get('devices');
  const all = devices.value();
  const nextId = all.length ? Math.max(...all.map((d) => d.id)) + 1 : 1;
  const device = {
    id: nextId,
    name: body.name,
    manufacturer: body.manufacturer,
    featureTags: body.featureTags || [],
  };
  devices.push(device).write();
  (body.assignedUserIds || []).forEach((userId) => {
    db.get('userDevices').push({ deviceId: nextId, userId }).write();
  });
  res.status(201).json(device);
});

server.put('/device/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.get('devices').find({ id });
  if (!existing.value()) return errorResponse(res, 404, 'NOT_FOUND', 'Device not found');
  const updated = {
    ...existing.value(),
    name: req.body.name,
    manufacturer: req.body.manufacturer,
    featureTags: req.body.featureTags || existing.value().featureTags,
  };
  existing.assign(updated).write();
  db.get('userDevices').remove({ deviceId: id }).write();
  (req.body.assignedUserIds || []).forEach((userId) => {
    db.get('userDevices').push({ deviceId: id, userId }).write();
  });
  res.json(updated);
});

server.delete('/device/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.get('devices').find({ id });
  if (!existing.value()) return errorResponse(res, 404, 'NOT_FOUND', 'Device not found');
  existing.remove().write();
  db.get('userDevices').remove({ deviceId: id }).write();
  res.status(204).send();
});

// --- User progress & telemetry (M3) ---
server.get('/user/:userId', (req, res) => {
  const userId = Number(req.params.userId);
  const user = db.get('users').find({ id: userId }).value();
  if (!user) return errorResponse(res, 404, 'NOT_FOUND', 'User not found');

  const progress = getOrCreateUserProgress(userId);
  const activities = (progress.activities || []).map((a) => ({
    ...a,
    goalStatus: goalStatus(a.stepCountValue),
    pointsEst: estimatePoints(a.stepCountValue),
    hrm: a.hrm ?? 72,
    spo2: a.spo2 ?? 98,
  }));
  const today = activities[0]?.stepCountValue ?? 0;
  const sevenDay = activities.slice(0, 7);
  const sevenDayAvg = sevenDay.length
    ? Math.round(sevenDay.reduce((s, a) => s + a.stepCountValue, 0) / sevenDay.length)
    : 0;

  const allProgress = db.get('userProgress').value();
  const sorted = [...allProgress].sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));
  const globalRank = Math.max(1, sorted.findIndex((p) => p.userId === userId) + 1);

  const taskProgress = db.get('taskUserProgress').filter({ userId }).value();
  const completed = taskProgress.filter((t) => t.completed).length;
  const totalTasks = db.get('tasks').value().length;

  const challengeCount = db.get('challengeParticipants').filter({ userId }).value().length;
  const assignment = db.get('userDevices').find({ userId }).value();
  const device = assignment
    ? db.get('devices').find({ id: assignment.deviceId }).value()
    : null;

  const rewards = progress.rewards || [];
  res.json({
    userId,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone || '',
    city: user.city || '',
    region: user.region || 'APAC',
    totalPoints: progress.totalPoints || 0,
    todaySteps: today,
    sevenDayAvg,
    currentStreak: Math.min(7, activities.length || 1),
    globalRank,
    tasksCompleted: completed || Math.min(4, taskProgress.length),
    totalTasks: totalTasks || 5,
    activeChallenges: challengeCount || 2,
    activitiesLogged: activities.length,
    activities,
    rewards,
    earnedBadges: buildEarnedBadges(rewards),
    lockedBadges: buildLockedBadges(rewards),
    deviceName: device?.name ?? 'Evening Watch 336',
    deviceSyncedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  });
});

server.put('/user/:userId/profile', (req, res) => {
  const targetId = Number(req.params.userId);
  const sessionId = req.headers['x-session-id'];
  const session = sessionId ? sessions.get(sessionId) : null;
  if (!session) {
    return errorResponse(res, 401, 'UNAUTHORIZED', 'Please sign in.');
  }
  if (session.role !== 'ROLE_ADMIN' && session.userId !== targetId) {
    return errorResponse(res, 403, 'FORBIDDEN', 'You can only edit your own profile.');
  }

  const row = db.get('users').find({ id: targetId });
  const user = row.value();
  if (!user) return errorResponse(res, 404, 'NOT_FOUND', 'User not found');

  const body = req.body ?? {};
  const errors = [];
  if (!body.fullName || String(body.fullName).trim().length < 2) {
    errors.push({ field: 'fullName', message: 'Full name is required.' });
  }
  if (!body.phone || String(body.phone).trim().length < 6) {
    errors.push({ field: 'phone', message: 'Phone is required.' });
  }
  if (!body.city || String(body.city).trim().length < 2) {
    errors.push({ field: 'city', message: 'City is required.' });
  }
  if (!body.region) {
    errors.push({ field: 'region', message: 'Region is required.' });
  }
  if (errors.length) {
    return errorResponse(res, 400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors);
  }

  const updated = {
    ...user,
    fullName: String(body.fullName).trim(),
    phone: String(body.phone).trim(),
    city: String(body.city).trim(),
    region: String(body.region).trim(),
  };
  row.assign(updated).write();
  const { password: _p, ...safe } = updated;
  res.json(safe);
});

server.post('/user/:userId', (req, res) => {
  const userId = Number(req.params.userId);
  const user = db.get('users').find({ id: userId }).value();
  if (!user) return errorResponse(res, 404, 'NOT_FOUND', 'User not found');

  const body = req.body ?? {};
  const errors = [];
  if (!body.activityDate) {
    errors.push({ field: 'activityDate', message: 'Activity date is required.' });
  }
  const steps = Number(body.stepCountValue);
  if (!body.stepCountValue && body.stepCountValue !== 0) {
    errors.push({ field: 'stepCountValue', message: 'Step count is required.' });
  } else if (Number.isNaN(steps) || steps <= 0) {
    errors.push({ field: 'stepCountValue', message: 'Step count must be greater than 0.' });
  }
  if (errors.length) {
    return errorResponse(res, 400, 'VALIDATION_ERROR', 'Please correct the highlighted fields.', errors);
  }

  const progress = getOrCreateUserProgress(userId);
  const activities = progress.activities || [];
  const nextId = activities.length ? Math.max(...activities.map((a) => a.id)) + 1 : 1;
  const entry = {
    id: nextId,
    activityDate: body.activityDate,
    stepCountValue: steps,
    hrm: body.logValues?.HRM ?? body.hrm ?? 72,
    spo2: body.logValues?.SPO2 ?? body.spo2 ?? 98,
    goalStatus: goalStatus(steps),
    pointsEst: estimatePoints(steps),
  };
  activities.unshift(entry);
  const totalPoints = (progress.totalPoints || 0) + entry.pointsEst;
  db.get('userProgress').find({ userId }).assign({ ...progress, activities, totalPoints }).write();
  applyStepsToUserTasks(userId, steps);

  res.status(201).json({
    message: 'Activity logged successfully.',
    activity: entry,
    totalPoints,
  });
});

function buildGlobalLeaderboardRows() {
  const users = db.get('users').value();
  return users
    .filter((u) => u.role === 'ROLE_USER')
    .map((u) => {
      const progress = getOrCreateUserProgress(u.id);
      const activities = progress.activities || [];
      return {
        userId: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone || '',
        region: u.region || 'APAC',
        totalPoints: progress.totalPoints || 0,
        activities: activities.length || 0,
        badges: Math.min(5, (progress.rewards || []).length),
        trend: 'up',
      };
    })
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((row, idx) => ({
      ...row,
      rank: idx + 1,
      trend: idx % 4 === 2 ? 'down' : 'up',
    }));
}

server.get('/rankings', (req, res) => {
  const rows = sortItems(buildGlobalLeaderboardRows(), req.query.sort, req.query.sortDir);
  return res.json(paginate(rows, req.query.page, req.query.size));
});

server.get('/rank', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const session = sessions.get(sessionId);
  if (!session || session.role !== 'ROLE_ADMIN') {
    return errorResponse(res, 403, 'FORBIDDEN', 'Only admins can trigger ranking.');
  }
  ensureDemoUsers();
  const count = buildGlobalLeaderboardRows().length;
  platformJobMeta.rank = {
    lastRun: new Date().toISOString(),
    status: 'Success',
    detail: `${count} records updated`,
  };
  res.json({
    message: `GET /rank → ${count} records updated successfully`,
    recordsUpdated: count,
  });
});

server.get('/game', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const session = sessions.get(sessionId);
  if (!session || session.role !== 'ROLE_ADMIN') {
    return errorResponse(res, 403, 'FORBIDDEN', 'Only admins can trigger gamification.');
  }
  ensureDemoUsers();
  let awarded = 0;
  db.get('users')
    .filter({ role: 'ROLE_USER' })
    .value()
    .forEach((user) => {
      const progress = getOrCreateUserProgress(user.id);
      const rewards = [...(progress.rewards || [])];
      const nextBadge = BADGE_CATALOG.find((b) => !rewards.includes(b.name));
      if (nextBadge && rewards.length < BADGE_CATALOG.length) {
        rewards.push(nextBadge.name);
        db.get('userProgress').find({ userId: user.id }).assign({ ...progress, rewards }).write();
        awarded += 1;
      }
    });
  platformJobMeta.game = {
    lastRun: new Date().toISOString(),
    status: 'Success',
    detail: `${awarded} badges awarded`,
  };
  res.json({
    message: `GET /game → ${awarded} badges awarded successfully`,
    badgesAwarded: awarded,
  });
});

server.get('/platform/jobs', (req, res) => {
  res.json({
    rank: platformJobMeta.rank,
    game: platformJobMeta.game,
  });
});

server.get('/admin/users', (req, res) => {
  ensureDemoUsers();
  let rows = buildGlobalLeaderboardRows().map((row) => ({
    id: row.userId,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    region: row.region,
    totalPoints: row.totalPoints,
    globalRank: row.rank,
    badges: row.badges,
  }));
  if (req.query.region) {
    const region = String(req.query.region).toUpperCase();
    rows = rows.filter((r) => r.region === region);
  }
  if (req.query.search) {
    const q = String(req.query.search).toLowerCase();
    rows = rows.filter(
      (r) => r.fullName.toLowerCase().includes(q) || r.email.toLowerCase().includes(q),
    );
  }
  rows = sortItems(rows, req.query.sort, req.query.sortDir);
  return res.json(paginate(rows, req.query.page, req.query.size));
});

server.get('/users', (req, res) => {
  const users = db.get('users').value().map(({ password, ...u }) => u);
  if (req.query.search) {
    const q = String(req.query.search).toLowerCase();
    return res.json(users.filter((u) => u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)));
  }
  res.json(users);
});

server.use(router);

const PORT = process.env.PORT || 8080;
const httpServer = server.listen(PORT, () => {
  console.log(`Mock API listening on http://localhost:${PORT}`);
  console.log('(Use this server — not plain `json-server`. Verify: GET /health returns api: smartwatch-mock-v1)');
});

httpServer.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `\nPort ${PORT} is already in use. Another process (often plain json-server) is blocking the custom mock API.`,
    );
    console.error('Windows: netstat -ano | findstr :8080  then  taskkill /PID <pid> /F');
    console.error('Then run: npm run mock-api\n');
    process.exit(1);
  }
  throw err;
});
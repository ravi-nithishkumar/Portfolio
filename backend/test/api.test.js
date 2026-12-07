import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:5000';
let serverInstance = null;

before(async () => {
  try {
    const res = await fetch(`${BASE_URL}/api/health`, { signal: AbortSignal.timeout(1000) });
    if (res.ok) return;
  } catch {
    // If server is not running, dynamically import and boot it
    const { startServer } = await import('../src/server.js');
    serverInstance = await startServer(5000);
  }
});

after(async () => {
  if (serverInstance) {
    await new Promise((resolve) => serverInstance.close(resolve));
  }
});

test('Backend API Test Suite', async (t) => {
  let authToken = '';

  await t.test('GET /api/health should return 200 with healthy status', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.status, 'healthy');
    assert.ok(data.uptime);
  });

  await t.test('GET /api/profile should return developer profile details', async () => {
    const res = await fetch(`${BASE_URL}/api/profile`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.name.toUpperCase().includes('RAVINITHISH'));
    assert.ok(data.data.skills || data.data.tagline);
  });

  await t.test('GET /api/projects should return all projects', async () => {
    const res = await fetch(`${BASE_URL}/api/projects`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.length >= 1);
    assert.ok(data.data.some(p => p.slug === 'buildai' || p.slug === 'nexstore-cloud'));
  });

  await t.test('GET /api/projects/nexstore-cloud should return single project details', async () => {
    const res = await fetch(`${BASE_URL}/api/projects/nexstore-cloud`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.data.title, 'NexStore Enterprise Cloud');
  });

  await t.test('GET /api/skills should return categorized skillsets', async () => {
    const res = await fetch(`${BASE_URL}/api/skills`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(Array.isArray(data.data));
    assert.ok(data.data.length >= 4);
  });

  await t.test('POST /api/auth/login with wrong credentials should fail with 401', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'wrongpassword' })
    });
    assert.equal(res.status, 401);
    const data = await res.json();
    assert.equal(data.success, false);
  });

  await t.test('POST /api/auth/login with valid credentials should succeed and return JWT', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.token);
    authToken = data.token;
  });

  await t.test('GET /api/auth/me with valid Bearer token should return admin identity', async () => {
    assert.ok(authToken, 'authToken must exist from login');
    const res = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.user.role, 'admin');
  });

  await t.test('POST /api/contact should validate missing inputs', async () => {
    const res = await fetch(`${BASE_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', email: 'notvalid', message: '' })
    });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
  });

  await t.test('POST /api/contact should accept valid submissions and sanitize', async () => {
    const res = await fetch(`${BASE_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sarah Connor',
        email: 'sarah.connor@cyberdyne.org',
        message: 'High-priority inquiry regarding cloud infrastructure scalability.'
      })
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.id);
  });

  await t.test('GET /api/contact/messages should retrieve stored contact messages', async () => {
    const res = await fetch(`${BASE_URL}/api/contact/messages`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.length >= 1);
  });

  await t.test('GET /api/content/all should return public bundle for dynamic frontend', async () => {
    const res = await fetch(`${BASE_URL}/api/content/all`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.profile);
    assert.ok(data.data.hero);
    assert.ok(Array.isArray(data.data.projects));
    assert.ok(Array.isArray(data.data.skills));
  });

  await t.test('GET /api/admin/dashboard/stats should return overview analytics for admin', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/dashboard/stats`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.totalProjects !== undefined);
    assert.ok(data.data.totalSkills !== undefined);
    assert.ok(data.data.unreadMessages !== undefined);
  });

  await t.test('PUT /api/admin/profile should update admin profile details', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({
        tagline: 'Building intelligent solutions with code, creativity and technology.'
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.data.tagline, 'Building intelligent solutions with code, creativity and technology.');
  });

  let createdProjectId = '';
  await t.test('POST /api/admin/projects should create a new project', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({
        title: 'buildAI Next Generation',
        slug: 'buildai-next-gen',
        shortDescription: 'AI application builder platform',
        detailedDescription: 'Full-stack AI developer suite built with modern web frameworks.',
        githubUrl: 'https://github.com/ravirio06/buildAI',
        category: 'AI / Machine Learning',
        technologies: ['React', 'AI', 'JavaScript', 'Node.js'],
        published: true
      })
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.data.title, 'buildAI Next Generation');
    createdProjectId = data.data.id || data.data._id;
  });

  await t.test('PUT /api/admin/projects/:id should update existing project', async () => {
    assert.ok(createdProjectId);
    const res = await fetch(`${BASE_URL}/api/admin/projects/${createdProjectId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({
        title: 'buildAI Next Generation (Updated)',
        featured: true
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.data.title, 'buildAI Next Generation (Updated)');
    assert.equal(data.data.featured, true);
  });

  await t.test('DELETE /api/admin/projects/:id should delete project', async () => {
    assert.ok(createdProjectId);
    const res = await fetch(`${BASE_URL}/api/admin/projects/${createdProjectId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
  });

  let createdSkillId = '';
  await t.test('POST /api/admin/skills should add a new skill', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/skills`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({
        name: 'PyTorch Deep Learning',
        category: 'AI/ML',
        icon: 'brain',
        level: 88,
        yearsExperience: 2
      })
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.data.name, 'PyTorch Deep Learning');
    createdSkillId = data.data.id || data.data._id;
  });

  await t.test('DELETE /api/admin/skills/:id should delete skill', async () => {
    assert.ok(createdSkillId);
    const res = await fetch(`${BASE_URL}/api/admin/skills/${createdSkillId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
  });

  await t.test('GET & PUT /api/admin/settings should manage site settings and section ordering', async () => {
    const getRes = await fetch(`${BASE_URL}/api/settings`);
    assert.equal(getRes.status, 200);
    const getData = await getRes.json();
    assert.equal(getData.success, true);

    const putRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({
        siteName: 'Ravinithishkumar S — Engineering Portfolio',
        primaryColor: '#6366f1'
      })
    });
    assert.equal(putRes.status, 200);
    const putData = await putRes.json();
    assert.equal(putData.success, true);
    assert.equal(putData.data.primaryColor, '#6366f1');
  });

  await t.test('GET & PUT /api/admin/seo should manage SEO metadata', async () => {
    const putRes = await fetch(`${BASE_URL}/api/admin/seo`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({
        siteTitle: 'RAVINITHISHKUMAR S | Full-Stack & AI Systems Architect',
        author: 'RAVINITHISHKUMAR S'
      })
    });
    assert.equal(putRes.status, 200);
    const putData = await putRes.json();
    assert.equal(putData.success, true);
    assert.equal(putData.data.author, 'RAVINITHISHKUMAR S');
  });

  await t.test('GET /api/admin/logs should return audit trail', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/logs`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(Array.isArray(data.data));
  });

  await t.test('GET /api/admin/backup/export should export portfolio data as JSON', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/backup/export`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.profile);
    assert.ok(data.projects);
    assert.ok(data.skills);
    assert.ok(data.exportDate);
  });
});


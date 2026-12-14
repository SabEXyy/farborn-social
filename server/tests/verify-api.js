/**
 * End-to-end API verification script for Project 6 (Farborn // Signal).
 * Spins up the Express app with in-memory MongoDB, seeds demo data, and verifies
 * authentication, RBAC, CRUD, interactions, communities, notifications, and moderation.
 */
process.env.NODE_ENV = 'test';
process.env.USE_IN_MEMORY_DB = 'true';

const assert = require('assert');
const http = require('http');
const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');
const { seedIfEmpty } = require('../src/utils/seed');

async function request(baseUrl, path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

(async () => {
  await connectDB();
  await seedIfEmpty({ force: true });

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    // 1. Health check
    const health = await request(baseUrl, '/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'SIGNAL_ONLINE');
    console.log('✓ Health check passed');

    // 2. Auth guards & RBAC
    const unauthMe = await request(baseUrl, '/auth/me');
    assert.strictEqual(unauthMe.status, 401);

    const userLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { identifier: 'demo@farborn.social', password: 'User@123' },
    });
    assert.strictEqual(userLogin.status, 200);
    assert(userLogin.data.token);
    const userToken = userLogin.data.token;

    const adminLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { identifier: 'admin@farborn.social', password: 'Admin@123' },
    });
    assert.strictEqual(adminLogin.status, 200);
    const adminToken = adminLogin.data.token;

    // Standard user must get 403 on admin route
    const forbiddenAdmin = await request(baseUrl, '/admin/overview', { token: userToken });
    assert.strictEqual(forbiddenAdmin.status, 403);

    const okAdmin = await request(baseUrl, '/admin/overview', { token: adminToken });
    assert.strictEqual(okAdmin.status, 200);
    assert(okAdmin.data.stats.usersCount >= 5);
    console.log('✓ Auth & backend RBAC verified (401/403/200)');

    // 3. Registration + duplicate validation
    const reg = await request(baseUrl, '/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Creator',
        username: 'test_creator_99',
        email: 'test99@farborn.social',
        password: 'Password123',
        interests: ['design', 'testing'],
      },
    });
    assert.strictEqual(reg.status, 201);
    const newUserToken = reg.data.token;

    const dupReg = await request(baseUrl, '/auth/register', {
      method: 'POST',
      body: {
        name: 'Dup',
        username: 'test_creator_99',
        email: 'test99@farborn.social',
        password: 'Password123',
      },
    });
    assert.strictEqual(dupReg.status, 409);
    console.log('✓ Registration & duplicate input validation verified');

    // 4. Blocked word safety check
    const blockedPost = await request(baseUrl, '/posts', {
      method: 'POST',
      token: newUserToken,
      body: { text: 'Check this scamlink right now!' },
    });
    assert.strictEqual(blockedPost.status, 400);
    console.log('✓ Blocked-word content filter verified');

    // 5. Post CRUD + ownership check
    const createdPost = await request(baseUrl, '/posts', {
      method: 'POST',
      token: newUserToken,
      body: { title: 'TEST SIGNAL', text: 'Verifying full-stack CRUD', tags: 'test, node' },
    });
    assert.strictEqual(createdPost.status, 201);
    const postId = createdPost.data.post._id;

    // Another user cannot edit someone else's post
    const forbiddenEdit = await request(baseUrl, `/posts/${postId}`, {
      method: 'PUT',
      token: userToken,
      body: { text: 'Hijacked' },
    });
    assert.strictEqual(forbiddenEdit.status, 403);

    const ownerEdit = await request(baseUrl, `/posts/${postId}`, {
      method: 'PUT',
      token: newUserToken,
      body: { text: 'Updated verified signal' },
    });
    assert.strictEqual(ownerEdit.status, 200);
    assert.strictEqual(ownerEdit.data.post.text, 'Updated verified signal');
    console.log('✓ Post CRUD & author ownership checks verified');

    // 6. Like, bookmark, threaded comments & notifications
    const likeRes = await request(baseUrl, `/posts/${postId}/like`, {
      method: 'POST',
      token: userToken,
    });
    assert.strictEqual(likeRes.status, 200);
    assert.strictEqual(likeRes.data.liked, true);

    const bmRes = await request(baseUrl, `/posts/${postId}/bookmark`, {
      method: 'POST',
      token: userToken,
    });
    assert.strictEqual(bmRes.status, 200);
    assert.strictEqual(bmRes.data.bookmarked, true);

    const commentRes = await request(baseUrl, `/posts/${postId}/comments`, {
      method: 'POST',
      token: userToken,
      body: { body: 'Great test signal!' },
    });
    assert.strictEqual(commentRes.status, 201);

    const replyRes = await request(baseUrl, `/posts/${postId}/comments`, {
      method: 'POST',
      token: newUserToken,
      body: { body: 'Thanks!', parentCommentId: commentRes.data.comment._id },
    });
    assert.strictEqual(replyRes.status, 201);

    const notifRes = await request(baseUrl, '/notifications', { token: newUserToken });
    assert.strictEqual(notifRes.status, 200);
    assert(notifRes.data.unreadCount >= 2);
    console.log('✓ Likes, bookmarks, threaded replies & notifications verified');

    // 7. Community create + join + report + moderation
    const commRes = await request(baseUrl, '/communities', {
      method: 'POST',
      token: newUserToken,
      body: {
        name: 'QA Frequency',
        topic: 'Testing',
        description: 'Automated verification channel',
      },
    });
    assert.strictEqual(commRes.status, 201);

    const joinRes = await request(baseUrl, `/communities/${commRes.data.community._id}/join`, {
      method: 'POST',
      token: userToken,
    });
    assert.strictEqual(joinRes.status, 200);
    assert.strictEqual(joinRes.data.joined, true);

    const reportRes = await request(baseUrl, '/reports', {
      method: 'POST',
      token: userToken,
      body: { targetType: 'post', targetId: postId, reason: 'spam', details: 'Test report' },
    });
    assert.strictEqual(reportRes.status, 201);

    const resolveRes = await request(baseUrl, `/admin/reports/${reportRes.data.report._id}`, {
      method: 'PATCH',
      token: adminToken,
      body: { action: 'dismiss' },
    });
    assert.strictEqual(resolveRes.status, 200);
    assert.strictEqual(resolveRes.data.report.status, 'dismissed');
    console.log('✓ Communities, reports & admin moderation verified');

    // 8. Delete post
    const delRes = await request(baseUrl, `/posts/${postId}`, {
      method: 'DELETE',
      token: newUserToken,
    });
    assert.strictEqual(delRes.status, 200);
    console.log('✓ Post deletion verified');

    console.log('\nALL END-TO-END API CHECKS PASSED SUCCESSFULLY!');
  } finally {
    server.close();
    await disconnectDB();
  }
})();

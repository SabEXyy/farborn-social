const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Like = require('../models/Like');
const Follow = require('../models/Follow');
const Bookmark = require('../models/Bookmark');
const Community = require('../models/Community');
const CommunityMember = require('../models/CommunityMember');
const Notification = require('../models/Notification');
const Report = require('../models/Report');
const BlockedWord = require('../models/BlockedWord');

/**
 * Seeds realistic sample data if the database has no users yet.
 * Safe to run repeatedly (idempotent).
 */
async function seedIfEmpty({ force = false } = {}) {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !force) {
    return { seeded: false };
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Post.deleteMany({}),
      Comment.deleteMany({}),
      Like.deleteMany({}),
      Follow.deleteMany({}),
      Bookmark.deleteMany({}),
      Community.deleteMany({}),
      CommunityMember.deleteMany({}),
      Notification.deleteMany({}),
      Report.deleteMany({}),
      BlockedWord.deleteMany({}),
    ]);
  }

  const [adminHash, userHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('User@123', 10),
  ]);

  const users = await User.insertMany([
    {
      name: 'Shourya (Moderator)',
      username: 'moderator',
      email: 'admin@farborn.social',
      passwordHash: adminHash,
      role: 'admin',
      avatarUrl: '/uploads/seed-avatar-admin.svg',
      bio: 'Project Lead & Moderator | BCA Cyber Security (Roll No: 2501660027), SOET, K.R. Mangalam University. Maintaining protocol integrity across all channels.',
      location: 'K.R. MANGALAM UNIVERSITY // GURUGRAM',
      interests: ['cybersecurity', 'moderation', 'ethical-hacking', 'ai', 'systems'],
      followersCount: 3,
      followingCount: 2,
    },
    {
      name: 'Shourya',
      username: 'shourya',
      email: 'demo@farborn.social',
      passwordHash: userHash,
      role: 'user',
      avatarUrl: '/uploads/seed-avatar-kaelen.svg',
      bio: 'BCA Cyber Security student (2501660027) at K.R. Mangalam University. Exploring ethical hacking, AI, web security, and full-stack systems.',
      location: 'GURUGRAM // SOET',
      interests: ['cybersecurity', 'ethical-hacking', 'ai', 'react', 'nodejs'],
      followersCount: 2,
      followingCount: 3,
    },
    {
      name: 'Aria Lin',
      username: 'aria_lin',
      email: 'aria@farborn.social',
      passwordHash: userHash,
      role: 'user',
      avatarUrl: '/uploads/seed-avatar-aria.svg',
      bio: 'Editorial art director exploring chromatic aberration, archival silhouettes, and neo-industrial media.',
      location: 'TOKYO // SHIBUYA',
      interests: ['editorial', 'photography', 'fashion', '3d-render'],
      followersCount: 3,
      followingCount: 2,
    },
    {
      name: 'Devon Kapoor',
      username: 'devon_k',
      email: 'devon@farborn.social',
      passwordHash: userHash,
      role: 'user',
      avatarUrl: '/uploads/seed-avatar-devon.svg',
      bio: 'Full-stack engineer building low-latency community tooling and distributed feeds.',
      location: 'BENGALURU // IN',
      interests: ['nodejs', 'react', 'mongodb', 'architecture'],
      followersCount: 1,
      followingCount: 2,
    },
    {
      name: 'Sana Reyes',
      username: 'sana_rx',
      email: 'sana@farborn.social',
      passwordHash: userHash,
      role: 'user',
      avatarUrl: '/uploads/seed-avatar-sana.svg',
      bio: 'Visual researcher documenting nocturnal brutalist concrete and kinetic HUD interfaces.',
      location: 'SEOUL // KR',
      interests: ['architecture', 'ui-hud', 'monochrome', 'sound'],
      followersCount: 1,
      followingCount: 1,
    },
  ]);

  const [admin, kaelen, aria, devon, sana] = users;

  // Follow graph
  await Follow.insertMany([
    { followerId: kaelen._id, followingId: aria._id },
    { followerId: kaelen._id, followingId: devon._id },
    { followerId: kaelen._id, followingId: admin._id },
    { followerId: aria._id, followingId: kaelen._id },
    { followerId: aria._id, followingId: admin._id },
    { followerId: devon._id, followingId: kaelen._id },
    { followerId: devon._id, followingId: aria._id },
    { followerId: admin._id, followingId: kaelen._id },
    { followerId: admin._id, followingId: aria._id },
    { followerId: sana._id, followingId: admin._id },
  ]);

  // Communities
  const communities = await Community.insertMany([
    {
      name: 'Brutalist Systems',
      slug: 'brutalist-systems',
      topic: 'Design & UI',
      description: 'Raw grids, high-contrast monochrome, liquid glass telemetry, and unapologetic typography.',
      rules: [
        'Share original interface studies, type specimens, or structural critiques.',
        'Include grid/token breakdowns whenever posting UI concepts.',
        'Respect creator attribution on archival references.',
      ],
      accentColor: '#000000',
      ownerId: kaelen._id,
      membersCount: 4,
      postsCount: 2,
    },
    {
      name: 'Archive 2099',
      slug: 'archive-2099',
      topic: 'Editorial & Streetwear',
      description: 'Time-fractured lookbooks, studio lighting rigs, technical outerwear, and silhouette studies.',
      rules: [
        'Keep visual drops high-resolution with studio/lighting notes.',
        'No unauthorized commercial spam or affiliate dumps.',
        'Tag silhouettes and material specs when possible.',
      ],
      accentColor: '#F5005C',
      ownerId: aria._id,
      membersCount: 4,
      postsCount: 2,
    },
    {
      name: 'Signal Lab',
      slug: 'signal-lab',
      topic: 'Creative Tech',
      description: 'Shaders, spatial audio, telemetry HUDs, and experimental web pipelines.',
      rules: [
        'Post reproducible demos, repos, or frame-time benchmarks.',
        'Constructive technical feedback only.',
      ],
      accentColor: '#2C3E2D',
      ownerId: admin._id,
      membersCount: 3,
      postsCount: 1,
    },
    {
      name: 'Open Frequency',
      slug: 'open-frequency',
      topic: 'Full-Stack Dev',
      description: 'REST APIs, JWT auth hardening, MongoDB indexing, and React architecture discussions.',
      rules: [
        'Provide context and error logs when asking for debugging help.',
        'Never paste real secrets or API keys in snippets.',
      ],
      accentColor: '#00FF85',
      ownerId: devon._id,
      membersCount: 3,
      postsCount: 1,
    },
  ]);

  const [cBrutalist, cArchive, cSignal, cOpenFreq] = communities;

  await CommunityMember.insertMany([
    { communityId: cBrutalist._id, userId: kaelen._id, role: 'owner' },
    { communityId: cBrutalist._id, userId: aria._id, role: 'member' },
    { communityId: cBrutalist._id, userId: devon._id, role: 'member' },
    { communityId: cBrutalist._id, userId: admin._id, role: 'moderator' },

    { communityId: cArchive._id, userId: aria._id, role: 'owner' },
    { communityId: cArchive._id, userId: kaelen._id, role: 'member' },
    { communityId: cArchive._id, userId: sana._id, role: 'member' },
    { communityId: cArchive._id, userId: admin._id, role: 'moderator' },

    { communityId: cSignal._id, userId: admin._id, role: 'owner' },
    { communityId: cSignal._id, userId: kaelen._id, role: 'member' },
    { communityId: cSignal._id, userId: devon._id, role: 'member' },

    { communityId: cOpenFreq._id, userId: devon._id, role: 'owner' },
    { communityId: cOpenFreq._id, userId: kaelen._id, role: 'member' },
    { communityId: cOpenFreq._id, userId: admin._id, role: 'member' },
  ]);

  // Posts
  const posts = await Post.insertMany([
    {
      authorId: aria._id,
      communityId: cArchive._id,
      title: 'TRANSMISSION 01 // OVERHEAD PANEL RIG',
      text: 'Tested an overhead square softbox panel against matte #000000 backdrop with floor bounce. Zero fill on the sides creates an instant time-fractured silhouette for our editorial feed.',
      mediaUrl: '/uploads/seed-post-editorial.svg',
      tags: ['lighting', 'editorial', 'monochrome'],
      visibility: 'public',
      likesCount: 3,
      commentsCount: 2,
      bookmarksCount: 2,
    },
    {
      authorId: kaelen._id,
      communityId: cBrutalist._id,
      title: 'ZERO-RADIUS CARDS + LIQUID GLASS RAILS',
      text: 'Mixing strict 0px technical card borders with backdrop-filter: blur(18px) floating navigation pills creates tension between industrial hardware readouts and soft atmospheric depth.',
      mediaUrl: '/uploads/seed-post-telemetry.svg',
      tags: ['brutalism', 'css', 'design-tokens'],
      visibility: 'public',
      likesCount: 3,
      commentsCount: 1,
      bookmarksCount: 1,
    },
    {
      authorId: devon._id,
      communityId: cOpenFreq._id,
      title: 'BACKEND RBAC & COMPOUND INDEX NOTES',
      text: 'Never rely solely on hiding buttons in React for moderator controls. Always enforce requireRole("admin") on Express routes and keep compound unique indexes on Like(userId, postId) and Follow(followerId, followingId).',
      mediaUrl: '',
      tags: ['express', 'mongodb', 'security'],
      visibility: 'public',
      likesCount: 2,
      commentsCount: 1,
      bookmarksCount: 1,
    },
    {
      authorId: sana._id,
      communityId: cArchive._id,
      title: 'SECTOR 09 // CHROMATIC STAGE STUDY',
      text: 'Exploring #F5005C neon magenta grain bands paired with #FCFFF9 mint-tinted paper surfaces. The grain turbulence keeps flat digital blocks feeling tactile.',
      mediaUrl: '/uploads/seed-post-magenta.svg',
      tags: ['color-theory', 'grain', 'archive'],
      visibility: 'public',
      likesCount: 2,
      commentsCount: 0,
      bookmarksCount: 1,
    },
    {
      authorId: admin._id,
      communityId: cSignal._id,
      title: 'PROTOCOL NOTICE // COMMUNITY SAFETY v2.4',
      text: 'Automated keyword filtering and report triage are live across all channels. Use the [ REPORT ] trigger on any signal to route items directly to the moderation console.',
      mediaUrl: '',
      tags: ['protocol', 'safety', 'announcement'],
      visibility: 'public',
      likesCount: 2,
      commentsCount: 1,
      bookmarksCount: 0,
    },
    {
      authorId: kaelen._id,
      communityId: cBrutalist._id,
      title: 'DOT MATRIX INDICATORS AS VISUAL RHYTHM',
      text: 'A simple 3x2 grid of 4px crisp squares gives instant spatial rhythm between post sections without cluttering the viewport with heavy icons.',
      mediaUrl: '',
      tags: ['micro-ui', 'hud', 'typography'],
      visibility: 'public',
      likesCount: 1,
      commentsCount: 0,
      bookmarksCount: 0,
    },
  ]);

  const [p1, p2, p3, p4, p5] = posts;

  // Likes
  await Like.insertMany([
    { userId: kaelen._id, postId: p1._id },
    { userId: devon._id, postId: p1._id },
    { userId: admin._id, postId: p1._id },
    { userId: aria._id, postId: p2._id },
    { userId: devon._id, postId: p2._id },
    { userId: sana._id, postId: p2._id },
    { userId: kaelen._id, postId: p3._id },
    { userId: admin._id, postId: p3._id },
    { userId: kaelen._id, postId: p4._id },
    { userId: aria._id, postId: p4._id },
    { userId: kaelen._id, postId: p5._id },
    { userId: aria._id, postId: p5._id },
  ]);

  // Bookmarks
  await Bookmark.insertMany([
    { userId: kaelen._id, postId: p1._id },
    { userId: devon._id, postId: p1._id },
    { userId: aria._id, postId: p2._id },
    { userId: kaelen._id, postId: p3._id },
    { userId: kaelen._id, postId: p4._id },
  ]);

  // Threaded Comments
  const c1 = await Comment.create({
    postId: p1._id,
    authorId: kaelen._id,
    body: 'That overhead framing locks the subject right in the frame. What shutter speed did you run?',
  });
  await Comment.create({
    postId: p1._id,
    authorId: aria._id,
    parentCommentId: c1._id,
    body: '1/250s at ISO 200—kept the ambient spill completely crushed to #000000.',
  });
  await Comment.create({
    postId: p2._id,
    authorId: devon._id,
    body: 'Using CSS color-mix with 62% opacity on #FCFFF9 nails that frosted bar transition.',
  });
  await Comment.create({
    postId: p3._id,
    authorId: admin._id,
    body: 'Verified on our auth middleware—suspended accounts also get blocked mid-session on token check.',
  });
  await Comment.create({
    postId: p5._id,
    authorId: kaelen._id,
    body: 'Signal received. Great addition for keeping community feeds clean.',
  });

  // Notifications for demo user (kaelen) and admin
  await Notification.insertMany([
    {
      recipientId: kaelen._id,
      actorId: aria._id,
      type: 'reply',
      entityType: 'post',
      entityId: p1._id,
      message: '@aria_lin replied to your comment on "TRANSMISSION 01 // OVERHEAD PANEL RIG"',
      readAt: null,
    },
    {
      recipientId: kaelen._id,
      actorId: devon._id,
      type: 'like',
      entityType: 'post',
      entityId: p2._id,
      message: '@devon_k endorsed your signal: "ZERO-RADIUS CARDS + LIQUID GLASS RAILS"',
      readAt: null,
    },
    {
      recipientId: kaelen._id,
      actorId: aria._id,
      type: 'follow',
      entityType: 'user',
      entityId: aria._id,
      message: '@aria_lin started following your signal.',
      readAt: new Date(Date.now() - 3600 * 1000),
    },
  ]);

  // Blocked words for safety check demo
  await BlockedWord.insertMany([
    { word: 'scamlink', addedBy: admin._id },
    { word: 'phishing', addedBy: admin._id },
    { word: 'malware', addedBy: admin._id },
  ]);

  // Sample pending report for Admin/Moderator demo
  await Report.create({
    reporterId: sana._id,
    targetType: 'post',
    targetId: p4._id,
    reason: 'other',
    details: 'Sample moderation ticket queued for capstone walkthrough demonstration.',
    status: 'pending',
  });

  console.log('[SEED] Database populated with Farborn demo users, communities, posts, and moderation fixtures.');
  return { seeded: true };
}

module.exports = { seedIfEmpty };

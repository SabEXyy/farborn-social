const BlockedWord = require('../models/BlockedWord');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validates user-submitted text against blocked words and basic spam patterns.
 * Returns { ok: boolean, reason?: string }.
 */
async function checkContentSafety(...fields) {
  const combined = fields.filter(Boolean).join(' ').trim();
  if (!combined) return { ok: true };

  // Basic spam check: too many URLs
  const urlMatches = combined.match(/https?:\/\/\S+/gi) || [];
  if (urlMatches.length > 4) {
    return { ok: false, reason: 'Spam check triggered: maximum 4 external links allowed per entry.' };
  }

  // Basic spam check: excessive repeated characters (e.g. aaaaaaaaaaaa)
  if (/(.)\1{11,}/.test(combined)) {
    return { ok: false, reason: 'Spam check triggered: excessive repeated characters detected.' };
  }

  const blockedWords = await BlockedWord.find({}, 'word').lean();
  for (const entry of blockedWords) {
    const pattern = new RegExp(`\\b${escapeRegex(entry.word)}\\b`, 'i');
    if (pattern.test(combined)) {
      return {
        ok: false,
        reason: `Content contains a restricted term ("${entry.word}") flagged by community moderation.`,
      };
    }
  }

  return { ok: true };
}

module.exports = { checkContentSafety };

const fs = require('fs');
const path = require('path');
const config = require('../config');

let policies = [];

function loadPolicies() {
  try {
    const file = path.resolve(config.policyPath);
    const raw = fs.readFileSync(file, 'utf8');
    policies = JSON.parse(raw);
    console.log(`✅ Loaded ${policies.length} policies`);
  } catch (err) {
    console.warn('⚠️ Could not load policies:', err.message);
    policies = [];
  }
}
loadPolicies();

function evaluatePolicy(subject, resource, action, env = {}, context = {}) {
  const applicable = policies.filter(
    (p) =>
      (p.resource === resource.type || p.resource === '*') &&
      (p.action === action || p.action === '*')
  );

  if (applicable.length === 0) return false;

  for (const policy of applicable) {
    try {
      const fn = new Function('subject', 'resource', 'env', 'context', `return (${policy.condition});`);
      if (fn(subject, resource, env, context)) {
        return true;
      }
    } catch (err) {
      console.error('Policy eval error', policy.id, err.message);
    }
  }
  return false;
}

module.exports = { evaluatePolicy, loadPolicies };

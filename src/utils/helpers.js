function safeGet(mapLike) {
  if (!mapLike) return {};
  try {
    if (typeof mapLike === 'object' && !(mapLike instanceof Map)) return mapLike;
    return Object.fromEntries(mapLike);
  } catch {
    return {};
  }
}

module.exports = { safeGet };

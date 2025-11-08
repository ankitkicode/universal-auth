const crypto = require('crypto');
const config = require('../config');

function hashToken(token) {
  return crypto.createHmac('sha256', config.refreshTokenSecret).update(token).digest('hex');
}

function genRandom(size = 64) {
  return crypto.randomBytes(size).toString('hex');
}


function randomString(length = 32)  {
  return crypto.randomBytes(length).toString('hex');
} 
function hashSHA256 (text) {
  return crypto.createHash('sha256').update(text).digest('hex');

} 
function uuid() {
  return crypto.randomUUID ? crypto.randomUUID() : ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c =>
    (c ^ crypto.randomBytes(1)[0] & 15 >> c / 4).toString(16)
  );
} 






module.exports = { hashToken, genRandom,
  randomString, hashSHA256, uuid
 };



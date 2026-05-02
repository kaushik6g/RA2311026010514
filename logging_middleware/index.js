const axios = require('axios');

let _config = null;
let _cachedToken = null;
let _tokenExpiry = null;

/**
 * Initialize the logger once at startup.
 */
function init(config) {
  _config = config;
}

async function _getToken() {
  if (_cachedToken && _tokenExpiry && Date.now() < _tokenExpiry) {
    return _cachedToken;
  }
  const res = await axios.post(
    'http://20.207.122.201/evaluation-service/auth',
    {
      email:        _config.email,
      name:         _config.name,
      rollNo:       _config.rollNo,
      accessCode:   _config.accessCode,
      clientID:     _config.clientID,
      clientSecret: _config.clientSecret,
    },
    { headers: { 'Content-Type': 'application/json' } }
  );
  _cachedToken = res.data.access_token;
  _tokenExpiry = Date.now() + res.data.expires_in * 1000 - 60000;
  return _cachedToken;
}

/**
 * Log(stack, level, package, message)
 * stack   : "backend" | "frontend"
 * level   : "debug" | "info" | "warn" | "error" | "fatal"
 * pkg     : valid package name for your stack
 * message : descriptive log message
 */
async function Log(stack, level, pkg, message) {
  if (!_config) {
    console.warn('[Logger] Not initialized. Call init(config) first.');
    return;
  }
  try {
    const token = await _getToken();
    const res = await axios.post(
      'http://20.207.122.201/evaluation-service/logs',
      { stack, level, package: pkg, message },
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );
    console.log(`[LOG] ${stack}/${pkg}/${level}: ${message}`);
    return res.data;
  } catch (err) {
    console.error(`[Logger] Failed to send log: ${err.message}`);
  }
}

module.exports = { init, Log };

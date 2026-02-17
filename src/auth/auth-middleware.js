// src/auth/auth-middleware.js
const passport = require('passport');
const logger = require('../logger');
const { hash } = require('../hash');

function getEmailFromUser(user) {
  if (!user) return null;
  if (typeof user === 'string') return user; // Basic Auth 
  if (user.email) return user.email;         // Cognito
  if (user.username) return user.username;
  return null;
}

/**
 * authorize(strategyName)
 * - strategyName: 'http' (Basic) or 'bearer' (Cognito)
 * - on success: req.user becomes hashed email string
 */
module.exports = function authorize(strategyName) {
  return (req, res, next) => {
    passport.authenticate(strategyName, { session: false }, (err, user) => {
      if (err) {
        logger.error({ err }, 'Unexpected auth error');
        return res.status(500).json({
          status: 'error',
          error: { code: 500, message: 'server error' },
        });
      }

      if (!user) {
        logger.warn('Unauthenticated request');
        return res.status(401).json({
          status: 'error',
          error: { code: 401, message: 'unauthorized' },
        });
      }

      const email = getEmailFromUser(user);
      if (!email) {
        logger.error({ user }, 'Authenticated user missing email/username');
        return res.status(500).json({
          status: 'error',
          error: { code: 500, message: 'server error' },
        });
      }

      // hash
      const ownerId = hash(email);

      req.user = ownerId;

      logger.debug({ strategyName }, 'User authenticated and hashed');
      return next();
    })(req, res, next);
  };
};

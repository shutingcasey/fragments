// src/routes/api/get.js

const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

function getOwnerId(req) {
  if (typeof req.user === 'string') return req.user;
  if (req.user?.email) return req.user.email;
  if (req.user?.id) return req.user.id;
  return undefined;
}

/**
 * Get a list of fragments for the current user
 * - GET /v1/fragments -> [id, id, ...]
 * - GET /v1/fragments?expand=1 -> [{...}, {...}]
 */
module.exports = async (req, res) => {
  const ownerId = getOwnerId(req);

  // expand=1 / expand=true / expand=yes 都當成 true
  const expand =
    req.query.expand === '1' ||
    req.query.expand === 'true' ||
    req.query.expand === 'yes';

  try {
    const fragments = await Fragment.byUser(ownerId, expand);

    return res.status(200).json(
      createSuccessResponse({
        fragments,
      })
    );
  } catch (err) {
    logger.error({ err, ownerId }, 'Unable to list fragments');
    return res.status(500).json(createErrorResponse(500, 'server error'));
  }
};

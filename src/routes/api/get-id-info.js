const logger = require('../../logger');
const { Fragment } = require('../../model/fragment');

function getOwnerId(req) {
  if (typeof req.user === 'string') return req.user;
  if (req.user?.email) return req.user.email;
  if (req.user?.id) return req.user.id;
  return undefined;
}

module.exports = async (req, res) => {
  const ownerId = getOwnerId(req);
  const { id } = req.params;

  try {
    const fragment = await Fragment.byId(ownerId, id);

    return res.status(200).json({
      status: 'ok',
      fragment: fragment,
    });
  } catch (err) {
    logger.warn({ err, ownerId, id }, 'Fragment metadata not found');

    return res.status(404).json({
      status: 'error',
      error: {
        code: 404,
        message: 'Fragment not found',
      },
    });
  }
};
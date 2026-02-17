// src/routes/api/get-id.js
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
    // 1) find fragment metadata
    const fragment = await Fragment.byId(ownerId, id);

    // 2) get raw data
    const data = await fragment.getData();

    // 3) text/plain： Buffer / string 
    res.setHeader('Content-Type', fragment.type);
    return res.status(200).send(data);
  } catch (err) {
    logger.warn({ err, ownerId, id }, 'Fragment not found');
    return res.status(404).json({
      status: 'error',
      error: { code: 404, message: 'not found' },
    });
  }
};

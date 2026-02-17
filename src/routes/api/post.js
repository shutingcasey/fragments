// src/routes/api/post.js
const contentType = require('content-type');
const { Fragment } = require('../../model/fragment');
const { createSuccessResponse, createErrorResponse } = require('../../response');
const logger = require('../../logger');

function getOwnerId(req) {
  // 兼容不同 auth 寫法（有的人 req.user 是字串，有的人是物件）
  if (typeof req.user === 'string') return req.user;
  if (req.user?.email) return req.user.email;
  if (req.user?.id) return req.user.id;
  return undefined;
}

function getBaseUrl(req) {
  // 用 API_URL（部署時用）優先，沒有就用 request host 動態產生
  const base = process.env.API_URL || `${req.protocol}://${req.headers.host}`;
  return base;
}

module.exports = async (req, res) => {
  // 1) 解析 Content-Type
  let type;
  try {
    ({ type } = contentType.parse(req));
  } catch (err) {
    logger.warn({ err }, 'Invalid Content-Type header');
    return res.status(400).json(createErrorResponse(400, 'invalid Content-Type'));
  }

  // 2) 不支援的類型 → 415
  if (!Fragment.isSupportedType(type)) {
    logger.warn({ type }, 'Unsupported Content-Type');
    return res.status(415).json(createErrorResponse(415, 'unsupported media type'));
  }

  // 3) raw body 必須是 Buffer
  if (!Buffer.isBuffer(req.body)) {
    logger.warn({ type }, 'Request body not parsed as Buffer');
    return res.status(400).json(createErrorResponse(400, 'invalid body'));
  }

  // 4) 建 fragment + 存 metadata + 存 data
  const ownerId = getOwnerId(req);
  if (!ownerId) {
    logger.error('Missing ownerId on request');
    return res.status(500).json(createErrorResponse(500, 'server error'));
  }

  const fragment = new Fragment({
    ownerId,
    type: req.get('content-type'), // 保留 charset 等資訊
    size: 0,
  });

  await fragment.save();
  await fragment.setData(req.body);

  // 5) Location header（完整 URL）
  const base = getBaseUrl(req);
  const location = new URL(`/v1/fragments/${fragment.id}`, base).toString();
  res.setHeader('Location', location);

  logger.info({ id: fragment.id, ownerId, type: fragment.type }, 'Fragment created');

  // 6) 回應 JSON（依你們 response.js 規格）
  return res.status(201).json(
    createSuccessResponse({
      fragment: {
        id: fragment.id,
        ownerId: fragment.ownerId,
        created: fragment.created,
        updated: fragment.updated,
        type: fragment.type,
        size: fragment.size,
      },
    })
  );
};

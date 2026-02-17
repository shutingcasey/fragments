const express = require('express');
const contentType = require('content-type');
const { Fragment } = require('../../model/fragment'); 

const router = express.Router();

// Support sending various Content-Types on the body up to 5M in size
const rawBody = () =>
  express.raw({
    inflate: true,
    limit: '5mb',
    type: (req) => {
      try {
        const { type } = contentType.parse(req);
        return Fragment.isSupportedType(type);
      } catch {
        return false;
      }
    },
  });

// POST /fragments
router.post('/fragments', rawBody(), require('./post')); 

module.exports = router;

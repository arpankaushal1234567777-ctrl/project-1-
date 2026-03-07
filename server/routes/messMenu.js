const express = require('express');
const { getMessMenu } = require('../controllers/messMenuController');

const router = express.Router();

router.get('/', getMessMenu);

module.exports = router;

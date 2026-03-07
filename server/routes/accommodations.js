const express = require('express');
const { getAccommodation } = require('../controllers/accommodationsController');

const router = express.Router();

router.get('/:rollno', getAccommodation);

module.exports = router;

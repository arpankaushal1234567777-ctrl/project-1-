const express = require('express');
const { getComplaints, createComplaint } = require('../controllers/complaintsController');

const router = express.Router();

router.get('/', getComplaints);
router.post('/', createComplaint);

module.exports = router;

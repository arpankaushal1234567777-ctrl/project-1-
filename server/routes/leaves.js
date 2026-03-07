const express = require('express');
const { getLeaves, createLeave } = require('../controllers/leavesController');

const router = express.Router();

router.get('/', getLeaves);
router.post('/', createLeave);

module.exports = router;

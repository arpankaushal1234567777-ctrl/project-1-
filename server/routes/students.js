const express = require('express');
const { getStudents } = require('../controllers/studentsController');

const router = express.Router();

router.get('/', getStudents);

module.exports = router;

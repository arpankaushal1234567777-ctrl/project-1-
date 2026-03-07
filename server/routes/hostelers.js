const express = require('express');
const {
  getHostelers,
  createHosteler,
  getHosteler,
  addLostItem,
  addFoundItem,
  getLostItems,
  getFoundItems
} = require('../controllers/hostelersController');

const router = express.Router();

router.get('/', getHostelers);
router.post('/', createHosteler);
router.get('/:rollno', getHosteler);
router.get('/:rollno/lost-items', getLostItems);
router.get('/:rollno/found-items', getFoundItems);
router.post('/:rollno/lost-items', addLostItem);
router.post('/:rollno/found-items', addFoundItem);

module.exports = router;

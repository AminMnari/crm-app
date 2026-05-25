const express = require('express');
const { protect, isAdmin } = require('../middleware/authMiddleware');
const {
  getClients,
  createClient,
  updateClient,
  deleteClient,
  upload // <-- import upload middleware from controller
} = require('../controllers/clientController');

const router = express.Router();

router.route('/')
  .get(protect, getClients)
  .post(protect, upload.single('photo'), createClient);

router.route('/:id')
  .patch(protect, upload.single('photo'), updateClient)
  .delete(protect, deleteClient);

router.get('/:id/photo', async (req, res) => {
  const Client = require('../models/Client');
  const client = await Client.findById(req.params.id);
  if (client && client.photo && client.photoType) {
    const buffer = Buffer.from(client.photo, 'hex');
    const base64 = buffer.toString('base64');
    const dataUrl = `data:${client.photoType};base64,${base64}`;
    res.json({ dataUrl });
  } else {
    res.status(404).send('No image');
  }
});

module.exports = router;

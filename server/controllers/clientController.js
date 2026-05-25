import Client from '../models/Client.js';
import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

// Multer setup for local uploads
const storage = multer.memoryStorage();
export const upload = multer({ storage });

export const getClients = async (req, res) => {
  try {
    let query = {};
    let clients = [];
    if (req.user.role !== 'admin') {
      query.owner = req.user.id;
      // Find client IDs from tasks assigned to the user
      const taskClients = await (await import('../models/Task.js')).default.find({ owner: req.user.id, deleted: false }).distinct('client');
      // Find clients where user is owner or has a task
      clients = await (await import('../models/Client.js')).default.find({
        $or: [
          { owner: req.user.id },
          { _id: { $in: taskClients } }
        ],
        ...(req.query.status ? { status: req.query.status } : {}),
        ...(req.query.tags ? { tags: { $all: req.query.tags.split(',').map(tag => tag.trim()) } } : {})
      });
    } else {
      if (req.query.status) {
        query.status = req.query.status;
      }
      if (req.query.tags) {
        const tagsArray = req.query.tags.split(',').map(tag => tag.trim());
        query.tags = { $all: tagsArray };
      }
      clients = await Client.find(query);
    }
    res.json(clients);
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const createClient = async (req, res) => {
  console.log('createClient called');
  try {
    console.log('createClient req.body:', req.body);
    console.log('createClient req.file:', req.file);
    const { name, company, email, phone, status, owner, tags, notes } = req.body;
    const address = req.body.address || {};
    let photoHex, photoType;
    if (req.file) {
      photoHex = req.file.buffer.toString('hex'); // Save as base16 hex string
      photoType = req.file.mimetype;
    }
    const client = new Client({
      name,
      company,
      email,
      phone,
      status,
      tags: Array.isArray(tags) ? tags : [],
      owner: req.user.role === 'admin' && owner ? owner : req.user.id,
      address: {
        street: address.street || req.body.street || '',
        city: address.city || req.body.city || '',
        country: address.country || req.body.country || ''
      },
      notes: notes || '',
      photo: photoHex,
      photoType: photoType
    });
    await client.save();
    res.status(201).json(client);
  } catch (error) {
    console.error('Create client error:');
    console.error('toString:', error.toString());
    console.error('message:', error.message);
    console.error('stack:', error.stack);
    console.error('full error:', error);
    for (const key in error) {
      if (Object.prototype.hasOwnProperty.call(error, key)) {
        console.error(`error[${key}]:`, error[key]);
      }
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateClient = async (req, res) => {
  try {
    console.log('updateClient req.body:', req.body);
    console.log('updateClient req.file:', req.file);
    let client;
    if (req.user.role === 'admin') {
      client = await Client.findById(req.params.id);
    } else {
      client = await Client.findOne({ _id: req.params.id, owner: req.user.id });
    }
    if (!client) return res.status(404).json({ message: 'Client not found' });
    // Only update fields that are present in req.body
    const updatableFields = ['name', 'company', 'email', 'phone', 'status', 'tags', 'notes'];
    updatableFields.forEach(field => {
      if (req.body[field] !== undefined) {
        client[field] = req.body[field];
      }
    });
    // Address fields
    if (req.body.address || req.body.street || req.body.city || req.body.country) {
      client.address = {
        street: req.body.address?.street || req.body.street || '',
        city: req.body.address?.city || req.body.city || '',
        country: req.body.address?.country || req.body.country || ''
      };
    }
    // Photo
    if (req.file) {
      client.photo = req.file.buffer.toString('hex'); // Save as base16 hex string
      client.photoType = req.file.mimetype;
    }
    await client.save();
    res.json(client);
  } catch (error) {
    console.error('Update client error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteClient = async (req, res) => {
  try {
    let client;
    if (req.user.role === 'admin') {
      client = await Client.findByIdAndDelete(req.params.id);
    } else {
      client = await Client.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    }
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json({ message: 'Client deleted' });
  } catch (error) {
    console.error('Delete client error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');

const app = express();
const PORT = 5000;

app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'OPTIONS'],
  credentials: true
}));

const upload = multer({ storage: multer.memoryStorage() });
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'Backend is running on port 5000' });
});

app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const form = new FormData();
    form.append('file', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    console.log('Forwarding image to Python AI microservice...');
    
    const aiResponse = await axios.post('http://127.0.0.1:8000/analyze', form, {
      headers: {
        ...form.getHeaders(),
      }
    });

    console.log('AI analysis complete. Sending to React.');
    res.json(aiResponse.data);
  } catch (error) {
    console.error('Error from AI Service:', error.message);
    res.status(500).json({
      error: 'Failed to process image with AI',
      details: error.response?.data || error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log('\nMedVision AI Backend Server');
  console.log(`Express running on http://localhost:${PORT}`);
  console.log('Connected to AI Service at http://127.0.0.1:8000');
  console.log('CORS enabled for: http://localhost:5173\n');
});
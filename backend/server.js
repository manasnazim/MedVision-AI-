const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = 5000;

// Configure CORS to allow requests from the Vite frontend
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'OPTIONS'],
  credentials: true
}));

// Configure multer for in-memory file uploads
const upload = multer({ storage: multer.memoryStorage() });

// Parse JSON bodies
app.use(express.json());

// Mock analysis data - matches the frontend mockAnalysis structure
const mockAnalysis = {
  detections: [
    {
      label: 'Spiral Fracture',
      bodyPart: 'Distal Radius',
      confidence: 94,
      bbox: { x: 120, y: 180, width: 160, height: 200 }
    },
    {
      label: 'Hairline Fracture',
      bodyPart: 'Ulnar Styloid',
      confidence: 78,
      bbox: { x: 310, y: 220, width: 100, height: 120 }
    }
  ]
};

// Mock report data - matches the frontend mockReport structure
const mockReport = {
  english: {
    summary: 'Radiographic analysis reveals two fracture regions in the submitted upper extremity X-ray. The primary finding is a spiral fracture of the distal radius with 94% confidence. A secondary hairline fracture is noted at the ulnar styloid process.',
    findings: [
      'A spiral fracture pattern is identified in the distal radius region. The fracture line extends obliquely through the cortex, consistent with a rotational mechanism of injury. Confidence level: 94%. Immediate orthopedic consultation is recommended.',
      'A subtle hairline fracture is detected at the ulnar styloid process. This is a commonly associated injury with distal radius fractures. Confidence level: 78%. Clinical correlation is advised.'
    ],
    recommendation: 'Immediate immobilization with a short arm splint is recommended. Orthopedic referral within 24-48 hours for possible closed reduction and casting. Follow-up radiograph in 7-10 days to assess alignment and healing progress.'
  },
  urdu: {
    summary: 'ایکس رے تجزیے سے بازو کی ہڈی میں دو فریکچر کے علاقے سامنے آئے ہیں۔ بنیادی نتیجہ ریڈیئس کی ہڈی کے نچلے حصے میں اسپائرل فریکچر ہے جس کی درستگی 94% ہے۔ ایک ثانوی ہیئرلائن فریکچر النار اسٹائلائیڈ پر نوٹ کیا گیا ہے۔',
    findings: [
      'ریڈیئس کی ہڈی کے نچلے حصے میں اسپائرل فریکچر کی نشاندہی کی گئی ہے۔ فریکچر کی لکیر کارٹیکس سے ترچھی طور پر گزرتی ہے، جو گھومنے والی چوٹ کے طریقہ کار سے مطابقت رکھتی ہے۔ اعتماد کی سطح: 94%۔ فوری آرتھوپیڈک مشاورت کی سفارش کی جاتی ہے۔',
      'النار اسٹائلائیڈ پر ایک باریک ہیئرلائن فریکچر کا پتہ چلا ہے۔ یہ ریڈیئس فریکچر کے ساتھ عام طور پر وابستہ چوٹ ہے۔ اعتماد کی سطح: 78%۔ طبی ارتباط کی سفارش ہے۔'
    ],
    recommendation: 'فوری طور پر شارٹ آرم اسپلنٹ سے ہڈی کو ساکن کرنے کی سفارش کی جاتی ہے۔ 24-48 گھنٹوں کے اندر آرتھوپیڈک ریفرل کریں۔ صف بندی اور شفایابی کی پیشرفت کا جائزہ لینے کے لیے 7-10 دنوں میں فالو اپ ایکس رے کروائیں۔'
  }
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'Backend is running on port 5000' });
});

// Main analysis endpoint
app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    // Validate that an image was uploaded
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // Simulate AI processing delay (2 seconds)
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Return the mock analysis and report
    res.json({
      analysis: mockAnalysis,
      report: mockReport,
      message: 'Analysis complete'
    });
  } catch (error) {
    console.error('Error processing image:', error);
    res.status(500).json({ error: 'Failed to process image' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`\n🏥 MedVision AI Backend Server`);
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📍 API endpoint: POST http://localhost:${PORT}/api/analyze`);
  console.log(`🔗 CORS enabled for: http://localhost:5173\n`);
});

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const Minio = require('minio');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT,
  port: parseInt(process.env.MINIO_PORT) || 9000,
  useSSL: false,
  accessKey: process.env.MINIO_ROOT_USER,
  secretKey: process.env.MINIO_ROOT_PASSWORD,
});

const BUCKET = process.env.MINIO_BUCKET || 'uploads';

// Initialize Bucket
const initMinio = async () => {
  let retries = 5;
  while (retries > 0) {
    try {
      const exists = await minioClient.bucketExists(BUCKET);
      if (!exists) {
        await minioClient.makeBucket(BUCKET, 'us-east-1');
        console.log(`Bucket ${BUCKET} created`);
      } else {
        console.log(`Bucket ${BUCKET} exists`);
      }
      break;
    } catch (err) {
      console.error('Retrying MinIO connection...', err.message);
      retries -= 1;
      await new Promise(res => setTimeout(res, 5000));
    }
  }
};

initMinio();

const upload = multer({ storage: multer.memoryStorage() });

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.post('/api/upload-file', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'file is required' });
  
  const fileName = `${Date.now()}-${req.file.originalname}`;
  try {
    await minioClient.putObject(BUCKET, fileName, req.file.buffer, req.file.size);
    res.status(201).json({
      message: 'File uploaded successfully',
      filePath: fileName
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/get-file', async (req, res) => {
  const { fileName } = req.query;
  if (!fileName) return res.status(400).json({ error: 'fileName is required' });
  
  try {
    const dataStream = await minioClient.getObject(BUCKET, fileName);
    dataStream.pipe(res);
  } catch (err) {
    res.status(404).json({ error: 'File not found' });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`File Service running on port ${PORT}`);
});

const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const queries = require('../models/queries');

const uploadOggPack = async (req, res) => {
  try {
    const { title, description, metadata } = req.body;
    const userId = req.userId;

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const oggPackId = uuidv4();
    const inputFile = req.file.path;
    const outputDir = path.join(__dirname, '..', 'uploads', 'ogg');
    const oggFile = path.join(outputDir, `${oggPackId}.ogg`);
    
    console.log(`🎵 Converting ${req.file.originalname} to OGG...`);

    // Convert to OGG using FFmpeg
    try {
      const ffmpegCommand = `ffmpeg -y -i "${inputFile}" -c:a libopus -b:a 128k "${oggFile}"`;
      await execAsync(ffmpegCommand);
      console.log('✅ FFmpeg conversion completed');
    } catch (ffmpegError) {
      console.error('❌ FFmpeg conversion failed:', ffmpegError);
      return res.status(500).json({ error: 'Audio conversion failed' });
    }

    // Create .oggpack (zip file)
    const oggPackDir = path.join(__dirname, '..', 'uploads', 'oggpack');
    const oggPackFile = path.join(oggPackDir, `${oggPackId}.oggpack`);
    
    // Create metadata file
    const metadataObj = {
      title,
      description: description || '',
      metadata: metadata ? JSON.parse(metadata) : {},
      created_at: new Date().toISOString()
    };
    
    const metadataFile = path.join(__dirname, '..', 'uploads', 'oggpack', `${oggPackId}-metadata.json`);
    fs.writeFileSync(metadataFile, JSON.stringify(metadataObj, null, 2));

    // Create zip (oggpack)
    try {
      const zipCommand = `cd "${path.dirname(oggFile)}" && zip -j "${oggPackFile}" "${oggFile}" "${metadataFile}"`;
      await execAsync(zipCommand);
      console.log('✅ OggPack created');
    } catch (zipError) {
      console.error('❌ Zip creation failed:', zipError);
      // Continue without failing - the OGG file still exists
    }

    // Handle cover image
    let coverPath = null;
    if (req.files && req.files.cover) {
      const coverFile = req.files.cover[0];
      const coverExt = path.extname(coverFile.originalname);
      coverPath = `uploads/covers/${oggPackId}${coverExt}`;
      const coverFullPath = path.join(__dirname, '..', coverPath);
      fs.copyFileSync(coverFile.path, coverFullPath);
    }

    // Save to database
    const filePath = `uploads/ogg/${oggPackId}.ogg`;
    queries.createOggPack.run(
      oggPackId,
      userId,
      title,
      description || '',
      filePath,
      coverPath,
      JSON.stringify(metadataObj)
    );

    // Clean up temporary files
    try {
      fs.unlinkSync(inputFile);
      fs.unlinkSync(metadataFile);
      if (req.files && req.files.cover) {
        fs.unlinkSync(req.files.cover[0].path);
      }
    } catch (cleanupError) {
      console.warn('⚠️ Cleanup warning:', cleanupError.message);
    }

    res.status(201).json({
      oggpack: {
        id: oggPackId,
        title,
        description,
        file_path: filePath,
        cover_path: coverPath,
        metadata: metadataObj
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
};

module.exports = { uploadOggPack };
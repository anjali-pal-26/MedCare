// client/src/services/imageAnalysis.js
// Uses TensorFlow.js + MobileNet to analyse uploaded images client-side
// No server needed for basic image classification

let model = null;
let modelLoading = false;

/**
 * Load MobileNet model (cached after first load)
 */
async function loadModel() {
  if (model) return model;
  if (modelLoading) {
    // Wait for existing load
    await new Promise(r => setTimeout(r, 500));
    return model;
  }
  modelLoading = true;
  try {
    const mobilenet = await import('@tensorflow-models/mobilenet');
    await import('@tensorflow/tfjs');
    model = await mobilenet.load();
    console.log('✅ TensorFlow MobileNet loaded');
    modelLoading = false;
    return model;
  } catch (err) {
    modelLoading = false;
    console.error('TF model load failed:', err);
    return null;
  }
}

/**
 * Analyse an image File/Blob using MobileNet
 * Returns: { labels: string[], confidence: number, medicalNote: string }
 */
export async function analyseImageTF(file) {
  try {
    const net = await loadModel();
    if (!net) return fallbackAnalysis(file);

    // Create an img element from file
    const url = URL.createObjectURL(file);
    const img  = document.createElement('img');
    img.crossOrigin = 'anonymous';

    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
      img.src = url;
    });

    const predictions = await net.classify(img, 5);
    URL.revokeObjectURL(url);

    const labels = predictions.map(p => `${p.className} (${(p.probability * 100).toFixed(1)}%)`);
    const topLabel = predictions[0]?.className?.toLowerCase() || '';
    const confidence = predictions[0]?.probability || 0;

    // Map TF labels to medical context
    const medicalNote = getMedicalNote(topLabel, confidence, file.name);

    return { labels, confidence, medicalNote, success: true };
  } catch (err) {
    console.error('TF analysis error:', err);
    return fallbackAnalysis(file);
  }
}

/**
 * Convert image file to base64 for sending to Claude API
 */
export async function fileToBase64(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload  = () => res(reader.result.split(',')[1]);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
}

/**
 * Shrink a photo (max 1568px, JPEG) so it uploads fast and stays under the
 * server's size limit. Returns { base64, mediaType }.
 */
export async function resizeImageToBase64(file, maxSide = 1568, quality = 0.85) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => {
      const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { base64: canvas.toDataURL('image/jpeg', quality).split(',')[1], mediaType: 'image/jpeg' };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Map MobileNet labels to medical context hints
 */
function getMedicalNote(label, confidence, filename) {
  const fn = filename.toLowerCase();

  // Prescription / document detection
  if (fn.includes('prescription') || fn.includes('rx') || fn.includes('medicine'))
    return '📄 This looks like a prescription or medicine document. Sending to AI for text extraction...';

  if (fn.includes('report') || fn.includes('lab') || fn.includes('test'))
    return '🧪 This appears to be a lab report. Sending to AI for value extraction...';

  // Skin conditions
  if (label.includes('rash') || label.includes('skin') || label.includes('lesion'))
    return '🧴 Skin anomaly detected. Please consult a dermatologist for proper diagnosis.';

  if (label.includes('bandage') || label.includes('wound'))
    return '🩹 Wound/bandage detected. Keep the area clean and dry. See a doctor if there are signs of infection.';

  if (confidence > 0.6)
    return `🤖 AI detected: ${label}. Confidence: ${(confidence * 100).toFixed(0)}%. Sending full image to doctor AI for medical analysis...`;

  return '📷 Image received. Sending to AI assistant for detailed medical analysis...';
}

function fallbackAnalysis(file) {
  const fn = file.name.toLowerCase();
  let medicalNote = '📷 Image uploaded and ready for AI analysis.';

  if (fn.includes('prescription') || fn.includes('rx'))
    medicalNote = '📄 Prescription detected — AI will extract medicine names and dosages.';
  else if (fn.includes('report') || fn.includes('lab'))
    medicalNote = '🧪 Lab report detected — AI will extract test values and flag abnormals.';
  else if (fn.includes('xray') || fn.includes('mri') || fn.includes('scan'))
    medicalNote = '🩻 Medical scan detected — please share with a radiologist for accurate reading.';

  return { labels: [], confidence: 0, medicalNote, success: false };
}

export { loadModel };

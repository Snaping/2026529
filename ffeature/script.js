const emotionConfig = {
    happy: { name: '快乐', icon: '😊' },
    sad: { name: '悲伤', icon: '😢' },
    angry: { name: '愤怒', icon: '😠' },
    fearful: { name: '恐惧', icon: '😱' },
    surprised: { name: '惊讶', icon: '😮' },
    disgusted: { name: '厌恶', icon: '🤢' },
    neutral: { name: '中性', icon: '😐' }
};

const emotionAdjustments = {
    happy: 1.0,
    sad: 1.1,
    angry: 1.2,
    fearful: 1.2,
    surprised: 1.5,
    disgusted: 1.3,
    neutral: 0.8
};

const SMOOTHING_FRAMES = 8;
const emotionHistory = [];

let modelsLoaded = false;
let cameraActive = false;
let videoStream = null;
let animationId = null;
let useSSDDetector = true;
let minConfidence = 0.25;

const uploadArea = document.getElementById('uploadArea');
const imageInput = document.getElementById('imageInput');
const previewImage = document.getElementById('previewImage');
const video = document.getElementById('video');
const overlay = document.getElementById('overlay');
const placeholder = document.getElementById('placeholder');
const cameraBtn = document.getElementById('cameraBtn');
const resultSection = document.getElementById('resultSection');

async function loadModels() {
    showLoading('正在加载高精度AI模型...');
    try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
        
        await Promise.all([
            faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
            faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)
        ]);
        
        modelsLoaded = true;
        hideLoading();
        console.log('所有高精度模型加载完成');
        addAccuracyControl();
    } catch (error) {
        console.error('模型加载失败:', error);
        hideLoading();
        alert('模型加载失败，请刷新页面重试');
    }
}

function addAccuracyControl() {
    const controlDiv = document.createElement('div');
    controlDiv.className = 'accuracy-control';
    controlDiv.innerHTML = `
        <h3>⚙️ 识别精度设置</h3>
        <div class="control-item">
            <label>
                <input type="checkbox" id="ssdToggle" checked> 
                使用高精度检测器 (SSD)
            </label>
        </div>
        <div class="control-item">
            <label>最小置信度: <span id="confidenceValue">0.25</span></label>
            <input type="range" id="confidenceSlider" min="0.1" max="0.5" step="0.05" value="0.25" style="width: 150px">
        </div>
        <div class="control-item">
            <label>平滑帧数: <span id="smoothValue">8</span></label>
            <input type="range" id="smoothSlider" min="1" max="20" step="1" value="8" style="width: 150px">
        </div>
        <div class="control-item">
            <label>表情增强: <span id="boostValue">1.5</span></label>
            <input type="range" id="boostSlider" min="1.0" max="2.5" step="0.1" value="1.5" style="width: 150px">
            <span class="hint">提高惊讶等表情的识别权重</span>
        </div>
    `;
    controlDiv.style.cssText = `
        background: white;
        border-radius: 15px;
        padding: 20px;
        margin-bottom: 20px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    `;
    
    const header = document.querySelector('.header');
    header.parentNode.insertBefore(controlDiv, header.nextSibling);
    
    document.querySelectorAll('.control-item').forEach(item => {
        item.style.cssText = 'margin: 10px 0; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;';
    });
    controlDiv.querySelector('h3').style.cssText = 'color: #667eea; margin-bottom: 15px; font-size: 1.1rem;';
    controlDiv.querySelectorAll('label').forEach(l => l.style.color = '#555');
    controlDiv.querySelectorAll('.hint').forEach(h => h.style.cssText = 'font-size: 0.8rem; color: #999;');
    
    document.getElementById('ssdToggle').addEventListener('change', (e) => {
        useSSDDetector = e.target.checked;
        emotionHistory.length = 0;
    });
    
    document.getElementById('confidenceSlider').addEventListener('input', (e) => {
        minConfidence = parseFloat(e.target.value);
        document.getElementById('confidenceValue').textContent = minConfidence.toFixed(2);
    });
    
    document.getElementById('smoothSlider').addEventListener('input', (e) => {
        const frames = parseInt(e.target.value);
        window.SMOOTHING_FRAMES = frames;
        document.getElementById('smoothValue').textContent = frames;
        emotionHistory.length = 0;
    });
    
    document.getElementById('boostSlider').addEventListener('input', (e) => {
        const boost = parseFloat(e.target.value);
        emotionAdjustments.surprised = boost;
        emotionAdjustments.fearful = boost * 0.8;
        document.getElementById('boostValue').textContent = boost.toFixed(1);
        emotionHistory.length = 0;
    });
}

function showLoading(text) {
    const loading = document.createElement('div');
    loading.className = 'model-loading';
    loading.id = 'modelLoading';
    loading.innerHTML = `
        <div class="loading"></div>
        <p>${text}</p>
    `;
    document.body.appendChild(loading);
}

function hideLoading() {
    const loading = document.getElementById('modelLoading');
    if (loading) loading.remove();
}

function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const emojis = ['😊', '😢', '😠', '😱', '😮', '🤢', '💖', '✨', '🌟'];
    
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (15 + Math.random() * 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

function getFaceDetectorOptions() {
    if (useSSDDetector) {
        return new faceapi.SsdMobilenetv1Options({ minConfidence: minConfidence });
    }
    return new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: minConfidence });
}

uploadArea.addEventListener('click', () => imageInput.click());

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        handleImage(files[0]);
    }
});

imageInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleImage(e.target.files[0]);
    }
});

function handleImage(file) {
    if (cameraActive) {
        stopCamera();
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImage.src = e.target.result;
        previewImage.style.display = 'block';
        video.style.display = 'none';
        placeholder.style.display = 'none';
        
        previewImage.onload = () => {
            emotionHistory.length = 0;
            if (modelsLoaded) {
                detectEmotions(previewImage);
            } else {
                loadModels().then(() => detectEmotions(previewImage));
            }
        };
    };
    reader.readAsDataURL(file);
}

cameraBtn.addEventListener('click', () => {
    if (cameraActive) {
        stopCamera();
    } else {
        startCamera();
    }
});

async function startCamera() {
    try {
        cameraBtn.innerHTML = '<span class="loading"></span> 启动中...';
        
        if (!modelsLoaded) {
            await loadModels();
        }
        
        videoStream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 640, height: 480, facingMode: 'user' } 
        });
        
        video.srcObject = videoStream;
        video.style.display = 'block';
        previewImage.style.display = 'none';
        placeholder.style.display = 'none';
        
        cameraActive = true;
        cameraBtn.textContent = '🔴 关闭摄像头';
        cameraBtn.classList.add('active');
        emotionHistory.length = 0;
        
        video.addEventListener('play', () => {
            const displaySize = { width: video.videoWidth, height: video.videoHeight };
            faceapi.matchDimensions(overlay, displaySize);
            
            detectEmotionsInVideo();
        });
        
    } catch (error) {
        console.error('摄像头启动失败:', error);
        cameraBtn.textContent = '📹 开启摄像头实时识别';
        alert('无法访问摄像头，请检查权限设置');
    }
}

function stopCamera() {
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    cameraActive = false;
    video.style.display = 'none';
    cameraBtn.textContent = '📹 开启摄像头实时识别';
    cameraBtn.classList.remove('active');
    emotionHistory.length = 0;
    
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);
}

function analyzeFacialGeometry(landmarks) {
    const points = landmarks.getPositions();
    
    const leftEyeTop = points[38];
    const leftEyeBottom = points[40];
    const rightEyeTop = points[44];
    const rightEyeBottom = points[46];
    
    const leftEyeHeight = Math.abs(leftEyeTop.y - leftEyeBottom.y);
    const rightEyeHeight = Math.abs(rightEyeTop.y - rightEyeBottom.y);
    const avgEyeHeight = (leftEyeHeight + rightEyeHeight) / 2;
    
    const topLip = points[50];
    const bottomLip = points[57];
    const mouthHeight = Math.abs(topLip.y - bottomLip.y);
    
    const leftMouth = points[48];
    const rightMouth = points[54];
    const mouthWidth = Math.abs(leftMouth.x - rightMouth.x);
    
    const leftEyebrow = points[19];
    const rightEyebrow = points[24];
    const eyeLevel = (leftEyeTop.y + rightEyeTop.y) / 2;
    const eyebrowHeight = eyeLevel - ((leftEyebrow.y + rightEyebrow.y) / 2);
    
    const noseTip = points[30];
    const noseBridge = points[27];
    const faceHeight = Math.abs(points[8].y - points[27].y);
    
    return {
        eyeOpenness: avgEyeHeight / faceHeight,
        mouthOpenness: mouthHeight / faceHeight,
        mouthWidthRatio: mouthWidth / faceHeight,
        eyebrowRaise: eyebrowHeight / faceHeight,
        noseTipY: noseTip.y
    };
}

function adjustExpressionsWithGeometry(expressions, landmarks) {
    if (!landmarks) return expressions;
    
    const geo = analyzeFacialGeometry(landmarks);
    const adjusted = { ...expressions };
    
    console.log('面部几何特征:', geo);
    
    if (geo.mouthOpenness > 0.08 && geo.eyeOpenness > 0.03 && geo.eyebrowRaise > 0.02) {
        adjusted.surprised = (adjusted.surprised || 0) * 2.5;
        adjusted.happy = (adjusted.happy || 0) * 0.3;
        adjusted.fearful = (adjusted.fearful || 0) * 1.5;
        console.log('检测到张嘴+睁眼+挑眉，增强惊讶识别');
    }
    
    if (geo.mouthWidthRatio > 0.35 && geo.mouthOpenness > 0.03) {
        adjusted.happy = (adjusted.happy || 0) * 1.5;
    }
    
    if (geo.eyebrowRaise < -0.01 && geo.mouthOpenness < 0.02) {
        adjusted.angry = (adjusted.angry || 0) * 1.8;
    }
    
    if (geo.eyeOpenness < 0.015 && geo.mouthOpenness < 0.02) {
        adjusted.sad = (adjusted.sad || 0) * 1.5;
    }
    
    return adjusted;
}

function smoothExpressions(expressions) {
    emotionHistory.push(expressions);
    
    const maxFrames = window.SMOOTHING_FRAMES || SMOOTHING_FRAMES;
    while (emotionHistory.length > maxFrames) {
        emotionHistory.shift();
    }
    
    if (emotionHistory.length < 3) {
        return expressions;
    }
    
    const smoothed = {};
    const emotions = ['happy', 'sad', 'angry', 'fearful', 'surprised', 'disgusted', 'neutral'];
    
    emotions.forEach(emotion => {
        let sum = 0;
        let weightSum = 0;
        
        emotionHistory.forEach((hist, idx) => {
            const weight = (idx + 1) / emotionHistory.length;
            const value = hist[emotion] || 0;
            const adjustedValue = value * (emotionAdjustments[emotion] || 1.0);
            sum += adjustedValue * weight;
            weightSum += weight;
        });
        
        smoothed[emotion] = sum / weightSum;
    });
    
    return smoothed;
}

async function detectEmotionsInVideo() {
    if (!cameraActive) return;
    
    const displaySize = { width: video.videoWidth, height: video.videoHeight };
    faceapi.matchDimensions(overlay, displaySize);
    
    const startTime = performance.now();
    
    try {
        const detections = await faceapi
            .detectAllFaces(video, getFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions();
        
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        
        const ctx = overlay.getContext('2d');
        ctx.clearRect(0, 0, overlay.width, overlay.height);
        
        faceapi.draw.drawDetections(overlay, resizedDetections);
        faceapi.draw.drawFaceLandmarks(overlay, resizedDetections);
        
        if (detections.length > 0) {
            let expressions = detections[0].expressions;
            const landmarks = detections[0].landmarks;
            
            expressions = adjustExpressionsWithGeometry(expressions, landmarks);
            expressions = smoothExpressions(expressions);
            
            const total = Object.values(expressions).reduce((a, b) => a + b, 0);
            if (total > 0) {
                Object.keys(expressions).forEach(key => {
                    expressions[key] = expressions[key] / total;
                });
            }
            
            updateEmotionDisplay(expressions);
            updateResultSection(expressions, detections.length, performance.now() - startTime);
            resultSection.style.display = 'block';
        }
    } catch (error) {
        console.error('检测错误:', error);
    }
    
    animationId = requestAnimationFrame(detectEmotionsInVideo);
}

async function detectEmotions(imageElement) {
    showLoading('正在高精度分析表情...');
    
    const startTime = performance.now();
    
    try {
        const displaySize = { 
            width: imageElement.clientWidth, 
            height: imageElement.clientHeight 
        };
        faceapi.matchDimensions(overlay, displaySize);
        
        const detections = await faceapi
            .detectAllFaces(imageElement, getFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions();
        
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        
        const ctx = overlay.getContext('2d');
        ctx.clearRect(0, 0, overlay.width, overlay.height);
        
        faceapi.draw.drawDetections(overlay, resizedDetections);
        faceapi.draw.drawFaceLandmarks(overlay, resizedDetections);
        
        if (detections.length > 0) {
            let expressions = detections[0].expressions;
            const landmarks = detections[0].landmarks;
            
            expressions = adjustExpressionsWithGeometry(expressions, landmarks);
            
            Object.keys(expressions).forEach(key => {
                expressions[key] = expressions[key] * (emotionAdjustments[key] || 1.0);
            });
            
            const total = Object.values(expressions).reduce((a, b) => a + b, 0);
            if (total > 0) {
                Object.keys(expressions).forEach(key => {
                    expressions[key] = expressions[key] / total;
                });
            }
            
            updateEmotionDisplay(expressions);
            updateResultSection(expressions, detections.length, performance.now() - startTime);
            resultSection.style.display = 'block';
        } else {
            alert('未检测到人脸，请上传包含清晰人脸的图片');
        }
    } catch (error) {
        console.error('表情检测失败:', error);
        alert('检测失败，请重试');
    }
    
    hideLoading();
}

function updateEmotionDisplay(expressions) {
    const emotions = ['happy', 'sad', 'angry', 'fearful', 'surprised', 'disgusted'];
    
    emotions.forEach(emotion => {
        const value = expressions[emotion] || 0;
        const percent = Math.round(value * 100);
        
        const fillBar = document.querySelector(`.${emotion}-fill`);
        const percentText = document.querySelector(`.${emotion}-text`);
        const card = document.querySelector(`[data-emotion="${emotion}"]`);
        
        if (fillBar) fillBar.style.width = percent + '%';
        if (percentText) percentText.textContent = percent + '%';
        if (card) card.classList.remove('active');
    });
    
    const dominantEmotion = getDominantEmotion(expressions);
    const dominantCard = document.querySelector(`[data-emotion="${dominantEmotion}"]`);
    if (dominantCard) dominantCard.classList.add('active');
}

function getDominantEmotion(expressions) {
    const emotions = ['happy', 'sad', 'angry', 'fearful', 'surprised', 'disgusted'];
    let maxEmotion = 'neutral';
    let maxValue = 0.15;
    
    emotions.forEach(emotion => {
        const value = expressions[emotion] || 0;
        if (value > maxValue) {
            maxValue = value;
            maxEmotion = emotion;
        }
    });
    
    return maxEmotion;
}

function updateResultSection(expressions, faceCount, processTime) {
    const dominantEmotion = getDominantEmotion(expressions);
    const config = emotionConfig[dominantEmotion] || emotionConfig.neutral;
    const confidence = Math.round((expressions[dominantEmotion] || 0) * 100);
    
    document.getElementById('dominantIcon').textContent = config.icon;
    document.getElementById('dominantName').textContent = config.name;
    document.getElementById('dominantConfidence').textContent = `置信度: ${confidence}%`;
    document.getElementById('faceCount').textContent = faceCount;
    document.getElementById('processTime').textContent = Math.round(processTime);
}

document.querySelectorAll('.emotion-card').forEach(card => {
    card.addEventListener('click', () => {
        const emotion = card.dataset.emotion;
        const config = emotionConfig[emotion];
        
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
            card.style.transform = '';
        }, 150);
        
        createEmojiBurst(card, config.icon);
    });
});

function createEmojiBurst(element, emoji) {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    for (let i = 0; i < 8; i++) {
        const burst = document.createElement('div');
        burst.textContent = emoji;
        burst.style.position = 'fixed';
        burst.style.left = centerX + 'px';
        burst.style.top = centerY + 'px';
        burst.style.fontSize = '1.5rem';
        burst.style.pointerEvents = 'none';
        burst.style.zIndex = '1000';
        burst.style.transition = 'all 0.8s ease-out';
        document.body.appendChild(burst);
        
        const angle = (i / 8) * Math.PI * 2;
        const distance = 80 + Math.random() * 40;
        const endX = centerX + Math.cos(angle) * distance;
        const endY = centerY + Math.sin(angle) * distance;
        
        requestAnimationFrame(() => {
            burst.style.left = endX + 'px';
            burst.style.top = endY + 'px';
            burst.style.opacity = '0';
            burst.style.transform = 'scale(0.5)';
        });
        
        setTimeout(() => burst.remove(), 800);
    }
}

function init() {
    window.SMOOTHING_FRAMES = SMOOTHING_FRAMES;
    createParticles();
    loadModels();
}

document.addEventListener('DOMContentLoaded', init);

// Model configuration
const MODEL_URL = "./model/";
let model, webcam, maxPredictions;
let currentLanguage = 'en';

// DOM elements
const webcamBtn = document.getElementById('webcam-btn');
const uploadBtn = document.getElementById('upload-btn');
const detectBtn = document.getElementById('detect-btn');
const fileInput = document.getElementById('file-input');
const webcamContainer = document.getElementById('webcam-container');
const imagePreview = document.getElementById('image-preview');
const labelContainer = document.getElementById('label-container');
const treatmentText = document.getElementById('treatment-text');
const medicineInfo = document.getElementById('medicine-info');
const preventionInfo = document.getElementById('prevention-info');
const languageSelect = document.getElementById('language-select');

// Disease database with translations
const diseaseDatabase = {
    "healthy": {
        "scientific_name": "Healthy Plant",
        "affected_plants": ["All"],
        "translations": {
            "en": {
                "treatment": "Your plant appears healthy. Continue regular care and monitoring.",
                "medicines": [],
                "prevention": "Maintain proper watering, sunlight, and nutrient levels."
            },
            "es": {
                "treatment": "Tu planta parece saludable. Continúa con el cuidado regular.",
                "medicines": [],
                "prevention": "Mantén un riego, luz solar y niveles de nutrientes adecuados."
            },
            "hi": {
                "treatment": "आपका पौधा स्वस्थ प्रतीत होता है। नियमित देखभाल जारी रखें।",
                "medicines": [],
                "prevention": "उचित पानी, धूप और पोषक तत्वों के स्तर को बनाए रखें।"
            },
            "np": {
                "treatment": "तपाईंको बिरुवा स्वस्थ देखिन्छ। नियमित हेरचाह जारी राख्नुहोस्।",
                "medicines": [],
                "prevention": "उचित पानी, सूर्यको प्रकाश र पोषण तहहरू कायम राख्नुहोस्।"
            },
            "bh": {
                "treatment": "रउआ के पौधा स्वस्थ लागत बा। नियमित देखभाल जारी राखीं।",
                "medicines": [],
                "prevention": "ठीक पानी, धूप आ पोषक तत्व के स्तर बनाए रखीं।"
            }
        }
    },
    "powdery_mildew": {
        "scientific_name": "Erysiphe spp.",
        "affected_plants": ["Cucumbers", "Squash", "Grapes", "Roses"],
        "translations": {
            "en": {
                "treatment": "Apply sulfur-based fungicides or potassium bicarbonate. Improve air circulation.",
                "medicines": [
                    {
                        "name": "Sulfur Spray",
                        "type": "Fungicide",
                        "dosage": "2-4 tbsp/gal water",
                        "frequency": "Every 7-10 days",
                        "instructions": "Spray early morning or late evening. Cover all leaf surfaces."
                    },
                    {
                        "name": "Potassium Bicarbonate",
                        "type": "Fungicide",
                        "dosage": "4 tsp/gal water",
                        "frequency": "Weekly",
                        "instructions": "Apply at first sign of disease. Reapply after rain."
                    }
                ],
                "prevention": "Plant resistant varieties. Space plants properly. Avoid overhead watering."
            },
            "es": {
                "treatment": "Aplicar fungicidas a base de azufre o bicarbonato de potasio. Mejorar la circulación del aire.",
                "medicines": [
                    {
                        "name": "Spray de Azufre",
                        "type": "Fungicida",
                        "dosage": "2-4 cucharadas/galón de agua",
                        "frequency": "Cada 7-10 días",
                        "instructions": "Rociar temprano en la mañana o al atardecer. Cubrir todas las superficies de las hojas."
                    }
                ],
                "prevention": "Plante variedades resistentes. Espacie las plantas adecuadamente. Evite el riego por aspersión."
            },
            "hi": {
                "treatment": "सल्फर-आधारित फफूंदनाशक या पोटेशियम बाइकार्बोनेट लगाएं। वायु संचार में सुधार करें।",
                "medicines": [
                    {
                        "name": "सल्फर स्प्रे",
                        "type": "फफूंदनाशक",
                        "dosage": "2-4 बड़े चम्मच/गैलन पानी",
                        "frequency": "हर 7-10 दिन",
                        "instructions": "सुबह जल्दी या शाम को स्प्रे करें। सभी पत्ती सतहों को ढकें।"
                    }
                ],
                "prevention": "प्रतिरोधी किस्में लगाएं। पौधों को ठीक से रखें। ऊपर से पानी देने से बचें।"
            },
            "np": {
                "treatment": "गन्धक-आधारित फंगिसाइड वा पोटासियम बाइकार्बोनेट लगाउनुहोस्। हावा संचार सुधार गर्नुहोस्।",
                "medicines": [
                    {
                        "name": "गन्धक स्प्रे",
                        "type": "फंगिसाइड",
                        "dosage": "2-4 टेबलस्पून/ग्यालन पानी",
                        "frequency": "हरेक 7-10 दिन",
                        "instructions": "बिहानै वा साँझ स्प्रे गर्नुहोस्। सबै पात सतह ढाक्नुहोस्।"
                    }
                ],
                "prevention": "प्रतिरोधी किसिमको बिरुवा रोप्नुहोस्। बिरुवाहरू उचित दूरीमा राख्नुहोस्। माथिबाट पानी दिनबाट जोगिनुहोस्।"
            },
            "bh": {
                "treatment": "गंधक-आधारित फफूंदीनाशक या पोटाश बाइकार्बोनेट लगावऽ। हवा के बहाव बेहतर करऽ।",
                "medicines": [
                    {
                        "name": "गंधक स्प्रे",
                        "type": "फफूंदीनाशक",
                        "dosage": "2-4 बड़का चम्मच/गैलन पानी",
                        "frequency": "हर 7-10 दिन",
                        "instructions": "सबेरे जल्दी या शाम के स्प्रे करऽ। सब पत्ता के सतह पर छिड़काव करऽ।"
                    }
                ],
                "prevention": "रोगरोधी किसिम के पौधा लगावऽ। पौधा के बीच उचित दूरी राखऽ। ऊपर से पानी देबे से बचऽ।"
            }
        }
    },
    "late_blight": {
        "scientific_name": "Phytophthora infestans",
        "affected_plants": ["Tomatoes", "Potatoes"],
        "translations": {
            "en": {
                "treatment": "Remove and destroy infected plants. Apply copper-based fungicides.",
                "medicines": [
                    {
                        "name": "Copper Fungicide",
                        "type": "Fungicide",
                        "dosage": "1-2 tbsp/gal water",
                        "frequency": "Every 7-10 days",
                        "instructions": "Spray all plant surfaces thoroughly. Apply in cool weather."
                    },
                    {
                        "name": "Chlorothalonil",
                        "type": "Fungicide",
                        "dosage": "1.5 tbsp/gal water",
                        "frequency": "Every 5-7 days",
                        "instructions": "Apply as protective spray before disease appears."
                    }
                ],
                "prevention": "Plant resistant varieties. Ensure good drainage. Rotate crops yearly."
            },
            "es": {
                "treatment": "Eliminar y destruir plantas infectadas. Aplicar fungicidas a base de cobre.",
                "medicines": [
                    {
                        "name": "Fungicida de Cobre",
                        "type": "Fungicida",
                        "dosage": "1-2 cucharadas/galón de agua",
                        "frequency": "Cada 7-10 días",
                        "instructions": "Rocíe todas las superficies de las plantas a fondo. Aplicar en clima fresco."
                    }
                ],
                "prevention": "Plante variedades resistentes. Asegure un buen drenaje. Rote los cultivos anualmente."
            }
            // Other languages would follow same pattern...
        }
    },
    "leaf_spot": {
        "scientific_name": "Various fungi/bacteria",
        "affected_plants": ["Many ornamental and vegetable plants"],
        "translations": {
            "en": {
                "treatment": "Remove affected leaves. Apply fungicide if severe.",
                "medicines": [
                    {
                        "name": "Chlorothalonil",
                        "type": "Fungicide",
                        "dosage": "1.5-3 tbsp/gal water",
                        "frequency": "Every 7-14 days",
                        "instructions": "Spray until runoff. Avoid application in hot weather."
                    },
                    {
                        "name": "Mancozeb",
                        "type": "Fungicide",
                        "dosage": "1-2 tbsp/gal water",
                        "frequency": "Every 7-10 days",
                        "instructions": "Apply as protective spray before rainy periods."
                    }
                ],
                "prevention": "Avoid overhead watering. Space plants for good air circulation."
            }
            // Other languages would follow same pattern...
        }
    },
    "root_rot": {
        "scientific_name": "Various pathogens",
        "affected_plants": ["Many potted and garden plants"],
        "translations": {
            "en": {
                "treatment": "Improve drainage. Remove affected roots. Apply fungicide to soil.",
                "medicines": [
                    {
                        "name": "Fosetyl-Al",
                        "type": "Systemic Fungicide",
                        "dosage": "As per product label",
                        "frequency": "Every 2-4 weeks",
                        "instructions": "Drench soil around plant base. Water lightly after application."
                    },
                    {
                        "name": "Propiconazole",
                        "type": "Systemic Fungicide",
                        "dosage": "4 oz/100 gal water",
                        "frequency": "Every 3-4 weeks",
                        "instructions": "Apply as soil drench. Don't use on stressed plants."
                    }
                ],
                "prevention": "Use well-draining soil. Avoid overwatering. Sterilize pots between uses."
            }
            // Other languages would follow same pattern...
        }
    },
    "rust": {
        "scientific_name": "Pucciniales spp.",
        "affected_plants": ["Roses", "Snapdragons", "Hollyhocks"],
        "translations": {
            "en": {
                "treatment": "Remove infected leaves. Apply fungicide containing myclobutanil or tebuconazole.",
                "medicines": [
                    {
                        "name": "Myclobutanil",
                        "type": "Fungicide",
                        "dosage": "1-2 tsp/gal water",
                        "frequency": "Every 7-14 days",
                        "instructions": "Spray all leaf surfaces. Do not apply when temperatures exceed 85°F."
                    },
                    {
                        "name": "Tebuconazole",
                        "type": "Systemic Fungicide",
                        "dosage": "As per product label",
                        "frequency": "Every 14-21 days",
                        "instructions": "Apply as foliar spray. Rotate with other fungicides."
                    }
                ],
                "prevention": "Plant resistant varieties. Water at base of plants. Improve air circulation."
            }
        }
    },
    "black_spot": {
        "scientific_name": "Diplocarpon rosae",
        "affected_plants": ["Roses"],
        "translations": {
            "en": {
                "treatment": "Remove infected leaves. Apply fungicides containing chlorothalonil or mancozeb.",
                "medicines": [
                    {
                        "name": "Chlorothalonil",
                        "type": "Fungicide",
                        "dosage": "1.5-3 tbsp/gal water",
                        "frequency": "Every 7-10 days",
                        "instructions": "Spray all leaf surfaces. Avoid application in hot weather."
                    },
                    {
                        "name": "Mancozeb",
                        "type": "Fungicide",
                        "dosage": "1-2 tbsp/gal water",
                        "frequency": "Every 7-10 days",
                        "instructions": "Apply as protective spray before rainy periods."
                    }
                ],
                "prevention": "Plant resistant varieties. Water at base of plants. Prune to improve air circulation."
            }
        }
    }
    // More diseases can be added here...
};

// Medicine database for guessing
const medicineDatabase = {
    "powdery_mildew": {
        "medicines": [
            {
                "name": "Sulfur Spray",
                "type": "Fungicide",
                "dosage": "2-4 tbsp/gal water",
                "frequency": "Every 7-10 days",
                "instructions": "Spray early morning or late evening. Cover all leaf surfaces."
            },
            {
                "name": "Potassium Bicarbonate",
                "type": "Fungicide",
                "dosage": "4 tsp/gal water",
                "frequency": "Weekly",
                "instructions": "Apply at first sign of disease. Reapply after rain."
            },
            {
                "name": "Neem Oil",
                "type": "Organic Fungicide",
                "dosage": "2-4 tbsp/gal water",
                "frequency": "Every 7-14 days",
                "instructions": "Mix with water and mild soap. Spray in evening to avoid leaf burn."
            }
        ]
    },
    "late_blight": {
        "medicines": [
            {
                "name": "Copper Fungicide",
                "type": "Fungicide",
                "dosage": "1-2 tbsp/gal water",
                "frequency": "Every 7-10 days",
                "instructions": "Spray all plant surfaces thoroughly. Apply in cool weather."
            },
            {
                "name": "Chlorothalonil",
                "type": "Fungicide",
                "dosage": "1.5 tbsp/gal water",
                "frequency": "Every 5-7 days",
                "instructions": "Apply as protective spray before disease appears."
            }
        ]
    },
    "leaf_spot": {
        "medicines": [
            {
                "name": "Chlorothalonil",
                "type": "Fungicide",
                "dosage": "1.5-3 tbsp/gal water",
                "frequency": "Every 7-14 days",
                "instructions": "Spray until runoff. Avoid application in hot weather."
            },
            {
                "name": "Mancozeb",
                "type": "Fungicide",
                "dosage": "1-2 tbsp/gal water",
                "frequency": "Every 7-10 days",
                "instructions": "Apply as protective spray before rainy periods."
            }
        ]
    },
    "root_rot": {
        "medicines": [
            {
                "name": "Fosetyl-Al",
                "type": "Systemic Fungicide",
                "dosage": "As per product label",
                "frequency": "Every 2-4 weeks",
                "instructions": "Drench soil around plant base. Water lightly after application."
            },
            {
                "name": "Propiconazole",
                "type": "Systemic Fungicide",
                "dosage": "4 oz/100 gal water",
                "frequency": "Every 3-4 weeks",
                "instructions": "Apply as soil drench. Don't use on stressed plants."
            }
        ]
    },
    "rust": {
        "medicines": [
            {
                "name": "Myclobutanil",
                "type": "Fungicide",
                "dosage": "1-2 tsp/gal water",
                "frequency": "Every 7-14 days",
                "instructions": "Spray all leaf surfaces. Do not apply when temperatures exceed 85°F."
            },
            {
                "name": "Tebuconazole",
                "type": "Systemic Fungicide",
                "dosage": "As per product label",
                "frequency": "Every 14-21 days",
                "instructions": "Apply as foliar spray. Rotate with other fungicides."
            }
        ]
    },
    "black_spot": {
        "medicines": [
            {
                "name": "Chlorothalonil",
                "type": "Fungicide",
                "dosage": "1.5-3 tbsp/gal water",
                "frequency": "Every 7-10 days",
                "instructions": "Spray all leaf surfaces. Avoid application in hot weather."
            },
            {
                "name": "Mancozeb",
                "type": "Fungicide",
                "dosage": "1-2 tbsp/gal water",
                "frequency": "Every 7-10 days",
                "instructions": "Apply as protective spray before rainy periods."
            }
        ]
    }
};

// Initialize the page
document.addEventListener('DOMContentLoaded', async () => {
    initEventListeners();
    await loadModel();
    setupVoiceAssistant();
    setLanguage(currentLanguage);
    initChatbot();
});

// Set up event listeners
function initEventListeners() {
    webcamBtn.addEventListener('click', initWebcam);
    uploadBtn.addEventListener('click', () => fileInput.click());
    detectBtn.addEventListener('click', predict);
    fileInput.addEventListener('change', handleFileUpload);
    languageSelect.addEventListener('change', (e) => {
        currentLanguage = e.target.value;
        setLanguage(currentLanguage);
    });
    
    // Drag and drop for file upload
    const uploadLabel = document.querySelector('.upload-label');
    uploadLabel.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadLabel.classList.add('dragover');
    });
    
    uploadLabel.addEventListener('dragleave', () => {
        uploadLabel.classList.remove('dragover');
    });
    
    uploadLabel.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadLabel.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            handleFileUpload();
        }
    });
}

// Initialize chatbot
function initChatbot() {
    const chatbotBtn = document.getElementById('chatbot-btn');
    const closeBtn = document.getElementById('close-chatbot');
    const sendBtn = document.getElementById('send-chatbot-message');
    const voiceBtn = document.getElementById('voice-input-btn');
    
    chatbotBtn.addEventListener('click', toggleChatbot);
    closeBtn.addEventListener('click', toggleChatbot);
    sendBtn.addEventListener('click', sendChatbotMessage);
    voiceBtn.addEventListener('click', startVoiceInput);
    
    // Enter key support
    document.getElementById('chatbot-input-field').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendChatbotMessage();
    });
}

// Load the Teachable Machine model
async function loadModel() {
    try {
        detectBtn.disabled = true;
        detectBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading Model...';
        
        const modelURL = MODEL_URL + "model.json";
        const metadataURL = MODEL_URL + "metadata.json";
        
        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();
        
        detectBtn.disabled = false;
        detectBtn.innerHTML = '<i class="fas fa-search"></i> Detect Disease';
    } catch (error) {
        console.error("Error loading model:", error);
        detectBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Model Failed';
        labelContainer.innerHTML = `
            <div class="error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Model failed to load. Please refresh the page.</p>
            </div>
        `;
    }
}

// Initialize webcam
async function initWebcam() {
    try {
        // Hide placeholder
        webcamContainer.querySelector('.placeholder').style.display = 'none';
        
        // Setup webcam
        const flip = true;
        webcam = new tmImage.Webcam(400, 400, flip);
        await webcam.setup();
        await webcam.play();
        
        // Clear container and add webcam
        webcamContainer.innerHTML = '';
        webcamContainer.appendChild(webcam.canvas);
        
        // Add controls
        const controls = document.createElement('div');
        controls.className = 'webcam-controls';
        controls.innerHTML = `
            <button id="stop-webcam-btn" class="btn danger">
                <i class="fas fa-stop"></i> <span>Stop Camera</span>
            </button>
            <button id="capture-btn" class="btn secondary">
                <i class="fas fa-camera"></i> <span>Capture Photo</span>
            </button>
        `;
        webcamContainer.appendChild(controls);
        
        // Add event listeners
        document.getElementById('stop-webcam-btn').addEventListener('click', stopWebcam);
        document.getElementById('capture-btn').addEventListener('click', capturePhoto);
        
        // Enable detect button
        detectBtn.disabled = false;
        
        // Update webcam feed
        window.requestAnimationFrame(updateWebcam);
        
        // Hide image preview if showing
        imagePreview.style.display = 'none';
        document.getElementById('clear-image-btn').style.display = 'none';
        document.querySelector('.upload-label').style.display = 'flex';
    } catch (error) {
        console.error("Error initializing webcam:", error);
        webcamContainer.innerHTML = `
            <div class="error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Could not access the webcam. Please check permissions.</p>
            </div>
        `;
    }
}

// Update webcam feed
function updateWebcam() {
    if (webcam) {
        webcam.update();
        window.requestAnimationFrame(updateWebcam);
    }
}

// Stop webcam
function stopWebcam() {
    if (webcam) {
        webcam.stop();
        webcam = null;
        
        // Show placeholder again
        const placeholder = document.createElement('div');
        placeholder.className = 'placeholder';
        placeholder.innerHTML = `
            <i class="fas fa-camera"></i>
            <p>Webcam feed will appear here</p>
        `;
        
        webcamContainer.innerHTML = '';
        webcamContainer.appendChild(placeholder);
    }
}

// Capture photo from webcam
function capturePhoto() {
    if (!webcam) return;
    
    try {
        // Create canvas to capture image
        const canvas = document.createElement('canvas');
        canvas.width = webcam.canvas.width;
        canvas.height = webcam.canvas.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(webcam.canvas, 0, 0);
        
        // Convert to data URL
        const imageData = canvas.toDataURL('image/png');
        
        // Stop webcam
        stopWebcam();
        
        // Display captured image
        document.querySelector('.upload-label').style.display = 'none';
        imagePreview.innerHTML = `<img src="${imageData}" alt="Captured plant image">`;
        imagePreview.style.display = 'block';
        document.getElementById('clear-image-btn').style.display = 'block';
        detectBtn.disabled = false;
    } catch (error) {
        console.error("Error capturing photo:", error);
        alert("Could not capture photo. Please try again.");
    }
}

// Handle file upload
function handleFileUpload() {
    const file = fileInput.files[0];
    if (!file) return;
    
    // Check if file is an image
    if (!file.type.match('image.*')) {
        alert('Please select an image file.');
        return;
    }
    
    // Display the image
    const reader = new FileReader();
    reader.onload = (e) => {
        // Hide placeholder
        document.querySelector('.upload-label').style.display = 'none';
        
        // Show image preview
        imagePreview.innerHTML = `<img src="${e.target.result}" alt="Uploaded plant image">`;
        imagePreview.style.display = 'block';
        document.getElementById('clear-image-btn').style.display = 'block';
        
        // Enable detect button
        detectBtn.disabled = false;
        
        // Remove webcam if active
        if (webcam) {
            webcam.stop();
            webcam = null;
        }
    };
    reader.readAsDataURL(file);
}

// Clear uploaded image
function clearImage() {
    imagePreview.innerHTML = '';
    imagePreview.style.display = 'none';
    document.getElementById('clear-image-btn').style.display = 'none';
    document.querySelector('.upload-label').style.display = 'flex';
    detectBtn.disabled = true;
    fileInput.value = '';
}

// Run prediction
async function predict() {
    if (!model) {
        alert("Model is not loaded yet. Please try again shortly.");
        return;
    }
    
    let prediction;
    try {
        detectBtn.disabled = true;
        detectBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Detecting...';
        
        // Get the image source
        const image = webcam ? webcam.canvas : document.querySelector('#image-preview img');
        if (!image) {
            alert("Please select an image or enable webcam first.");
            return;
        }
        
        prediction = await model.predict(image);
        
        // Display results
        displayResults(prediction);
    } catch (error) {
        console.error("Prediction error:", error);
        labelContainer.innerHTML = `
            <div class="error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Error during detection. Please try again.</p>
            </div>
        `;
    } finally {
        detectBtn.disabled = false;
        detectBtn.innerHTML = '<i class="fas fa-search"></i> Detect Disease';
    }
}

// Display prediction results
function displayResults(prediction) {
    // Clear previous results
    labelContainer.innerHTML = '';
    
    // Find the top prediction
    let topPrediction = prediction.reduce((prev, current) => 
        (prev.probability > current.probability) ? prev : current
    );

    // Display only the main result
    const resultItem = document.createElement('div');
    resultItem.className = 'main-result';
    resultItem.innerHTML = `
        <div class="disease-name">${topPrediction.className}</div>
        <div class="confidence">
            <span>Confidence:</span>
            <div class="progress-bar">
                <div class="progress" style="width: ${topPrediction.probability * 100}%"></div>
            </div>
            <span class="percentage">${Math.round(topPrediction.probability * 100)}%</span>
        </div>
    `;
    labelContainer.appendChild(resultItem);

    // Display detailed information
    displayDetailedInfo(topPrediction.className);
}

// Display detailed disease information
function displayDetailedInfo(diseaseName) {
    const diseaseKey = diseaseName.toLowerCase().replace(/\s+/g, '_');
    const disease = diseaseDatabase[diseaseKey] || diseaseDatabase['healthy'];
    const translation = disease.translations[currentLanguage] || disease.translations['en'];
    
    // Treatment
    treatmentText.innerHTML = `
        <p>${translation.treatment}</p>
        <div class="affected-plants">
            <strong>Affected Plants:</strong> ${disease.affected_plants.join(', ')}
        </div>
        <div class="scientific-name">
            <strong>Scientific Name:</strong> ${disease.scientific_name}
        </div>
    `;
    
    // Medicines - use predefined if available, otherwise guess based on disease type
    const medicines = translation.medicines && translation.medicines.length > 0 
        ? translation.medicines 
        : guessMedicines(diseaseKey);
    
    medicineInfo.innerHTML = medicines.length > 0 
        ? medicines.map(med => `
            <div class="medicine-card">
                <h5>${med.name} <span class="badge">${med.type}</span></h5>
                <div class="medicine-detail">
                    <label>Dosage:</label>
                    <span>${med.dosage}</span>
                </div>
                <div class="medicine-detail">
                    <label>Frequency:</label>
                    <span>${med.frequency}</span>
                </div>
                <div class="medicine-detail">
                    <label>Instructions:</label>
                    <span>${med.instructions}</span>
                </div>
            </div>
        `).join('')
        : `<p>No specific medicines recommended for this condition.</p>`;
    
    // Prevention
    preventionInfo.innerHTML = `
        <p>${translation.prevention}</p>
    `;
}

// Guess appropriate medicines based on disease type
function guessMedicines(diseaseKey) {
    // First try exact match
    if (medicineDatabase[diseaseKey]) {
        return medicineDatabase[diseaseKey].medicines;
    }
    
    // Try partial matches for common disease types
    if (diseaseKey.includes('mildew')) {
        return medicineDatabase['powdery_mildew'].medicines;
    }
    if (diseaseKey.includes('blight')) {
        return medicineDatabase['late_blight'].medicines;
    }
    if (diseaseKey.includes('spot')) {
        return medicineDatabase['leaf_spot'].medicines;
    }
    if (diseaseKey.includes('rot')) {
        return medicineDatabase['root_rot'].medicines;
    }
    if (diseaseKey.includes('rust')) {
        return medicineDatabase['rust'].medicines;
    }
    if (diseaseKey.includes('black')) {
        return medicineDatabase['black_spot'].medicines;
    }
    
    // Default to empty array if no match found
    return [];
}

// Set language for the page
function setLanguage(lang) {
    currentLanguage = lang;
    const translations = {
        en: {
            "home": "Home",
            "about": "About",
            "diseases": "Diseases",
            "contact": "Contact",
            "hero-title": "Detect Crop Diseases with AI",
            "hero-subtitle": "Upload an image or use your camera to identify plant diseases instantly",
            "use-webcam": "Use Webcam",
            "upload-image": "Upload Image",
            "detection-title": "Disease Detection",
            "webcam-placeholder": "Webcam feed will appear here",
            "upload-label": "Choose or drag an image",
            "results-placeholder": "Results will appear here",
            "detect-disease": "Detect Disease",
            "results-title": "Detection Results",
            "treatment-title": "Recommended Treatment",
            "medicine-title": "Recommended Medicines",
            "prevention-title": "Prevention Tips",
            "stop-webcam": "Stop Camera",
            "capture-photo": "Capture Photo",
            "clear-image": "Clear Image",
            "footer-about": "About AgroVision",
            "footer-about-text": "AI-powered crop disease detection system helping farmers worldwide.",
            "footer-links": "Quick Links",
            "footer-contact": "Contact Us",
            "footer-copyright": "© 2023 AgroVision. All rights reserved.",
            "chatbot-title": "AgroVision Assistant",
            "chatbot-placeholder": "Type your question..."
        },
        es: {
            "home": "Inicio",
            "about": "Acerca de",
            "diseases": "Enfermedades",
            "contact": "Contacto",
            "hero-title": "Detecta Enfermedades de Cultivos con IA",
            "hero-subtitle": "Sube una imagen o usa tu cámara para identificar enfermedades de plantas al instante",
            "use-webcam": "Usar Cámara",
            "upload-image": "Subir Imagen",
            "detection-title": "Detección de Enfermedades",
            "webcam-placeholder": "La cámara aparecerá aquí",
            "upload-label": "Elige o arrastra una imagen",
            "results-placeholder": "Los resultados aparecerán aquí",
            "detect-disease": "Detectar Enfermedad",
            "results-title": "Resultados de Detección",
            "treatment-title": "Tratamiento Recomendado",
            "medicine-title": "Medicamentos Recomendados",
            "prevention-title": "Consejos de Prevención",
            "stop-webcam": "Detener Cámara",
            "capture-photo": "Capturar Foto",
            "clear-image": "Limpiar Imagen",
            "footer-about": "Acerca de AgroVision",
            "footer-about-text": "Sistema de detección de enfermedades en cultivos potenciado por IA que ayuda a agricultores en todo el mundo.",
            "footer-links": "Enlaces Rápidos",
            "footer-contact": "Contáctenos",
            "footer-copyright": "© 2023 AgroVision. Todos los derechos reservados.",
            "chatbot-title": "Asistente AgroVision",
            "chatbot-placeholder": "Escribe tu pregunta..."
        },
        hi: {
            "home": "होम",
            "about": "हमारे बारे में",
            "diseases": "रोग",
            "contact": "संपर्क करें",
            "hero-title": "AI के साथ फसल रोगों का पता लगाएं",
            "hero-subtitle": "पौधों की बीमारियों को तुरंत पहचानने के लिए एक छवि अपलोड करें या अपने कैमरे का उपयोग करें",
            "use-webcam": "वेबकैम का उपयोग करें",
            "upload-image": "छवि अपलोड करें",
            "detection-title": "रोग पहचान",
            "webcam-placeholder": "वेबकैम फीड यहां दिखाई देगी",
            "upload-label": "एक छवि चुनें या खींचें",
            "results-placeholder": "परिणाम यहां दिखाई देंगे",
            "detect-disease": "रोग का पता लगाएं",
            "results-title": "पहचान परिणाम",
            "treatment-title": "अनुशंसित उपचार",
            "medicine-title": "अनुशंसित दवाएं",
            "prevention-title": "रोकथाम के उपाय",
            "stop-webcam": "कैमरा बंद करें",
            "capture-photo": "फोटो कैप्चर करें",
            "clear-image": "छवि साफ करें",
            "footer-about": "एग्रोविजन के बारे में",
            "footer-about-text": "AI-संचालित फसल रोग पहचान प्रणाली जो दुनिया भर के किसानों की मदद करती है।",
            "footer-links": "त्वरित लिंक",
            "footer-contact": "हमसे संपर्क करें",
            "footer-copyright": "© 2023 एग्रोविजन। सर्वाधिकार सुरक्षित।",
            "chatbot-title": "एग्रोविजन सहायक",
            "chatbot-placeholder": "अपना प्रश्न टाइप करें..."
        },
        np: {
            "home": "गृहपृष्ठ",
            "about": "हाम्रो बारेमा",
            "diseases": "रोगहरू",
            "contact": "सम्पर्क गर्नुहोस्",
            "hero-title": "AI को साथ बालीनाली रोगहरू पत्ता लगाउनुहोस्",
            "hero-subtitle": "एउटा तस्वीर अपलोड गर्नुहोस् वा आफ्नो क्यामेरा प्रयोग गरेर रोगहरू पत्ता लगाउनुहोस्",
            "use-webcam": "वेबक्याम प्रयोग गर्नुहोस्",
            "upload-image": "तस्वीर अपलोड गर्नुहोस्",
            "detection-title": "रोग पत्ता लगाउने",
            "webcam-placeholder": "वेबक्याम यहाँ देखिनेछ",
            "upload-label": "तस्वीर छान्नुहोस् वा तान्नुहोस्",
            "results-placeholder": "नतिजा यहाँ देखिनेछ",
            "detect-disease": "रोग पत्ता लगाउनुहोस्",
            "results-title": "पत्ता लगाउने नतिजा",
            "treatment-title": "सिफारिस गरिएको उपचार",
            "medicine-title": "सिफारिस गरिएका औषधिहरू",
            "prevention-title": "रोकथाम सल्लाहहरू",
            "stop-webcam": "क्यामेरा बन्द गर्नुहोस्",
            "capture-photo": "फोटो क्याप्चर गर्नुहोस्",
            "clear-image": "तस्वीर मेटाउनुहोस्",
            "footer-about": "AgroVision को बारेमा",
            "footer-about-text": "AI-सक्षम बालीनाली रोग पत्ता लगाउने प्रणाली जसले विश्वभरका किसानहरूलाई मद्दत गर्दछ।",
            "footer-links": "छिटो लिङ्कहरू",
            "footer-contact": "हामीलाई सम्पर्क गर्नुहोस्",
            "footer-copyright": "© २०२३ AgroVision. सर्वाधिकार सुरक्षित।",
            "chatbot-title": "AgroVision सहायक",
            "chatbot-placeholder": "आफ्नो प्रश्न टाइप गर्नुहोस्..."
        },
        bh: {
            "home": "घर",
            "about": "हमार बारे में",
            "diseases": "रोग",
            "contact": "संपर्क करीं",
            "hero-title": "AI के सहायता से फसल के बीमारी के पता लगाव",
            "hero-subtitle": "एगो तस्वीर अपलोड करीं या अपना कैमरा के इस्तेमाल करके पौधा के बीमारी के पहचान करीं",
            "use-webcam": "वेबकैम इस्तेमाल करीं",
            "upload-image": "तस्वीर अपलोड करीं",
            "detection-title": "बीमारी के पहचान",
            "webcam-placeholder": "वेबकैम यहाँ देखाई देई",
            "upload-label": "तस्वीर चुनीं या खींचीं",
            "results-placeholder": "नतीजा यहाँ देखाई देई",
            "detect-disease": "बीमारी के पता लगाव",
            "results-title": "पहचान के नतीजा",
            "treatment-title": "सलाह दिहल उपचार",
            "medicine-title": "सलाह दिहल दवाई",
            "prevention-title": "रोकथाम के सलाह",
            "stop-webcam": "कैमरा बंद करीं",
            "capture-photo": "फोटो कैप्चर करीं",
            "clear-image": "तस्वीर साफ करीं",
            "footer-about": "एग्रोविजन के बारे में",
            "footer-about-text": "AI-चालित फसल बीमारी पहचान प्रणाली जवन दुनिया भर के किसान के मदद करेला।",
            "footer-links": "जल्दी लिंक",
            "footer-contact": "हमसे संपर्क करीं",
            "footer-copyright": "© 2023 एग्रोविजन। सब अधिकार सुरक्षित।",
            "chatbot-title": "एग्रोविजन सहायक",
            "chatbot-placeholder": "अपना सवाल टाइप करीं..."
        }
    };

    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translation = translations[lang]?.[key] || translations['en'][key];
        if (translation) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = translation;
            } else {
                el.textContent = translation;
            }
        }
    });

    // Update disease info if results are showing
    if (labelContainer.querySelector('.main-result')) {
        const diseaseName = labelContainer.querySelector('.disease-name').textContent;
        displayDetailedInfo(diseaseName);
    }
}

// Google Assistant Integration
function setupVoiceAssistant() {
    const assistantBtn = document.getElementById('assistant-btn');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        assistantBtn.style.display = 'none';
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = currentLanguage;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    assistantBtn.addEventListener('click', () => {
        recognition.start();
        assistantBtn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
        assistantBtn.classList.add('listening');
    });

    recognition.onresult = (event) => {
        const command = event.results[0][0].transcript.toLowerCase();
        handleVoiceCommand(command);
    };

    recognition.onerror = (event) => {
        console.error('Voice recognition error', event.error);
        resetAssistantButton();
    };

    recognition.onend = resetAssistantButton;

    function resetAssistantButton() {
        assistantBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        assistantBtn.classList.remove('listening');
    }
}

function handleVoiceCommand(command) {
    console.log("Voice command:", command);
    
    if (command.includes('detect') || command.includes('scan')) {
        document.getElementById('detect-btn').click();
    } 
    else if (command.includes('camera') || command.includes('webcam')) {
        document.getElementById('webcam-btn').click();
    }
    else if (command.includes('upload')) {
        document.getElementById('upload-btn').click();
    }
    else if (command.includes('stop')) {
        if (webcam) stopWebcam();
    }
    else if (command.includes('change language')) {
        const langMap = {
            'english': 'en', 'spanish': 'es', 'french': 'fr',
            'hindi': 'hi', 'nepali': 'np', 'bhojpuri': 'bh'
        };
        
        for (const [key, value] of Object.entries(langMap)) {
            if (command.includes(key)) {
                currentLanguage = value;
                languageSelect.value = value;
                setLanguage(value);
                break;
            }
        }
    }
    else {
        // Route to chatbot
        document.getElementById('chatbot-input-field').value = command;
        document.getElementById('send-chatbot-message').click();
    }
}

// Chatbot functions
function toggleChatbot() {
    const chatbot = document.getElementById('chatbot-container');
    if (chatbot.style.display === 'flex') {
        chatbot.style.display = 'none';
    } else {
        chatbot.style.display = 'flex';
        // Initialize with a welcome message
        if (document.getElementById('chatbot-messages').children.length === 0) {
            addChatbotMessage('bot', "Hello! I'm AgroVision Assistant. How can I help you with plant diseases today?");
        }
    }
}

function addChatbotMessage(sender, message) {
    const messagesContainer = document.getElementById('chatbot-messages');
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', `${sender}-message`);
    messageDiv.textContent = message;
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

async function sendChatbotMessage() {
    const inputField = document.getElementById('chatbot-input-field');
    const message = inputField.value.trim();
    
    if (!message) return;
    
    addChatbotMessage('user', message);
    inputField.value = '';
    
    // Show typing indicator
    const messagesContainer = document.getElementById('chatbot-messages');
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'message bot-message typing';
    typingIndicator.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    messagesContainer.appendChild(typingIndicator);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    try {
        // Get AI response (simplified for demo)
        let response;
        if (message.toLowerCase().includes('hello')) {
            response = "Hello! I'm AgroVision Assistant. How can I help with plant diseases today?";
        } else if (message.toLowerCase().includes('treatment')) {
            response = "For treatment recommendations, please use the disease detection tool first.";
        } else if (message.toLowerCase().includes('language')) {
            response = "You can change language using the dropdown menu in the top right corner.";
        } else {
            response = "I can help with plant disease information. Try asking about specific diseases or use the detection tool.";
        }
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Remove typing indicator and show response
        typingIndicator.remove();
        addChatbotMessage('bot', response);
    } catch (error) {
        console.error("Chatbot error:", error);
        typingIndicator.remove();
        addChatbotMessage('bot', "Sorry, I'm having trouble responding. Please try again.");
    }
}

function startVoiceInput() {
    if ('webkitSpeechRecognition' in window) {
        const recognition = new webkitSpeechRecognition();
        recognition.lang = currentLanguage;
        recognition.interimResults = false;
        
        recognition.onstart = () => {
            document.getElementById('voice-input-btn').innerHTML = '<i class="fas fa-microphone-slash"></i>';
        };
        
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            document.getElementById('chatbot-input-field').value = transcript;
            document.getElementById('voice-input-btn').innerHTML = '<i class="fas fa-microphone"></i>';
            sendChatbotMessage();
        };
        
        recognition.onerror = (event) => {
            console.error('Voice recognition error', event.error);
            document.getElementById('voice-input-btn').innerHTML = '<i class="fas fa-microphone"></i>';
        };
        
        recognition.start();
    } else {
        alert("Voice recognition not supported in your browser. Try Chrome or Edge.");
    }
}
// API keys from config (api-config.js + optional config.js)
const GOOGLE_API_KEY = (window.__API_CONFIG__ && window.__API_CONFIG__.google) || "";
const OPENAI_API_KEY = (window.__API_CONFIG__ && window.__API_CONFIG__.openai) || "";

// Configuration
const config = {
    apiEndpoints: {
        gemini: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
        openai: 'https://api.openai.com/v1/chat/completions'
    },
    promptTemplate: {
        system: "Analyze the product image and provide a detailed description in JSON format with the following schema: {'title': string, 'description': string, 'price': number, 'brand': string, 'color': string, 'size': string, 'category': string, 'specifications': Array<string>, 'features': Array<string>, 'rating': number, 'reviewCount': number}"
    }
};

// State management
let state = {
    currentProduct: null,
    isProcessing: false,
    progress: 0
};

// UI Elements
const elements = {
    productImage: document.getElementById('productImage'),
    productURL: document.getElementById('productURL'),
    imagePreview: document.getElementById('productImagePreview'),
    previewContainer: document.getElementById('imagePreviewContainer'),
    generateButton: document.getElementById('generateButton'),
    progressBar: document.getElementById('progressBar'),
    form: {
        title: document.getElementById('title'),
        price: document.getElementById('price'),
        brand: document.getElementById('brand'),
        category: document.getElementById('category'),
        color: document.getElementById('color'),
        size: document.getElementById('size'),
        description: document.getElementById('description'),
        features: document.getElementById('features'),
        specifications: document.getElementById('specifications'),
        rating: document.getElementById('rating'),
        reviews: document.getElementById('reviews'),
        tagsContainer: document.getElementById('tagsContainer'),
        tagInput: document.getElementById('tagInput')
    }
};

// Event Listeners
document.addEventListener('DOMContentLoaded', initializeApp);
elements.productImage.addEventListener('change', handleFileUpload);
elements.productURL.addEventListener('change', handleURLInput);
elements.generateButton.addEventListener('click', handleGenerate);

// Initialize Application
function initializeApp() {  
    loadRandomProduct();
    setupEventListeners();
}

// Event Handlers
async function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!isValidImageFile(file)) {
        showError('Please upload a valid image file (JPG, PNG, or WEBP)');
        return;
    }

    try {
        const preview = await createImagePreview(file);
        displayImagePreview(preview);
    } catch (error) {
        showError('Error loading image preview');
        console.error(error);
    }
}

function handleURLInput(event) {
    const url = event.target.value.trim();
    if (!url) return;

    if (!isValidImageURL(url)) {
        showError('Please enter a valid image URL');
        return;
    }

    displayImagePreview(url);
}

async function handleGenerate() {
    if (state.isProcessing) return;
    
    state.isProcessing = true;
    updateProgress(10);

    try {
        const image = elements.productImage.files[0];
        const url = elements.productURL.value.trim();

        if (!image && !url) {
            throw new Error('Please provide an image file or URL');
        }

        const productDetails = await (image ? analyzeProductImage(image) : analyzeProductURL(url));
        state.currentProduct = productDetails;
        renderProductDetails(productDetails);
        updateProgress(100);
    } catch (error) {
        showError(error.message);
        updateProgress(0);
    } finally {
        state.isProcessing = false;
    }
}

// Core Functions
async function analyzeProductImage(file) {
    updateProgress(30);
    const base64Image = await blobToBase64(file);
    updateProgress(50);

    try {
        const response = await fetch(`${config.apiEndpoints.gemini}?key=${GOOGLE_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        { text: config.promptTemplate.system },
                        {
                            inline_data: {
                                mime_type: file.type,
                                data: base64Image
                            }
                        }
                    ]
                }]
            })
        });

        if (!response.ok) {
            throw new Error('Failed to analyze image');
        }

        const data = await response.json();
        return parseProductResponse(data);
    } catch (error) {
        throw new Error('Error analyzing image: ' + error.message);
    }
}

async function analyzeProductURL(url) {
    updateProgress(30);

    try {
        const response = await fetch(config.apiEndpoints.openai, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                messages: [{
                    role: 'user',
                    content: [
                        { type: 'text', text: config.promptTemplate.system },
                        { type: 'image_url', image_url: { url } }
                    ]
                }],
                model: 'gpt-4o-mini',
                max_tokens: 1000
            })
        });

        if (!response.ok) {
            throw new Error('Failed to analyze image URL');
        }

        const data = await response.json();
        return parseProductResponse(data);
    } catch (error) {
        throw new Error('Error analyzing image URL: ' + error.message);
    }
}

// UI Update Functions
function renderProductDetails(product) {
    Object.entries(product).forEach(([key, value]) => {
        if (elements.form[key]) {
            if (Array.isArray(value)) {
                elements.form[key].value = value.join('\n');
            } else {
                elements.form[key].value = value;
            }
        }
    });

    // Handle tags separately
    if (product.tags) {
        elements.form.tagsContainer.innerHTML = '';
        product.tags.forEach(tag => addTag(tag));
    }
}

function updateProgress(value) {
    state.progress = value;
    elements.progressBar.style.width = `${value}%`;
}

// Helper Functions
async function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

function isValidImageFile(file) {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    return validTypes.includes(file.type);
}

function isValidImageURL(url) {
    try {
        const parsedUrl = new URL(url);
        return /\.(jpg|jpeg|png|webp)$/i.test(parsedUrl.pathname);
    } catch {
        return false;
    }
}

function parseProductResponse(data) {
    try {
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text || 
                       data.choices?.[0]?.message?.content;
        
        const cleanResponse = content.replace(/```json\n?|\n?```/g, '');
        return JSON.parse(cleanResponse);
    } catch (error) {
        throw new Error('Error parsing product data');
    }
}

// UI Functions
function setupEventListeners() {
    // Modal events
    const closeModalButton = document.getElementById('closeModal');
    if (closeModalButton) {
        closeModalButton.addEventListener('click', () => {
            document.getElementById('addProductModal').classList.add('hidden');
        });
    }

    // Tag input events
    const tagInput = elements.form.tagInput;
    if (tagInput) {
        tagInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addTag(tagInput.value);
            }
        });
    }
}

function displayImagePreview(src) {
    if (elements.imagePreview && elements.previewContainer) {
        elements.imagePreview.src = src;
        elements.previewContainer.classList.remove('hidden');
    }
}

function createImagePreview(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function addTag(tagText) {
    const tag = (typeof tagText === 'string' ? tagText : elements.form.tagInput.value).trim();
    if (!tag) return;

    const tagsContainer = elements.form.tagsContainer;
    if (!tagsContainer) return;

    const tagElement = document.createElement('span');
    tagElement.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800';
    tagElement.innerHTML = `
        ${tag}
        <button type="button" class="ml-1 text-indigo-600 hover:text-indigo-900" onclick="this.parentElement.remove()">×</button>
    `;
    tagsContainer.appendChild(tagElement);

    // Clear input if this was triggered by user input
    if (typeof tagText !== 'string') {
        elements.form.tagInput.value = '';
    }
}

function clearForm() {
    // Reset form fields
    Object.values(elements.form).forEach(element => {
        if (element && typeof element.value !== 'undefined') {
            element.value = '';
        }
    });

    // Clear tags
    if (elements.form.tagsContainer) {
        elements.form.tagsContainer.innerHTML = '';
    }

    // Reset image preview
    if (elements.previewContainer) {
        elements.previewContainer.classList.add('hidden');
    }

    // Reset state
    state.currentProduct = null;
    state.isProcessing = false;
    updateProgress(0);

    // Hide modal
    const modal = document.getElementById('addProductModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}


// Product Management Functions
function deleteProduct() {
    if (!state.currentProduct) {
        showError('No product to delete');
        return;
    }

    if (confirm('Are you sure you want to delete this product?')) {
        // TODO: Implement delete from database
        deleteProductFromDatabase(state.currentProduct);
        clearForm();
    }
}

function viewProduct() {
    if (!state.currentProduct) {
        showError('No product to view');
        return;
    }

    // Store current product in localStorage for viewing
    localStorage.setItem('viewProduct', JSON.stringify(state.currentProduct));
    window.location.href = 'listing.html';
}

// Notification System
function showError(message, type = 'error') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg ${
        type === 'error' ? 'bg-red-500' : 'bg-green-500'
    } text-white max-w-md z-50 transform transition-transform duration-300 ease-in-out`;
    
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'} mr-3"></i>
            <span>${message}</span>
        </div>
    `;

    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(150%)';
        setTimeout(() => notification.remove(), 300);
    }, 3000);

    // Log to console for debugging
    console.log(`[${type.toUpperCase()}] ${message}`);
}

// Database Operations
async function saveProduct() {
    if (!state.currentProduct) {
        showError('No product data to save');
        return;
    }

    try {
        updateProgress(30);
        state.currentProduct.productURL = elements.productURL.value.trim();
        const productId = await addProductToDatabase(state.currentProduct);
        if (productId) {
            updateProgress(70);
            localStorage.setItem('productDetails', JSON.stringify(state.currentProduct));
            updateProgress(100);
            window.location.href = 'listing.html';
        } else {
            showError('Failed to add product');
        }
    } catch (error) {
        showError('Error saving product: ' + error.message);
        updateProgress(0);
    }
}

async function addProductToDatabase(product) {
    // TODO: Implement Firebase database operations
     const productId = await addProduct(product);
     if (productId) {
        console.log('Product added successfully with ID:', productId);
        return productId;
    } else {
        console.error('Failed to add product');
        return null;
    }
    
}

async function deleteProductFromDatabase(product) {
    // TODO: Implement Firebase database operations
    await deleteProductCall(product); 
}

// Load random product for initial display
function loadRandomProduct() {
    const sampleProduct = {
        title: "Gotrax 20 Folding Electric Bike",
        description: "Electric bike with 40 mile range and 500W motor",
        price: 599.99,
        brand: "Gotrax",
        color: "Black",
        size: "20 inch",
        category: "Electric Bikes",
        specifications: [
            "Dimensions: 67 x 23 x 43 inches",
            "Weight: 45 lbs",
            "Motor: 500W",
            "Battery: 48V"
        ],
        features: [
            "Foldable design",
            "500W powerful motor",
            "40 mile range",
            "LCD display",
            "5 pedal-assist levels"
        ],
        rating: 4.3,
        reviewCount: 387,
        tags: ["Electric", "Foldable", "Commuter", "Bike"]
    };

    renderProductDetails(sampleProduct);
}


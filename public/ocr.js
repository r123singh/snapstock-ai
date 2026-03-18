// API keys from config (api-config.js + optional config.js)
const OCR_GOOGLE_API_KEY = (window.__API_CONFIG__ && window.__API_CONFIG__.google) || "";
const OCR_OPENAI_API_KEY = (window.__API_CONFIG__ && window.__API_CONFIG__.openai) || "";


// Configuration
const config = {
    apiEndpoints: {
        gemini: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
        openai: 'https://api.openai.com/v1/chat/completions'
    },
    promptTemplate: {
        system: "Analyze the invoice image and extract the following details in JSON format: {'invoiceNumber': string, 'invoiceDate': string, 'amount': number, 'status': string, 'taxAmount': number, 'discount': number, 'paymentMethod': string, 'paymentStatus': string, 'customerDetails': string, 'sellerDetails': string, 'shippingDetails': string, 'billingDetails': string, 'notes': string}"
    }
};

// State management
let state = {
    currentInvoice: null,
    isProcessing: false,
    progress: 0
};

// UI Elements
const elements = {
    invoiceImage: document.getElementById('uploadInvoice'),
    invoiceURL: document.getElementById('invoiceUrl'),
    imagePreview: document.getElementById('invoiceImagePreview'),
    previewContainer: document.getElementById('imagePreviewContainer'),
    generateButton: document.getElementById('generateButton'),
    progressBar: document.getElementById('progressBar'),
    form: {
        invoiceNumber: document.getElementById('invoiceNumber'),
        invoiceDate: document.getElementById('invoiceDate'),
        amount: document.getElementById('invoiceAmount'),
        status: document.getElementById('invoiceStatus'),
        taxAmount: document.getElementById('invoiceTax'),
        discount: document.getElementById('invoiceDiscount'),
        paymentMethod: document.getElementById('paymentMethod'),
        paymentStatus: document.getElementById('paymentStatus'),
        customerDetails: document.getElementById('customerDetails'),
        sellerDetails: document.getElementById('sellerDetails'),
        shippingDetails: document.getElementById('shippingDetails'),
        billingDetails: document.getElementById('billingDetails'),
        notes: document.getElementById('invoiceNotes')
    }
};

// Event Listeners
document.addEventListener('DOMContentLoaded', initializeApp);
elements.invoiceImage.addEventListener('change', handleFileUpload);
elements.invoiceURL.addEventListener('change', handleURLInput);
elements.generateButton.addEventListener('click', handleGenerate);

// Initialize Application
function initializeApp() {
    setupEventListeners();
    loadSampleInvoice();
}

// Event Handlers
async function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!isValidImageFile(file)) {
        showNotification('Please upload a valid image file (JPG, PNG, or WEBP)');
        return;
    }

    try {
        const preview = await createImagePreview(file);
        displayImagePreview(preview);
    } catch (error) {
        showNotification('Error loading image preview');
        console.error(error);
    }
}

function handleURLInput(event) {
    const url = event.target.value.trim();
    if (!url) return;

    if (!isValidImageURL(url)) {
        showNotification('Please enter a valid image URL');
        return;
    }

    displayImagePreview(url);
}

async function handleGenerate() {
    if (state.isProcessing) return;
    
    state.isProcessing = true;
    updateProgress(10);

    try {
        const image = elements.invoiceImage.files[0];
        const url = elements.invoiceURL.value.trim();

        if (!image && !url) {
            throw new Error('Please provide an invoice image file or URL');
        }

        const invoiceDetails = await (image ? analyzeInvoiceImage(image) : analyzeInvoiceURL(url));
        state.currentInvoice = invoiceDetails;
        renderInvoiceDetails(invoiceDetails);
        updateProgress(100);
    } catch (error) {
        showNotification(error.message);
        updateProgress(0);
    } finally {
        state.isProcessing = false;
    }
}

// Core Functions
async function analyzeInvoiceImage(file) {
    updateProgress(30);
    const base64Image = await blobToBase64(file);
    updateProgress(50);

    try {
        const response = await fetch(`${config.apiEndpoints.gemini}?key=${OCR_GOOGLE_API_KEY}`, {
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
            throw new Error('Failed to analyze invoice');
        }

        const data = await response.json();
        return parseInvoiceResponse(data);
    } catch (error) {
        throw new Error('Error analyzing invoice: ' + error.message);
    }
}

async function analyzeInvoiceURL(url) {
    updateProgress(30);

    try {
        const response = await fetch(config.apiEndpoints.openai, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OCR_OPENAI_API_KEY}`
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
            throw new Error('Failed to analyze invoice URL');
        }

        const data = await response.json();
        return parseInvoiceResponse(data);
    } catch (error) {
        throw new Error('Error analyzing invoice URL: ' + error.message);
    }
}

// UI Update Functions
function renderInvoiceDetails(invoice) {
    Object.entries(invoice).forEach(([key, value]) => {
        if (elements.form[key]) {
            elements.form[key].value = value;
        }
    });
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

function parseInvoiceResponse(data) {
    try {
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text || 
                       data.choices?.[0]?.message?.content;
        
        const cleanResponse = content.replace(/```json\n?|\n?```/g, '');
        return JSON.parse(cleanResponse);
    } catch (error) {
        throw new Error('Error parsing invoice data');
    }
}

// UI Functions
function setupEventListeners() {
    // Modal events
    const closeModalButton = document.getElementById('closeModal');
    if (closeModalButton) {
        closeModalButton.addEventListener('click', () => {
            document.getElementById('addInvoiceModal').classList.add('hidden');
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

function clearForm() {
    // Reset form fields
    Object.values(elements.form).forEach(element => {
        if (element && typeof element.value !== 'undefined') {
            element.value = '';
        }
    });

    // Reset image preview
    if (elements.previewContainer) {
        elements.previewContainer.classList.add('hidden');
    }

    // Reset state
    state.currentInvoice = null;
    state.isProcessing = false;
    updateProgress(0);

    // Hide modal
    const modal = document.getElementById('addInvoiceModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Invoice Management Functions
function deleteInvoice() {
    if (!state.currentInvoice) {
        showNotification('No invoice to delete');
        return;
    }

    if (confirm('Are you sure you want to delete this invoice?')) {
        // TODO: Implement delete from database
        deleteInvoiceFromDatabase(state.currentInvoice);
        clearForm();
    }
}

function viewInvoice() {
    if (!state.currentInvoice) {
         showNotification('No invoice to view', 'error');
        return;
    }

    // Store current invoice in localStorage for viewing
    localStorage.setItem('viewInvoice', JSON.stringify(state.currentInvoice));
    // TODO: Implement view page navigation
    showNotification('View functionality coming soon', 'info');
}

// Notification System
function showNotification(message, type = 'error') {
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
async function saveInvoice() {
    if (!state.currentInvoice) {
        showNotification('No invoice data to save');
        return;
    }

    try {
        updateProgress(30);
        const invoiceId = await addInvoiceToDatabase(state.currentInvoice);
        if (invoiceId) {
            updateProgress(70);
            localStorage.setItem('invoiceDetails', JSON.stringify(state.currentInvoice));
            updateProgress(100);
            console.log("Invoice saved successfully: " + invoiceId);
            showNotification('Invoice saved successfully', 'success');
        } else {
            showNotification('Failed to save invoice');
        }
    } catch (error) {
        showNotification('Error saving invoice: ' + error.message);
        updateProgress(0);
    }
}

async function addInvoiceToDatabase(invoice) {
    // TODO: Implement Firebase database operations
    const invoiceId = await addInvoice(invoice);
    return invoiceId;
}

async function deleteInvoiceFromDatabase(invoice) {
    // TODO: Implement Firebase database operations
    const invoiceId = await deleteInvoiceCall(invoice);
    return invoiceId;
}

// Load sample invoice for testing
function loadSampleInvoice() {
    const sampleInvoice = {
        invoiceNumber: "INV-2024-001",
        invoiceDate: "2024-03-14",
        amount: 1299.99,
        status: "pending",
        taxAmount: 129.99,
        discount: 50.00,
        paymentMethod: "card",
        paymentStatus: "pending",
        customerDetails: "John Doe\n123 Main St\nAnytown, ST 12345",
        sellerDetails: "Tech Store Inc.\n456 Commerce Ave\nBizCity, ST 67890",
        shippingDetails: "Same as billing address",
        billingDetails: "John Doe\n123 Main St\nAnytown, ST 12345",
        notes: "Thank you for your business!"
    };

    renderInvoiceDetails(sampleInvoice);
}





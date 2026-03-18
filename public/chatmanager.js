// API keys from config (api-config.js + optional config.js)
const CHAT_OPENAI_API_KEY = (window.__API_CONFIG__ && window.__API_CONFIG__.openai) || "";

// Configuration
const config = {
    databaseSchema: "title, description, price, brand, color, size, category, specifications, features, rating, reviews, tags",
    systemPrompt: "Your task is to infer the search parameters based on the user's input query. Below is the database schema, use it to infer the search parameters: {schema} Return the search parameters in a JSON format. Only return the search parameters, do not include any other text. For example: if the user asks for a product with a red color, return {color: 'Red'}. If the user asks for products category 'gaming', return {category: 'Gaming'}",
    chatDefaults: {
        model: 'gpt-4-turbo-preview',
        temperature: 0.7,
        max_tokens: 1024
    }
};

// UI Elements
const elements = {
    chatWindow: document.getElementById('chatWindow'),
    chatMessages: document.getElementById('chatMessages'),
    userInput: document.getElementById('userInput'),
    chatToggle: document.querySelector('.chat-toggle')
};

// Event Listeners
document.addEventListener('DOMContentLoaded', initializeChat);

// Initialize Chat
function initializeChat() {
    setupEventListeners();
    loadChatHistory();
}

// Event Listeners Setup
function setupEventListeners() {
    // Chat toggle
    elements.chatToggle.addEventListener('click', toggleChat);
    
    // Send message on enter
    elements.userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Close chat when clicking outside
    document.addEventListener('click', (e) => {
        if (!elements.chatWindow.contains(e.target) && 
            !elements.chatToggle.contains(e.target) && 
            elements.chatWindow.style.display === 'block') {
            toggleChat();
        }
    });
}

// Chat UI Functions
function toggleChat() {
    const isVisible = elements.chatWindow.style.display === 'block';
    elements.chatWindow.style.display = isVisible ? 'none' : 'block';
    
    if (!isVisible) {
        elements.userInput.focus();
        scrollToBottom();
    }
}

function sendMessage() {
    const input = elements.userInput;
    const message = input.value.trim();
    
    if (message) {
        addMessageToChat('user', message);
        input.value = '';
        processQuery(message);
    }
}

function addMessageToChat(role, content, isHTML = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `mb-4 ${role === 'user' ? 'text-right' : ''}`;
    
    const messageContent = document.createElement('p');
    messageContent.className = role === 'user' 
        ? 'bg-indigo-600 text-white p-3 rounded-lg inline-block'
        : 'bg-gray-100 text-gray-800 p-3 rounded-lg inline-block';
    
    if (isHTML) {
        messageContent.innerHTML = content;
    } else {
        messageContent.textContent = content;
    }
    
    messageDiv.appendChild(messageContent);
    elements.chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

function scrollToBottom() {
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}

// Query Processing
async function processQuery(userInput) {
    try {
        addMessageToChat('assistant', '⌛ Processing your request...');
        
        const searchParameters = await getSearchParameters(userInput);
        console.log("Extracted search parameters:", searchParameters);
        const products = await getChatProducts(searchParameters);
        console.log("Products found:", products);
        // Remove processing message
        elements.chatMessages.removeChild(elements.chatMessages.lastChild);
        
        if (products.length > 0) {
            addMessageToChat('assistant', `I found ${products.length} products matching your criteria:`);
            
            // Create product cards
            const productsList = products.map(product => `
                <div class="border rounded-lg p-3 mb-2 hover:bg-gray-50">
                    <div class="font-medium">${product.title}</div>
                    <div class="text-sm text-gray-600">
                        <span class="font-semibold">$${product.price}</span> - 
                        ${product.brand} - ${product.category}
                    </div>
                    ${product.color ? `<div class="text-sm">Color: ${product.color}</div>` : ''}
                    ${product.size ? `<div class="text-sm">Size: ${product.size}</div>` : ''}
                </div>
            `).join('');
            
            addMessageToChat('assistant', productsList, true);
        } else {
            addMessageToChat('assistant', "I couldn't find any products matching your criteria. Try adjusting your search terms.");
        }
    } catch (error) {
        console.error('Error processing query:', error);
        addMessageToChat('assistant', 'Sorry, I encountered an error processing your request. Please try again.');
    }
}

async function getSearchParameters(userInput) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${CHAT_OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: config.chatDefaults.model,
            messages: [
                { 
                    role: 'system', 
                    content: config.systemPrompt.replace('{schema}', config.databaseSchema) 
                },
                { role: 'user', content: userInput }
            ],
            temperature: config.chatDefaults.temperature,
            max_tokens: config.chatDefaults.max_tokens
        })
    });

    if (!response.ok) {
        throw new Error('Failed to process query');
    }

    const data = await response.json();
    let content = data.choices[0].message.content.trim();
    // handle SyntaxError: Unexpected token '`', "```json
    if (content.startsWith('```json')) {
        content = content.slice(1).trim();
    }
    if (content.endsWith('```')) {
        content = content.slice(0, -1).trim();
    }
    try {
        // Clean up any potential markdown code block syntax
        content = content.replace(/```json\n?|\n?```/g, '').trim();
        console.log("Cleaned content:", content);
        return JSON.parse(content);
    } catch (error) {
        console.error('Failed to parse JSON response:', error);
        return {};
    }
}

// Chat History Management
function loadChatHistory() {
    const history = localStorage.getItem('chatHistory');
    if (history) {
        const messages = JSON.parse(history);
        messages.forEach(msg => addMessageToChat(msg.role, msg.content, msg.isHTML));
    }
}

function saveChatHistory() {
    const messages = Array.from(elements.chatMessages.children).map(msg => ({
        role: msg.classList.contains('text-right') ? 'user' : 'assistant',
        content: msg.querySelector('p').innerHTML,
        isHTML: msg.querySelector('p').innerHTML !== msg.querySelector('p').textContent
    }));
    localStorage.setItem('chatHistory', JSON.stringify(messages));
}

// Export functions used by HTML
window.toggleChat = toggleChat;
window.sendMessage = sendMessage;
window.sendQuery = (query) => {
    elements.userInput.value = query;
    sendMessage();
};
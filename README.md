# SnapStock AI

SnapStock AI is an intelligent image-powered product and invoice management tool built for businesses and e-commerce sellers. Effortlessly upload product images or invoices, extract rich data using AI (including OCR and LLMs), and populate a structured database for seamless inventory, pricing, and invoice insights.

---

## 🚀 Features

- **AI Product Recognition:**  
  Upload single or bulk product images. The system automatically extracts key product details such as:
  - Title & Description
  - Brand & Category
  - Color, Size, and Features
  - Price (estimates if not visible)
  - Tags for intelligent organization

- **Next-gen Invoice OCR:**  
  Upload or provide URLs for invoice images. Extracts details like:
  - Invoice Number & Date
  - Amounts (including tax, discounts)
  - Status & Payment Method
  - Customer, Seller, Shipping & Billing info
  - Notes/Additional metadata

- **Firebase Database Integration:**  
  All structured information is stored in Firestore for fast retrieval and management.

- **Analytics Dashboard:**  
  Interactive web dashboard with real-time charts:
  - Product Category Distribution (Pie Chart)
  - Upload Trends (Line Chart)
  - Top Tags (Bar Chart)
  - Price Range Analysis (Histogram/Bar)

- **Search & Manage:**  
  Search, filter, and manage products via a responsive web UI.

- **AI Chat Assistant:**  
  Natural language search for your inventory—just ask for products/categories/tags or invoices, and the assistant finds them!

---

## 🛠️ Tech Stack

- **Frontend:** HTML, CSS (Tailwind), JavaScript
- **Backend/Inference:** Google Vision API, OpenAI GPT (for extraction, summaries)
- **Database:** Firebase (Firestore)
- **Visualization:** Chart.js (or similar)
- **Other:** LocalStorage for chat, API key-based AI integrations

---

## 📦 Getting Started

### Prerequisites

- [Firebase Account](https://firebase.google.com)
- [Google Vision API Key](https://cloud.google.com/vision)
- [OpenAI API Key](https://platform.openai.com/)

### Setup

1. **Clone this repo**
   ```bash
   git clone https://github.com/<yourusername>/snapstock.git
   ```

2. **Configure Firebase**
   - Update `public/firebase.js` with your Firebase config.

3. **Configure API Keys (required for AI features)**
   - Copy `public/config.example.js` to `public/config.js`
   - Add your Google AI and OpenAI API keys to `config.js`
   - `config.js` is gitignored — never commit real keys to version control.

4. **Run Locally**
   - Open `index.html` in your browser (no server needed for basic demo).

   > _For a production/protected API key flow, deploy with a backend or use environment variables._

---

## 🖼️ Demo Overview

- **Home Page:** Dashboard with charts, latest products, invoices, and chatbot.
- **Products:** Tabular view with sorting, filtering, and “View Product” links.
- **Invoices:** Tabular view with details and “View Invoice” functionality.
- **Chatbot:** Fixed icon for natural language queries.

_See `/about.txt` for UI & workflow inspiration._

---

## 🤖 How Does the AI Extraction Work?

- **Products:**  
  Uses LLM-powered prompts and computer vision to detect labels, brand, category, price, and tags.
- **Invoices:**  
  OCR extracts fields from images and large language models post-process to a standard JSON schema.

---

## 📂 Project Structure

```
snapstock/
 ├── public/
 │    ├── index.html          # Main dashboard UI
 │    ├── products.html       # Products view
 │    ├── invoices.html       # Invoices view
 │    ├── chatmanager.js      # Chatbot AI UI & logic
 │    ├── ocr.js              # Invoice/product image OCR & AI extraction
 │    └── firebase.js         # Database integration
 ├── about.txt                # Extended project vision & UI notes
 └── README.md                # This file!
```

---

## ✨ Example Usage

- **Upload a product image:**  
  SnapStock extracts product name, brand, estimated price, categories, and stores in database.

- **Upload an invoice image:**  
  Extracts invoice number, date, totals, and parties in seconds.

- **Ask the chatbot:**  
  "Show me all products under $100 in 'Electronics'"  
  → Instantly get curated results.

---

## 🙌 Contributing

Contributions and suggestions are welcome! Please open issues or submit PRs for bugs and improvements.

---

## 📃 License

MIT License

---

## 📬 Contact

Questions or ideas?  
[YouTube](https://www.youtube.com/@ByteMind-x8r)  
[Dev.to Blog](https://dev.to/buildandcodewithraman)


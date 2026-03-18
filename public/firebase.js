// Script to connect to Firebase and store the product details in fi

// Initialize Firebase
const firebaseConfig = {
    apiKey: "PLACEHOLDER_API_KEY",
    authDomain: "PLACEHOLDER_AUTH_DOMAIN",
    projectId: "PLACEHOLDER_PROJECT_ID",
    storageBucket: "PLACEHOLDER_STORAGE_BUCKET",
    messagingSenderId: "PLACEHOLDER_MESSAGING_SENDER_ID",
    appId: "PLACEHOLDER_APP_ID",
    measurementId: "PLACEHOLDER_MEASUREMENT_ID"
};

const app = firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Add a new product to the database
const addProduct = async (product) => {
    try {
        // check if the product already exists
        const productRef = db.collection("products").doc(product.title);
        const doc = await productRef.get();
        if (doc.exists) {
            console.log("Product already exists");
            return;
        }
        const docRef = await db.collection("products").add(product);
        console.log("Product added successfully");
        return docRef.id;
    } catch (error) {
        console.error("Error adding product:", error);
        return null;
    }
};

// Get all products from the database   
const getProducts = async () => {
    try {
        const snapshot = await db.collection("products").get();
        return snapshot.docs.map(doc => doc.data());
    } catch (error) {
        console.error("Error getting products:", error);
        return [];
    }
};

// Get all products from the database and display them in the products.html file
// const displayProducts = async () => {
//     const products = await getProducts();
//     const productList = document.querySelector(".product-list");
//     productList.innerHTML = ''; // Clear existing products
//     products.forEach((product) => {
//         const productItem = document.createElement("div");
//         productItem.classList.add("product-item");
//         productItem.innerHTML = `
//             <img src="${product.image}" alt="${product.title}">
//             <h2>${product.title}</h2>
//         `;
//         productList.appendChild(productItem);
//     });
// };

// get products based on the search parameters
const getChatProducts = async (searchParameters) => {
    const products = await getProducts();
    return products.filter(product => {
        return Object.keys(searchParameters).every(key => product[key] === searchParameters[key]);
    });
};

// delete a product from the database
const deleteProductCall = async (product) => {
    const productRef = db.collection("products").doc(product.title);
    await productRef.delete();
    console.log("Product deleted successfully");
};

// Display the products when the page loads
// document.addEventListener('DOMContentLoaded', displayProducts);

// add a new invoice to the database
const addInvoice = async (invoice) => {
    // just add the invoice to the database
    const invoiceRef = await db.collection("invoices").add(invoice);
    console.log("Invoice added successfully");
    return invoiceRef.id;
};

// get all invoices from the database
const getInvoices = async () => {
    const snapshot = await db.collection("invoices").get();
    return snapshot.docs.map(doc => doc.data());
};

// delete an invoice from the database
const deleteInvoiceCall = async (invoice) => {
    const invoiceRef = db.collection("invoices").doc(invoice.title);
    await invoiceRef.delete();
    console.log("Invoice deleted successfully");
};

// display the invoices when the page loads
// document.addEventListener('DOMContentLoaded', displayInvoices);

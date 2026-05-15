# 🌌 SnapURL - Cosmic Link Shortener

SnapURL is a high-performance, premium URL shortener built with a Go backend and a React/Vite frontend. It features a stunning "cosmic anti-gravity" aesthetic, providing users with a beautiful and dynamic interface to create, manage, and track short links.

## ✨ Features

*   **⚡ Lightning Fast:** Built with Go and React for optimal performance.
*   **🎨 Premium UI/UX:** Stunning cosmic dark mode (with light mode toggle), gradients, micro-animations, and glassmorphism elements.
*   **🔗 Single & Bulk Shortening:** Shorten individual URLs or process up to 10 URLs at once in bulk mode.
*   **🛠️ Customization:** 
    *   Set custom aliases for your links.
    *   Add password protection to restrict access.
    *   Set expiration dates for temporary links.
*   **📱 QR Code Generation:** Instantly generate and download QR codes for every short link.
*   **👁️ Link Previews:** Automatically fetches the title, domain, and favicon of the target URL before shortening.
*   **📊 Analytics & History:** Tracks total links made, characters saved, and click counts. Maintains a local history of your generated links.
*   **🔔 Toast Notifications:** Custom built-in toast notification system for user feedback.

## 🚀 Tech Stack

**Frontend:**
*   React
*   Vite
*   Vanilla CSS (Custom Design System)
*   `qrcode` (for QR generation)

**Backend:**
*   Go (Golang)
*   Standard Library `net/http`
*   In-memory datastore

## 📦 Installation & Setup

### Prerequisites
*   Node.js & npm
*   Go (1.18+)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Start the Go server (runs on port 3000):
   ```bash
   go run main.go
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 🤝 Contributing
Contributions, issues and feature requests are welcome!

## 📝 License
This project is open-source and available under the MIT License.

# Meet Application - Code Showcase

> **Note:** This repository is a **Code Showcase** derived from a production-grade private project. It demonstrates architectural patterns, coding standards, and engineering practices without exposing sensitive business logic or proprietary algorithms (such as the core Mediasoup/WebRTC transport implementation).

## 🚀 Project Purpose

This project represents a scalable **Real-time Video Conferencing Application** designed to handle high-concurrency meetings with low latency.

**Key Features Demonstrated:**
- **Modular Architecture:** Separation of concerns between API routes, controllers, services, and data models.
- **Real-time Communication:** Socket.io event handling patterns for signaling.
- **Scalable Backend:** Node.js/Express server structure prepared for microservices decomposition.
- **Modern Frontend:** React (Vite) with component-driven design and custom hooks.
- **Security & Best Practices:** JWT authentication, error handling middleware, and environment configuration.

## 🛠 Tech Stack

- **Backend:** Node.js, Express, Socket.io, MongoDB (Mongoose)
- **Frontend:** React, Vite, Tailwind CSS
- **Real-time Media (Mocked in this repo):** Mediasoup (WebRTC SFU)
- **DevOps:** Docker support (demonstrated via Dockerfile), Environment configuration

## 📂 Architecture Overview

```mermaid
graph TD
    Client[React Client] <-->|Rest API| Server[Node/Express Server]
    Client <-->|WebSocket| Socket[Socket.io Service]
    Server -->|Read/Write| DB[(MongoDB)]
    Server -->|Manage| MediaWorker[Mediasoup Worker (Mocked)]
```

### Directory Structure

- `/server` - Backend API and Socket services
  - `controllers/` - Request logic
  - `routes/` - API endpoints
  - `services/` - Business logic isolation
  - `models/` - Database schemas
  - `utils/` - Shared utilities (Logger, ErrorHandler)

- `/client` - Frontend Application
  - `components/` - Reusable UI components
  - `pages/` - Route views
  - `hooks/` - Custom React hooks
  - `services/` - API integration

## 🛡️ Design Philosophy

1.  **Clean Code:** Emphasis on readability, meaningful naming, and small functions.
2.  **SOLID Principles:** Components and classes are designed with single responsibilities and open/closed principles in mind.
3.  **Error Handling:** centralized error handling to ensure consistent API responses.
4.  **Security:** Inputs are validated, and sensitive data is never exposed to the client.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (Local or Atlas)

### Installation

1.  Clone the repository.
2.  Install dependencies for server and client:
    ```bash
    cd server && npm install
    cd ../client && npm install
    ```
3.  Configure `.env` (see `.env.example`).
4.  Start the application:
    ```bash
    # Server
    cd server && npm start
    
    # Client
    cd client && npm run dev
    ```

---
*Disclaimer: This repository contains mocked implementations for specific proprietary modules to protect intellectual property while showcasing the surrounding architecture and code quality.*

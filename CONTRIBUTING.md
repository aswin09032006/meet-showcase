# Contributing to Meet - Code Showcase

Thank you for your interest in the "Meet" Code Showcase repository!

**Please Note:** This repository is a sanitized version of a private production project, intended for code review and demonstration purposes.

## 🚫 Scope of this Repository
- **No Pull Requests:** We are not accepting feature contributions to this repository as it is a read-only showcase.
- **Issue Reporting:** If you find a bug in the *architectural patterns* or *code style* (e.g., a typo in documentation or a broken mock), feel free to open an issue.

## 🧪 Local Development
To run this project locally for inspection:

1.  **Clone the repo:**
    ```bash
    git clone https://github.com/yourusername/code-showcase.git
    ```
2.  **Install server dependencies:**
    ```bash
    cd server
    npm install
    cp .env.example .env
    npm start
    ```
3.  **Install client dependencies:**
    ```bash
    cd ../client
    npm install
    npm run dev
    ```

## 📝 Coding Standards
This project adheres to the following standards, which you can see demonstrated throughout the codebase:

- **Linting:** ESLint with standard config.
- **Formatting:** Prettier (2 spaces, semi-colons).
- **Architecture:** 
    - **Backend:** Controller-Service-Repository pattern (simplified).
    - **Frontend:** Component-driven development with Zustand for atomic state management.
- **Commits:** Conventional Commits (e.g., `feat: add auth module`, `fix: resolve socket race condition`).

Thank you for reviewing!

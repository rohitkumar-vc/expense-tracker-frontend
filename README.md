# Expense Manager - Frontend

The frontend client for Expense Manager, built with **React**, **Vite**, and **Tailwind CSS**. It provides a responsive, mobile-first interface for managing personal finances.

## 🛠️ Technology Stack
- **Core**: React 18, Vite.
- **Styling**: Tailwind CSS v4, clsx.
- **Routing**: React Router DOM v6.
- **State Management**: React Context API (`AuthContext`).
- **HTTP Client**: Axios (with interceptors).
- **Charts**: Recharts.
- **Icons**: Lucide React.

## 📂 Project Structure
```
frontend/
├── src/
│   ├── api/
│   │   └── axios.js        # Axios instance configured with Interceptors
│   ├── components/
│   │   └── Layout.jsx      # Responsive Sidebar/Mobile Nav wrapper
│   ├── context/
│   │   └── AuthContext.jsx # Global auth state (User, Login, Logout)
│   ├── pages/
│   │   ├── Login.jsx       # Sign In with "Remember Me"
│   │   ├── Dashboard.jsx   # Visual stats & charts
│   │   ├── Accounts.jsx    # Card-based account list
│   │   └── Transactions.jsx # List/Table view + Add Modal
│   ├── App.jsx             # Routes & Protected Route Guard
│   └── index.css           # Tailwind imports & global styles
└── vite.config.js          # Vite configuration
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- Backend running on `http://localhost:8000`

### Installation
1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```

### Running the App
```bash
npm run dev
```
Access the app at `http://localhost:5173`.

## 🔄 Data Architecture

### 1. Authentication State
The `AuthContext` manages the user session:
- **Login**: Sends credentials to backend -> Receives JWT -> Stores in `localStorage`.
- **Auto-Load**: On app start, checks `localStorage` for token -> Decodes JWT payload to restore session.
- **Logout**: Clears storage and state -> Redirects to Login.

### 2. API Communication
- All requests use the `api` instance from `src/api/axios.js`.
- **Request Interceptor**: Automatically attaches `Authorization: Bearer <token>` to every request if a token exists.
- **Response Interceptor**: Listens for `401 Unauthorized` responses. If the token expires, it automatically logs the user out and redirects to login.

### 3. Responsive Design Strategy
- **Mobile First**: Default styles target small screens.
- **Breakpoints**: `md:` and `lg:` classes apply desktop layouts.
    - **Navigation**: Bottom Bar/Hamburger on Mobile -> Sidebar on Desktop.
    - **Tables**: Converted to "Card Views" (stacked flex containers) on mobile for better readability.
    - **Modals**: Full-screen or bottom-sheet style on mobile, centered modal on desktop.

## 🎨 Features
- **Dashboard**: Real-time Net Worth & Spending trends.
- **Transactions**: Add Income, Expenses, or Transfers with category logic.
- **Accounts**: Track Bank Balances and Credit Card utilization visually.
- **Security**: Protected routes ensure only authenticated users access the app.

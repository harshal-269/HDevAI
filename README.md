# HDevAI

HDevAI is an AI-powered chatbot built using Java, Spring Boot, React, and Google Gemini API.

## Tech Stack

### Backend
- **Java 21 & Spring Boot** – Backend application and server-side logic.
- **WebSocket** – Real-time communication between frontend and backend.
- **Google Gemini API** – Generates AI-powered responses.
- **RestTemplate** – Sends HTTP requests to the Gemini API.

### Frontend
- **React & TypeScript** – Builds the chatbot user interface.
- **Vite** – Frontend development and build tool.
- **Tailwind CSS** – Provides responsive UI styling.
- **Lucide React** – Provides interface icons.

## Run Locally

### Prerequisites
- Java 21
- Node.js and npm
- Google Gemini API Key

### 1. Clone the Repository

```bash
git clone https://github.com/harshal-269/HDevAI.git
cd HDevAI
```

### 2. Configure Gemini API Key

**Windows PowerShell:**

```powershell
$env:GEMINI_API_KEY="your_gemini_api_key"
```

**Windows CMD:**

```cmd
set GEMINI_API_KEY=your_gemini_api_key
```

### 3. Start Backend

```bash
mvnw.cmd spring-boot:run
```

Backend: `http://localhost:8080`

WebSocket Endpoint: `ws://localhost:8080/chat`

### 4. Start Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## Author

**Harshal Darandale**

- GitHub: [@harshal-269](https://github.com/harshal-269)
- Repository: [HDevAI](https://github.com/harshal-269/HDevAI)

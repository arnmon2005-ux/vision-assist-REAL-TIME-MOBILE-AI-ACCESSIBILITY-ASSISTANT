# Real-Time Mobile AI Accessibility Assistant

An AI-powered accessibility solution designed to help visually impaired users understand their surroundings through intelligent image analysis, natural language descriptions, and voice interaction.

## 1. Project Overview

The Real-Time Mobile AI Accessibility Assistant is designed to make visual information more accessible using Artificial Intelligence.

The application analyzes uploaded images and provides meaningful descriptions of the surrounding environment. It combines a user-friendly frontend with an AI-powered Python backend to deliver accessible visual assistance.

## 2. Key Features

- AI-powered image understanding and scene description.
- Image upload and visual analysis.
- Describe View functionality.
- Text-to-Speech voice output.
- Multilingual speech support, where available.
- Mobile-friendly user interface.
- Python backend integration.
- AI model integration through API services.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend development |
| JavaScript | Frontend functionality |
| HTML5 | Web structure |
| CSS3 | User interface design |
| Gemini API | AI-powered image understanding |
| FastAPI | Backend API framework |
| Uvicorn | Backend server |
| Git & GitHub | Version control |

## 4. Project Structure

```text
vision-assist/
│
├── backend/
│   ├── main.py
│   └── requirements.txt
│
├── app.js
├── config.js
├── index.html
├── Dockerfile
├── render.yaml
├── .gitignore
└── README.md
```

## 5. Installation and Setup

**Step 1: Clone the repository**

```bash
git clone https://github.com/arnmon2005-ux/vision-assist-REAL-TIME-MOBILE-AI-ACCESSIBILITY-ASSISTANT.git
```

**Step 2: Open the project folder**

```bash
cd vision-assist-REAL-TIME-MOBILE-AI-ACCESSIBILITY-ASSISTANT
```

**Step 3: Install Python dependencies**

```bash
pip install -r backend/requirements.txt
```

**Step 4: Configure API credentials**

Set your Gemini API key using an environment variable. Never publish API keys in your source code or GitHub repository.

## 6. How to Run the Project

### Option A: Run using VS Code

1. Open the project folder in VS Code.
2. Install the Live Server extension.
3. Configure the required API credentials.
4. Open `index.html`.
5. Click **Go Live**.
6. Upload an image and try the Describe View feature.

### Option B: Run using Python Backend

Start the backend:

```bash
uvicorn backend.main:app --reload
```

Open the application at:

```text
http://localhost:8000
```

Install dependencies before running the backend.

## 7. Application Screenshots

Add actual application screenshots in a folder named `screenshots`.

Example:

```text
screenshots/
├── home-page.png
├── image-analysis.png
└── voice-output.png
```

The screenshots can demonstrate:

- Main application interface.
- AI-generated image descriptions.
- Voice interaction and output.

## 8. Deployment

The project supports deployment options such as:

- **Render:** Deploy the Python backend using the included deployment configuration.
- **GitHub Pages / Netlify:** Host the static frontend, subject to API and backend configuration.

Configure API credentials securely through deployment environment variables.

## 9. Future Enhancements

- Improved real-time object recognition.
- Advanced environmental awareness.
- Additional language support.
- Enhanced voice interaction.
- Improved mobile accessibility.
- More efficient AI inference.

## 10. Author

**Arnab Mondal**

B.Tech – Computer Science and Engineering (AIML)  
Brainware University

## 11. Repository

GitHub: [Real-Time Mobile AI Accessibility Assistant](https://github.com/arnmon2005-ux/vision-assist-REAL-TIME-MOBILE-AI-ACCESSIBILITY-ASSISTANT)

## 12. Project Demonstration

Watch the complete project demonstration:

[▶ Watch AI Accessibility Assistant Demo](demo/AI%20Accessibility%20Assistant%20-%20Demo.mp4)

## 13. Application Screenshots

### Home Page
![Home Page](screenshots/home-page.png)

### AI Image Description
![AI Description](screenshots/ai-description.png)

### Voice Interaction
![Voice Output](screenshots/voice-output.png)

---

*Developed as an academic AI accessibility project.*

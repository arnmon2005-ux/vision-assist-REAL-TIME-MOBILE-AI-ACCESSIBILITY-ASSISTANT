# Real Time Mobile AI Accessibility Assistant

## Run in VS Code (easiest)
1. Unzip, then open the `vision-assist` folder in VS Code.
2. Install the "Live Server" extension and click **Go Live**.
3. Your key is already in `config.js` (change it there if you make a new one).
4. Upload a photo, or press **Describe view**.

## Run with the Python backend
    pip install -r backend/requirements.txt
    export GEMINI_API_KEY=your_key      # PowerShell: $env:GEMINI_API_KEY="your_key"
    uvicorn backend.main:app --reload
Open http://localhost:8000

## Deploy
- **Static (GitHub Pages / Netlify):** upload `index.html` and `app.js`. Each user enters their own key.
- **Render:** push this folder to GitHub, create a Blueprint, and set `GEMINI_API_KEY`.
  Anyone with the link uses your quota, so keep the link private.

Camera needs `localhost` or `https`. Never commit your API key.
If the AI reports "model not found", update `MODELS` in `app.js` and `backend/main.py`.

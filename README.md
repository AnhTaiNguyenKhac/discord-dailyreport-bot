# Discord Report Bot 🤖

A Discord bot that generates and saves daily reports using AI and Firebase.

## Features
- `/report` command opens a form to input daily tasks
- AI-generated report using OpenAI
- Stores reports in Firebase Firestore
- Sends a downloadable `.txt` file back to Discord

## Setup
1. Clone this repo
2. Run `npm install`
3. Create `.env` file following `.env.example`
4. Place your Firebase service account key at the path in `FIREBASE_KEY`
5. Start the bot:
   ```bash
   node index.js

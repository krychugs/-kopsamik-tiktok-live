# KrychuGS – TikTok LIVE Games

Starter web app for interactive LIVE games. Includes a points leaderboard, a simple prison round, and a local demo button.

## Deploy on Render
1. Upload these files to your GitHub repository.
2. In Render choose **New + → Web Service** and connect the repository.
3. Render detects Node. Use `npm install` as build command and `npm start` as start command.
4. Deploy. The `/health` endpoint can be used as a health check.

## Important: TikTok LIVE connection
This starter runs in demo mode. The buttons simulate gifts and points locally; they do **not** read real TikTok LIVE gifts yet. Real events require a supported, authorized TikTok LIVE event connector and its credentials. Do not paste TikTok passwords or secret keys into public files or chat.

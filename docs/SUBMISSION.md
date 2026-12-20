# Submission checklist

## 1. Verify locally
Extract the archive, open the DrawingDesk folder in VS Code, then open the terminal:
```powershell
npm ci
npm test
npm run build
npm run demo
```
Visit http://localhost:5000. Stop the demo with Ctrl+C. For actual persistence between application restarts, follow the normal MongoDB configuration in README.md.

## 2. Complete mandatory Code0 activities
Install `frigga.code0` from VS Code Extensions and complete 3–5 actual sessions using docs/CODE0-LOG.md. Record your own prompts, suggestions, verification and outcomes in the activity log and README. Rerun `npm test` and `npm run build` after changes.

## 3. Publish on GitHub
Create a NEW public repository named drawingdesk in your own GitHub account, with no initial files. In the root of the extracted project:
```powershell
git init
git add .
git commit -m "Build DrawingDesk MERN drawing tracker"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/drawingdesk.git
git push -u origin main
```
Replace YOUR_USERNAME with your actual GitHub username and authenticate using GitHub's normal sign-in flow. If Git asks for your author information, configure your own name/email. Do not commit .env, database credentials or node_modules. On GitHub, confirm the repository is public, the README renders with screenshots, and the Actions workflow passes.

## 4. Demonstration
The README contains genuine screenshots. Optionally record a short demo using docs/DEMO.md and upload it to a sharing service of your choice, granting access to the reviewer. Do not host this unauthenticated API publicly with real or private data.

## 5. Reply to the assessment email
Use the actual public repository URL; omit the demonstration line if you only have screenshots.

Subject: Technical Assessment Submission – DrawingDesk

Dear Hiring Team,

Please find my technical assessment submission for DrawingDesk, a full-stack MERN application for managing engineering drawings, assignments, priorities, deadlines and workflow status.

Public GitHub repository: [ACTUAL PUBLIC REPOSITORY URL]
Demonstration: [ACTUAL DEMONSTRATION LINK, IF AVAILABLE]

The README includes the project architecture, setup instructions, screenshots, test coverage and my Code0 development activities.

Thank you for the opportunity. I look forward to discussing the implementation.

Regards,
Balaji B

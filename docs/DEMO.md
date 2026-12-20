# Demonstration script (2–3 minutes)

Start with the application running and sample data loaded. Use the following sequence when recording a demo:
1. Show the dashboard and explain how drawing status totals are derived from MongoDB records.
2. Create a drawing with a unique drawing number, title, project, status and due date.
3. Refresh the page to show persistence. Search by number or title and switch to Board.
4. Edit the drawing; update status to In review or Issued. Return to the dashboard and show totals.
5. Try creating another drawing using the same number — the API should return a conflict and the UI should retain the form and show the error.
6. Delete the new test drawing (confirm the dialog); it should disappear from the register.
7. Show the terminal running npm test and briefly explain React → Express → Mongoose → MongoDB.

For a genuine long-term persistence demonstration, run with local MongoDB or Atlas, not the temporary demo command. Do not expose the database URI or other credentials on recording.

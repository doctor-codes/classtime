# Class Schedule – Phase 3 Part 2 MBBS

Live at: https://<username>.github.io/<repo>/2026/dec/

## Add a new month (e.g. January 2027)
1. Copy the folder `2026/dec` to `2027/jan`.
2. Open `2027/jan/data.js` and change `key` ("2027-jan"), `title` and the rows.
   Row = `[day-of-month, "time", "topic", "method", "faculty"]`
3. Add one line to `months.js`:
   `{path:"2027/jan",title:"January 2027"}`
4. Commit. Never delete old month folders – they keep working.

Departments whose faculty is "Faculty to be announced" show under "Not yet published".
A Mon–Sat date with no published class is shown as a holiday automatically.

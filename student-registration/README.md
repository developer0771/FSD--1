# Student registration

Open [the local registration page](http://127.0.0.1:3000/) while the server is running. The project uses Node.js, Express and the MongoDB Node.js driver. It runs on this computer only.

## Start on Windows

1. Use Node.js 22.13 or newer and start MongoDB Community Server. In Windows Services, look for **MongoDB**.
2. If using the ZIP, extract the entire folder first. Double-click **Start Portal.cmd**. The first run installs missing packages from npm.
3. Open the URL printed in the terminal, normally **http://127.0.0.1:3000/**. Keep the terminal open. Press Ctrl+C there to stop the server.

If you see `EADDRINUSE`, check whether the portal is already running at that URL. To use a different port, copy `.env.example` to `.env` and change `PORT`. Restart the server after any configuration change.

## Start from a terminal

From the directory containing this README, run the following commands. The first command is only needed on a fresh installation or to reinstall the locked packages.

```powershell
npm.cmd ci --ignore-scripts
npm.cmd start
```

Use the web address from the server. Opening the HTML file directly won't connect it to the registration API.

## Find a registration

1. In MongoDB Compass connect to `mongodb://127.0.0.1:27017`.
2. Open **student_registration** and select **students**. Refresh after submitting the form.
3. Use a filter such as `{ "email": "demo@example.org" }` with the student's lowercase email.

The confirmation ID is the saved document's MongoDB `_id`. Each registration stores the name, email, phone number, course code, optional gender and address, creation timestamp and a salted scrypt password hash. The confirmation password is discarded. Login and public student lookup are outside the scope of this form.

For another MongoDB instance, set `MONGODB_URI` in `.env`. Include the database name in the URI path. Keep the credentials private. The application needs permission to create the unique email index and insert documents.

## How it works

- `public/index.html`, `styles.css` and `form.js` render and submit the form. The original B.Tech, BCA, B.Sc and MBA options are preserved.
- `public/validation.js` checks fields in both the browser and the server. Passwords must match and have 10 to 128 characters.
- `server.js` connects to MongoDB before opening the local web server.
- `app.js` handles `POST /api/registrations` with JSON fields `fullName`, `email`, `contact`, `course`, `password`, `confirmPassword` and optional `gender` and `address`. Course codes are `btech`, `bca`, `bsc` and `mba`.
- A successful save returns HTTP 201 with `registrationId`. Duplicate emails return 409, invalid fields return 422 and exceeding 20 requests per IP in 15 minutes returns 429.

## Tests

Run `npm.cmd test` with MongoDB running locally on port 27017. Tests create and remove an isolated database with a random suffix. They verify field validation, stored data, password hashing and duplicate prevention. They always use the local MongoDB instance, independent of the app's connection settings.

## Illustration

The built-in image generator created [public/campus.png](public/campus.png) with the following prompt.

> Portrait 2:3 full bleed illustration for the left panel of a university registration website. Elegant vintage travel poster, modern graphic screenprint on subtly textured paper. Very limited duotone palette, deep cobalt blue ink, medium cornflower blue, pale powder blue and creamy white highlights. The upper 45 percent is completely empty flat near-white very pale blue sky, blank for text to be added separately. In the LOWER 55 percent depict a grand classical university hall with a clock tower, a columned portico and steps in bright sunlight, viewed from a little below and off to one side, framed by lush cobalt leafy trees from both edges. Bring the beautiful building close and large. A pathway leads to it with two tiny university students in dark blue walking toward it with backpacks. A couple of small distant flying birds and wispy ivory clouds above the roof around the middle of the image. Dynamic clean shapes, refined screen printed shadows, art directed architectural editorial illustration. No text, no typography, no border, no logos, no UI. Top 45% must be clear light sky.

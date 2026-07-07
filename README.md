# postify
A minimal full-stack social media app with JWT auth, post creation, likes, and editing — built with Express, MongoDB, and EJS.
# MiniConnect 🗨️

A minimal full-stack social media web app built with **Node.js**, **Express**, **MongoDB (Mongoose)**, and **EJS**. Users can register, log in, create posts, like/unlike posts, and edit or delete their own posts — all secured with JWT-based authentication stored in cookies.

## ✨ Features

- **User Authentication**
  - Register with name, username, email, password, and age
  - Passwords hashed with `bcrypt` before storage
  - Login issues a JWT stored in an HTTP cookie
  - Logout clears the auth cookie
- **Posts**
  - Create text posts tied to the logged-in user
  - View all your own posts on your profile page
  - Edit post content
  - Delete posts
  - Like / unlike posts (toggle)
- **Protected Routes**
  - Custom `isLoggedIn` middleware verifies the JWT before allowing access to profile, posting, editing, deleting, and liking

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Templating | EJS |
| Auth | JSON Web Tokens (`jsonwebtoken`) |
| Password Hashing | `bcrypt` |
| Cookies | `cookie-parser` |
| Styling | Tailwind CSS (via CDN) |

## 📂 Project Structure

```
.
├── models/
│   ├── user.js        # User schema (name, username, email, password, age, posts)
│   └── post.js        # Post schema (user, content, date, likes)
├── views/
│   ├── index.ejs       # Landing page
│   ├── login.ejs        # Login form
│   ├── register.ejs     # Registration form
│   ├── profile.ejs      # User profile with post feed
│   └── edit.ejs          # Edit post form
├── public/               # Static assets
├── app.js                # Express app, routes & middleware
└── package.json
```

## 🔄 How It Works

1. **Registration (`POST /register`)**
   Checks if the email already exists, hashes the password with `bcrypt`, creates the user, signs a JWT, sets it as a cookie, and redirects to `/login`.

2. **Login (`POST /login`)**
   Looks up the user by email, compares the submitted password against the stored hash, signs a JWT on success, sets the cookie, and redirects to `/profile`.

3. **Auth Middleware (`isLoggedIn`)**
   Reads the `token` cookie, verifies it with the JWT secret, and attaches the decoded payload (`email`, `userid`) to `req.user`. Blocks the request if the token is missing or invalid.

4. **Profile (`GET /profile`)**
   Fetches the logged-in user and populates their posts, rendering them newest-first.

5. **Creating a Post (`POST /posts`)**
   Creates a new post document linked to the user's ID and pushes the post reference into the user's `posts` array.

6. **Like/Unlike (`GET /like/:id`)**
   Toggles the current user's ID in the post's `likes` array.

7. **Edit (`GET /edit/:id` → `POST /update/:id`)**
   Loads the post into an edit form, then updates its `content` on submit.

8. **Delete (`GET /posts/:id/delete`)**
   Deletes the post and pulls its reference out of the user's `posts` array.

9. **Logout (`GET /logout`)**
   Clears the auth cookie and redirects to login.

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- MongoDB running locally on `mongodb://127.0.0.1:27017`

### Installation

```bash
git clone https://github.com/kashifhm333/postify.git
cd <repo-name>
npm install
```

### Run

```bash
node app.js
```

The app will be available at `http://localhost:3000`.

## ⚠️ Known Issues / Suggested Improvements

This project is a learning/demo project. Before using it beyond local practice, consider:

- **Move the JWT secret out of source code.** It's currently hardcoded (`"shhhh"`) — store it in an environment variable (`.env` + `dotenv`).
- **Restrict edit/delete/like routes to the post's owner.** Currently any logged-in user who knows a post's `_id` can edit, delete, or like it.
- **Use HTTP status codes for redirects/responses consistently**, and consider using `res.clearCookie("token")` on logout instead of setting it to an empty string.
- **Add input validation** (e.g., with `express-validator`) for registration and login forms.
- **Set cookie flags** (`httpOnly`, `secure`, `sameSite`) when issuing the JWT cookie.
- **Switch destructive actions (delete) to `POST`/`DELETE` requests** instead of `GET`, since `GET` requests shouldn't cause side effects.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

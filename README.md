# 📘 **CARSU Asset Inventory System**

A School Asset Tracking Platform using NestJS, Passport, Google OAuth, and SQLite

#  **Overview**

The **CARSU Asset Inventory System** is a school-based inventory management platform designed for **Caraga State University (CARSU)**.
It allows authorized users to:

✔ Add, edit, delete, and track school assets
✔ Log in manually or through **Google OAuth (CARSU Accounts)**
✔ View personalized dashboard data
✔ Monitor activity logs
✔ Visualize asset statistics through charts
✔ Manage assets across different departments

Built using:

* **NestJS** (backend framework)
* **Passport.js** (authentication)
* **Google OAuth Strategy**
* **Express + EJS** (templating engine)
* **SQLite** (local session store + lightweight DB)


#  **Features**

##  **Authentication**

| Feature             | Manual Login   | Google Login (CARSU Email)        |
| ------------------- | -------------- | --------------------------------- |
| Email + Password    | ✅              | ❌                                 |
| Google OAuth        | ❌              | ✅                                 |
| Auto-fill user data | ❌              | ✅ (Google Name, Google ID, Email) |
| Profile Picture     | Default Avatar | Google Profile Picture            |



##  **Dashboard**

The dashboard displays:

### **User Info**

* Full Name
* Email
* Google ID (if OAuth user)
* Profile picture or default avatar

### **Summary Cards**

* Total Assets
* Computers
* Printers
* Projectors
* Furniture
* Lab Equipment

### **Interactive Graphs**

* Assets by Type (Pie Chart)
* Assets by Department (Bar Chart)

### **Recent Activity Log**

Examples:

* “John D. added Epson Projector (PR-103)”
* “Google OAuth login: [patrick@carsu.edu.ph](mailto:patrick@carsu.edu.ph)”
* “Item A-109 transferred to IT Department”

### **Quick Action Tiles**

* Add New Asset
* View All Assets
* Manage Assets



#  **Project Structure**

```
/src
 ├── activity/
 ├── auth/
 ├── products/
 ├── users/
 ├── types/
 ├── app.module.ts
 └── main.ts
/views
 ├── dashboard.ejs
 ├── login.ejs
 ├── register.ejs
 ├── product-form.ejs
 ├── profile.ejs
 └── assets.ejs
/public
.env
package.json
README.md
```

---

#  **Installation & Setup**

## **1. Clone the Repository**

```sh
git clone https://github.com/YOUR-USERNAME/carsu-asset-system.git
cd carsu-asset-system
```

---

## **2. Install Dependencies**

```sh
npm install
```

---

## **3. Create a `.env` File**

Create `.env` in root:

```
SESSION_SECRET=your_secret_here

GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
```

⚠️ Do **NOT** commit real Google secrets to GitHub.

---

## **4. Run the Application (Development Mode)**

```sh
npm run start:dev
```

---

## **5. App will automatically pick a free port**

Example output:

```
Server running at http://localhost:3000
```

If port 3000 is busy, it automatically uses:
`3001 → 3002 → 3003 …`

---

#  **Testing Accounts**

### **Manual Login**

* Register via `/auth/register`
* Then log in via `/auth/login`

### **Google Login (CARSU Account Only)**

Your OAuth restricts domain:

```
@carsu.edu.ph
```

---

#  **Deployment Guide**

### Recommended Platforms

| Platform         | Supports NestJS | Free Tier | Notes               |
| ---------------- | --------------- | --------- | ------------------- |
| **Render**       | ✅               | ⭐         | Easiest for NestJS  |
| **Railway**      | ✅               | ⭐         | Fastest deployment  |
| **Vercel**       | ⚠️ No           | —         | Only frontend       |
| **GitHub Pages** | ❌               | —         | Cannot host backend |

I can generate **Dockerfile**, **Render.yaml**, or GitHub Actions** if needed.

---

#  **Screenshots (Placeholders)**

Place your screenshots in `/docs/screenshots/` then update the README.

### Login Page

![Login Placeholder](https://via.placeholder.com/900x400?text=Login+Page)

### Dashboard Overview

![Dashboard Placeholder](https://via.placeholder.com/900x400?text=Dashboard+Overview)

### Asset Management

![Assets Placeholder](https://via.placeholder.com/900x400?text=Asset+Management)

---

#  **System Diagram (Architecture)**

```
             +----------------------+
             |    Google OAuth      |
             +----------+-----------+
                        |
+---------+    +--------v--------+     +-------------+
| Browser |<-->|   NestJS API    |<--->|   SQLite    |
+---------+    | (Passport Auth) |     +-------------+
               +--------+--------+
                        |
                +-------v-------+
                |   EJS Views   |
                +---------------+
```

---

#  **Tech Stack**

| Layer             | Technology              |
| ----------------- | ----------------------- |
| Backend Framework | NestJS                  |
| Authentication    | Passport + Google OAuth |
| Frontend Views    | EJS + Bootstrap / CSS   |
| Database          | SQLite                  |
| Language          | TypeScript              |
| Session Store     | connect-sqlite3         |
| Charts            | Chart.js                |

---

#  **Contributing**

Pull requests are welcome!
Open an issue for:

* Bug reports
* Feature requests
* Dashboard design improvements

---

#  **License**

This project is licensed under the **MIT License**.



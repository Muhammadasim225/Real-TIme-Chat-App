# 💬 Real-Time Chat App

A full-featured real-time chat application built with the **MERN stack** (MongoDB, Express.js, React, Node.js) with support for **Socket.IO**, **OAuth login**, **file uploads**, **emoji picker**, and **responsive design**.

---

## 🚀 Features

- 🔐 **User Authentication**
  - Register & Login with JWT-based authentication
  - OAuth login with Google, Facebook, and GitHub
  - Secure password hashing with bcrypt

- 💬 **Real-Time Chat**
  - Instant messaging powered by **Socket.IO**
  - Typing indicators and online/offline status
  - Message seen/delivered notifications

- 😀 **Emoji Support**
  - Full emoji pack integration
  - Send emojis seamlessly in chat

- 📁 **File Sharing**
  - Upload & download images, videos, and documents
  - Storage handled with **Multer**

- 📱 **Responsive UI**
  - Fully responsive design for desktop and mobile
  - Built with modern React components & Tailwind CSS

- 🔔 **Notifications & Alerts**
  - Popup alerts for new messages
  - Real-time notifications with sounds

- 🗂 **Chat Management**
  - One-to-one private chat
  - Group chat with multiple members
  - Search and filter conversations

---

## 🛠 Tech Stack

- **Frontend:** React.js, Zustand, Tailwind CSS  
- **Backend:** Node.js, Express.js  
- **Database:** MongoDB (Atlas)  
- **Real-time:** Socket.IO  
- **Authentication:** JWT + OAuth (Google, Facebook, GitHub)  
- **File Uploads:** Multer  
- **UI Enhancements:** Emoji picker, Popups, Responsive design  

---

## 📸 Screenshots
<img width="1440" height="2960" alt="localhost_5173_(Samsung Galaxy S8+)" src="https://github.com/user-attachments/assets/45a76059-0096-471e-9e42-7c98cbb40d03" />
![img3](https://github.com/user-attachments/assets/c50876f3-b3b7-4f5a-97b8-b2041acd30a6)
![img2](https://github.com/user-attachments/assets/79ecc967-7fae-425a-b4fd-619f56dfa2cf)
![img1](https://github.com/user-attachments/assets/6aef35d8-4245-4b6f-829b-8d4ff0d3843b)
<img width="944" height="427" alt="chatPic" src="https://github.com/user-attachments/assets/36c6b34a-6592-41a1-93b6-fb0193753e2b" />
<img width="483" height="314" alt="Screenshot 2025-03-22 233352" src="https://github.com/user-attachments/assets/3441db41-abfd-42b4-b940-1dfea8c641a0" />
<img width="470" height="263" alt="Screenshot 2025-03-22 233112" src="https://github.com/user-attachments/assets/51a41166-d036-4278-aea7-35952c036383" />


---

## ⚙️ Installation

Clone the repository and install dependencies:

```bash
# Clone repo
git clone https://github.com/Muhammadasim225/Real-TIme-Chat-App.git
cd chatapp

# Install server dependencies
cd backend
npm install

# Install client dependencies
cd ../frontend
npm install
```

---

## 🔑 Environment Variables

Create a `.env` file in the `backend` folder and add:

```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret

# OAuth keys
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

⚠️ **Important:** Never commit `.env` to GitHub. Always add it to `.gitignore`.

---

## ▶️ Running the App

```bash
# Start backend server
cd backend
npm run dev

# Start frontend React app
cd ../frontend
npm start
```

The app will run on:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

---

## 📦 Features Walkthrough

### 🔐 Authentication

- Secure JWT login & register
- Social login with Google, Facebook, GitHub

### 💬 Chatting

- Real-time private & group chat
- Send text, emojis, images, and documents
- Messages instantly delivered with Socket.IO

### 📁 File Uploads

- Upload images, videos, documents
- Preview before sending
- Download option available

### 😀 Emoji Picker

- Full emoji set integration
- Works smoothly with chat input

### 🔔 Notifications

- Popup alerts on new messages
- Typing indicator in active chat
- Online/offline presence indicator

---

## 👨‍💻 Contributing

Contributions are welcome!

1. Fork the repo
2. Create your feature branch:
   ```bash
   git checkout -b feature/YourFeature
   ```
3. Commit changes:
   ```bash
   git commit -m 'Add some feature'
   ```
4. Push to the branch:
   ```bash
   git push origin feature/YourFeature
   ```
5. Open a Pull Request

---

## 📜 License

This project is licensed under the **MIT License**.

---

## ✨ Author

👤 **Muhammad Asim**

- Portfolio: https://portfolioweb-app-chi.vercel.app/
- LinkedIn: https://www.linkedin.com/in/muhammad-asim-764a8a273/
- GitHub: https://github.com/Muhammadasim225/MuhammadAsim

# FinSight Planner 
### MCA Final Year Minor Project

**FinSight Planner** is a comprehensive financial planning web application designed to help users track income, expenses, and savings with intuitive visualizations.

## 🚀 Features
- **User Authentication**: Secure Registration and Login using hashed passwords.
- **Dashboard**: Interactive dashboard to manage monthly financial data.
- **Smart Analytics**: 
  - Dynamic Bar Charts (Income vs Expenses vs Savings)
  - Pie Charts (Expense Category Breakdown)
- **Data Persistence**: All data is stored securely in a SQLite database.
- **Responsive Design**: Works on Desktop and Mobile.

## 🛠 Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (Chart.js for visualizations)
- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Security**: Bcrypt.js for password hashing

## 📂 Project Structure
- `/css`: Stylesheets (Modern UI with variables)
- `/js`: Frontend logic (Auth, Dashboard, Charts)
- `/db`: Database setup and SQLite file
- `server.js`: Main backend application

## 🔧 How to Run
1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Start the Server**:
   ```bash
   npm start
   ```
3. **Access the App**:
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📝 Usage Guide
1. **Register** a new account from the home page.
2. **Login** to access your dashboard.
3. Enter your **Financial Data** (Income, Expense Categories, Date).
4. Click **Update Dashboard** to see your charts light up!
5. View your specific **Expense Breakdown** in the Pie Chart.

---
*Developed by Harsha*

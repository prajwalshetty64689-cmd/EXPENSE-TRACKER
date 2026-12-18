# Expense Tracker Web Application

## Overview
This project is an Expense Tracker web application that allows users to manage their expenses efficiently. It consists of a frontend built with HTML and CSS, and a backend developed in Python using Flask.

## Project Structure
```
expense-tracker
├── frontend
│   ├── static
│   │   └── css
│   │       └── styles.css
│   └── templates
│       ├── login.html
│       └── register.html
├── backend
│   ├── app.py
│   ├── models.py
│   └── routes.py
├── requirements.txt
└── README.md
```

## Features
- User authentication with login and registration functionality.
- Responsive design for mobile and desktop users.
- User-friendly interface for tracking expenses.

## Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd expense-tracker
   ```
3. Install the required Python packages:
   ```
   pip install -r requirements.txt
   ```

## Usage
1. Start the backend server:
   ```
   python backend/app.py
   ```
2. Open the frontend in your web browser to access the application.

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any suggestions or improvements.

## License
This project is licensed under the MIT License.

# Run
cd backend
python -m venv venv
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
venv\Scripts\activate
pip install -r requirements.txt
python app.py

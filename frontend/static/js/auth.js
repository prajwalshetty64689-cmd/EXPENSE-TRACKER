document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    fetch('/api/user')
        .then(response => {
            if (response.ok) {
                window.location.href = '/dashboard';
            }
        })
        .catch(error => console.error('Error checking login status:', error));
    
    // Login functionality
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', handleLogin);
    }
    
    // Registration functionality
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) {
        registerBtn.addEventListener('click', handleRegister);
    }
});

function handleLogin() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorElement = document.getElementById('loginError');
    
    if (!email || !password) {
        errorElement.textContent = 'Please enter both email and password';
        errorElement.style.display = 'block';
        return;
    }
    
    fetch('/api/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            window.location.href = '/dashboard';
        } else {
            errorElement.textContent = data.message;
            errorElement.style.display = 'block';
        }
    })
    .catch(error => {
        console.error('Error during login:', error);
        errorElement.textContent = 'An error occurred. Please try again.';
        errorElement.style.display = 'block';
    });
}

function handleRegister() {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorElement = document.getElementById('registerError');
    
    if (!name || !email || !password) {
        errorElement.textContent = 'Please fill in all fields';
        errorElement.style.display = 'block';
        return;
    }
    
    fetch('/api/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
            name: name,
            email: email,
            password: password 
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Registration successful! Please login.');
            window.location.href = '/login';
        } else {
            errorElement.textContent = data.message || 'Registration failed';
            errorElement.style.display = 'block';
        }
    })
    .catch(error => {
        console.error('Error during registration:', error);
        errorElement.textContent = 'An error occurred. Please try again.';
        errorElement.style.display = 'block';
    });
}
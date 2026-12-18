from flask import Flask, send_from_directory, render_template, url_for
from flask_cors import CORS
from flask_login import LoginManager
from config import Config
from models import db, User
from routes import api

def create_app():
    app = Flask(__name__, 
                static_folder='../frontend/static', 
                static_url_path='/static', 
                template_folder='../frontend/templates')
    app.config.from_object(Config)
    
    # Initialize extensions
    db.init_app(app)
    CORS(app)
    
    # Setup login manager
    login_manager = LoginManager()
    login_manager.init_app(app)
    
    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))
    
    # Register blueprints
    app.register_blueprint(api, url_prefix='/api')
    
    # Serve frontend
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve(path):
        if path != "" and path != "login" and path != "register" and path != "dashboard":
            return send_from_directory(app.static_folder, path)
        else:
            if path == "login":
                return render_template('login.html')
            elif path == "register":
                return render_template('register.html')
            elif path == "dashboard":
                return render_template('dashboard.html')
            else:
                return render_template('index.html')
    
    # Create database tables
    with app.app_context():
        db.create_all()
    
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True)
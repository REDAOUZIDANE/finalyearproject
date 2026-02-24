from flask import Flask, send_from_directory
from flask_cors import CORS
from backend.models import db
from backend.config import Config
import os

def create_app():
    app = Flask(__name__, 
                static_folder=Config.STATIC_FOLDER,
                static_url_path='/',
                template_folder=Config.TEMPLATE_FOLDER)
    app.config.from_object(Config)
    
    CORS(app)
    db.init_app(app)

    with app.app_context():
        db.create_all()

    # Register blueprints
    from backend.routes.articles import articles_bp
    from backend.routes.dashboard import dashboard_bp
    from backend.routes.upload import upload_bp
    from backend.routes.ai import ai_bp
    
    app.register_blueprint(articles_bp, url_prefix='/api/articles')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    app.register_blueprint(upload_bp, url_prefix='/api/upload')
    app.register_blueprint(ai_bp, url_prefix='/api/ai')

    # Serve uploads
    @app.route('/uploads/<path:filename>')
    def uploaded_file(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    @app.route('/health')
    def health():
        return {'status': 'healthy'}, 200

    # Catch-all route for React frontend
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve(path):
        if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
            return send_from_directory(app.static_folder, path)
        else:
            return send_from_directory(app.static_folder, 'index.html')

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=5000, debug=True)

import os
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from backend.models import db, Article

upload_bp = Blueprint('upload', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'wav', 'mp3', 'm4a', 'pdf'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@upload_bp.route('/<int:article_id>/<file_type>', methods=['POST'])
def upload_file(article_id, file_type):
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(f"article_{article_id}_{file_type}_{file.filename}")
        if file_type == 'image':
            subfolder = 'images'
        elif file_type == 'invoice':
            subfolder = 'invoices'
        else:
            subfolder = 'audio'
        
        save_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], subfolder)
        os.makedirs(save_dir, exist_ok=True)
        save_path = os.path.join(save_dir, filename)
        
        file.save(save_path)
        
        # Update article
        article = Article.query.get_or_404(article_id)
        if file_type == 'image':
            article.image_url = f"/uploads/images/{filename}"
        elif file_type == 'invoice':
            article.invoice_url = f"/uploads/invoices/{filename}"
        else:
            article.audio_url = f"/uploads/audio/{filename}"
            
        db.session.commit()
        url = article.image_url if file_type == 'image' else (article.invoice_url if file_type == 'invoice' else article.audio_url)
        return jsonify({'url': url})
    
    return jsonify({'error': 'File type not allowed'}), 400

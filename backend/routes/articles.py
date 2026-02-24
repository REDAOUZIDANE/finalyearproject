import uuid
from datetime import datetime, date as date_type
from flask import Blueprint, request, jsonify
from backend.models import db, Article, Movement

articles_bp = Blueprint('articles', __name__)

@articles_bp.route('/', methods=['GET'])
def get_articles():
    articles = Article.query.all()
    return jsonify([a.to_dict() for a in articles])

@articles_bp.route('/', methods=['POST'])
def create_article():
    data = request.get_json()
    code = data.get('code')
    
    if not code:
        # Generate a unique code if not provided
        code = f"ART-{uuid.uuid4().hex[:8].upper()}"
        
    new_article = Article(
        code=code,
        name=data.get('name'),
        category=data.get('category'),
        quantity=data.get('quantity', 0.0),
        threshold=data.get('threshold', 10.0),
        location=data.get('location'),
        supplier=data.get('supplier'),
        remarks=data.get('remarks'),
        invoice_date=date_type.fromisoformat(data['invoice_date']) if data.get('invoice_date') else None
    )
    db.session.add(new_article)
    db.session.commit()
    return jsonify(new_article.to_dict()), 201

@articles_bp.route('/<int:id>', methods=['GET'])
def get_article(id):
    article = Article.query.get_or_404(id)
    return jsonify(article.to_dict())

@articles_bp.route('/<code>', methods=['GET'])
def get_article_by_code(code):
    article = Article.query.filter_by(code=code).first_or_404()
    return jsonify(article.to_dict())

@articles_bp.route('/<int:id>', methods=['PUT'])
def update_article(id):
    article = Article.query.get_or_404(id)
    data = request.get_json()
    
    article.name = data.get('name', article.name)
    article.category = data.get('category', article.category)
    article.threshold = data.get('threshold', article.threshold)
    article.location = data.get('location', article.location)
    article.supplier = data.get('supplier', article.supplier)
    article.remarks = data.get('remarks', article.remarks)
    if 'invoice_date' in data:
        article.invoice_date = date_type.fromisoformat(data['invoice_date']) if data.get('invoice_date') else None
    
    db.session.commit()
    return jsonify(article.to_dict())

@articles_bp.route('/<int:id>/movement', methods=['POST'])
def add_movement(id):
    article = Article.query.get_or_404(id)
    data = request.get_json()
    
    m_type = data.get('type') # IN or OUT
    qty = float(data.get('quantity', 0))
    
    if m_type == 'IN':
        article.quantity += qty
    elif m_type == 'OUT':
        if article.quantity < qty:
            return jsonify({'error': 'Insufficient good stock'}), 400
        article.quantity -= qty
    elif m_type == 'RETOUCHE':
        if article.quantity < qty:
            return jsonify({'error': 'Insufficient good stock to move to retouche'}), 400
        article.quantity -= qty
        article.retouche_quantity += qty
    elif m_type == 'DECHET':
        if article.quantity < qty:
            return jsonify({'error': 'Insufficient good stock to move to dechet'}), 400
        article.quantity -= qty
        article.dechet_quantity += qty
    elif m_type == 'FIX_RETOUCHE':
        if article.retouche_quantity < qty:
            return jsonify({'error': 'Insufficient retouche stock to fix'}), 400
        article.retouche_quantity -= qty
        article.quantity += qty
    else:
        return jsonify({'error': 'Invalid movement type'}), 400
        
    movement = Movement(
        article_id=id,
        type=m_type,
        quantity=qty,
        reason=data.get('reason')
    )
    
    db.session.add(movement)
    db.session.commit()
    
    return jsonify({
        'article': article.to_dict(),
        'movement': movement.to_dict()
    })

@articles_bp.route('/<int:id>', methods=['DELETE'])
def delete_article(id):
    article = Article.query.get_or_404(id)
    db.session.delete(article)
    db.session.commit()
    return jsonify({'message': 'Article supprimé avec succès'})

@articles_bp.route('/bulk-delete', methods=['POST'])
def bulk_delete_articles():
    data = request.get_json()
    ids = data.get('ids', [])
    if not ids:
        return jsonify({'error': 'No IDs provided'}), 400
    
    Article.query.filter(Article.id.in_(ids)).delete(synchronize_session=False)
    db.session.commit()
    return jsonify({'message': f'{len(ids)} articles supprimés'})

@articles_bp.route('/import', methods=['POST'])
def import_articles():
    data = request.get_json() # Array of article objects
    if not isinstance(data, list):
        return jsonify({'error': 'Invalid data format, expected a list'}), 400
    
    imported_count = 0
    for item in data:
        code = item.get('code')
        if not code:
             code = f"ART-{uuid.uuid4().hex[:8].upper()}"
        
        # Avoid duplicates
        if Article.query.filter_by(code=code).first():
            continue

        new_article = Article(
            code=code,
            name=item.get('name', 'Sans nom'),
            category=item.get('category', 'Général'),
            quantity=float(item.get('quantity', 0.0)),
            threshold=float(item.get('threshold', 10.0)),
            location=item.get('location'),
            supplier=item.get('supplier'),
            remarks=item.get('remarks')
        )
        db.session.add(new_article)
        imported_count += 1
    
    db.session.commit()
    return jsonify({'message': f'{imported_count} articles importés avec succès'})

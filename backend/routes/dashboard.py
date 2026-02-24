from flask import Blueprint, jsonify
from backend.models import Article, Movement, db
from sqlalchemy import func
from datetime import datetime, timedelta

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/stats', methods=['GET'])
def get_stats():
    total_articles = Article.query.count()
    low_stock_articles = Article.query.filter(Article.quantity <= Article.threshold).all()
    
    # Simple rotation: total OUT movements in last 30 days
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    rotation_count = db.session.query(func.sum(Movement.quantity)).filter(
        Movement.type == 'OUT',
        Movement.timestamp >= thirty_days_ago
    ).scalar() or 0
    
    return jsonify({
        'total_articles': total_articles,
        'low_stock_count': len(low_stock_articles),
        'low_stock_items': [a.to_dict() for a in low_stock_articles],
        'monthly_rotation': rotation_count
    })

@dashboard_bp.route('/replenishment', methods=['GET'])
def get_replenishment_needs():
    # Items where quantity is below certain threshold
    items = Article.query.filter(Article.quantity <= Article.threshold).all()
    needs = []
    for item in items:
        needs.append({
            'code': item.code,
            'name': item.name,
            'current_quantity': item.quantity,
            'threshold': item.threshold,
            'suggested_refill': item.threshold * 2 - item.quantity # Simple logic
        })
    return jsonify(needs)

from datetime import datetime, timedelta
from backend.models import Article, Movement, db
from sqlalchemy import func

def get_ai_recommendations():
    recommendations = []
    
    # 1. Stock Out Prediction
    # Analyze movements in the last 30 days
    last_30_days = datetime.utcnow() - timedelta(days=30)
    
    articles = Article.query.all()
    for article in articles:
        # Get total OUT quantity in last 30 days
        out_sum = db.session.query(func.sum(Movement.quantity)).filter(
            Movement.article_id == article.id,
            Movement.type == 'OUT',
            Movement.timestamp >= last_30_days
        ).scalar() or 0
        
        daily_usage = out_sum / 30
        if daily_usage > 0:
            days_left = article.quantity / daily_usage
            if days_left < 7:
                recommendations.append({
                    'type': 'warning',
                    'title': 'Risque de rupture imminent',
                    'message': f"L'article {article.name} ({article.code}) sera épuisé dans environ {int(days_left)} jours au rythme actuel.",
                    'article_id': article.id
                })
        
        # 2. Re-order threshold check
        if article.quantity <= article.threshold:
            recommendations.append({
                'type': 'alert',
                'title': 'Seuil critique atteint',
                'message': f"Le stock de {article.name} est à {article.quantity}, ce qui est inférieur ou égal au seuil de {article.threshold}.",
                'article_id': article.id
            })

    # 3. Location Optimization (Fast moving items)
    # Most moved items in the last 30 days
    fast_movers = db.session.query(
        Movement.article_id, 
        func.count(Movement.id).label('move_count')
    ).filter(
        Movement.timestamp >= last_30_days
    ).group_by(Movement.article_id).order_by(func.count(Movement.id).desc()).limit(5).all()
    
    for am in fast_movers:
        art = Article.query.get(am.article_id)
        if art and (not art.location or 'CA' not in art.location):
            recommendations.append({
                'type': 'info',
                'title': 'Optimisation logistique',
                'message': f"L'article {art.name} a une forte rotation ({am.move_count} mouvements/mois). Pensez à le rapprocher d'une zone CA pour gagner du temps.",
                'article_id': art.id
            })

    # 4. Quality Insights
    # Check if there's an unusual amount of RETOUCHE movements
    recent_retouches = db.session.query(func.sum(Movement.quantity)).filter(
        Movement.type == 'RETOUCHE',
        Movement.timestamp >= last_30_days
    ).scalar() or 0
    
    total_in = db.session.query(func.sum(Movement.quantity)).filter(
        Movement.type == 'IN',
        Movement.timestamp >= last_30_days
    ).scalar() or 1 # avoid div by zero
    
    retouche_rate = (recent_retouches / total_in) * 100
    if retouche_rate > 15:
        recommendations.append({
            'type': 'insight',
            'title': 'Alerte Qualité Globale',
            'message': f"Le taux de retouche global est élevé ({int(retouche_rate)}%). Une inspection des processus de production récents est conseillée.",
        })

    return recommendations

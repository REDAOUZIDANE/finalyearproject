from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, date

db = SQLAlchemy()

class Article(db.Model):
    __tablename__ = 'articles'
    
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(50), unique=True, nullable=True) # [TYPE]-[CAT]-[NUM]
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(20), nullable=False) # RUB, BTN, ETQ, TYP...
    quantity = db.Column(db.Float, default=0.0)
    retouche_quantity = db.Column(db.Float, default=0.0)
    dechet_quantity = db.Column(db.Float, default=0.0)
    threshold = db.Column(db.Float, default=10.0) # Critical level
    location = db.Column(db.String(100))
    supplier = db.Column(db.String(100))
    remarks = db.Column(db.Text)
    image_url = db.Column(db.String(255))
    audio_url = db.Column(db.String(255))
    invoice_url = db.Column(db.String(255))  # Fichier facture (PDF ou image)
    invoice_date = db.Column(db.Date)         # Date d'achat / réception
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    movements = db.relationship('Movement', backref='article', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'code': self.code,
            'name': self.name,
            'category': self.category,
            'quantity': self.quantity,
            'retouche_quantity': self.retouche_quantity,
            'dechet_quantity': self.dechet_quantity,
            'threshold': self.threshold,
            'location': self.location,
            'supplier': self.supplier,
            'remarks': self.remarks,
            'image_url': self.image_url,
            'audio_url': self.audio_url,
            'invoice_url': self.invoice_url,
            'invoice_date': self.invoice_date.isoformat() if self.invoice_date else None,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

class Movement(db.Model):
    __tablename__ = 'movements'
    
    id = db.Column(db.Integer, primary_key=True)
    article_id = db.Column(db.Integer, db.ForeignKey('articles.id'), nullable=False)
    type = db.Column(db.String(20), nullable=False) # IN, OUT, RETOUCHE, DECHET, FIX_RETOUCHE
    quantity = db.Column(db.Float, nullable=False)
    reason = db.Column(db.String(255))
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'article_id': self.article_id,
            'type': self.type,
            'quantity': self.quantity,
            'reason': self.reason,
            'timestamp': self.timestamp.isoformat()
        }

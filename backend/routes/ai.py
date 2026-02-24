from flask import Blueprint, jsonify
from backend.services.ai_service import get_ai_recommendations

ai_bp = Blueprint('ai', __name__)

@ai_bp.route('/recommendations', methods=['GET'])
def recommendations():
    try:
        data = get_ai_recommendations()
        return jsonify(data), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

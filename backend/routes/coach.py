from datetime import datetime, timezone
from flask import Blueprint, request, jsonify

coach_bp = Blueprint('coach', __name__, url_prefix='/api/coach')

PIECE_VALUES = {'p': 1.0, 'n': 3.0, 'b': 3.2, 'r': 5.0, 'q': 9.0, 'k': 0.0}

def evaluate_fen(fen: str):
    if not fen:
        return {'score': 0, 'advice': 'Standard starting position. Control the center with e4 or d4!'}

    parts = fen.split(' ')
    rows = parts[0].split('/')
    active_color = parts[1] if len(parts) > 1 else 'w'

    white_material = 0.0
    black_material = 0.0

    for row in rows:
        for char in row:
            lower = char.lower()
            if lower in PIECE_VALUES:
                val = PIECE_VALUES[lower]
                if char.isupper():
                    white_material += val
                else:
                    black_material += val

    diff = round(white_material - black_material, 1)

    if abs(diff) <= 0.5:
        advice = 'Material is balanced. Focus on king safety, active piece outposts, and controlling key open files.'
    elif diff > 0:
        advice = f"White leads in material by +{diff}. Simplify trades when ahead to convert smoothly into a winning endgame!"
    else:
        advice = f"Black leads in material by +{abs(diff)}. Look for dynamic counterplay, fork opportunities, and active piece play!"

    return {
        'diff': diff,
        'activeColor': active_color,
        'advice': advice,
        'whiteMaterial': white_material,
        'blackMaterial': black_material,
    }

@coach_bp.route('/analyze', methods=['POST'])
def analyze_position():
    data = request.get_json(silent=True) or {}
    fen = data.get('fen', '')
    analysis = evaluate_fen(fen)

    return jsonify({
        'success': True,
        'analysis': analysis,
        'timestamp': datetime.now(timezone.utc).isoformat(),
    }), 200

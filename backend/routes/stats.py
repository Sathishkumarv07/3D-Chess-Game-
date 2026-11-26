import math
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from backend.data.store import read_collection, write_collection

stats_bp = Blueprint('stats', __name__, url_prefix='/api/stats')

DEFAULT_LEADERBOARD = [
    {'name': 'Magnus_3D',      'elo': 2882, 'wins': 412, 'winRate': 84, 'streak': 12, 'avatar': '👑'},
    {'name': 'Hikaru_Stream',  'elo': 2840, 'wins': 389, 'winRate': 81, 'streak': 8,  'avatar': '⚡'},
    {'name': 'Grandmaster_AI', 'elo': 2750, 'wins': 301, 'winRate': 79, 'streak': 5,  'avatar': '🤖'},
    {'name': 'CyberKnight99',  'elo': 2420, 'wins': 210, 'winRate': 72, 'streak': 3,  'avatar': '🛡️'},
    {'name': 'VortexGambit',   'elo': 2310, 'wins': 178, 'winRate': 68, 'streak': 2,  'avatar': '🌀'},
    {'name': 'ChessEnthusiast','elo': 2190, 'wins': 145, 'winRate': 64, 'streak': 1,  'avatar': '♟️'},
    {'name': 'QuantumMaster',  'elo': 2050, 'wins': 123, 'winRate': 60, 'streak': 4,  'avatar': '⚛️'},
]

def calc_elo(my_elo: int, opponent_elo: int, result: str):
    k = 32
    score = 1.0 if result == 'win' else (0.5 if result == 'draw' else 0.0)
    expected = 1.0 / (1.0 + math.pow(10, (opponent_elo - my_elo) / 400.0))
    change = round(k * (score - expected))
    new_elo = max(800, my_elo + change)
    return new_elo, change

@stats_bp.route('/leaderboard', methods=['GET'])
def get_leaderboard():
    custom = read_collection('leaderboard', DEFAULT_LEADERBOARD)
    sorted_lb = sorted(custom, key=lambda x: x.get('elo', 1200), reverse=True)
    for idx, player in enumerate(sorted_lb):
        player['rank'] = idx + 1
    return jsonify({'success': True, 'leaderboard': sorted_lb}), 200

@stats_bp.route('/history', methods=['GET'])
def get_history():
    history = read_collection('matches', [])
    return jsonify({'success': True, 'history': history}), 200

@stats_bp.route('/game', methods=['POST'])
def record_game():
    data = request.get_json(silent=True) or {}
    result = data.get('result', 'draw')
    game_data = data.get('gameData', {})

    opponent = game_data.get('opponent', 'ChessX AI')
    opponent_elo = int(game_data.get('opponentElo', 1500))
    current_elo = int(game_data.get('currentElo', 1200))
    moves = int(game_data.get('moves', 0))
    duration = game_data.get('duration', '—')
    opening = game_data.get('opening', '—')
    mode = game_data.get('mode', 'ai')
    player_name = game_data.get('playerName', 'Player')

    new_elo, change = calc_elo(current_elo, opponent_elo, result)

    match_entry = {
        'id': f"m_{int(datetime.now().timestamp() * 1000)}",
        'result': result,
        'opponent': opponent,
        'opponentElo': opponent_elo,
        'eloChange': change,
        'newElo': new_elo,
        'moves': moves,
        'duration': duration,
        'opening': opening,
        'mode': mode,
        'playerName': player_name,
        'playedAt': datetime.now(timezone.utc).isoformat(),
    }

    matches = read_collection('matches', [])
    matches.insert(0, match_entry)
    if len(matches) > 100:
        matches = matches[:100]
    write_collection('matches', matches)

    # Update leaderboard
    lb = read_collection('leaderboard', DEFAULT_LEADERBOARD)
    existing = next((p for p in lb if p.get('name') == player_name), None)
    if existing:
        existing['elo'] = new_elo
        if result == 'win':
            existing['wins'] = existing.get('wins', 0) + 1
    else:
        lb.append({
            'name': player_name,
            'elo': new_elo,
            'wins': 1 if result == 'win' else 0,
            'winRate': 100 if result == 'win' else 0,
            'streak': 1 if result == 'win' else 0,
            'avatar': '🎮',
        })
    write_collection('leaderboard', lb)

    return jsonify({
        'success': True,
        'newElo': new_elo,
        'eloChange': change,
        'match': match_entry,
    }), 200

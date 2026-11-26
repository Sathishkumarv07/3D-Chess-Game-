import time
import json
import secrets
from flask import Blueprint, request, jsonify, Response

rooms_bp = Blueprint('rooms', __name__, url_prefix='/api/rooms')

INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

# In-memory rooms cache
active_rooms = {}

@rooms_bp.route('/create', methods=['POST'])
def create_room():
    data = request.get_json(silent=True) or {}
    player_name = data.get('playerName', 'Player 1')
    player_id = data.get('playerId', 'p1')
    time_control = data.get('timeControl', {'id': 'rapid10', 'time': 600})

    room_code = secrets.token_hex(3).upper()

    room = {
        'code': room_code,
        'createdAt': int(time.time() * 1000),
        'status': 'waiting',
        'whitePlayer': {'id': player_id, 'name': player_name, 'color': 'w'},
        'blackPlayer': None,
        'fen': INITIAL_FEN,
        'activeColor': 'w',
        'moveLog': [],
        'lastMove': None,
        'timeControl': time_control,
        'result': None,
        'version': 1,
    }

    active_rooms[room_code] = room

    return jsonify({
        'success': True,
        'roomCode': room_code,
        'room': room,
        'color': 'w',
    }), 201

@rooms_bp.route('/join', methods=['POST'])
def join_room():
    data = request.get_json(silent=True) or {}
    room_code = data.get('roomCode', '').strip().upper()
    player_name = data.get('playerName', 'Player 2')
    player_id = data.get('playerId', 'p2')

    room = active_rooms.get(room_code)
    if not room:
        return jsonify({'success': False, 'error': 'Room not found. Check the code and try again.'}), 404

    # Check if user is already one of the players
    if room['whitePlayer']['id'] == player_id:
        color = 'w'
    elif room.get('blackPlayer') and room['blackPlayer']['id'] == player_id:
        color = 'b'
    elif room.get('blackPlayer'):
        return jsonify({'success': False, 'error': 'Room is already full.'}), 403
    else:
        room['blackPlayer'] = {'id': player_id, 'name': player_name, 'color': 'b'}
        room['status'] = 'playing'
        room['version'] += 1
        color = 'b'

    return jsonify({
        'success': True,
        'roomCode': room_code,
        'room': room,
        'color': color,
    }), 200

@rooms_bp.route('/<room_code>', methods=['GET'])
def get_room(room_code):
    code = room_code.strip().upper()
    room = active_rooms.get(code)
    if not room:
        return jsonify({'success': False, 'error': 'Room not found.'}), 404
    return jsonify({'success': True, 'room': room}), 200

@rooms_bp.route('/<room_code>/move', methods=['POST'])
def make_move(room_code):
    code = room_code.strip().upper()
    room = active_rooms.get(code)
    if not room:
        return jsonify({'success': False, 'error': 'Room not found.'}), 404

    data = request.get_json(silent=True) or {}
    move = data.get('move')
    san = data.get('san', '')
    fen = data.get('fen')
    player_id = data.get('playerId')

    if not move or not fen:
        return jsonify({'success': False, 'error': 'Invalid move data.'}), 400

    room['fen'] = fen
    room['lastMove'] = move
    room['moveLog'].append({**move, 'san': san, 'by': player_id, 'at': int(time.time() * 1000)})
    room['activeColor'] = 'b' if room['activeColor'] == 'w' else 'w'
    room['version'] += 1

    return jsonify({'success': True, 'room': room}), 200

@rooms_bp.route('/<room_code>/resign', methods=['POST'])
def resign_game(room_code):
    code = room_code.strip().upper()
    room = active_rooms.get(code)
    if not room:
        return jsonify({'success': False, 'error': 'Room not found.'}), 404

    data = request.get_json(silent=True) or {}
    player_id = data.get('playerId')

    resigning_white = room['whitePlayer']['id'] == player_id
    winner = 'Black' if resigning_white else 'White'

    room['status'] = 'ended'
    room['result'] = f"{winner} wins by resignation"
    room['version'] += 1

    return jsonify({'success': True, 'room': room}), 200

@rooms_bp.route('/<room_code>/stream', methods=['GET'])
def stream_room(room_code):
    code = room_code.strip().upper()

    def event_stream():
        last_version = 0
        while True:
            room = active_rooms.get(code)
            if room and room['version'] > last_version:
                last_version = room['version']
                yield f"data: {json.dumps({'type': 'sync', 'room': room})}\n\n"
            time.sleep(0.5)

    return Response(event_stream(), mimetype='text/event-stream', headers={
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
    })

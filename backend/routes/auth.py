import hashlib
import secrets
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from backend.data.store import read_collection, write_collection

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode('utf-8')).hexdigest()

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json(silent=True) or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    name = data.get('name', '').strip()

    if not email or not password or not name:
        return jsonify({'success': False, 'error': 'Email, password, and name are required.'}), 400

    users = read_collection('users', [])
    if any(u.get('email') == email for u in users):
        return jsonify({'success': False, 'error': 'Account with this email already exists.'}), 409

    user_id = 'usr_' + secrets.token_hex(6)
    new_user = {
        'id': user_id,
        'email': email,
        'name': name,
        'passwordHash': hash_password(password),
        'elo': 1200,
        'createdAt': datetime.now(timezone.utc).isoformat(),
    }

    users.append(new_user)
    write_collection('users', users)

    token = 'tok_' + secrets.token_hex(16)
    sessions = read_collection('sessions', {})
    sessions[token] = {
        'userId': new_user['id'],
        'email': new_user['email'],
        'name': new_user['name'],
        'elo': new_user['elo'],
    }
    write_collection('sessions', sessions)

    return jsonify({
        'success': True,
        'token': token,
        'user': {
            'id': new_user['id'],
            'email': new_user['email'],
            'name': new_user['name'],
            'elo': new_user['elo'],
        }
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'success': False, 'error': 'Email and password are required.'}), 400

    users = read_collection('users', [])
    user = next((u for u in users if u.get('email') == email), None)

    if not user or user.get('passwordHash') != hash_password(password):
        return jsonify({'success': False, 'error': 'Invalid email or password.'}), 401

    token = 'tok_' + secrets.token_hex(16)
    sessions = read_collection('sessions', {})
    sessions[token] = {
        'userId': user['id'],
        'email': user['email'],
        'name': user['name'],
        'elo': user.get('elo', 1200),
    }
    write_collection('sessions', sessions)

    return jsonify({
        'success': True,
        'token': token,
        'user': {
            'id': user['id'],
            'email': user['email'],
            'name': user['name'],
            'elo': user.get('elo', 1200),
        }
    }), 200

@auth_bp.route('/me', methods=['GET'])
def get_me():
    auth_header = request.headers.get('Authorization', '')
    token = auth_header.replace('Bearer ', '').strip()

    sessions = read_collection('sessions', {})
    session = sessions.get(token)

    if not session:
        return jsonify({'success': False, 'error': 'Not authenticated.'}), 401

    return jsonify({'success': True, 'user': session}), 200

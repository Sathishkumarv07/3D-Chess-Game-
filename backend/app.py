import os
from datetime import datetime, timezone
from flask import Flask, jsonify
from flask_cors import CORS

from backend.routes.auth import auth_bp
from backend.routes.stats import stats_bp
from backend.routes.rooms import rooms_bp
from backend.routes.coach import coach_bp

def create_app():
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Register API blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(stats_bp)
    app.register_blueprint(rooms_bp)
    app.register_blueprint(coach_bp)

    @app.route('/api/health')
    @app.route('/api')
    def health_check():
        return jsonify({
            'status': 'online',
            'service': 'ChessX Python Backend Engine',
            'version': '1.0.0',
            'framework': 'Flask 3.x (Python 3.13)',
            'timestamp': datetime.now(timezone.utc).isoformat(),
        })

    return app

app = create_app()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    print(f"[ChessX Python Backend] Running on http://127.0.0.1:{port}")
    app.run(host='0.0.0.0', port=port, debug=False)

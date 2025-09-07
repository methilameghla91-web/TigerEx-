#!/usr/bin/env python3
"""
TigerEx Ultimate Super Admin Service
Advanced admin panel with comprehensive platform management
"""

from flask import Flask, request, jsonify, g
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from functools import wraps
import jwt
import bcrypt
import redis
import psycopg2
from psycopg2.extras import RealDictCursor
import os
import logging
from datetime import datetime, timedelta
import json
from typing import Dict, List, Optional, Any
import uuid
from dataclasses import dataclass, asdict
import smtplib
from email.mime.text import MimeText
from email.mime.multipart import MimeMultipart

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('JWT_SECRET', 'your-super-secret-key')

# CORS configuration
CORS(app, origins=os.getenv('CORS_ORIGIN', 'http://localhost:3000').split(','))

# Rate limiting
limiter = Limiter(
    app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

# Redis connection
try:
    redis_client = redis.Redis.from_url(os.getenv('REDIS_URL', 'redis://localhost:6379'))
    redis_client.ping()
    logger.info("Redis connection established")
except Exception as e:
    logger.error(f"Redis connection failed: {e}")
    redis_client = None

# Database connection
def get_db_connection():
    """Get PostgreSQL database connection"""
    try:
        conn = psycopg2.connect(
            os.getenv('DATABASE_URL', 'postgresql://localhost:5432/tigerex_ultimate'),
            cursor_factory=RealDictCursor
        )
        return conn
    except Exception as e:
        logger.error(f"Database connection failed: {e}")
        return None

@dataclass
class AdminUser:
    """Admin user data class"""
    id: str
    email: str
    first_name: str
    last_name: str
    role: str
    permissions: List[str]
    is_super_admin: bool
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime] = None

@dataclass
class SystemStats:
    """System statistics data class"""
    total_users: int
    active_users: int
    total_trades: int
    daily_volume: float
    total_pairs: int
    pending_kyc: int
    support_tickets: int
    system_health: Dict[str, str]

# Authentication decorator
def require_auth(f):
    """Require valid JWT token"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({
                'success': False,
                'message': 'Authorization token required',
                'error': 'Missing authorization header'
            }), 401
        
        try:
            # Remove 'Bearer ' prefix
            token = token.replace('Bearer ', '')
            payload = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            g.current_user = payload
        except jwt.ExpiredSignatureError:
            return jsonify({
                'success': False,
                'message': 'Token expired',
                'error': 'Token has expired'
            }), 401
        except jwt.InvalidTokenError:
            return jsonify({
                'success': False,
                'message': 'Invalid token',
                'error': 'Token validation failed'
            }), 401
        
        return f(*args, **kwargs)
    return decorated_function

def require_super_admin(f):
    """Require super admin privileges"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not g.current_user.get('is_super_admin', False):
            return jsonify({
                'success': False,
                'message': 'Super admin access required',
                'error': 'Insufficient permissions'
            }), 403
        return f(*args, **kwargs)
    return decorated_function

def require_admin(f):
    """Require admin privileges"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not g.current_user.get('is_admin', False):
            return jsonify({
                'success': False,
                'message': 'Admin access required',
                'error': 'Insufficient permissions'
            }), 403
        return f(*args, **kwargs)
    return decorated_function

# Utility functions
def generate_response(success: bool, message: str, data: Any = None, error: str = None) -> Dict:
    """Generate standardized API response"""
    response = {
        'success': success,
        'message': message,
        'timestamp': datetime.utcnow().isoformat()
    }
    if data is not None:
        response['data'] = data
    if error:
        response['error'] = error
    return response

def hash_password(password: str) -> str:
    """Hash password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    """Verify password against hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def send_email(to: str, subject: str, body: str) -> bool:
    """Send email notification"""
    try:
        smtp_server = os.getenv('SMTP_HOST', 'smtp.gmail.com')
        smtp_port = int(os.getenv('SMTP_PORT', '587'))
        smtp_user = os.getenv('SMTP_USER')
        smtp_pass = os.getenv('SMTP_PASS')
        
        if not all([smtp_user, smtp_pass]):
            logger.warning("SMTP credentials not configured")
            return False
        
        msg = MimeMultipart()
        msg['From'] = smtp_user
        msg['To'] = to
        msg['Subject'] = subject
        msg.attach(MimeText(body, 'html'))
        
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)
        server.quit()
        
        return True
    except Exception as e:
        logger.error(f"Email sending failed: {e}")
        return False

# Routes

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify(generate_response(
        success=True,
        message='TigerEx Ultimate Super Admin Service is running',
        data={
            'status': 'healthy',
            'version': '2.0.0',
            'features': {
                'user_management': True,
                'trading_management': True,
                'system_monitoring': True,
                'compliance_tools': True,
                'risk_management': True,
                'reporting': True,
                'white_label': True,
                'api_management': True
            },
            'services': {
                'database': 'connected' if get_db_connection() else 'disconnected',
                'redis': 'connected' if redis_client else 'disconnected',
                'email': 'configured' if os.getenv('SMTP_USER') else 'not_configured'
            }
        }
    ))

@app.route('/dashboard', methods=['GET'])
@require_auth
@require_admin
def get_dashboard():
    """Get admin dashboard data"""
    try:
        # Mock data - replace with actual database queries
        stats = SystemStats(
            total_users=125000,
            active_users=45000,
            total_trades=2500000,
            daily_volume=125000000.0,
            total_pairs=5000,
            pending_kyc=150,
            support_tickets=25,
            system_health={
                'api_gateway': 'healthy',
                'trading_engine': 'healthy',
                'matching_engine': 'healthy',
                'database': 'healthy',
                'redis': 'healthy',
                'risk_management': 'healthy'
            }
        )
        
        recent_activities = [
            {
                'id': str(uuid.uuid4()),
                'type': 'user_registration',
                'description': '1,250 new users registered today',
                'count': 1250,
                'timestamp': datetime.utcnow().isoformat(),
                'severity': 'info'
            },
            {
                'id': str(uuid.uuid4()),
                'type': 'trades_executed',
                'description': '15,000 trades executed in the last hour',
                'count': 15000,
                'timestamp': datetime.utcnow().isoformat(),
                'severity': 'info'
            },
            {
                'id': str(uuid.uuid4()),
                'type': 'security_alert',
                'description': '3 suspicious login attempts blocked',
                'count': 3,
                'timestamp': datetime.utcnow().isoformat(),
                'severity': 'warning'
            }
        ]
        
        return jsonify(generate_response(
            success=True,
            message='Dashboard data retrieved successfully',
            data={
                'statistics': asdict(stats),
                'recent_activities': recent_activities,
                'alerts': [
                    {
                        'id': str(uuid.uuid4()),
                        'type': 'maintenance',
                        'message': 'Scheduled maintenance in 2 hours',
                        'severity': 'info',
                        'timestamp': datetime.utcnow().isoformat()
                    }
                ],
                'performance_metrics': {
                    'api_response_time': '45ms',
                    'database_queries_per_second': 1250,
                    'active_connections': 850,
                    'memory_usage': '68%',
                    'cpu_usage': '42%',
                    'disk_usage': '35%'
                }
            }
        ))
        
    except Exception as e:
        logger.error(f"Dashboard error: {e}")
        return jsonify(generate_response(
            success=False,
            message='Failed to retrieve dashboard data',
            error='Internal server error'
        )), 500

@app.route('/users', methods=['GET'])
@require_auth
@require_admin
def get_users():
    """Get users list with filtering and pagination"""
    try:
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 20))
        search = request.args.get('search', '')
        status = request.args.get('status', 'all')
        kyc_status = request.args.get('kyc_status', 'all')
        
        # Mock data - replace with actual database queries
        users = []
        for i in range(1, 101):  # Generate 100 mock users
            user = {
                'id': f'user_{i:06d}',
                'email': f'user{i}@example.com',
                'first_name': f'User{i}',
                'last_name': f'Test{i}',
                'country': 'United States',
                'phone_number': f'+1555000{i:04d}',
                'is_email_verified': i % 3 != 0,
                'is_2fa_enabled': i % 4 == 0,
                'kyc_status': ['pending', 'verified', 'rejected'][i % 3],
                'trading_level': ['basic', 'intermediate', 'advanced'][i % 3],
                'vip_level': ['bronze', 'silver', 'gold', 'platinum'][i % 4],
                'is_active': i % 10 != 0,
                'is_locked': i % 20 == 0,
                'created_at': (datetime.utcnow() - timedelta(days=i)).isoformat(),
                'last_login': (datetime.utcnow() - timedelta(hours=i)).isoformat() if i % 5 != 0 else None,
                'total_balance': f'{(i * 1000):.2f} USDT',
                'trading_volume_30d': f'{(i * 5000):.2f} USDT'
            }
            users.append(user)
        
        # Apply filters
        filtered_users = users
        if search:
            filtered_users = [u for u in filtered_users if search.lower() in u['email'].lower() or search.lower() in f"{u['first_name']} {u['last_name']}".lower()]
        
        if status != 'all':
            if status == 'active':
                filtered_users = [u for u in filtered_users if u['is_active'] and not u['is_locked']]
            elif status == 'inactive':
                filtered_users = [u for u in filtered_users if not u['is_active']]
            elif status == 'locked':
                filtered_users = [u for u in filtered_users if u['is_locked']]
        
        if kyc_status != 'all':
            filtered_users = [u for u in filtered_users if u['kyc_status'] == kyc_status]
        
        # Pagination
        total_users = len(filtered_users)
        start_index = (page - 1) * limit
        end_index = start_index + limit
        paginated_users = filtered_users[start_index:end_index]
        
        return jsonify(generate_response(
            success=True,
            message='Users retrieved successfully',
            data={
                'users': paginated_users,
                'pagination': {
                    'current_page': page,
                    'total_pages': (total_users + limit - 1) // limit,
                    'total_users': total_users,
                    'per_page': limit,
                    'has_next': end_index < total_users,
                    'has_prev': page > 1
                },
                'filters': {
                    'search': search,
                    'status': status,
                    'kyc_status': kyc_status
                }
            }
        ))
        
    except Exception as e:
        logger.error(f"Get users error: {e}")
        return jsonify(generate_response(
            success=False,
            message='Failed to retrieve users',
            error='Internal server error'
        )), 500

@app.route('/users/<user_id>', methods=['GET'])
@require_auth
@require_admin
def get_user_details(user_id):
    """Get detailed user information"""
    try:
        # Mock user data - replace with actual database query
        user = {
            'id': user_id,
            'email': 'user@example.com',
            'first_name': 'John',
            'last_name': 'Doe',
            'country': 'United States',
            'phone_number': '+1555000123',
            'is_email_verified': True,
            'is_2fa_enabled': True,
            'kyc_status': 'verified',
            'trading_level': 'advanced',
            'vip_level': 'gold',
            'is_active': True,
            'is_locked': False,
            'created_at': datetime.utcnow().isoformat(),
            'last_login': datetime.utcnow().isoformat(),
            'profile': {
                'avatar': None,
                'bio': 'Experienced crypto trader',
                'website': 'https://example.com',
                'social_links': {
                    'twitter': '@johndoe',
                    'linkedin': 'johndoe'
                }
            },
            'balances': [
                {'asset': 'BTC', 'balance': '2.5', 'value_usd': '112500.00'},
                {'asset': 'ETH', 'balance': '15.0', 'value_usd': '48000.00'},
                {'asset': 'USDT', 'balance': '25000.0', 'value_usd': '25000.00'}
            ],
            'trading_stats': {
                'total_trades': 1250,
                'volume_30d': '150000.00 USDT',
                'volume_all_time': '2500000.00 USDT',
                'profit_loss_30d': '+5.2%',
                'favorite_pairs': ['BTCUSDT', 'ETHUSDT', 'ADAUSDT']
            },
            'security': {
                'login_history': [
                    {
                        'timestamp': datetime.utcnow().isoformat(),
                        'ip': '192.168.1.100',
                        'user_agent': 'Mozilla/5.0...',
                        'success': True
                    }
                ],
                'trusted_devices': 2,
                'failed_login_attempts': 0
            },
            'compliance': {
                'kyc_documents': [
                    {
                        'type': 'passport',
                        'status': 'verified',
                        'uploaded_at': datetime.utcnow().isoformat()
                    }
                ],
                'aml_status': 'clear',
                'risk_score': 'low'
            }
        }
        
        return jsonify(generate_response(
            success=True,
            message='User details retrieved successfully',
            data={'user': user}
        ))
        
    except Exception as e:
        logger.error(f"Get user details error: {e}")
        return jsonify(generate_response(
            success=False,
            message='Failed to retrieve user details',
            error='Internal server error'
        )), 500

@app.route('/users/<user_id>/actions', methods=['POST'])
@require_auth
@require_admin
def user_actions(user_id):
    """Perform actions on user account"""
    try:
        data = request.get_json()
        action = data.get('action')
        reason = data.get('reason', '')
        
        if not action:
            return jsonify(generate_response(
                success=False,
                message='Action is required',
                error='Missing action parameter'
            )), 400
        
        valid_actions = ['lock', 'unlock', 'verify_kyc', 'reject_kyc', 'reset_password', 'disable_2fa']
        if action not in valid_actions:
            return jsonify(generate_response(
                success=False,
                message='Invalid action',
                error=f'Action must be one of: {", ".join(valid_actions)}'
            )), 400
        
        # Mock action execution - replace with actual implementation
        action_results = {
            'lock': 'User account locked successfully',
            'unlock': 'User account unlocked successfully',
            'verify_kyc': 'KYC verification approved',
            'reject_kyc': 'KYC verification rejected',
            'reset_password': 'Password reset email sent',
            'disable_2fa': '2FA disabled for user'
        }
        
        # Log admin action
        logger.info(f"Admin {g.current_user['email']} performed action '{action}' on user {user_id}. Reason: {reason}")
        
        return jsonify(generate_response(
            success=True,
            message=action_results[action],
            data={
                'action': action,
                'user_id': user_id,
                'performed_by': g.current_user['email'],
                'reason': reason,
                'timestamp': datetime.utcnow().isoformat()
            }
        ))
        
    except Exception as e:
        logger.error(f"User action error: {e}")
        return jsonify(generate_response(
            success=False,
            message='Failed to perform user action',
            error='Internal server error'
        )), 500

@app.route('/trading/pairs', methods=['GET'])
@require_auth
@require_admin
def get_trading_pairs():
    """Get trading pairs management"""
    try:
        # Mock trading pairs data
        pairs = []
        symbols = ['BTC', 'ETH', 'ADA', 'DOT', 'LINK', 'UNI', 'AAVE', 'COMP']
        quote_assets = ['USDT', 'USDC', 'BTC', 'ETH']
        
        for i, base in enumerate(symbols):
            for j, quote in enumerate(quote_assets):
                if base != quote:
                    pair = {
                        'id': f'pair_{i}_{j}',
                        'symbol': f'{base}{quote}',
                        'base_asset': base,
                        'quote_asset': quote,
                        'status': 'active' if (i + j) % 5 != 0 else 'inactive',
                        'price': f'{(1000 + i * 100 + j * 10):.2f}',
                        'change_24h': f'{((i + j) % 10 - 5):.1f}%',
                        'volume_24h': f'{(i + j) * 100000:.0f} {quote}',
                        'trading_fees': {
                            'maker': '0.1%',
                            'taker': '0.1%'
                        },
                        'min_order_size': f'{0.001 * (i + 1):.6f} {base}',
                        'max_order_size': f'{1000 * (i + 1):.2f} {base}',
                        'price_precision': 2,
                        'quantity_precision': 6,
                        'created_at': (datetime.utcnow() - timedelta(days=i * 10)).isoformat(),
                        'last_updated': datetime.utcnow().isoformat()
                    }
                    pairs.append(pair)
        
        return jsonify(generate_response(
            success=True,
            message='Trading pairs retrieved successfully',
            data={
                'pairs': pairs[:50],  # Limit to first 50 pairs
                'total_pairs': len(pairs),
                'active_pairs': len([p for p in pairs if p['status'] == 'active']),
                'inactive_pairs': len([p for p in pairs if p['status'] == 'inactive'])
            }
        ))
        
    except Exception as e:
        logger.error(f"Get trading pairs error: {e}")
        return jsonify(generate_response(
            success=False,
            message='Failed to retrieve trading pairs',
            error='Internal server error'
        )), 500

@app.route('/system/monitoring', methods=['GET'])
@require_auth
@require_admin
def get_system_monitoring():
    """Get system monitoring data"""
    try:
        monitoring_data = {
            'services': {
                'api_gateway': {
                    'status': 'healthy',
                    'response_time': '45ms',
                    'requests_per_minute': 1250,
                    'error_rate': '0.1%',
                    'uptime': '99.99%'
                },
                'trading_engine': {
                    'status': 'healthy',
                    'orders_per_second': 500,
                    'latency': '2ms',
                    'queue_size': 25,
                    'uptime': '99.98%'
                },
                'matching_engine': {
                    'status': 'healthy',
                    'matches_per_second': 200,
                    'latency': '1ms',
                    'order_book_depth': 1000,
                    'uptime': '99.99%'
                },
                'database': {
                    'status': 'healthy',
                    'connections': 45,
                    'queries_per_second': 850,
                    'slow_queries': 2,
                    'uptime': '99.95%'
                },
                'redis': {
                    'status': 'healthy',
                    'memory_usage': '68%',
                    'operations_per_second': 2500,
                    'connected_clients': 125,
                    'uptime': '99.99%'
                }
            },
            'infrastructure': {
                'servers': [
                    {
                        'name': 'api-server-1',
                        'status': 'healthy',
                        'cpu_usage': '42%',
                        'memory_usage': '68%',
                        'disk_usage': '35%',
                        'network_io': '125 MB/s'
                    },
                    {
                        'name': 'trading-server-1',
                        'status': 'healthy',
                        'cpu_usage': '78%',
                        'memory_usage': '85%',
                        'disk_usage': '45%',
                        'network_io': '250 MB/s'
                    }
                ],
                'load_balancers': [
                    {
                        'name': 'main-lb',
                        'status': 'healthy',
                        'active_connections': 850,
                        'requests_per_minute': 15000,
                        'backend_servers': 4
                    }
                ]
            },
            'alerts': [
                {
                    'id': str(uuid.uuid4()),
                    'severity': 'warning',
                    'message': 'High CPU usage on trading-server-1',
                    'timestamp': datetime.utcnow().isoformat(),
                    'acknowledged': False
                }
            ],
            'metrics': {
                'total_requests_24h': 2500000,
                'average_response_time': '45ms',
                'error_rate_24h': '0.1%',
                'peak_concurrent_users': 15000,
                'data_processed_24h': '2.5 TB'
            }
        }
        
        return jsonify(generate_response(
            success=True,
            message='System monitoring data retrieved successfully',
            data=monitoring_data
        ))
        
    except Exception as e:
        logger.error(f"System monitoring error: {e}")
        return jsonify(generate_response(
            success=False,
            message='Failed to retrieve system monitoring data',
            error='Internal server error'
        )), 500

@app.route('/reports/generate', methods=['POST'])
@require_auth
@require_admin
def generate_report():
    """Generate various admin reports"""
    try:
        data = request.get_json()
        report_type = data.get('report_type')
        date_from = data.get('date_from')
        date_to = data.get('date_to')
        
        if not report_type:
            return jsonify(generate_response(
                success=False,
                message='Report type is required',
                error='Missing report_type parameter'
            )), 400
        
        valid_reports = ['users', 'trading', 'financial', 'compliance', 'security']
        if report_type not in valid_reports:
            return jsonify(generate_response(
                success=False,
                message='Invalid report type',
                error=f'Report type must be one of: {", ".join(valid_reports)}'
            )), 400
        
        # Mock report generation
        report_id = str(uuid.uuid4())
        report_data = {
            'id': report_id,
            'type': report_type,
            'status': 'generating',
            'date_from': date_from,
            'date_to': date_to,
            'created_by': g.current_user['email'],
            'created_at': datetime.utcnow().isoformat(),
            'estimated_completion': (datetime.utcnow() + timedelta(minutes=5)).isoformat()
        }
        
        # In a real implementation, this would trigger background report generation
        logger.info(f"Report generation started: {report_id} ({report_type})")
        
        return jsonify(generate_response(
            success=True,
            message='Report generation started',
            data=report_data
        ))
        
    except Exception as e:
        logger.error(f"Report generation error: {e}")
        return jsonify(generate_response(
            success=False,
            message='Failed to generate report',
            error='Internal server error'
        )), 500

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify(generate_response(
        success=False,
        message='Endpoint not found',
        error='The requested resource does not exist'
    )), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify(generate_response(
        success=False,
        message='Internal server error',
        error='Something went wrong on our end'
    )), 500

@app.errorhandler(429)
def ratelimit_handler(e):
    return jsonify(generate_response(
        success=False,
        message='Rate limit exceeded',
        error='Too many requests'
    )), 429

if __name__ == '__main__':
    port = int(os.getenv('ADMIN_PORT', 8002))
    debug = os.getenv('NODE_ENV', 'development') == 'development'
    
    logger.info(f"🔧 TigerEx Ultimate Super Admin Service starting on port {port}")
    logger.info(f"🌍 Environment: {os.getenv('NODE_ENV', 'development')}")
    logger.info(f"🔐 Debug mode: {debug}")
    
    app.run(host='0.0.0.0', port=port, debug=debug)
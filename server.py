#!/usr/bin/env python3
"""
Servidor Python para o CifraFácil
Sistema completo com SQLite, autenticação e painel admin
"""

import http.server
import socketserver
import json
import os
import re
from urllib.parse import urlparse, parse_qs, unquote
from database import (
    init_database, create_user, authenticate_user, create_session, 
    validate_session, delete_session, create_cifra, get_cifras, 
    get_cifra_by_id, update_cifra, delete_cifra, get_generos,
    get_all_users, toggle_user_status, get_stats, toggle_favorite,
    is_favorite, get_user_favorites
)

PORT = 3000

class CifrasHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory="public", **kwargs)
    
    def log_message(self, format, *args):
        # Silenciar logs
        pass
    
    def send_json_response(self, data, status=200):
        self.send_response(status)
        self.send_header('Content-type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False).encode('utf-8'))
    
    def send_error_response(self, message, status=500):
        self.send_response(status)
        self.send_header('Content-type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps({'error': message}).encode('utf-8'))
    
    def get_auth_token(self):
        """Extrai token do header Authorization"""
        auth_header = self.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            return auth_header[7:]
        return None
    
    def get_current_user(self):
        """Retorna usuário atual baseado no token"""
        token = self.get_auth_token()
        return validate_session(token) if token else None
    
    def read_body(self):
        """Lê o body da requisição"""
        content_length = int(self.headers.get('Content-Length', 0))
        if content_length:
            return self.rfile.read(content_length).decode('utf-8')
        return '{}'
    
    def do_OPTIONS(self):
        """Responde a preflight requests CORS"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()
    
    def do_GET(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        query = parse_qs(parsed_path.query)
        
        # API Routes
        if path == '/api/cifras':
            self.serve_cifras(query)
            return
        elif path.startswith('/api/cifras/'):
            cifra_id = path.split('/')[-1]
            if cifra_id.isdigit():
                self.serve_cifra_detail(int(cifra_id))
                return
        elif path == '/api/generos':
            self.serve_generos()
            return
        elif path == '/api/destaques':
            self.serve_destaques()
            return
        elif path == '/api/me':
            self.serve_current_user()
            return
        elif path == '/api/favorites':
            self.serve_user_favorites()
            return
        elif path == '/api/admin/stats':
            self.serve_admin_stats()
            return
        elif path == '/api/admin/users':
            self.serve_admin_users()
            return
        elif path == '/api/admin/cifras':
            self.serve_admin_cifras(query)
            return
        
        # Static files
        if path == '/':
            self.path = '/index.html'
        
        return super().do_GET()
    
    def do_POST(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path == '/api/auth/register':
            self.handle_register()
            return
        elif path == '/api/auth/login':
            self.handle_login()
            return
        elif path == '/api/auth/logout':
            self.handle_logout()
            return
        elif path == '/api/cifras':
            self.handle_create_cifra()
            return
        elif path.startswith('/api/cifras/'):
            parts = path.split('/')
            if len(parts) >= 4 and parts[-1] == 'favorite':
                cifra_id = parts[-2]
                if cifra_id.isdigit():
                    self.handle_toggle_favorite(int(cifra_id))
                    return
        elif path == '/api/admin/cifras':
            self.handle_admin_create_cifra()
            return
        
        self.send_error_response('Rota não encontrada', 404)
    
    def do_PUT(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path.startswith('/api/cifras/'):
            cifra_id = path.split('/')[-1]
            if cifra_id.isdigit():
                self.handle_update_cifra(int(cifra_id))
                return
        elif path.startswith('/api/admin/cifras/'):
            cifra_id = path.split('/')[-1]
            if cifra_id.isdigit():
                self.handle_admin_update_cifra(int(cifra_id))
                return
        elif path.startswith('/api/admin/users/'):
            user_id = path.split('/')[-1]
            if user_id.isdigit():
                self.handle_admin_toggle_user(int(user_id))
                return
        
        self.send_error_response('Rota não encontrada', 404)
    
    def do_DELETE(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path.startswith('/api/cifras/'):
            cifra_id = path.split('/')[-1]
            if cifra_id.isdigit():
                self.handle_delete_cifra(int(cifra_id))
                return
        elif path.startswith('/api/admin/cifras/'):
            cifra_id = path.split('/')[-1]
            if cifra_id.isdigit():
                self.handle_admin_delete_cifra(int(cifra_id))
                return
        
        self.send_error_response('Rota não encontrada', 404)
    
    # ==================== SERVIÇOS ====================
    
    def serve_cifras(self, query):
        """Lista cifras com filtros"""
        search = query.get('search', [''])[0]
        genero = query.get('genero', [''])[0]
        
        cifras = get_cifras(search=search, genero=genero)
        self.send_json_response(cifras)
    
    def serve_cifra_detail(self, cifra_id):
        """Obtém detalhes de uma cifra"""
        cifra = get_cifra_by_id(cifra_id)
        if cifra:
            # Verifica se é favorito do usuário atual
            user = self.get_current_user()
            if user:
                cifra['is_favorite'] = is_favorite(user['id'], cifra_id)
            self.send_json_response(cifra)
        else:
            self.send_error_response('Cifra não encontrada', 404)
    
    def serve_generos(self):
        """Lista gêneros"""
        generos = get_generos()
        self.send_json_response(generos)
    
    def serve_destaques(self):
        """Cifras em destaque"""
        cifras = get_cifras(limit=8)
        self.send_json_response(cifras)
    
    def serve_current_user(self):
        """Dados do usuário logado"""
        user = self.get_current_user()
        if user:
            self.send_json_response(user)
        else:
            self.send_error_response('Não autenticado', 401)
    
    def serve_user_favorites(self):
        """Favoritos do usuário"""
        user = self.get_current_user()
        if not user:
            self.send_error_response('Não autenticado', 401)
            return
        
        cifras = get_user_favorites(user['id'])
        self.send_json_response(cifras)
    
    # ==================== AUTENTICAÇÃO ====================
    
    def handle_register(self):
        """Registro de novo usuário"""
        try:
            data = json.loads(self.read_body())
            username = data.get('username', '').strip()
            email = data.get('email', '').strip()
            password = data.get('password', '')
            name = data.get('name', '').strip()
            
            if not username or not email or not password:
                self.send_error_response('Dados incompletos', 400)
                return
            
            if len(password) < 6:
                self.send_error_response('Senha deve ter pelo menos 6 caracteres', 400)
                return
            
            user_id = create_user(username, email, password, name)
            if user_id:
                self.send_json_response({'message': 'Usuário criado com sucesso!', 'user_id': user_id})
            else:
                self.send_error_response('Username ou email já existe', 409)
        except Exception as e:
            self.send_error_response(str(e))
    
    def handle_login(self):
        """Login de usuário"""
        try:
            data = json.loads(self.read_body())
            username_or_email = data.get('username', '').strip()
            password = data.get('password', '')
            
            user = authenticate_user(username_or_email, password)
            if user:
                token = create_session(user['id'])
                self.send_json_response({
                    'token': token,
                    'user': user
                })
            else:
                self.send_error_response('Credenciais inválidas', 401)
        except Exception as e:
            self.send_error_response(str(e))
    
    def handle_logout(self):
        """Logout de usuário"""
        token = self.get_auth_token()
        if token:
            delete_session(token)
        self.send_json_response({'message': 'Logout realizado'})
    
    # ==================== CIFRAS (USUÁRIO) ====================
    
    def handle_create_cifra(self):
        """Cria nova cifra (usuário)"""
        user = self.get_current_user()
        if not user:
            self.send_error_response('Não autenticado', 401)
            return
        
        try:
            data = json.loads(self.read_body())
            titulo = data.get('titulo', '').strip()
            artista = data.get('artista', '').strip()
            genero = data.get('genero', '').strip()
            cifra_text = data.get('cifra', '').strip()
            album = data.get('album', '').strip() or None
            ano = data.get('ano')
            acordes = data.get('acordes', [])
            
            if not titulo or not artista or not genero or not cifra_text:
                self.send_error_response('Dados incompletos', 400)
                return
            
            cifra_id = create_cifra(
                titulo=titulo,
                artista=artista,
                genero=genero,
                cifra_text=cifra_text,
                user_id=user['id'],
                album=album,
                ano=ano,
                acordes=acordes
            )
            
            self.send_json_response({
                'message': 'Cifra enviada para aprovação!',
                'cifra_id': cifra_id
            })
        except Exception as e:
            self.send_error_response(str(e))
    
    def handle_update_cifra(self, cifra_id):
        """Atualiza cifra (apenas dono)"""
        user = self.get_current_user()
        if not user:
            self.send_error_response('Não autenticado', 401)
            return
        
        cifra = get_cifra_by_id(cifra_id)
        if not cifra:
            self.send_error_response('Cifra não encontrada', 404)
            return
        
        if cifra['user_id'] != user['id'] and not user['is_admin']:
            self.send_error_response('Sem permissão', 403)
            return
        
        try:
            data = json.loads(self.read_body())
            update_cifra(cifra_id, **data)
            self.send_json_response({'message': 'Cifra atualizada!'})
        except Exception as e:
            self.send_error_response(str(e))
    
    def handle_delete_cifra(self, cifra_id):
        """Remove cifra (apenas dono)"""
        user = self.get_current_user()
        if not user:
            self.send_error_response('Não autenticado', 401)
            return
        
        cifra = get_cifra_by_id(cifra_id)
        if not cifra:
            self.send_error_response('Cifra não encontrada', 404)
            return
        
        if cifra['user_id'] != user['id'] and not user['is_admin']:
            self.send_error_response('Sem permissão', 403)
            return
        
        delete_cifra(cifra_id)
        self.send_json_response({'message': 'Cifra removida!'})
    
    def handle_toggle_favorite(self, cifra_id):
        """Adiciona/remove favorito"""
        user = self.get_current_user()
        if not user:
            self.send_error_response('Não autenticado', 401)
            return
        
        is_fav = toggle_favorite(user['id'], cifra_id)
        self.send_json_response({'is_favorite': is_fav})
    
    # ==================== ADMIN ====================
    
    def serve_admin_stats(self):
        """Estatísticas para dashboard admin"""
        user = self.get_current_user()
        if not user or not user['is_admin']:
            self.send_error_response('Acesso negado', 403)
            return
        
        stats = get_stats()
        self.send_json_response(stats)
    
    def serve_admin_users(self):
        """Lista usuários (admin)"""
        user = self.get_current_user()
        if not user or not user['is_admin']:
            self.send_error_response('Acesso negado', 403)
            return
        
        users = get_all_users()
        self.send_json_response(users)
    
    def serve_admin_cifras(self, query):
        """Lista todas as cifras para admin"""
        user = self.get_current_user()
        if not user or not user['is_admin']:
            self.send_error_response('Acesso negado', 403)
            return
        
        status = query.get('status', [''])[0]
        cifras = get_cifras(status=status if status else None)
        self.send_json_response(cifras)
    
    def handle_admin_create_cifra(self):
        """Cria cifra aprovada (admin)"""
        user = self.get_current_user()
        if not user or not user['is_admin']:
            self.send_error_response('Acesso negado', 403)
            return
        
        try:
            data = json.loads(self.read_body())
            cifra_id = create_cifra(
                titulo=data['titulo'],
                artista=data['artista'],
                genero=data['genero'],
                cifra_text=data['cifra'],
                user_id=user['id'],
                album=data.get('album'),
                ano=data.get('ano'),
                acordes=data.get('acordes', [])
            )
            # Aprova imediatamente
            update_cifra(cifra_id, status='aprovado')
            self.send_json_response({'message': 'Cifra criada!', 'cifra_id': cifra_id})
        except Exception as e:
            self.send_error_response(str(e))
    
    def handle_admin_update_cifra(self, cifra_id):
        """Atualiza cifra (admin)"""
        user = self.get_current_user()
        if not user or not user['is_admin']:
            self.send_error_response('Acesso negado', 403)
            return
        
        try:
            data = json.loads(self.read_body())
            update_cifra(cifra_id, **data)
            self.send_json_response({'message': 'Cifra atualizada!'})
        except Exception as e:
            self.send_error_response(str(e))
    
    def handle_admin_delete_cifra(self, cifra_id):
        """Remove cifra (admin)"""
        user = self.get_current_user()
        if not user or not user['is_admin']:
            self.send_error_response('Acesso negado', 403)
            return
        
        delete_cifra(cifra_id)
        self.send_json_response({'message': 'Cifra removida!'})
    
    def handle_admin_toggle_user(self, user_id):
        """Ativa/desativa usuário"""
        current_user = self.get_current_user()
        if not current_user or not current_user['is_admin']:
            self.send_error_response('Acesso negado', 403)
            return
        
        if user_id == current_user['id']:
            self.send_error_response('Não pode desativar a si mesmo', 400)
            return
        
        toggle_user_status(user_id)
        self.send_json_response({'message': 'Status atualizado!'})

if __name__ == '__main__':
    # Inicializa banco de dados
    init_database()
    
    os.chdir('/root/.nanobot/workspace/projects/cifras-site')
    
    with socketserver.TCPServer(("0.0.0.0", PORT), CifrasHandler) as httpd:
        print(f"🎵 AcordeCifras rodando em http://localhost:{PORT}")
        print(f"🌐 Acesse também via: http://0.0.0.0:{PORT}")
        print(f"👤 Admin: admin / admin123")
        print("\nPressione Ctrl+C para parar o servidor\n")
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n👋 Servidor encerrado!")

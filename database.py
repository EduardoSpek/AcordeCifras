#!/usr/bin/env python3
"""
Módulo de banco de dados SQLite para CifraFácil
"""

import sqlite3
import hashlib
import secrets
from datetime import datetime
import json

DATABASE_FILE = 'data/cifras.db'

def get_db_connection():
    """Cria conexão com o banco de dados"""
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_database():
    """Inicializa o banco de dados com as tabelas necessárias"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Tabela de usuários
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            name TEXT,
            is_admin BOOLEAN DEFAULT 0,
            is_active BOOLEAN DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP
        )
    ''')
    
    # Tabela de cifras
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS cifras (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            artista TEXT NOT NULL,
            genero TEXT NOT NULL,
            album TEXT,
            ano INTEGER,
            capa TEXT,
            acordes TEXT,  -- JSON array
            cifra TEXT NOT NULL,
            visualizacoes INTEGER DEFAULT 0,
            favoritos INTEGER DEFAULT 0,
            user_id INTEGER,  -- Quem criou a cifra
            status TEXT DEFAULT 'aprovado',  -- pendente, aprovado, rejeitado
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Tabela de favoritos
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            cifra_id INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id),
            FOREIGN KEY (cifra_id) REFERENCES cifras (id),
            UNIQUE(user_id, cifra_id)
        )
    ''')
    
    # Tabela de sessões
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token TEXT UNIQUE NOT NULL,
            expires_at TIMESTAMP NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    conn.commit()
    
    # Criar usuário admin padrão se não existir
    cursor.execute("SELECT id FROM users WHERE username = 'admin'")
    if not cursor.fetchone():
        create_user('admin', 'admin@cifrafacil.com', 'admin123', 'Administrador', is_admin=True)
        print("✅ Usuário admin criado: admin / admin123")
    
    conn.close()
    print("✅ Banco de dados inicializado!")

def hash_password(password):
    """Hash da senha usando SHA-256 com salt"""
    salt = secrets.token_hex(16)
    pwdhash = hashlib.sha256((password + salt).encode()).hexdigest()
    return f"{salt}${pwdhash}"

def verify_password(stored, provided):
    """Verifica se a senha fornecida corresponde ao hash armazenado"""
    salt, hash_value = stored.split('$')
    pwdhash = hashlib.sha256((provided + salt).encode()).hexdigest()
    return pwdhash == hash_value

def create_user(username, email, password, name=None, is_admin=False):
    """Cria um novo usuário"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        password_hash = hash_password(password)
        cursor.execute('''
            INSERT INTO users (username, email, password_hash, name, is_admin)
            VALUES (?, ?, ?, ?, ?)
        ''', (username, email, password_hash, name, is_admin))
        conn.commit()
        return cursor.lastrowid
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()

def authenticate_user(username_or_email, password):
    """Autentica usuário e retorna dados se válido"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT id, username, email, password_hash, name, is_admin, is_active
        FROM users
        WHERE username = ? OR email = ?
    ''', (username_or_email, username_or_email))
    
    user = cursor.fetchone()
    conn.close()
    
    if user and user['is_active'] and verify_password(user['password_hash'], password):
        return {
            'id': user['id'],
            'username': user['username'],
            'email': user['email'],
            'name': user['name'],
            'is_admin': user['is_admin']
        }
    return None

def create_session(user_id, days=7):
    """Cria uma nova sessão para o usuário"""
    from datetime import timedelta
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    token = secrets.token_urlsafe(32)
    expires_at = datetime.now() + timedelta(days=days)
    
    cursor.execute('''
        INSERT INTO sessions (user_id, token, expires_at)
        VALUES (?, ?, ?)
    ''', (user_id, token, expires_at))
    
    conn.commit()
    conn.close()
    
    return token

def validate_session(token):
    """Valida token de sessão"""
    if not token:
        return None
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT s.user_id, u.username, u.email, u.name, u.is_admin
        FROM sessions s
        JOIN users u ON s.user_id = u.id
        WHERE s.token = ? AND s.expires_at > CURRENT_TIMESTAMP
    ''', (token,))
    
    session = cursor.fetchone()
    conn.close()
    
    if session:
        return {
            'id': session['user_id'],
            'username': session['username'],
            'email': session['email'],
            'name': session['name'],
            'is_admin': session['is_admin']
        }
    return None

def delete_session(token):
    """Remove sessão (logout)"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM sessions WHERE token = ?', (token,))
    conn.commit()
    conn.close()

def create_cifra(titulo, artista, genero, cifra_text, user_id=None, album=None, ano=None, capa=None, acordes=None):
    """Cria uma nova cifra"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Se não for admin, a cifra fica pendente
    status = 'aprovado'
    if user_id:
        cursor.execute('SELECT is_admin FROM users WHERE id = ?', (user_id,))
        user = cursor.fetchone()
        if not user or not user['is_admin']:
            status = 'pendente'
    
    acordes_json = json.dumps(acordes) if acordes else '[]'
    
    cursor.execute('''
        INSERT INTO cifras (titulo, artista, genero, album, ano, capa, acordes, cifra, user_id, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (titulo, artista, genero, album, ano, capa, acordes_json, cifra_text, user_id, status))
    
    conn.commit()
    cifra_id = cursor.lastrowid
    conn.close()
    
    return cifra_id

def get_cifras(search=None, genero=None, status='aprovado', limit=None):
    """Lista cifras com filtros opcionais"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = 'SELECT * FROM cifras WHERE 1=1'
    params = []
    
    if status:
        query += ' AND status = ?'
        params.append(status)
    
    if search:
        query += ' AND (LOWER(titulo) LIKE ? OR LOWER(artista) LIKE ?)'
        params.extend([f'%{search.lower()}%', f'%{search.lower()}%'])
    
    if genero and genero != 'todos':
        query += ' AND LOWER(genero) = LOWER(?)'
        params.append(genero)
    
    query += ' ORDER BY visualizacoes DESC'
    
    if limit:
        query += f' LIMIT {limit}'
    
    cursor.execute(query, params)
    cifras = cursor.fetchall()
    conn.close()
    
    return [dict(cifra) for cifra in cifras]

def get_cifra_by_id(cifra_id):
    """Obtém uma cifra específica"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM cifras WHERE id = ?', (cifra_id,))
    cifra = cursor.fetchone()
    
    if cifra:
        # Incrementar visualizações
        cursor.execute('UPDATE cifras SET visualizacoes = visualizacoes + 1 WHERE id = ?', (cifra_id,))
        conn.commit()
    
    conn.close()
    
    if cifra:
        cifra_dict = dict(cifra)
        cifra_dict['acordes'] = json.loads(cifra_dict['acordes']) if cifra_dict['acordes'] else []
        return cifra_dict
    return None

def update_cifra(cifra_id, **kwargs):
    """Atualiza dados de uma cifra"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    allowed_fields = ['titulo', 'artista', 'genero', 'album', 'ano', 'capa', 'acordes', 'cifra', 'status']
    updates = []
    values = []
    
    for key, value in kwargs.items():
        if key in allowed_fields:
            if key == 'acordes':
                value = json.dumps(value)
            updates.append(f"{key} = ?")
            values.append(value)
    
    if updates:
        updates.append("updated_at = CURRENT_TIMESTAMP")
        values.append(cifra_id)
        
        query = f"UPDATE cifras SET {', '.join(updates)} WHERE id = ?"
        cursor.execute(query, values)
        conn.commit()
    
    conn.close()

def delete_cifra(cifra_id):
    """Remove uma cifra"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM cifras WHERE id = ?', (cifra_id,))
    conn.commit()
    conn.close()

def get_generos():
    """Lista todos os gêneros distintos"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT DISTINCT genero FROM cifras WHERE status = "aprovado" ORDER BY genero')
    generos = [row['genero'] for row in cursor.fetchall()]
    conn.close()
    return generos

def get_all_users():
    """Lista todos os usuários (para admin)"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        SELECT id, username, email, name, is_admin, is_active, created_at, last_login
        FROM users ORDER BY created_at DESC
    ''')
    users = cursor.fetchall()
    conn.close()
    return [dict(user) for user in users]

def toggle_user_status(user_id):
    """Ativa/desativa usuário"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('UPDATE users SET is_active = NOT is_active WHERE id = ?', (user_id,))
    conn.commit()
    conn.close()

def get_stats():
    """Estatísticas para dashboard"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    stats = {}
    
    # Total de cifras
    cursor.execute('SELECT COUNT(*) as total FROM cifras')
    stats['total_cifras'] = cursor.fetchone()['total']
    
    # Cifras pendentes
    cursor.execute('SELECT COUNT(*) as total FROM cifras WHERE status = "pendente"')
    stats['cifras_pendentes'] = cursor.fetchone()['total']
    
    # Total de usuários
    cursor.execute('SELECT COUNT(*) as total FROM users')
    stats['total_users'] = cursor.fetchone()['total']
    
    # Total de visualizações
    cursor.execute('SELECT SUM(visualizacoes) as total FROM cifras')
    result = cursor.fetchone()['total']
    stats['total_views'] = result or 0
    
    conn.close()
    return stats

def toggle_favorite(user_id, cifra_id):
    """Adiciona/remove favorito"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Verifica se já existe
    cursor.execute('SELECT id FROM favorites WHERE user_id = ? AND cifra_id = ?', (user_id, cifra_id))
    existing = cursor.fetchone()
    
    if existing:
        # Remove
        cursor.execute('DELETE FROM favorites WHERE user_id = ? AND cifra_id = ?', (user_id, cifra_id))
        cursor.execute('UPDATE cifras SET favoritos = favoritos - 1 WHERE id = ?', (cifra_id,))
        result = False
    else:
        # Adiciona
        cursor.execute('INSERT INTO favorites (user_id, cifra_id) VALUES (?, ?)', (user_id, cifra_id))
        cursor.execute('UPDATE cifras SET favoritos = favoritos + 1 WHERE id = ?', (cifra_id,))
        result = True
    
    conn.commit()
    conn.close()
    return result

def is_favorite(user_id, cifra_id):
    """Verifica se cifra é favorita do usuário"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT id FROM favorites WHERE user_id = ? AND cifra_id = ?', (user_id, cifra_id))
    result = cursor.fetchone()
    conn.close()
    return result is not None

def get_user_favorites(user_id):
    """Lista favoritos do usuário"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        SELECT c.* FROM cifras c
        JOIN favorites f ON c.id = f.cifra_id
        WHERE f.user_id = ? AND c.status = 'aprovado'
        ORDER BY f.created_at DESC
    ''', (user_id,))
    cifras = cursor.fetchall()
    conn.close()
    return [dict(cifra) for cifra in cifras]

if __name__ == '__main__':
    init_database()

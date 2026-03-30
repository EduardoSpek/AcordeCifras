# 🎸 AcordeCifras

> Sistema completo de gerenciamento e visualização de cifras musicais

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://python.org)
[![SQLite](https://img.shields.io/badge/SQLite-3-green.svg)](https://sqlite.org)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4.svg)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📋 Sobre o Projeto

**AcordeCifras** é uma plataforma web para músicos encontrarem, compartilharem e organizarem cifras de músicas. Com interface moderna e intuitiva, o sistema oferece recursos de busca avançada, favoritos, afinador integrado e painel administrativo completo.

### ✨ Funcionalidades Principais

- 🔍 **Busca Inteligente** - Encontre cifras por título, artista ou gênero
- ❤️ **Favoritos** - Salve suas cifras preferidas
- 🎵 **Afinador Integrado** - Afine seu instrumento direto no navegador
- 👤 **Autenticação JWT** - Login seguro com tokens
- 🎛️ **Painel Admin** - Gerenciamento completo de cifras e usuários
- 📱 **Responsivo** - Funciona em desktop, tablet e mobile
- 🎨 **Design Moderno** - Interface inspirada nas melhores plataformas de música

## 🚀 Tecnologias

| Camada | Tecnologia |
|--------|------------|
| **Backend** | Python 3.8+ |
| **Banco de Dados** | SQLite 3 |
| **Frontend** | HTML5, TailwindCSS, JavaScript Vanilla |
| **Autenticação** | JWT (JSON Web Tokens) |
| **Servidor** | Python HTTP Server |

## 📁 Estrutura do Projeto

```
AcordeCifras/
├── 📄 server.py              # Servidor HTTP Python
├── 📄 database.py            # Modelos e operações do banco
├── 📄 package.json           # Configurações do projeto
├── 📁 data/
│   ├── 📄 cifras.db          # Banco SQLite
│   └── 📄 cifras.json        # Dados iniciais
└── 📁 public/                # Arquivos estáticos
    ├── 📄 index.html         # Página inicial
    ├── 📄 login.html         # Tela de login
    ├── 📄 register.html      # Cadastro de usuários
    ├── 📄 dashboard.html     # Painel do usuário
    ├── 📄 admin.html         # Painel administrativo
    └── 📁 js/
        └── 📄 app.js         # Lógica da aplicação
```

## ⚡ Instalação Rápida

### Pré-requisitos

- Python 3.8 ou superior
- pip (gerenciador de pacotes Python)

### Passo a Passo

1. **Clone o repositório:**
```bash
git clone https://github.com/EduardoSpek/AcordeCifras.git
cd AcordeCifras
```

2. **Inicie o servidor:**
```bash
python3 server.py
```

3. **Acesse no navegador:**
```
http://localhost:3000
```

## 🔐 Credenciais Padrão

| Tipo | Usuário | Senha |
|------|---------|-------|
| **Administrador** | `admin` | `admin123` |

> ⚠️ **Importante:** Altere a senha do admin após o primeiro login!

## 📖 Uso

### Para Usuários

1. Acesse a página inicial e navegue pelas cifras
2. Use a barra de busca para encontrar músicas específicas
3. Faça login para salvar favoritos
4. Use o afinador integrado (botão "Afinador" no menu)

### Para Administradores

1. Faça login com as credenciais de admin
2. Acesse o painel administrativo
3. Gerencie cifras:
   - Adicionar novas cifras
   - Editar cifras existentes
   - Aprovar/rejeitar cifras pendentes
   - Excluir cifras

## 🔧 API Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/auth/login` | Autenticação de usuário |
| `POST` | `/api/auth/register` | Cadastro de novo usuário |
| `GET` | `/api/cifras` | Listar todas as cifras |
| `GET` | `/api/cifras/{id}` | Detalhes de uma cifra |
| `POST` | `/api/cifras` | Criar nova cifra (requer auth) |
| `PUT` | `/api/cifras/{id}` | Atualizar cifra (admin) |
| `DELETE` | `/api/cifras/{id}` | Excluir cifra (admin) |
| `POST` | `/api/favorites` | Adicionar aos favoritos |
| `GET` | `/api/favorites` | Listar favoritos do usuário |

## 🛠️ Desenvolvimento

### Resetar Banco de Dados

Para recriar o banco com dados iniciais:

```bash
rm data/cifras.db
python3 -c "from database import init_database; init_database()"
```

### Adicionar Cifras Manualmente

```python
from database import create_cifra

create_cifra(
    titulo="Nome da Música",
    artista="Nome do Artista",
    genero="Samba",
    cifra="C#m7...",
    user_id=1
)
```

## 📝 Roadmap

- [ ] Exportar cifras em PDF
- [ ] Modo offline (PWA)
- [ ] Transposição de acordes automática
- [ ] Integração com Spotify/YouTube
- [ ] App mobile (React Native)
- [ ] Sistema de comentários nas cifras

## 🤝 Contribuição

Contribuições são bem-vindas! Para contribuir:

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 👨‍💻 Autor

**Eduardo Spek** - [@EduardoSpek](https://github.com/EduardoSpek)

---

<p align="center">🎵 Feito com ❤️ para músicos de todo o Brasil 🎵</p>

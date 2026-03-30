# CifraFácil - Site de Cifras

## Versão Estática (Python)

Como o Node.js não está disponível no ambiente, criei uma versão estática completa do site que pode ser servida com Python.

## Como executar:

```bash
cd /root/.nanobot/workspace/projects/cifras-site
python3 server.py
```

O servidor estará disponível em: http://localhost:3000

## Funcionalidades:

- ✅ Design moderno com TailwindCSS
- ✅ Interface inspirada no Banana Cifras
- ✅ Cifras de exemplo (Samba, MPB, Rock, etc.)
- ✅ Busca de cifras
- ✅ Filtro por gênero
- ✅ Visualização detalhada das cifras
- ✅ Layout responsivo
- ✅ Animações e efeitos visuais

## Tecnologias:

- HTML5
- TailwindCSS (via CDN)
- JavaScript Vanilla
- Python (servidor estático)

## Estrutura:

```
cifras-site/
├── public/
│   ├── index.html      # Página principal
│   ├── css/
│   │   └── style.css   # Estilos adicionais
│   └── js/
│       └── app.js        # Lógica da aplicação
├── data/
│   └── cifras.json     # Dados das cifras
└── server.py           # Servidor Python
```

const express = require('express');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Dados de exemplo - Cifras
const cifrasData = [
  {
    id: 1,
    titulo: "Trem das Onze",
    artista: "Adoniran Barbosa",
    genero: "Samba",
    album: "Samba do Arnesto",
    ano: 1964,
    capa: "https://via.placeholder.com/300x300/1a1a2e/e94560?text=Adoniran",
    acordes: ["Dm", "A7", "Gm", "C7", "F", "Bb", "E7", "A"],
    cifra: `[Intro] Dm  A7  Dm  A7

[Verso 1]
Dm                A7
Já passava da hora da saída do trem
Dm                Gm
E o guarda distraído não viu
C7                F
Que o trem das onze já ia partir
Bb                E7
E o rapaz não chegou

[Refrão]
A7                Dm
Ai, que saudade da minha amada
A7                Dm
Que saudade do meu bem
Gm                C7
Se ela não vier eu vou morrer
F                 E7    A7
De tristeza no trem

[Verso 2]
Dm                A7
Eu prometi que ia voltar
Dm                Gm
Pra casa bem cedo pra jantar
C7                F
Mas o samba me pegou
Bb                E7
E o trem já foi embora

[Refrão]
A7                Dm
Ai, que saudade da minha amada
A7                Dm
Que saudade do meu bem
Gm                C7
Se ela não vier eu vou morrer
F                 E7    A7    Dm
De tristeza no trem`,
    visualizacoes: 15420,
    favoritos: 892
  },
  {
    id: 2,
    titulo: "As Rosas Não Falam",
    artista: "Cartola",
    genero: "Samba",
    album: "Cartola (1976)",
    ano: 1976,
    capa: "https://via.placeholder.com/300x300/16213e/e94560?text=Cartola",
    acordes: ["Am", "E7", "Dm", "G7", "C", "F", "B7", "Em"],
    cifra: `[Intro] Am  E7  Am

[Verso 1]
Am                E7
Queixo de lã, boca de rosa
Am                Dm
Olhar de tristeza e de dor
E7                Am
As rosas não falam
Dm                E7
Simplesmente as rosas exalam
Am                E7
O perfume que roubam de ti

[Verso 2]
Am                E7
Ai, meu Deus, ai, meu Deus
Am                Dm
Que vontade de sentir o teu cheiro
E7                Am
Sentir o teu corpo inteiro
Dm                E7
Colado no meu coração

[Refrão]
C                 G7
As rosas não falam
C                 F
Mas sentimos o seu perfume
B7                Em
E o perfume é a tua voz
E7                Am
Que me diz que me ama

[Final]
Am                E7
As rosas não falam
Am
Mas eu sei que me amas`,
    visualizacoes: 23150,
    favoritos: 1245
  },
  {
    id: 3,
    titulo: "Aquarela",
    artista: "Toquinho",
    genero: "MPB",
    album: "Aquarela",
    ano: 1983,
    capa: "https://via.placeholder.com/300x300/0f3460/e94560?text=Toquinho",
    acordes: ["G", "D", "Em", "C", "Am", "Bm", "A7", "D7"],
    cifra: `[Intro] G  D  Em  C  G  D

[Verso 1]
G                 D
Numa folha qualquer
Em                C
Eu desenho um sol amarelo
G                 D
E com cinco ou seis retas
Em                C
É fácil fazer um castelo

[Verso 2]
G                 D
Giro um simples compasso
Em                C
E num círculo eu faço um mundo
G                 D
E um milhão de voltas
Em                C
Pro tempo passar mais fundo

[Refrão]
Am                D
Aquarela, aquarela
G                 Em
Cada um tem a sua pintura
Am                D
Aquarela, aquarela
G                 D
Cada um tem a sua figura

[Ponte]
Bm                A7
E se a gente pintasse
D                 D7
O mundo de outra cor
G                 Em
Seria tão bonito
Am                D
Seria tão melhor`,
    visualizacoes: 18900,
    favoritos: 1056
  },
  {
    id: 4,
    titulo: "Creep",
    artista: "Radiohead",
    genero: "Rock Alternativo",
    album: "Pablo Honey",
    ano: 1993,
    capa: "https://via.placeholder.com/300x300/1a1a2e/4a90d9?text=Radiohead",
    acordes: ["G", "B", "C", "Cm", "Am", "F", "Fm"],
    cifra: `[Intro] G  B  C  Cm

[Verso 1]
G                 B
When you were here before
C                 Cm
Couldn't look you in the eye
G                 B
You're just like an angel
C                 Cm
Your skin makes me cry

[Verso 2]
G                 B
You float like a feather
C                 Cm
In a beautiful world
G                 B
I wish I was special
C                 Cm
You're so fuckin' special

[Refrão]
G                 B
But I'm a creep, I'm a weirdo
C                 Cm
What the hell am I doing here?
G                 B
I don't belong here

[Verso 3]
G                 B
I don't care if it hurts
C                 Cm
I want to have control
G                 B
I want a perfect body
C                 Cm
I want a perfect soul

[Refrão]
G                 B
But I'm a creep, I'm a weirdo
C                 Cm
What the hell am I doing here?
G                 B
I don't belong here

[Ponte]
Am                F
She's running out the door
Fm                C
She's running, she run, run, run`,
    visualizacoes: 45200,
    favoritos: 3200
  },
  {
    id: 5,
    titulo: "Tears in Heaven",
    artista: "Eric Clapton",
    genero: "Soft Rock",
    album: "Rush",
    ano: 1992,
    capa: "https://via.placeholder.com/300x300/16213e/f5a623?text=Clapton",
    acordes: ["A", "E/G#", "F#m", "D", "E", "C#m", "G", "Bm"],
    cifra: `[Intro] A  E/G#  F#m  D  E  A

[Verso 1]
A                 E/G#
Would you know my name
F#m               D
If I saw you in heaven?
A                 E/G#
Would it be the same
F#m               D
If I saw you in heaven?

[Refrão]
E                 F#m
I must be strong and carry on
E                 D                E
'Cause I know I don't belong here in heaven

[Verso 2]
A                 E/G#
Would you hold my hand
F#m               D
If I saw you in heaven?
A                 E/G#
Would you help me stand
F#m               D
If I saw you in heaven?

[Refrão]
E                 F#m
I'll find my way through night and day
E                 D                E
'Cause I know I just can't stay here in heaven

[Ponte]
C#m               G
Time can bring you down
A                 Bm
Time can bend your knees
C#m               G
Time can break your heart
A                 Bm
Have you begging please, begging please`,
    visualizacoes: 32100,
    favoritos: 2100
  },
  {
    id: 6,
    titulo: "Garota de Ipanema",
    artista: "Tom Jobim & Vinicius",
    genero: "Bossa Nova",
    album: "Getz/Gilberto",
    ano: 1964,
    capa: "https://via.placeholder.com/300x300/0f3460/e94560?text=Jobim",
    acordes: ["F", "G7", "Gm7", "C7", "Am", "D7", "Dm", "Bb"],
    cifra: `[Intro] F  G7  F  G7

[Verso 1]
F                 G7
Olha que coisa mais linda
Gm7               C7
Mais cheia de graça
Am                D7
É ela, a menina que vem
Gm7               C7
E que passa

[Verso 2]
F                 G7
Num doce balanço a caminho do mar
Gm7               C7
Moça do corpo dourado do sol de Ipanema
Am                D7
O seu balançado é mais que um poema
Gm7               C7
É a coisa mais linda que eu já vi passar

[Refrão]
Dm                G7
Ah, se ela soubesse
Gm7               C7
Que quando ela passa
Am                D7
O mundo inteirinho se enche de graça
Gm7               C7    F
E fica mais lindo por causa do amor`,
    visualizacoes: 28500,
    favoritos: 1850
  },
  {
    id: 7,
    titulo: "Yellow",
    artista: "Coldplay",
    genero: "Alternative Rock",
    album: "Parachutes",
    ano: 2000,
    capa: "https://via.placeholder.com/300x300/1a1a2e/f5a623?text=Coldplay",
    acordes: ["A", "E", "F#m", "D", "Bm", "G"],
    cifra: `[Intro] A  E  F#m  D  (2x)

[Verso 1]
A                 E
Look at the stars
F#m               D
Look how they shine for you
A                 E
And everything you do
F#m               D
Yeah, they were all yellow

[Verso 2]
A                 E
I came along
F#m               D
I wrote a song for you
A                 E
And all the things you do
F#m               D
And it was called Yellow

[Refrão]
A                 E
So then I took my turn
F#m               D
Oh what a thing to have done
A                 E    F#m  D
And it was all yellow

[Ponte]
D                 A
Your skin, oh yeah your skin and bones
Bm                G
Turn into something beautiful
D                 A
You know, you know I love you so
G
You know I love you so`,
    visualizacoes: 38900,
    favoritos: 2800
  },
  {
    id: 8,
    titulo: "Mas Que Nada",
    artista: "Jorge Ben Jor",
    genero: "Samba-Rock",
    album: "Samba Esquema Novo",
    ano: 1963,
    capa: "https://via.placeholder.com/300x300/16213e/e94560?text=Jorge+Ben",
    acordes: ["Dm", "A7", "Gm", "C7", "F", "Bb", "E7", "Am"],
    cifra: `[Intro] Dm  A7  Dm  A7

[Verso 1]
Dm                A7
O aria raio, obá obá obá
Dm                Gm
Mas que nada, sai da minha frente
C7                F
Que eu quero passar
Bb                E7
Pois o samba está animado
A7                Dm
O que eu quero é sambar

[Verso 2]
Dm                A7
Este samba que é misto de maracatu
Dm                Gm
É samba de preto velho
C7                F
Samba de preto tu
Bb                E7
Mas que nada, um samba como este
A7                Dm
Tão legal, você não vai querer

[Refrão]
Dm                A7
Que eu chegue no final
Dm                Gm
O aria raio, obá obá obá
C7                F
O aria raio, obá obá obá
Bb                E7
O aria raio, obá obá obá
A7                Dm
O aria raio, obá obá obá`,
    visualizacoes: 19800,
    favoritos: 1320
  }
];

// Rotas API

// Listar todas as cifras
app.get('/api/cifras', (req, res) => {
  const { search, genero } = req.query;
  let result = [...cifrasData];
  
  if (search) {
    const term = search.toLowerCase();
    result = result.filter(c => 
      c.titulo.toLowerCase().includes(term) || 
      c.artista.toLowerCase().includes(term)
    );
  }
  
  if (genero && genero !== 'todos') {
    result = result.filter(c => c.genero.toLowerCase() === genero.toLowerCase());
  }
  
  res.json(result);
});

// Obter cifra por ID
app.get('/api/cifras/:id', (req, res) => {
  const cifra = cifrasData.find(c => c.id === parseInt(req.params.id));
  if (!cifra) {
    return res.status(404).json({ error: 'Cifra não encontrada' });
  }
  res.json(cifra);
});

// Listar gêneros
app.get('/api/generos', (req, res) => {
  const generos = [...new Set(cifrasData.map(c => c.genero))];
  res.json(generos);
});

// Cifras em destaque (mais visualizadas)
app.get('/api/destaques', (req, res) => {
  const destaques = [...cifrasData]
    .sort((a, b) => b.visualizacoes - a.visualizacoes)
    .slice(0, 6);
  res.json(destaques);
});

// Página principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🎵 Servidor Cifras rodando em http://localhost:${PORT}`);
  console.log(`🌐 Acesse também via IP da rede: http://0.0.0.0:${PORT}`);
});

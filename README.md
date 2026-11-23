# 🎸 GuitarPulse
### *The Real-Time Interactive Guitar Learning Platform*

[![Tech Dark Theme](https://img.shields.io/badge/Theme-Tech%20Dark%20%2B%20Glassmorphism-0f172a?style=for-the-badge&logo=css3&logoColor=38bdf8)](https://github.com/)
[![Web Audio API](https://img.shields.io/badge/Web%20Audio-Interactive%20Synth%20%26%20Pitch-10b981?style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
[![Web MIDI API](https://img.shields.io/badge/Web%20MIDI-Real--Time%20Input-3b82f6?style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API)
[![Flat.io Embed](https://img.shields.io/badge/Flat.io-Dynamic%20Scores-f59e0b?style=for-the-badge)](https://flat.io/)

---

## ⚡ Sobre o GuitarPulse

O **GuitarPulse** é uma plataforma web interativa de alta performance desenvolvida para acelerar a evolução técnica, mecânica e teórica de guitarristas e violonistas. 

Combinando uma estética **Tech Dark com Glassmorphism** e tecnologias nativas do navegador (Web MIDI, Web Audio e detecção espectral em tempo real), o GuitarPulse transforma rotinas de estudo em uma experiência imersiva, dinâmica e gamificada.

---

## 🌟 Principais Recursos

### 1. 📅 Cronograma de Estudos Diário Estruturado
- Rotina balanceada em **5 Dias de Treino** com opções de 60 minutos (completa) e 30 minutos (express).
- Aquecimento, exercícios cromáticos de independência motora (1-2-3-4), palhetada alternada rigorosa (*alternate picking*) e aplicação imediata em clássicos do rock.
- Suporte a *Backing Tracks* e gravação do próprio aluno para autoavaliação.

### 2. 📖 Dicionário de Acordes CAGED
- Exploração interativa das 5 formas mestras do sistema **CAGED**: **C (Dó)**, **A (Lá)**, **G (Sol)**, **E (Mi)** e **D (Ré)**.
- Diagramas visuais nítidos com indicação precisa de dedos (1 a 4), casas, pestanas, cordas soltas (`o`) e cordas abafadas (`x`).

### 3. 🎼 Central de Repertório Escalonado
- Músicas completas e partes essenciais categorizadas em 3 níveis com badges coloridas:
  - 🟢 **Iniciante / Fácil (`easy`):** 1 a 2 cordas, fôrmas abertas sem pestana, até 90 BPM.
  - 🟡 **Intermediário / Médio (`normal`):** Arpejos de 3+ cordas (P-I-M-A), acordes com extensões (sus2, add9, 7ª), slides, bends leves e síncopes (65 a 130 BPM).
  - 🔴 **Avançado / Difícil (`hard`):** Pestanas completas, riffs rápidos, métricas irregulares e técnicas combinadas.

### 4. ⚡ Catálogo de 42 Riffs Icônicos & Metrônomo Interativo
- **42 Clássicos do Rock, Heavy Metal, Grunge e Nu Metal:** Inclui lendas como *Smells Like Teen Spirit*, *Paranoid*, *In The End*, *My Own Summer (Shove It)*, *Killing In The Name*, *Aerials*, *Symphony of Destruction*, *Smoke On The Water*, *Seven Nation Army*, *Come As You Are* e *Sweet Child O' Mine*.
- **One-Click BPM:** Cada riff possui uma tag interativa que configura e dispara o metrônomo automaticamente na velocidade original ou de estudo.
- **Os 4 Pilares Pedagógicos Obrigatórios:**
  - ✋ **Mão Direita:** Palhetada (alternada, *downstrokes*, *palm muting*) ou Dedilhado detalhado (P-I-M-A).
  - 🖐️ **Mão Esquerda:** Digitação (dedos 1 a 4), fôrmas de acordes e dedos-âncora.
  - 🎛️ **Técnica & Dinâmica:** *Let ring*, articulações, afinação de bends e sugestão de timbres e pedais.
  - ⏱️ **Metrônomo:** BPM original, BPM de estudo (50-70%) e progressão de velocidade.

### 5. 🤖 Mestre Virtual de Guitarra (Híbrido)
- **6 Riffs para Treino Interativo:** *Behind Blue Eyes*, *Smoke On The Water*, *Come As You Are*, *Seven Nation Army*, *Smells Like Teen Spirit* e *In The End*.
- **Web MIDI API:** Conecte sua guitarra MIDI, interface USB ou pedaleira digital com captura imediata de notas e sensibilidade de toque (*velocity*).
- **Detecção via Microfone:** Algoritmo nativo de **Autocorrelação Temporal** (65 Hz a 1100 Hz) que detecta a nota fundamental e frequência exata de qualquer violão acústico ou guitarra plugada.
- **Flat.io Embed SDK:** Partituras e tablaturas interativas sincronizadas com cursor em tempo real.
- **Gamificação:** Trilha de notas progressiva, multiplicador de combo e pontuação.

### 6. 🎯 Afinador & Treinador de Acordes ([treinador_acordes.html](treinador_acordes.html))
- Aplicação dedicada com síntese física de cordas (batida e dedilhado arpejado).
- Verificação corda a corda em tempo real com microfone, controle de ganho de entrada e osciloscópio visual em HTML5 Canvas.

### 7. 📚 Biblioteca de Materiais Oficiais
- Acesso a mais de 45 apostilas, guias teóricos e tablaturas em PDF com visualização e download em um clique.

---

## 🛠️ Tecnologias e Arquitetura

```
GUITARPULSE /
├── index.html                  # Aplicação Principal (SPA com abas e Mestre Virtual)
├── treinador_acordes.html      # Afinador & Treinador Dedicado de Acordes
├── css/
│   ├── styles.css              # Design System Tech Dark & Glassmorphism
│   └── teacher.css             # Estilos do HUD, Web MIDI e Flat.io Embed
├── js/
│   ├── main.js                 # Navegação SPA, Metrônomo Web Audio & Filtros
│   └── guitar-teacher-engine.js# Motor do Professor (MIDI, Mic Autocorrelate, Flat.io)
├── assets/                     # Logos, ícones e artes visuais
├── docs/                       # Cronogramas e guias de estudo
├── materials/                  # Apostilas oficiais e tablaturas em PDF
├── recordings/                 # Gravações de áudio de estudo
└── scripts/                    # Utilitários de automação e histórico
```

---

## 🚀 Como Acessar e Executar

### 🌐 Opção 1: Deploy Gratuito em Nuvem (1 Clique - Repositório Privado)

O projeto está pré-configurado com arquivos prontos para **Vercel** (`vercel.json`) e **Netlify** (`netlify.toml`), que suportam repositórios privados gratuitamente com SSL automático e atualização a cada `git push`:

1. **Deploy no Vercel (Recomendado):**
   - Acesse **[vercel.com/new](https://vercel.com/new)**
   - Clique em **Import** ao lado de `araujoajoao/guitarpulse`
   - Clique no botão azul **Deploy** (sem precisar alterar nenhuma configuração)
   - Em menos de 20 segundos seu link público seguro estará no ar!

2. **Deploy no Netlify:**
   - Acesse **[app.netlify.com/start](https://app.netlify.com/start)**
   - Selecione **GitHub** e escolha `araujoajoao/guitarpulse`
   - Clique em **Deploy GuitarPulse**

---

### 💻 Opção 2: Execução Local com 1 Clique (`./start.sh`)

Para rodar localmente sem precisar digitar comandos manuais ou flags:

```bash
cd guitarpulse
./start.sh
```

O script inicia o servidor e abre automaticamente o navegador padrão no endereço correto!

---

## 📜 Licença e Créditos

Desenvolvido com foco didático, performance e amor pela guitarra elétrica.  
*GuitarPulse — O pulso, a técnica e a precisão do seu treino diário.*

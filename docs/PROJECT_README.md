
# 🛡️ Arkangel - Sistema de Controle Parental

Sistema completo de controle parental: monitore, filtre e gerencie o uso de internet e apps em dispositivos de crianças. Sincronização local/cloud (SQLite/Supabase), autenticação JWT, dashboard web e app mobile.

![Status](https://img.shields.io/badge/status-production--ready-success)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Tecnologias](#tecnologias)
- [Instalação Rápida](#instalação-rápida)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Como Usar](#como-usar)
- [API Documentation](#api-documentation)
- [Testes](#testes)
- [Deploy](#deploy)
- [Roadmap](#roadmap)

## 🎯 Visão Geral

O **Arkangel** é um sistema de controle parental de nível empresarial que permite aos pais:

- 📊 **Monitorar** atividades online em tempo real
- 🚫 **Bloquear** conteúdo inapropriado automaticamente
- ⏱️ **Gerenciar** limites de tempo de tela
- 📱 **Controlar** múltiplos dispositivos e perfis
- 📈 **Analisar** relatórios e estatísticas detalhadas
- 🔄 **Sincronizar** dados entre SQLite local e PostgreSQL

### Módulos do Sistema

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Frontend Web   │────▶│  Backend API     │◀────│  Banco de Dados │
│  (React + TS)   │     │  (Node + Express)│     │  (Supabase PG)  │
└─────────────────┘     └──────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌──────────────┐
                        │ Proxy/Filter │
                        │   Service    │
                        └──────────────┘
                               │
                               ▼
                        ┌──────────────┐
                        │   SQLite     │
                        │    Local     │
                        └──────────────┘
```


## ✨ Funcionalidades
- CRUD completo: crianças, dispositivos, regras, atividades, configurações
- Sincronização local/cloud (RLS por usuário)
- Proxy HTTP/HTTPS local para filtragem
- Dashboard web e app mobile (MVP)
- Testes unitários, integração e e2e

## 🔗 Endpoints Principais
Consulte `backend/api-tests.http` para exemplos de uso real.

## ⚠️ Limitações
- Variáveis em `.http` não são automáticas (copie IDs/tokens manualmente)
- Sincronização depende de conectividade
- App mobile em MVP
- Proxy local não cobre todo tipo de tráfego

## 🚀 Roadmap Futuro
- Notificações push e analytics avançado
- Dashboard customizável e multi-idioma
- Permissões granulares e relatórios
- Proxy cloud/remoto
- ✅ Categorização automática de domínios
- ✅ Bloqueio em tempo real
- ✅ Sistema de regras flexível
- ✅ Whitelist/Blacklist
- ✅ Registro de todas as requisições

### Persistência de Dados

- ✅ SQLite para operação offline
- ✅ PostgreSQL (Supabase) para cloud
- ✅ Sincronização automática
- ✅ Row Level Security (RLS)
- ✅ Migrations versionadas

## 🏗️ Arquitetura

### Tecnologias Principais

#### Frontend

```
React 18.3 + TypeScript
├── Vite (build tool)
├── TailwindCSS (styling)
├── Shadcn/UI (components)
├── Zustand (state management)
├── React Router (navigation)
└── Recharts (data visualization)
```

#### Backend

```
Node.js 20+ + TypeScript
├── Express (web framework)
├── Supabase Client (PostgreSQL)
├── SQLite3 (local storage)
├── JWT (authentication)
├── Winston (logging)
└── Vitest (testing)
```

#### Banco de Dados

```
Supabase PostgreSQL
├── Users & Auth
├── Children profiles
├── Devices
├── Rules & Policies
├── Activities log
└── Settings

SQLite Local
├── Offline cache
├── Sync queue
└── Fast queries
```

## 🚀 Instalação Rápida

### Pré-requisitos

- Node.js 20+
- npm ou yarn
- Git

### Passo a Passo

```bash
# 1. Clone o repositório
git clone <repository-url>
cd arkangel

# 2. Instalar dependências do frontend
npm install

# 3. Instalar dependências do backend
cd backend
npm install

# 4. Configurar variáveis de ambiente
cp backend/.env.example backend/.env
# Edite backend/.env com suas configurações

# 5. Iniciar o backend (API)
cd backend
npm run dev

# 6. Em outro terminal, iniciar o proxy
cd backend
npm run proxy

# 7. Em outro terminal, iniciar o frontend
npm run dev
```

### Acesso

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000
- **Proxy**: http://localhost:8888
- **Health Check**: http://localhost:4000/health

## 📁 Estrutura do Projeto

```
arkangel/
├── backend/                    # Backend Node.js + Express
│   ├── src/
│   │   ├── config/            # Configurações (env, logger, supabase)
│   │   ├── controllers/       # Controllers da API
│   │   ├── middlewares/       # Auth, error handling
│   │   ├── proxy/             # Servidor proxy HTTP/HTTPS
│   │   ├── routes/            # Definição de rotas
│   │   ├── services/          # Lógica de negócio
│   │   ├── tests/             # Testes (unit, integration, e2e)
│   │   ├── types/             # Tipos TypeScript
│   │   ├── utils/             # Utilitários
│   │   ├── app.ts
│   │   ├── index.ts
│   │   └── syncWorker.ts      # Worker de sincronização
│   ├── data/                  # SQLite local
│   ├── logs/                  # Arquivos de log
│   ├── package.json
│   ├── README.md
│   └── ...
│
├── frontend/                   # Frontend React
│   ├── public/                # Assets estáticos
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── Layout.tsx
│   │   │   ├── AddChildDialog.tsx
│   │   │   ├── AddDeviceDialog.tsx
│   │   │   └── AddRuleDialog.tsx
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── ...
│   ├── package.json
│   ├── index.html
│   └── ...
│
├── mobile/                     # App mobile (React Native)
│   ├── app/
│   ├── src/
│   ├── app.json
│   ├── package.json
│   └── ...
│
├── supabase/                   # Migrations e configs do banco
│   ├── migrations/
│   └── ...
│
├── docs/                       # Documentação
│   ├── AJUSTES_CONCLUIDOS.md
│   ├── AJUSTES_PENDENTES.md
│   ├── FRONTEND_SCOPE.md
│   ├── PROJECT_README.md
│   ├── PROXY_FUNCIONAMENTO.md
│   ├── QUICK_START.md
│   └── ...
│
├── appi-tests.http              # Testes de API (root)
├── README.md                    # Este arquivo
└── ...
```

## 🎮 Como Usar

### 1. Criar Conta

```bash
# Via curl
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "pai@exemplo.com",
    "password": "SenhaSegura123!",
    "name": "João Silva"
  }'
```

### 2. Login no Dashboard

Acesse http://localhost:8080/login e faça login com suas credenciais.

### 3. Adicionar Criança

No dashboard, vá em "Children" → "Add Child" e preencha:
- Nome
- Data de nascimento
- Iniciais (para avatar)

### 4. Adicionar Dispositivo

Em "Devices" → "Add Device":
- Nome do dispositivo
- Tipo (smartphone, tablet, desktop)
- Proprietário (selecione a criança)

### 5. Criar Regras

Em "Rules" → "Add Rule":
- Nome da regra
- Categoria (Content Filter, Time Limit, App Control)
- Padrão de domínio (ex: `*.facebook.*,*.instagram.*`)
- Ação (BLOCK, ALLOW, WARN)
- Aplicar a (selecione crianças)

### 6. Configurar Proxy

Configure o dispositivo para usar o proxy em `localhost:8888` (ou o IP do servidor na rede local).

### 7. Monitorar Atividades

Acesse "Activity" para ver em tempo real:
- Domínios acessados
- Ações tomadas (bloqueado, permitido, aviso)
- Timestamps
- Dispositivo e criança

## 📖 API Documentation

### Autenticação

```http
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
```

### Recursos

```http
# Children
GET    /api/children
POST   /api/children
PUT    /api/children/:id
DELETE /api/children/:id

# Devices
GET    /api/devices
POST   /api/devices
DELETE /api/devices/:id

# Rules
GET    /api/rules
POST   /api/rules
PATCH  /api/rules/:id/toggle
DELETE /api/rules/:id

# Activities
GET    /api/activities?childId=xxx&type=blocked
POST   /api/activities

# Settings
GET    /api/settings
PUT    /api/settings
```

Para documentação completa, veja [backend/README.md](./backend/README.md)

## 🧪 Testes

### Backend Tests

```bash
cd backend

# Todos os testes
npm run test:all

# Unitários
npm test

# Integração
npm run test:integration

# End-to-end
npm run test:e2e
```

### Cobertura

```
✓ tests/unit/filter.service.test.ts (8 tests)
✓ tests/unit/jwt.test.ts (6 tests)
✓ tests/integration/auth.api.test.ts (12 tests)
✓ tests/integration/resources.api.test.ts (18 tests)
✓ tests/e2e/complete-flow.test.ts (3 tests)

Test Files  5 passed (5)
     Tests  47 passed (47)
  Duration  12.3s
```

### Frontend Tests

```bash
# Instalar dependências de teste
npm install -D vitest @testing-library/react

# Rodar testes (quando implementados)
npm test
```

## 🚢 Deploy

### Frontend (Vercel/Netlify)

```bash
# Build
npm run build

# Deploy automático via Git
# Ou manual upload da pasta dist/
```

### Backend (Railway/Heroku/Render)

```bash
cd backend
npm run build

# Configurar variáveis de ambiente no painel
# Start command: node dist/index.js
```

### Proxy (VPS/DigitalOcean)

```bash
# Instalar PM2
npm install -g pm2

# Iniciar serviços
pm2 start dist/index.js --name arkangel-api
pm2 start dist/proxy/index.js --name arkangel-proxy
pm2 save
pm2 startup
```

## 🗺️ Roadmap

### v1.0 (Atual) ✅

- [x] Backend API completo
- [x] Proxy HTTP/HTTPS
- [x] Frontend dashboard
- [x] Autenticação JWT
- [x] Persistência híbrida
- [x] Testes completos

### v1.1 (Próximo)

- [ ] App mobile React Native
- [ ] Notificações push
- [ ] Relatórios em PDF
- [ ] Multi-idioma (i18n)

### v1.2

- [ ] Machine Learning para categorização
- [ ] Geolocalização de dispositivos
- [ ] Modo colaborativo (múltiplos pais)
- [ ] Integração com APIs externas

### v2.0

- [ ] VPN nativa (sem proxy)
- [ ] Criptografia end-to-end
- [ ] Blockchain para auditoria
- [ ] AI para detecção de conteúdo

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-feature`
3. Commit suas mudanças: `git commit -m 'Add: nova feature'`
4. Push: `git push origin feature/nova-feature`
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo LICENSE para mais detalhes.

## 🐛 Bugs e Sugestões

Encontrou um bug ou tem uma sugestão? Abra uma issue no repositório.

## 🙏 Agradecimentos

- [Supabase](https://supabase.com) - Infraestrutura de banco de dados
- [Shadcn/UI](https://ui.shadcn.com) - Componentes UI

---

**Desenvolvido com ❤️ pela equipe Arkangel**

**Status**: ✅ Development
**Versão**: 1.0.0
**Última Atualização**: 2025-11-26

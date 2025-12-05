# Arkangel Backend - Sistema de Controle Parental

Backend completo do sistema Arkangel, incluindo API REST e serviço de proxy/VPN local para monitoramento e filtragem de tráfego de rede.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Arquitetura](#arquitetura)
- [Tecnologias](#tecnologias)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Execução](#execução)
- [API Endpoints](#api-endpoints)
- [Proxy Service](#proxy-service)
- [Testes](#testes)
- [Deploy](#deploy)

## 🎯 Visão Geral

O Arkangel Backend é responsável por:

- **API REST**: Gerenciamento de usuários, crianças, dispositivos, regras e atividades
- **Proxy HTTP/HTTPS**: Interceptação e filtragem de tráfego de rede em tempo real
- **Persistência Híbrida**: SQLite para operação offline + PostgreSQL (Supabase) para sincronização
- **Categorização Inteligente**: Sistema de regras e filtros personalizáveis
- **Autenticação JWT**: Segurança com tokens de acesso e refresh
- **Logs e Monitoramento**: Winston para logging estruturado

## 🏗️ Arquitetura

```
backend/
├── src/
│   ├── config/           # Configurações (env, logger, supabase)
│   ├── controllers/      # Controllers da API
│   ├── middlewares/      # Auth, Error handling
│   ├── models/           # Tipos TypeScript
│   ├── routes/           # Definição de rotas
│   ├── services/         # Lógica de negócio
│   │   ├── auth.service.ts
│   │   ├── resource.service.ts
│   │   ├── filter.service.ts
│   │   └── sqlite.service.ts
│   ├── proxy/            # Servidor proxy HTTP/HTTPS
│   ├── utils/            # Utilitários (JWT, etc)
│   ├── types/            # Definições de tipos
│   ├── app.ts            # Express app
│   └── index.ts          # Entry point
├── tests/
│   ├── unit/             # Testes unitários
│   ├── integration/      # Testes de integração
│   └── e2e/              # Testes end-to-end
├── data/                 # Banco SQLite local
└── logs/                 # Arquivos de log
```

## 🛠️ Tecnologias

### Core
- **Node.js** 20+ com TypeScript
- **Express** - Framework web
- **Supabase** - PostgreSQL na nuvem
- **SQLite** (better-sqlite3) - Banco local

### Segurança & Auth
- **JWT** (jsonwebtoken) - Autenticação
- **bcryptjs** - Hash de senhas
- **helmet** - Segurança HTTP headers
- **cors** - Cross-Origin Resource Sharing

### Logging & Monitoring
- **Winston** - Logger estruturado
- **Morgan** - HTTP request logger

### Testing
- **Vitest** - Test runner
- **Supertest** - API testing

## 📦 Instalação

```bash
# Clone o repositório
cd backend

# Instale as dependências
npm install

# Crie o arquivo .env
cp .env.example .env
# Edite o .env com suas configurações
```

## ⚙️ Configuração

### Variáveis de Ambiente

Edite o arquivo `.env`:

```env
# Servidor
NODE_ENV=development
PORT=4000
PROXY_PORT=8888

# JWT (use chaves seguras em produção!)
JWT_SECRET=sua-chave-secreta-minimo-32-caracteres
JWT_REFRESH_SECRET=sua-chave-refresh-minimo-32-caracteres

# Supabase
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key

# SQLite
SQLITE_DB_PATH=./data/local.db

# Logs
LOG_LEVEL=info

# CORS
CORS_ORIGIN=http://localhost:8080
```

### Banco de Dados

O sistema cria automaticamente as tabelas SQLite locais na primeira execução. O schema do PostgreSQL (Supabase) já foi aplicado via migrations.

## 🚀 Execução

### Modo Desenvolvimento

```bash
# Iniciar API + Hot Reload
npm run dev

# Em outro terminal, iniciar Proxy
npm run proxy
```

### Modo Produção

```bash
# Build
npm run build

# Iniciar API
npm start

# Iniciar Proxy (em outro processo)
node dist/proxy/index.js
```

### Scripts Disponíveis

```json
{
  "dev": "Desenvolvimento com hot reload",
  "build": "Compilar TypeScript",
  "start": "Iniciar produção",
  "proxy": "Iniciar proxy standalone",
  "test": "Testes unitários",
  "test:integration": "Testes de integração",
  "test:e2e": "Testes end-to-end",
  "test:all": "Todos os testes"
}
```

## 🔌 API Endpoints

### Autenticação

```http
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
```

### Children (Crianças)

```http
GET    /api/children
POST   /api/children
PUT    /api/children/:id
DELETE /api/children/:id
```

### Devices (Dispositivos)

```http
GET    /api/devices
POST   /api/devices
DELETE /api/devices/:id
```

### Rules (Regras)

```http
GET    /api/rules
POST   /api/rules
PATCH  /api/rules/:id/toggle
DELETE /api/rules/:id
```

### Activities (Atividades)

```http
GET    /api/activities?childId=xxx&type=blocked
POST   /api/activities
```

### Settings (Configurações)

```http
GET /api/settings
PUT /api/settings
```

### Exemplos de Uso

#### Signup

```bash
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "pai@exemplo.com",
    "password": "SenhaSegura123!",
    "name": "João Silva"
  }'
```

#### Criar Criança

```bash
curl -X POST http://localhost:4000/api/children \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Silva",
    "birth_date": "2010-05-15",
    "initials": "MS",
    "screen_time_today": 0,
    "status": "active"
  }'
```

#### Criar Regra de Bloqueio

```bash
curl -X POST http://localhost:4000/api/rules \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Block Social Media",
    "description": "Bloqueia redes sociais",
    "category": "Content Filter",
    "enabled": true,
    "pattern": "*.facebook.*,*.instagram.*,*.tiktok.*",
    "action": "BLOCK",
    "appliedTo": ["child-id-aqui"]
  }'
```

## 🌐 Proxy Service

### Como Funciona

1. **Interceptação HTTP**: Captura requisições HTTP normais e aplica filtros
2. **Tunnel HTTPS**: Usa método CONNECT para tunelamento HTTPS transparente
3. **Categorização**: Analisa domínio e aplica regras configuradas
4. **Registro**: Loga todas as atividades no SQLite e Supabase

### Configurar Dispositivo

#### Windows

1. Configurações → Rede e Internet → Proxy
2. Ativar "Usar servidor proxy"
3. Endereço: `localhost`
4. Porta: `8888`

#### macOS

1. Preferências do Sistema → Rede
2. Avançado → Proxies
3. Marcar "Proxy Web (HTTP)" e "Proxy Web Seguro (HTTPS)"
4. Servidor: `localhost:8888`

#### iOS/Android

1. Configurações Wi-Fi → Rede conectada
2. Configurar Proxy → Manual
3. Servidor: `IP_DO_SEU_COMPUTADOR`
4. Porta: `8888`

### Testando o Proxy

```bash
# Terminal 1 - Iniciar proxy
npm run proxy

# Terminal 2 - Testar com curl
curl -x http://localhost:8888 http://example.com
curl -x http://localhost:8888 https://google.com
```

### Filtros e Categorias

O proxy classifica automaticamente os domínios em:

- **Blocked Content**: Conteúdo adulto, jogos de azar
- **Social Media**: Facebook, Instagram, TikTok
- **Gaming**: Steam, Roblox
- **Safe Content**: Google, Wikipedia, sites educacionais
- **Uncategorized**: Outros domínios

## 🧪 Testes

### Estrutura de Testes

```
tests/
├── unit/                    # Testes de unidade
│   ├── filter.service.test.ts
│   └── jwt.test.ts
├── integration/             # Testes de integração
│   ├── auth.api.test.ts
│   └── resources.api.test.ts
└── e2e/                     # Testes end-to-end
    └── complete-flow.test.ts
```

### Executar Testes

```bash
# Todos os testes
npm run test:all

# Apenas unitários
npm test

# Apenas integração
npm run test:integration

# Apenas e2e
npm run test:e2e

# Com watch mode
npm run test:watch
```

### Cobertura de Testes

Os testes cobrem:

- ✅ Autenticação completa (signup, login, refresh)
- ✅ CRUD de todos os recursos
- ✅ Filtros e categorizações
- ✅ Validações e error handling
- ✅ Fluxo completo end-to-end
- ✅ Proteção de rotas e autorização
- ✅ Persistência SQLite e sincronização

### Exemplos de Resultados

```
✓ tests/unit/filter.service.test.ts (8 tests)
✓ tests/unit/jwt.test.ts (6 tests)
✓ tests/integration/auth.api.test.ts (12 tests)
✓ tests/integration/resources.api.test.ts (18 tests)
✓ tests/e2e/complete-flow.test.ts (3 tests)

Test Files  5 passed (5)
Tests       47 passed (47)
Duration    12.3s
```

## 📊 Monitoramento e Logs

### Estrutura de Logs

```
logs/
├── combined.log    # Todos os logs
└── error.log       # Apenas erros
```

### Níveis de Log

- **error**: Erros críticos
- **warn**: Avisos importantes
- **info**: Informações gerais (padrão)
- **debug**: Detalhes de debugging

### Exemplo de Log

```
2024-01-15 10:30:45 [INFO]: 🚀 Arkangel API Server running on port 4000
2024-01-15 10:30:50 [INFO]: HTTP Request: GET google.com
2024-01-15 10:31:12 [WARN]: Blocked: porn.com - Domain matches blacklist pattern
2024-01-15 10:31:30 [INFO]: Domain allowed: wikipedia.org
```

## 🔒 Segurança

### Boas Práticas Implementadas

- ✅ Senhas hasheadas com bcrypt (10 rounds)
- ✅ JWT com expiração e refresh tokens
- ✅ Helmet para headers HTTP seguros
- ✅ CORS configurável
- ✅ Validação de inputs
- ✅ Row Level Security (RLS) no Supabase
- ✅ Error handling sem vazamento de informações
- ✅ Logs estruturados sem dados sensíveis

### Recomendações para Produção

1. Use chaves JWT fortes (min 32 caracteres)
2. Configure HTTPS/TLS
3. Use variáveis de ambiente seguras
4. Configure rate limiting
5. Monitore logs de segurança
6. Faça backup regular do SQLite
7. Implemente rotação de tokens

## 🚢 Deploy

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 4000 8888
CMD ["node", "dist/index.js"]
```

### Deploy na Nuvem

#### API (Heroku, Railway, Render)

```bash
# Build
npm run build

# Variáveis de ambiente configuradas no painel
# Start command: node dist/index.js
```

#### Proxy (VPS, DigitalOcean, AWS EC2)

```bash
# Instalar Node.js
# Clonar repositório
# npm install && npm run build
# Usar PM2 para gerenciar processos
pm2 start dist/index.js --name arkangel-api
pm2 start dist/proxy/index.js --name arkangel-proxy
pm2 save
pm2 startup
```

## 🐛 Troubleshooting

### Erro: "ECONNREFUSED" ao conectar com Supabase

- Verifique se o SUPABASE_URL e SUPABASE_ANON_KEY estão corretos
- Teste a conexão: `curl https://seu-projeto.supabase.co/rest/v1/`

### Erro: "SQLITE_CANTOPEN"

- Verifique permissões da pasta `data/`
- Crie manualmente: `mkdir -p data`

### Proxy não intercepta tráfego HTTPS

- Alguns apps ignoram proxy do sistema
- Use VPN mode ou configure certificado SSL do proxy

### Testes falhando

```bash
# Limpar cache e reinstalar
rm -rf node_modules package-lock.json
npm install
npm test
```

## 📚 Documentação Adicional

- [API Reference](./docs/api.md)
- [Database Schema](./docs/schema.md)
- [Proxy Architecture](./docs/proxy.md)
- [Security Best Practices](./docs/security.md)

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'Add: nova funcionalidade'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

## 📄 Licença

MIT License - Veja LICENSE para detalhes

## 👥 Autores

- Arkangel Dev Team

## 🙏 Agradecimentos

- Supabase pela infraestrutura de banco de dados
- Comunidade Node.js e TypeScript

---

**Status do Projeto**: ✅ Em desenvolvimento e Funcional

**Última Atualização**: 2025-11-28

**Versão**: 1.0.0

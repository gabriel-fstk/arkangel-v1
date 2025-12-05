
# Arkangel - Controle Parental Multi-plataforma

Sistema completo de controle parental: monitore, filtre e gerencie o uso de internet e apps em dispositivos de crianças. Sincronização local/cloud (SQLite/Supabase), autenticação JWT, dashboard web e app mobile.

## Principais Tecnologias
- Node.js, Express, TypeScript, SQLite, Supabase (PostgreSQL)
- React, Zustand, Vite, Tailwind, shadcn-ui
- React Native (mobile MVP)

## Como rodar
1. Instale dependências: `npm install` (raiz e backend)
2. Inicie backend: `cd backend && npm run dev`
3. Inicie proxy: `cd backend && npm run proxy`
4. Inicie frontend: `npm run dev`
5. (Opcional - implementação futura) Inicie mobile: veja `mobile/README.md`

## Funcionalidades
- CRUD completo: crianças, dispositivos, regras, atividades, configurações
- Sincronização local/cloud (RLS por usuário)
- Proxy HTTP/HTTPS local para filtragem
- Dashboard web e app mobile (MVP)
- Testes unitários, integração e e2e

## Limitações
- Variáveis em `.http` não são automáticas (copie IDs/tokens manualmente)
- Sincronização depende de conectividade
- App mobile em MVP
- Proxy local não cobre todo tipo de tráfego

## Roadmap Futuro
- Notificações push e analytics avançado
- Dashboard customizável e multi-idioma
- Permissões granulares e relatórios
- Proxy cloud/remoto

---
Consulte os arquivos em /docs `QUICK_START.md`, `PROJECT_README.md` e `IMPLEMENTATION_SUMMARY.md` para detalhes técnicos e exemplos de uso.

import http from 'http';
import net from 'net';
import { URL } from 'url';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { filterService } from '../services/filter.service.js';
import { sqliteService } from '../services/sqlite.service.js';


class ProxyServer {
  private server: http.Server;

  constructor() {
  logger.info('[DEBUG] ProxyServer constructor chamado');
    this.server = http.createServer(this.handleRequest.bind(this));
    this.server.on('connect', this.handleConnect.bind(this));
  }

  private async handleRequest(
    clientReq: http.IncomingMessage,
    clientRes: http.ServerResponse
  ) {
    try {
      // Extrai o domínio da requisição
      const url = new URL(clientReq.url || '', `http://${clientReq.headers.host}`);
      const domain = url.hostname;

      logger.info(`HTTP Request: ${clientReq.method} ${domain}${url.pathname}`);

      // Consulta o serviço de filtragem
      const filterResult = await filterService.checkDomain(domain);

      // Registra a tentativa de acesso no banco local
      this.logActivity(domain, filterResult.action, filterResult.category);

      // Bloqueia ou permite o acesso conforme o resultado da filtragem
      if (filterResult.action === 'BLOCK') {
        logger.warn(`Blocked: ${domain} - ${filterResult.reason}`);
        clientRes.writeHead(403, { 'Content-Type': 'text/html' });
        clientRes.end(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Access Blocked - Arkangel</title>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  height: 100vh;
                  margin: 0;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                }
                .container {
                  background: white;
                  padding: 40px;
                  border-radius: 10px;
                  box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                  text-align: center;
                  max-width: 500px;
                }
                h1 { color: #d32f2f; margin-bottom: 20px; }
                p { color: #555; line-height: 1.6; }
                .icon { font-size: 64px; margin-bottom: 20px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="icon">🛡️</div>
                <h1>Access Blocked</h1>
                <p><strong>${domain}</strong></p>
                <p>${filterResult.reason}</p>
                <p><small>Protected by Arkangel Parental Control</small></p>
              </div>
            </body>
          </html>
        `);
        return;
      }

      if (filterResult.action === 'WARN') {
        logger.info(`Warning: ${domain} - ${filterResult.reason}`);
      }

      // Encaminha a requisição ao destino original se permitido
      const options = {
        hostname: domain,
        port: url.port || 80,
        path: url.pathname + url.search,
        method: clientReq.method,
        headers: {
          ...clientReq.headers,
          host: domain,
        },
      };

      const proxyReq = http.request(options, (proxyRes) => {
        clientRes.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
        proxyRes.pipe(clientRes);
      });

      proxyReq.on('error', (err) => {
        logger.error(`Proxy request error: ${err.message}`);
        clientRes.writeHead(502);
        clientRes.end('Bad Gateway');
      });

      clientReq.pipe(proxyReq);
    } catch (error) {
      logger.error('Handle request error:', error);
      clientRes.writeHead(500);
      clientRes.end('Internal Proxy Error');
    }
  }

  private async handleConnect(
    req: http.IncomingMessage,
    clientSocket: net.Socket,
    head: Buffer
  ) {
    try {
      const { port, hostname } = new URL(`https://${req.url}`);
      const domain = hostname;

      logger.info(`HTTPS CONNECT: ${domain}`);

      const filterResult = await filterService.checkDomain(domain);

      this.logActivity(domain, filterResult.action, filterResult.category);

      if (filterResult.action === 'BLOCK') {
        logger.warn(`Blocked HTTPS: ${domain} - ${filterResult.reason}`);
        clientSocket.write(
          'HTTP/1.1 403 Forbidden\r\n' +
            'Content-Type: text/plain\r\n' +
            'Connection: close\r\n' +
            '\r\n' +
            `Access to ${domain} is blocked by Arkangel Parental Control.\n${filterResult.reason}`
        );
        clientSocket.end();
        return;
      }

      const serverSocket = net.connect(
        parseInt(port) || 443,
        hostname,
        () => {
          clientSocket.write(
            'HTTP/1.1 200 Connection Established\r\n' +
              'Proxy-agent: Arkangel-Proxy\r\n' +
              '\r\n'
          );
          serverSocket.write(head);
          serverSocket.pipe(clientSocket);
          clientSocket.pipe(serverSocket);
        }
      );

      serverSocket.on('error', (err) => {
        logger.error(`Server socket error: ${err.message}`);
        clientSocket.end();
      });

      clientSocket.on('error', (err) => {
        logger.error(`Client socket error: ${err.message}`);
        serverSocket.end();
      });
    } catch (error) {
      logger.error('Handle CONNECT error:', error);
      clientSocket.end();
    }
  }

  private async logActivity(domain: string, action: string, category: string) {
    try {
      const activityId = crypto.randomUUID();

      const device = await sqliteService.get<any>(
        'SELECT id, child_id FROM devices WHERE status = "online" LIMIT 1'
      );

      if (device) {
        const type =
          action === 'BLOCK' ? 'blocked' : action === 'WARN' ? 'warning' : 'allowed';

        await sqliteService.run(
          `INSERT INTO activities (id, child_id, device_id, domain, category, action, type) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [activityId, device.child_id, device.id, domain, category, action, type]
        );

        await sqliteService.addToSyncQueue('activity_logged', {
          id: activityId,
          domain,
          action,
          category,
          type,
        });
      }
    } catch (error) {
      logger.error('Failed to log activity:', error);
    }
  }

  start() {
  logger.info('[DEBUG] ProxyServer.start() chamado');
    this.server.listen(env.PROXY_PORT, () => {
      logger.info(`🌐 Arkangel Proxy Server running on port ${env.PROXY_PORT}`);
      logger.info(`📝 Configure your device to use proxy: localhost:${env.PROXY_PORT}`);
    });
  }

  stop() {
    this.server.close();
    logger.info('Proxy server stopped');
  }
}

// Sempre inicializa o ProxyServer ao executar este arquivo
logger.info('[DEBUG] Bloco principal do ProxyServer iniciado');
const proxy = new ProxyServer();
logger.info('[DEBUG] ProxyServer instanciado');
proxy.start();
logger.info('[DEBUG] proxy.start() chamado');

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down proxy');
  proxy.stop();
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down proxy');
  proxy.stop();
  process.exit(0);
});
  

export default ProxyServer;

import { buildOpenApiSpec } from '../../libs/openapi';

const api = {};

api.openApiSpec = {
  method: 'GET',
  url: '/openapi.json',
  noLanguage: true,
  async handler (req, res) {
    res.json(buildOpenApiSpec());
  },
};

api.swaggerUi = {
  method: 'GET',
  url: '/swagger',
  noLanguage: true,
  async handler (req, res) {
    res.set('Content-Type', 'text/html');
    res.send(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>API Docs</title>
    <link rel="stylesheet" href="/swagger-ui/swagger-ui.css" />
    <style>
      body { margin: 0; background: #f7f7f7; }
    </style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="/swagger-ui/swagger-ui-bundle.js"></script>
    <script src="/swagger-ui/swagger-ui-standalone-preset.js"></script>
    <script>
      window.onload = function () {
        window.ui = SwaggerUIBundle({
          url: '/openapi.json',
          dom_id: '#swagger-ui',
          presets: [
            SwaggerUIBundle.presets.apis,
            SwaggerUIStandalonePreset,
          ],
          layout: 'StandaloneLayout',
        });
      };
    </script>
  </body>
</html>`);
  },
};

export default api;

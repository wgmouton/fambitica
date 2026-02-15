import fs from 'fs';
import path from 'path';

const API_V3_CONTROLLERS_PATH = path.join(__dirname, '/../controllers/api-v3/');
const API_V4_CONTROLLERS_PATH = path.join(__dirname, '/../controllers/api-v4/');
const TOP_LEVEL_CONTROLLERS_PATH = path.join(__dirname, '/../controllers/top-level/');

const V4_ROUTER_OVERRIDES = [
  'POST-/user/auth/local/register',
  'GET-/news',
  'GET-/user',
  'PUT-/user',
  'POST-/user/class/cast/:spellId',
  'POST-/user/rebirth',
  'POST-/user/reset',
  'POST-/user/reroll',
  'DELETE-/user/messages/:id',
  'DELETE-/user/messages',
  'POST-/coupons/enter/:code',
];

function collectActions (filePath) {
  const actions = [];
  fs.readdirSync(filePath).forEach(fileName => {
    const fullPath = path.join(filePath, fileName);
    if (!fs.statSync(fullPath).isFile()) {
      actions.push(...collectActions(`${fullPath}/`));
      return;
    }
    if (!fileName.match(/\.js$/)) return;
    // eslint-disable-next-line global-require, import/no-dynamic-require
    const controller = require(fullPath).default;
    if (!controller) return;
    Object.values(controller).forEach(action => {
      if (action && action.method && action.url) {
        actions.push(action);
      }
    });
  });
  return actions;
}

function normalizePath (prefix, url) {
  const fullPath = `${prefix}${url}`.replace(/\/+/g, '/');
  return fullPath.replace(/:([^/]+)/g, '{$1}');
}

function addAction (paths, action, prefix) {
  const method = String(action.method || '').toLowerCase();
  if (!['get', 'post', 'put', 'delete', 'patch'].includes(method)) return;
  const pathKey = normalizePath(prefix, action.url);
  if (!paths[pathKey]) paths[pathKey] = {};
  if (!paths[pathKey][method]) {
    paths[pathKey][method] = {
      summary: `${method.toUpperCase()} ${pathKey}`,
      responses: {
        200: { description: 'OK' },
      },
    };
  }
}

export function buildOpenApiSpec () {
  const paths = {};

  const topLevelActions = collectActions(TOP_LEVEL_CONTROLLERS_PATH);
  topLevelActions.forEach(action => addAction(paths, action, ''));

  const v3Actions = collectActions(API_V3_CONTROLLERS_PATH);
  v3Actions.forEach(action => addAction(paths, action, '/api/v3'));

  const v4ActionsFromV3 = v3Actions.filter(action => !V4_ROUTER_OVERRIDES.includes(`${action.method}-${action.url}`));
  v4ActionsFromV3.forEach(action => addAction(paths, action, '/api/v4'));

  const v4Actions = collectActions(API_V4_CONTROLLERS_PATH);
  v4Actions.forEach(action => addAction(paths, action, '/api/v4'));

  return {
    openapi: '3.0.3',
    info: {
      title: 'Habitica API',
      version: process.env.npm_package_version || '0.0.0',
    },
    paths,
  };
}

import nconf from 'nconf';
import { TAVERN_ID } from '../models/group'; // eslint-disable-line import/no-cycle
import common from '../../common';

const IS_PROD = nconf.get('IS_PROD');
const BASE_URL = nconf.get('BASE_URL');

export function getUserInfo (user, fields = []) {
  const info = {};

  if (fields.indexOf('name') !== -1) {
    info.name = user.auth && user.auth.local.username;
  }

  if (fields.indexOf('email') !== -1) {
    if (user.auth.local && user.auth.local.email) {
      info.email = user.auth.local.email;
    } else {
      common.constants.SUPPORTED_SOCIAL_NETWORKS.forEach(network => {
        if (
          user.auth[network.key]
          && user.auth[network.key].emails
          && user.auth[network.key].emails[0]
          && user.auth[network.key].emails[0].value
        ) {
          info.email = user.auth[network.key].emails[0].value;
        }
      });
    }
  }

  if (fields.indexOf('_id') !== -1) {
    info._id = user._id;
  }

  if (fields.indexOf('canSend') !== -1) {
    if (user.preferences && user.preferences.emailNotifications) {
      info.canSend = user.preferences.emailNotifications.unsubscribeFromAll !== true;
    }
  }

  return info;
}

export function getGroupUrl (group) {
  let groupUrl;
  if (group._id === TAVERN_ID) {
    groupUrl = '/groups/tavern';
  } else if (group.type === 'guild') {
    groupUrl = `/groups/guild/${group._id}`;
  } else if (group.type === 'party') {
    groupUrl = 'party';
  }

  return groupUrl;
}

/**
 * Send a transactional email using Mandrill through the external email server
 *
 * Individual "canSend" per type needs to be done before,
 * internally it checks by `getUserInfo` if the
 * `unsubscribeFromAll` is set to true, if so it won't send the email.
 */
export async function sendTxn () {
  return null;
}

export function convertVariableObjectToArray (variableObject) {
  const variablesArray = [];

  const objectKeys = Object.keys(variableObject);
  for (const propName of objectKeys) {
    variablesArray.push({
      name: propName,
      content: variableObject[propName],
    });
  }

  return variablesArray;
}

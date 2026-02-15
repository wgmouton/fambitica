import nconf from 'nconf';
import https from 'https';
import {
  S3Client,
  PutObjectCommand,
  ListObjectsV2Command,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { NodeHttpHandler } from '@smithy/node-http-handler';

function getS3Client () {
  const endpoint = nconf.get('S3_ENDPOINT');
  const region = nconf.get('S3_REGION') || 'us-east-1';
  const accessKeyId = nconf.get('S3_ACCESS_KEY_ID');
  const secretAccessKey = nconf.get('S3_SECRET_ACCESS_KEY');
  const forcePathStyle = nconf.get('S3_FORCE_PATH_STYLE') === 'true';
  const insecureSkipVerify = nconf.get('S3_INSECURE_SKIP_VERIFY') === 'true';

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    return null;
  }

  const requestHandler = insecureSkipVerify
    ? new NodeHttpHandler({
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
    })
    : undefined;

  return new S3Client({
    region,
    endpoint,
    forcePathStyle,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    requestHandler,
  });
}

export function getMediaConfig (type = 'tasks') {
  const bucket = nconf.get('S3_BUCKET');
  const publicBaseUrl = nconf.get('S3_PUBLIC_BASE_URL');

  let prefix = nconf.get('S3_TASKS_PREFIX') || 'task-images/';
  let maxSizeBytes = Number(nconf.get('S3_TASKS_MAX_SIZE_BYTES') || 5 * 1024 * 1024);
  let allowList = (nconf.get('S3_TASKS_ALLOWED_MIME') || 'image/png,image/jpeg,image/webp,image/gif')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  if (type === 'quests') {
    prefix = nconf.get('S3_QUESTS_PREFIX') || 'quest-images/';
    maxSizeBytes = Number(nconf.get('S3_QUESTS_MAX_SIZE_BYTES') || maxSizeBytes);
    allowList = (nconf.get('S3_QUESTS_ALLOWED_MIME') || allowList.join(','))
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
  }

  return {
    bucket,
    prefix,
    publicBaseUrl,
    maxSizeBytes,
    allowList,
  };
}

export function getMediaPublicUrl (key, type = 'tasks') {
  const { publicBaseUrl } = getMediaConfig(type);
  if (!publicBaseUrl) return null;
  const trimmed = publicBaseUrl.endsWith('/') ? publicBaseUrl.slice(0, -1) : publicBaseUrl;
  return `${trimmed}/${key}`;
}

export async function listMediaObjects (type = 'tasks') {
  const client = getS3Client();
  if (!client) return { objects: [] };
  const { bucket, prefix } = getMediaConfig(type);
  if (!bucket) return { objects: [] };

  const command = new ListObjectsV2Command({
    Bucket: bucket,
    Prefix: prefix,
  });
  const result = await client.send(command);
  const objects = (result.Contents || []).map(obj => ({
    key: obj.Key,
    size: obj.Size,
    lastModified: obj.LastModified,
  }));
  return { objects };
}

export async function createUploadUrl ({ key, contentType, type = 'tasks' }) {
  const client = getS3Client();
  if (!client) return null;
  const { bucket } = getMediaConfig(type);
  if (!bucket) return null;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  });
  const url = await getSignedUrl(client, command, { expiresIn: 60 * 5 });
  return url;
}

import { BlobServiceClient } from '@azure/storage-blob';
import dotenv from 'dotenv';

dotenv.config();

const AZURE_STORAGE_CONNECTION_STRING = process.env.AZURE_STORAGE_CONNECTION_STRING;

if (!AZURE_STORAGE_CONNECTION_STRING) {
  console.warn('Warning: AZURE_STORAGE_CONNECTION_STRING not set in environment variables');
}

let blobServiceClient;
let containerClient;

try {
  if (AZURE_STORAGE_CONNECTION_STRING) {
    blobServiceClient = BlobServiceClient.fromConnectionString(AZURE_STORAGE_CONNECTION_STRING);
    const containerName = process.env.AZURE_CONTAINER_NAME || 'file-storage';
    containerClient = blobServiceClient.getContainerClient(containerName);

    // Create container if it doesn't exist
    await containerClient.createIfNotExists({
      access: 'blob'
    });
  }
} catch (error) {
  console.error('Error initializing Azure Blob Storage:', error.message);
}

export const uploadToBlob = async (blobName, buffer, contentType) => {
  try {
    if (!containerClient) {
      throw new Error('Azure Blob Storage not configured');
    }

    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    await blockBlobClient.upload(buffer, buffer.length, {
      blobHTTPHeaders: { blobContentType: contentType }
    });

    return blockBlobClient.url;
  } catch (error) {
    throw error;
  }
};

export const deleteFromBlob = async (blobName) => {
  try {
    if (!containerClient) {
      throw new Error('Azure Blob Storage not configured');
    }

    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    await blockBlobClient.delete();
  } catch (error) {
    throw error;
  }
};

export const getBlobUrl = (blobName) => {
  if (!containerClient) {
    throw new Error('Azure Blob Storage not configured');
  }

  const blockBlobClient = containerClient.getBlockBlobClient(blobName);
  return blockBlobClient.url;
};

export { blobServiceClient, containerClient };

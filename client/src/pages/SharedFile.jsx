import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FiDownload, FiLock, FiFile, FiHardDrive } from 'react-icons/fi';
import { sharedLinkAPI } from '../services/api';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatFileSize, getFileCategory, canPreview } from '../utils/formatters';

const SharedFile = () => {
  const { token } = useParams();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadSharedFile();
  }, [token]);

  const loadSharedFile = async (pwd = '') => {
    try {
      setLoading(true);
      const response = await sharedLinkAPI.getPublic(token, pwd);
      setFile(response.data.file);
      setRequiresPassword(false);
    } catch (error) {
      if (error.response?.data?.requiresPassword) {
        setRequiresPassword(true);
      } else if (error.response?.status === 410) {
        setError('This shared link has expired');
      } else if (error.response?.status === 404) {
        setError('Shared link not found');
      } else {
        setError(error.response?.data?.message || 'Failed to load file');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await loadSharedFile(password);
    } catch (error) {
      toast.error('Incorrect password');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = () => {
    window.open(file.blob_url, '_blank');
    toast.success('Download started');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="text-center">
          <div className="w-24 h-24 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiFile className="text-red-600 dark:text-red-400" size={48} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {error}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Please check the link and try again
          </p>
        </div>
      </div>
    );
  }

  if (requiresPassword) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-4">
              <FiLock className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Password Required
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              This file is password protected
            </p>
          </div>

          <div className="card p-8">
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <Input
                label="Enter Password"
                type="password"
                icon={FiLock}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter the password"
                required
              />

              <Button type="submit" fullWidth loading={submitting}>
                Access File
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (!file) return null;

  const category = getFileCategory(file.mime_type);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
              <FiHardDrive className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              FileStore
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="card p-8">
          {/* File Info */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {file.original_name}
            </h1>
            <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
              <span>Shared by {file.owner_name}</span>
              <span>•</span>
              <span>{formatFileSize(file.size)}</span>
            </div>
          </div>

          {/* File Preview */}
          {canPreview(file.mime_type) && (
            <div className="mb-8 bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden">
              {category === 'image' && (
                <img
                  src={file.blob_url}
                  alt={file.original_name}
                  className="w-full h-auto max-h-[70vh] object-contain"
                />
              )}
              {category === 'video' && (
                <video
                  src={file.blob_url}
                  controls
                  className="w-full h-auto max-h-[70vh]"
                />
              )}
              {category === 'audio' && (
                <div className="p-8">
                  <audio src={file.blob_url} controls className="w-full" />
                </div>
              )}
              {category === 'pdf' && (
                <iframe
                  src={file.blob_url}
                  className="w-full h-[70vh]"
                  title={file.original_name}
                />
              )}
            </div>
          )}

          {/* Download Button */}
          <Button onClick={handleDownload} size="lg">
            <FiDownload size={20} />
            Download File
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SharedFile;

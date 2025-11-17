import { useState, useEffect } from 'react';
import { FiGrid, FiList, FiFilter } from 'react-icons/fi';
import { fileAPI, sharedLinkAPI } from '../services/api';
import toast from 'react-hot-toast';
import FileGrid from '../components/files/FileGrid';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { canPreview, getFileCategory } from '../utils/formatters';

const Files = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [previewFile, setPreviewFile] = useState(null);
  const [shareFile, setShareFile] = useState(null);
  const [shareOptions, setShareOptions] = useState({
    password: '',
    expiresIn: 'never'
  });
  const [shareLoading, setShareLoading] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    loadFiles();
  }, [sortBy, sortOrder]);

  const loadFiles = async () => {
    try {
      const response = await fileAPI.getAll({ sortBy, sortOrder });
      setFiles(response.data.files);
    } catch (error) {
      toast.error('Failed to load files');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;

    try {
      await fileAPI.delete(fileId);
      toast.success('File deleted successfully');
      setFiles(files.filter(f => f.id !== fileId));
    } catch (error) {
      toast.error('Failed to delete file');
    }
  };

  const handleShare = (file) => {
    setShareFile(file);
    setShareUrl('');
  };

  const handleCreateShare = async () => {
    setShareLoading(true);
    try {
      const response = await sharedLinkAPI.create({
        fileId: shareFile.id,
        password: shareOptions.password || undefined,
        expiresIn: shareOptions.expiresIn
      });

      setShareUrl(response.data.shareUrl);
      toast.success('Share link created!');
    } catch (error) {
      toast.error('Failed to create share link');
    } finally {
      setShareLoading(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success('Link copied to clipboard!');
  };

  const handleToggleFavorite = async (fileId) => {
    try {
      await fileAPI.toggleFavorite(fileId);
      setFiles(files.map(f =>
        f.id === fileId ? { ...f, is_favorite: !f.is_favorite } : f
      ));
    } catch (error) {
      toast.error('Failed to update favorite');
    }
  };

  const handlePreview = (file) => {
    setPreviewFile(file);
  };

  const closePreview = () => {
    setPreviewFile(null);
  };

  const closeShare = () => {
    setShareFile(null);
    setShareUrl('');
    setShareOptions({ password: '', expiresIn: 'never' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            My Files
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {files.length} file{files.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* View Controls */}
        <div className="flex items-center gap-4">
          {/* Sort */}
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
            }}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          >
            <option value="created_at-desc">Newest First</option>
            <option value="created_at-asc">Oldest First</option>
            <option value="original_name-asc">Name (A-Z)</option>
            <option value="original_name-desc">Name (Z-A)</option>
            <option value="size-desc">Largest First</option>
            <option value="size-asc">Smallest First</option>
          </select>

          {/* View Mode */}
          <div className="hidden sm:flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-gray-700 text-primary-600'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              <FiGrid size={20} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-gray-700 text-primary-600'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              <FiList size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Files Grid */}
      <FileGrid
        files={files}
        onDelete={handleDelete}
        onShare={handleShare}
        onToggleFavorite={handleToggleFavorite}
        onPreview={handlePreview}
      />

      {/* File Preview Modal */}
      {previewFile && (
        <Modal
          isOpen={!!previewFile}
          onClose={closePreview}
          title={previewFile.original_name}
          size="xl"
        >
          <div className="space-y-4">
            {canPreview(previewFile.mime_type) ? (
              <div className="bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden">
                {getFileCategory(previewFile.mime_type) === 'image' && (
                  <img
                    src={previewFile.blob_url}
                    alt={previewFile.original_name}
                    className="w-full h-auto max-h-[70vh] object-contain"
                  />
                )}
                {getFileCategory(previewFile.mime_type) === 'video' && (
                  <video
                    src={previewFile.blob_url}
                    controls
                    className="w-full h-auto max-h-[70vh]"
                  />
                )}
                {getFileCategory(previewFile.mime_type) === 'audio' && (
                  <audio src={previewFile.blob_url} controls className="w-full" />
                )}
                {getFileCategory(previewFile.mime_type) === 'pdf' && (
                  <iframe
                    src={previewFile.blob_url}
                    className="w-full h-[70vh]"
                    title={previewFile.original_name}
                  />
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Preview not available for this file type
                </p>
                <Button onClick={() => window.open(previewFile.blob_url, '_blank')}>
                  Download File
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Share Modal */}
      {shareFile && (
        <Modal
          isOpen={!!shareFile}
          onClose={closeShare}
          title="Share File"
          size="md"
        >
          <div className="space-y-4">
            {!shareUrl ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Link Expiration
                  </label>
                  <select
                    value={shareOptions.expiresIn}
                    onChange={(e) => setShareOptions({ ...shareOptions, expiresIn: e.target.value })}
                    className="input-field"
                  >
                    <option value="1hour">1 Hour</option>
                    <option value="1day">1 Day</option>
                    <option value="7days">7 Days</option>
                    <option value="30days">30 Days</option>
                    <option value="never">Never</option>
                  </select>
                </div>

                <Input
                  label="Password (Optional)"
                  type="password"
                  placeholder="Add password protection"
                  value={shareOptions.password}
                  onChange={(e) => setShareOptions({ ...shareOptions, password: e.target.value })}
                />

                <Button
                  onClick={handleCreateShare}
                  loading={shareLoading}
                  fullWidth
                >
                  Generate Link
                </Button>
              </>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Share Link
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={shareUrl}
                      readOnly
                      className="input-field flex-1"
                    />
                    <Button onClick={handleCopyLink}>
                      Copy
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Anyone with this link can access this file
                  {shareOptions.password && ' with the password you set'}.
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Files;

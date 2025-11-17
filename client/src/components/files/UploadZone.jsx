import { useCallback, useState } from 'react';
import { FiUploadCloud, FiX } from 'react-icons/fi';
import { fileAPI } from '../../services/api';
import toast from 'react-hot-toast';
import Button from '../common/Button';

const UploadZone = ({ onUploadComplete, onClose }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);

  const handleDragOut = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  }, []);

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      await fileAPI.upload(selectedFile, (progress) => {
        setUploadProgress(progress);
      });

      toast.success('File uploaded successfully!');
      setSelectedFile(null);
      setUploadProgress(0);
      onUploadComplete();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Drag and drop zone */}
      <div
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-all
          ${
            isDragging
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
          }
        `}
      >
        <FiUploadCloud
          className="mx-auto mb-4 text-gray-400"
          size={48}
        />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          {isDragging ? 'Drop file here' : 'Drag and drop your file'}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          or click to browse
        </p>
        <input
          type="file"
          onChange={handleFileSelect}
          className="hidden"
          id="file-input"
        />
        <label htmlFor="file-input">
          <span className="btn-primary cursor-pointer inline-block">
            Browse Files
          </span>
        </label>
      </div>

      {/* Selected file */}
      {selectedFile && (
        <div className="card p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1">
              <p className="font-medium text-gray-900 dark:text-gray-100">
                {selectedFile.name}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            {!uploading && (
              <button
                onClick={() => setSelectedFile(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <FiX size={20} />
              </button>
            )}
          </div>

          {/* Upload progress */}
          {uploading && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Uploading...
                </span>
                <span className="text-sm font-medium text-primary-600">
                  {uploadProgress}%
                </span>
              </div>
              <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-600 transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Upload button */}
          <Button
            onClick={handleUpload}
            loading={uploading}
            disabled={uploading}
            fullWidth
          >
            Upload File
          </Button>
        </div>
      )}
    </div>
  );
};

export default UploadZone;

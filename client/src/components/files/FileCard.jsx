import { useState } from 'react';
import { FiDownload, FiTrash2, FiShare2, FiMoreVertical, FiStar, FiEye } from 'react-icons/fi';
import FileIcon from './FileIcon';
import { formatFileSize, formatDate, getFileCategory } from '../../utils/formatters';

const FileCard = ({ file, onDelete, onShare, onToggleFavorite, onPreview }) => {
  const [showMenu, setShowMenu] = useState(false);
  const category = getFileCategory(file.mime_type);

  const handleDownload = () => {
    window.open(file.blob_url, '_blank');
  };

  return (
    <div className="card p-4 hover:shadow-lg transition-shadow relative group">
      {/* File preview or icon */}
      <div className="aspect-square mb-3 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden">
        {category === 'image' ? (
          <img
            src={file.blob_url}
            alt={file.original_name}
            className="w-full h-full object-cover cursor-pointer"
            onClick={() => onPreview(file)}
          />
        ) : (
          <FileIcon mimeType={file.mime_type} size={48} />
        )}
      </div>

      {/* File info */}
      <div className="space-y-2">
        <h3
          className="font-medium text-gray-900 dark:text-gray-100 truncate cursor-pointer hover:text-primary-600"
          title={file.original_name}
          onClick={() => onPreview(file)}
        >
          {file.original_name}
        </h3>
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <span>{formatFileSize(file.size)}</span>
          <span>{formatDate(file.created_at)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-3 flex items-center gap-2">
        <button
          onClick={() => onPreview(file)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
        >
          <FiEye size={16} />
          <span>Preview</span>
        </button>
        <button
          onClick={handleDownload}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          title="Download"
        >
          <FiDownload size={18} />
        </button>
        <button
          onClick={() => onShare(file)}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          title="Share"
        >
          <FiShare2 size={18} />
        </button>
        <button
          onClick={() => onToggleFavorite(file.id)}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          title={file.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <FiStar size={18} className={file.is_favorite ? 'fill-yellow-400 text-yellow-400' : ''} />
        </button>
        <button
          onClick={() => onDelete(file.id)}
          className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          title="Delete"
        >
          <FiTrash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default FileCard;

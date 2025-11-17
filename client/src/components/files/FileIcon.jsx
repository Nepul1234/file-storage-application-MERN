import {
  FiFile,
  FiImage,
  FiVideo,
  FiMusic,
  FiFileText,
  FiArchive,
  FiCode
} from 'react-icons/fi';
import { getFileCategory } from '../../utils/formatters';

const FileIcon = ({ mimeType, size = 24 }) => {
  const category = getFileCategory(mimeType);

  const icons = {
    image: { Icon: FiImage, color: 'text-green-600' },
    video: { Icon: FiVideo, color: 'text-purple-600' },
    audio: { Icon: FiMusic, color: 'text-pink-600' },
    pdf: { Icon: FiFileText, color: 'text-red-600' },
    text: { Icon: FiCode, color: 'text-blue-600' },
    document: { Icon: FiFileText, color: 'text-blue-600' },
    archive: { Icon: FiArchive, color: 'text-yellow-600' },
    other: { Icon: FiFile, color: 'text-gray-600' }
  };

  const { Icon, color } = icons[category] || icons.other;

  return <Icon size={size} className={color} />;
};

export default FileIcon;

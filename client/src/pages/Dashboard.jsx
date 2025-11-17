import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiFile, FiHardDrive, FiShare2, FiTrendingUp } from 'react-icons/fi';
import { fileAPI } from '../services/api';
import { formatFileSize } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import FileGrid from '../components/files/FileGrid';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentFiles, setRecentFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsRes, filesRes] = await Promise.all([
        fileAPI.getStats(),
        fileAPI.getAll({ sortBy: 'created_at', sortOrder: 'desc' })
      ]);

      setStats(statsRes.data);
      setRecentFiles(filesRes.data.files.slice(0, 8));
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Files',
      value: stats?.fileCount || 0,
      icon: FiFile,
      color: 'bg-blue-500',
      link: '/files'
    },
    {
      title: 'Storage Used',
      value: formatFileSize(stats?.totalSize || 0),
      icon: FiHardDrive,
      color: 'bg-green-500',
      link: '/files'
    },
    {
      title: 'File Types',
      value: stats?.typeStats?.length || 0,
      icon: FiTrendingUp,
      color: 'bg-purple-500',
      link: '/files'
    },
    {
      title: 'Shared Links',
      value: 0,
      icon: FiShare2,
      color: 'bg-orange-500',
      link: '/shared'
    }
  ];

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Welcome back! Here's your file storage overview.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <Link
            key={index}
            to={stat.link}
            className="card p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
              <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                <stat.icon className="text-white" size={24} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* File Type Distribution */}
      {stats?.typeStats && stats.typeStats.length > 0 && (
        <div className="card p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Storage by Type
          </h2>
          <div className="space-y-4">
            {stats.typeStats.map((type, index) => {
              const percentage = (type.total_size / stats.totalSize) * 100 || 0;
              return (
                <div key={index}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {type.type}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {formatFileSize(type.total_size)} ({type.count} files)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-600 transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Files */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Recent Files
          </h2>
          <Link
            to="/files"
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            View All
          </Link>
        </div>
        {recentFiles.length > 0 ? (
          <FileGrid
            files={recentFiles}
            onDelete={() => {}}
            onShare={() => {}}
            onToggleFavorite={() => {}}
            onPreview={() => {}}
          />
        ) : (
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
            No files uploaded yet
          </p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

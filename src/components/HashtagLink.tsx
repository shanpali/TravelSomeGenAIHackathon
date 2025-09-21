import React from 'react';
import { ExternalLink, Instagram, Image } from 'lucide-react';
import { HashtagService } from '../services/hashtagService';

interface HashtagLinkProps {
  placeName: string;
  destination: string;
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const HashtagLink: React.FC<HashtagLinkProps> = ({
  placeName,
  destination,
  className = '',
  showLabel = true,
  size = 'md'
}) => {
  const hashtagData = HashtagService.generateHashtagLinks(placeName, destination);

  if (!hashtagData) {
    return null;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {/* Instagram Link */}
      <a
        href={hashtagData.instagram}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center space-x-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200 ${sizeClasses[size]}`}
        title={`View ${placeName} on Instagram`}
      >
        <Instagram className={iconSizes[size]} />
        {showLabel && <span>Instagram</span>}
      </a>

      {/* Google Images Link */}
      <a
        href={hashtagData.googleImages}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center space-x-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 ${sizeClasses[size]}`}
        title={`Search ${placeName} images on Google`}
      >
        <Image className={iconSizes[size]} />
        {showLabel && <span>Images</span>}
      </a>

      {/* Hashtag Display */}
      <span className={`text-gray-600 font-medium ${sizeClasses[size]}`}>
        {hashtagData.hashtag}
      </span>
    </div>
  );
};

// Compact version for smaller spaces
export const CompactHashtagLink: React.FC<HashtagLinkProps> = ({
  placeName,
  destination,
  className = ''
}) => {
  const hashtagData = HashtagService.generateHashtagLinks(placeName, destination);

  if (!hashtagData) {
    return null;
  }

  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      <a
        href={hashtagData.instagram}
        target="_blank"
        rel="noopener noreferrer"
        className="p-1.5 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded hover:from-pink-600 hover:to-purple-700 transition-all duration-200"
        title={`View ${placeName} on Instagram`}
      >
        <Instagram className="w-3 h-3" />
      </a>
      <a
        href={hashtagData.googleImages}
        target="_blank"
        rel="noopener noreferrer"
        className="p-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors duration-200"
        title={`Search ${placeName} images on Google`}
      >
        <Image className="w-3 h-3" />
      </a>
      <span className="text-xs text-gray-500 font-medium">
        {hashtagData.hashtag}
      </span>
    </div>
  );
};

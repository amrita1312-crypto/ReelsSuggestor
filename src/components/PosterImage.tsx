import React from 'react';
import { TitleItem } from '../types';
import { PosterArtwork } from '../utils/posterArt';

interface PosterImageProps {
  item: TitleItem;
  className?: string;
  compact?: boolean;
}

export const PosterImage: React.FC<PosterImageProps> = ({
  item,
  className = 'w-full h-full object-cover',
}) => {
  return <PosterArtwork item={item} className={className} />;
};

export type MediaItem = {
  id: string;
  name: string;
  url: string;
  description: string;
  category: 'Video' | 'Image';
  tags: string[];
  createdAt: string; // ISO string
  imageHint: string;
};

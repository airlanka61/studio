import { MediaItem } from './types';
import { PlaceHolderImages } from './placeholder-images';

export const initialMediaItems: MediaItem[] = PlaceHolderImages.map((img, index) => ({
    id: img.id,
    name: `${new Date(Date.now() - index * 1000 * 60 * 60 * 24).toISOString().split('T')[0]}_${img.description.toLowerCase().replace(/\s/g, '_')}.jpg`,
    url: img.imageUrl,
    description: img.description,
    category: 'Image',
    tags: img.description.toLowerCase().split(' ').concat(['photo', 'stock']),
    createdAt: new Date(Date.now() - index * 1000 * 60 * 60 * 24).toISOString(),
    imageHint: img.imageHint
}));

// Add a dummy video
initialMediaItems.push({
    id: 'video1',
    name: '2023-01-15_drone_footage_coastline.mp4',
    url: 'https://picsum.photos/seed/vid1/600/400',
    description: 'Drone footage of a scenic coastline with waves crashing.',
    category: 'Video',
    tags: ['drone', 'video', 'coastline', 'ocean'],
    createdAt: new Date('2023-01-15T14:30:00Z').toISOString(),
    imageHint: 'coast drone'
});

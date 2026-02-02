import { MediaItem } from './types';
import { PlaceHolderImages } from './placeholder-images';

const baseDate = new Date('2024-07-29T10:00:00Z').getTime();

const imageItems: MediaItem[] = PlaceHolderImages.map((img, index) => {
    const itemDate = new Date(baseDate - index * 1000 * 60 * 60 * 24);
    return {
        id: img.id,
        name: `${itemDate.toISOString().split('T')[0]}_${img.description.toLowerCase().replace(/\s/g, '_')}.jpg`,
        url: img.imageUrl,
        description: img.description,
        category: 'Image',
        tags: img.description.toLowerCase().split(' ').concat(['photo', 'stock']),
        createdAt: itemDate.toISOString(),
        imageHint: img.imageHint
    };
});

const videoItem: MediaItem = {
    id: 'video1',
    name: '2023-01-15_drone_footage_coastline.mp4',
    url: 'https://picsum.photos/seed/vid1/600/400',
    description: 'Drone footage of a scenic coastline with waves crashing.',
    category: 'Video',
    tags: ['drone', 'video', 'coastline', 'ocean'],
    createdAt: new Date('2023-01-15T14:30:00Z').toISOString(),
    imageHint: 'coast drone'
};

export const initialMediaItems: MediaItem[] = [...imageItems, videoItem];

export type Category = {
  id: string;
  name: string;
  image: string;
};

// Images are temporary placehold.co PNGs until real product photos exist.
export const categories: Category[] = [
  { id: '1', name: 'Stationery', image: 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Stationery' },
  { id: '2', name: 'Snacks', image: 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Snacks' },
  { id: '3', name: 'Study Gear', image: 'https://placehold.co/300x300/0F766E/FFFFFF/png?text=Study+Gear' },
  { id: '4', name: 'Bottles', image: 'https://placehold.co/300x300/0369A1/FFFFFF/png?text=Bottles' },
  { id: '5', name: 'Room Essentials', image: 'https://placehold.co/300x300/7C3AED/FFFFFF/png?text=Room' },
  { id: '6', name: 'Lab Supplies', image: 'https://placehold.co/300x300/475569/FFFFFF/png?text=Lab' },
];

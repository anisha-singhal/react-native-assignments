export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

// categoryId must match a Category.id in categories.ts. Lab Supplies (6) has no products yet.
// Images are temporary placehold.co PNGs.
export const products: Product[] = [
  { id: '1', categoryId: '1', name: 'Spiral Notebook', price: 50, quantity: 'A5, 200 pages', image: 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Spiral+Notebook' },
  { id: '2', categoryId: '1', name: 'Blue Gel Pen', price: 30, quantity: '1 pen', image: 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Blue+Gel+Pen' },
  { id: '3', categoryId: '1', name: 'Highlighter Set', price: 90, quantity: '4 colours', image: 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Highlighter+Set' },
  { id: '4', categoryId: '2', name: 'Masala Peanuts', price: 25, quantity: '150 g', image: 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Masala+Peanuts' },
  { id: '5', categoryId: '2', name: 'Oat Cookies', price: 80, quantity: '200 g', image: 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Oat+Cookies' },
  { id: '6', categoryId: '2', name: 'Instant Noodles Cup', price: 45, quantity: '70 g', image: 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Instant+Noodles+Cup' },
  { id: '7', categoryId: '2', name: 'Protein Energy Bar', price: 40, quantity: '40 g', image: 'https://placehold.co/300x300/B45309/FFFFFF/png?text=Protein+Energy+Bar' },
  { id: '8', categoryId: '3', name: 'Spiral Notebook', price: 95, quantity: 'A4, 300 pages', image: 'https://placehold.co/300x300/0F766E/FFFFFF/png?text=Spiral+Notebook' },
  { id: '9', categoryId: '3', name: 'Scientific Calculator', price: 650, quantity: '1 unit', image: 'https://placehold.co/300x300/0F766E/FFFFFF/png?text=Scientific+Calculator' },
  { id: '10', categoryId: '3', name: 'Sticky Notes Cube', price: 120, quantity: '400 sheets', image: 'https://placehold.co/300x300/0F766E/FFFFFF/png?text=Sticky+Notes+Cube' },
  { id: '11', categoryId: '4', name: 'Steel Water Bottle', price: 349, quantity: '750 ml', image: 'https://placehold.co/300x300/0369A1/FFFFFF/png?text=Steel+Water+Bottle' },
  { id: '12', categoryId: '4', name: 'Insulated Flask', price: 599, quantity: '500 ml', image: 'https://placehold.co/300x300/0369A1/FFFFFF/png?text=Insulated+Flask' },
  { id: '13', categoryId: '5', name: 'Laundry Bag', price: 199, quantity: '1 bag', image: 'https://placehold.co/300x300/7C3AED/FFFFFF/png?text=Laundry+Bag' },
  { id: '14', categoryId: '5', name: 'Extension Board', price: 399, quantity: '4 sockets', image: 'https://placehold.co/300x300/7C3AED/FFFFFF/png?text=Extension+Board' },
  { id: '15', categoryId: '5', name: 'Clothes Hangers', price: 120, quantity: 'Pack of 6', image: 'https://placehold.co/300x300/7C3AED/FFFFFF/png?text=Clothes+Hangers' },
];

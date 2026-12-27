export interface MockProduct {
  id: number;
  title: string;
  price: number;
  image: string;
}

const placeholderImage =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%23cbd5e1"/></svg>';

export const mockProducts: MockProduct[] = [
  {
    id: 1,
    title: 'Ceramic Coffee Mug',
    price: 15.5,
    image: placeholderImage,
  },
  {
    id: 2,
    title: 'Mechanical Keyboard',
    price: 89.0,
    image: placeholderImage,
  },
  {
    id: 3,
    title: 'Wireless Mouse',
    price: 29.99,
    image: placeholderImage,
  },
];

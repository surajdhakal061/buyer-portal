require('dotenv').config();

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const properties = [
  {
    title: 'Modern Luxury Penthouse',
    address: '123 Park Avenue, New York',
    price: 5000000,
    bedrooms: 4,
    bathrooms: 3,
    imageUrl: 'https://th.bing.com/th/id/OIP.e31JrIl9dCd0pmOhigxCOgHaE7?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Stunning penthouse with panoramic city views and premium finishes.',
  },
  {
    title: 'Cozy Downtown Apartment',
    address: '456 Main Street, Boston',
    price: 750000,
    bedrooms: 2,
    bathrooms: 2,
    imageUrl: 'https://th.bing.com/th/id/OIP.e31JrIl9dCd0pmOhigxCOgHaE7?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Perfect starter apartment in the heart of downtown with walkable access.',
  },
  {
    title: 'Suburban Family Home',
    address: '789 Oak Lane, San Francisco',
    price: 1500000,
    bedrooms: 5,
    bathrooms: 3,
    imageUrl: 'https://th.bing.com/th/id/OIP.e31JrIl9dCd0pmOhigxCOgHaE7?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Spacious family home with large backyard, perfect for entertaining.',
  },
  {
    title: 'Beachfront Property',
    address: '321 Ocean Drive, Miami',
    price: 2200000,
    bedrooms: 3,
    bathrooms: 2,
    imageUrl: 'https://th.bing.com/th/id/OIP.e31JrIl9dCd0pmOhigxCOgHaE7?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Breathtaking oceanfront property with direct beach access and stunning sunsets.',
  },
  {
    title: 'Historic Victorian',
    address: '654 Elm Street, New Orleans',
    price: 850000,
    bedrooms: 3,
    bathrooms: 2,
    imageUrl: 'https://th.bing.com/th/id/OIP.e31JrIl9dCd0pmOhigxCOgHaE7?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Charming historic Victorian home with original hardwood floors and character.',
  },
  {
    title: 'Mountain View Estate',
    address: '999 Summit Road, Denver',
    price: 3500000,
    bedrooms: 6,
    bathrooms: 4,
    imageUrl: 'https://th.bing.com/th/id/OIP.e31JrIl9dCd0pmOhigxCOgHaE7?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Exclusive mountain estate with panoramic views and luxury amenities.',
  },
];

async function main() {
  console.log('Starting seed...');
  console.log('DATABASE_URL:', process.env.DATABASE_URL);

  const deleted = await prisma.property.deleteMany({});
  console.log(`Cleared ${deleted.count} existing properties`);

  const created = await prisma.property.createMany({
    data: properties,
  });

  console.log(`Created ${created.count} properties`);

  const total = await prisma.property.count();
  console.log(`Total properties in DB: ${total}`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
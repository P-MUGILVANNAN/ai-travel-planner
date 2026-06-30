import axios from 'axios';

// Helper: Localized hotels recommendation database for individual cities
const getHotelsForCity = (cityName, budget) => {
  const destName = cityName.toLowerCase();
  let presetHotels = [];

  if (destName.includes('pondicherry')) {
    presetHotels = [
      {
        name: 'Villa Shanti Heritage Hotel',
        rating: 4.8,
        pricePerNight: 4500,
        facilities: ['Free WiFi', 'Courtyard Cafe', 'Spa & Wellness', 'Air Conditioning', 'Bar'],
        distance: '0.2 km from Promenade Beach',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 11.9416, lng: 79.8083 }
      },
      {
        name: 'Promenade Luxury Resort',
        rating: 4.6,
        pricePerNight: 7500,
        facilities: ['Ocean View', 'Infinity Pool', 'Free Breakfast', 'Free WiFi', 'Bar'],
        distance: '0.1 km from Beach',
        image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 11.9431, lng: 79.8105 }
      },
      {
        name: 'Auroville Backpackers Hostel',
        rating: 4.3,
        pricePerNight: 800,
        facilities: ['Shared Kitchen', 'Laundromat', 'Common Room', 'Bicycle Rental', 'Free WiFi'],
        distance: '1.5 km from Matrimandir',
        image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 11.9416, lng: 79.8083 }
      }
    ];
  } else if (destName.includes('ooty') || destName.includes('udhagamandalam')) {
    presetHotels = [
      {
        name: 'Savoy - IHCL SeleQtions',
        rating: 4.9,
        pricePerNight: 12000,
        facilities: ['Historic Heritage', 'Fireplace Room', 'High Tea', 'Private Gardens', 'Luxury Spa'],
        distance: '1.2 km from Botanical Gardens',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 11.4102, lng: 76.6950 }
      },
      {
        name: 'Nahar Heritage Hotel',
        rating: 4.4,
        pricePerNight: 3500,
        facilities: ['Sidewalk Cafe', 'Free WiFi', 'Mountain Views', 'Ensuite Baths'],
        distance: 'Heart of Ooty',
        image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 11.4120, lng: 76.6965 }
      },
      {
        name: 'Nilgiri YMCA Hostel',
        rating: 4.0,
        pricePerNight: 900,
        facilities: ['Hot Water baths', 'Dormitory PODs', 'Shared Lounge', 'Free Wifi'],
        distance: '0.8 km from Ooty Lake',
        image: 'https://images.unsplash.com/photo-1506059612708-99d6c258160e?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 11.4080, lng: 76.6900 }
      }
    ];
  } else if (destName.includes('kodaikanal')) {
    presetHotels = [
      {
        name: 'The Carlton Hotel',
        rating: 4.8,
        pricePerNight: 9500,
        facilities: ['Lakeview Rooms', 'Private Golf course', 'Spas', 'Club lounge', 'Steam baths'],
        distance: 'On Kodaikanal Lakefront',
        image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 10.2381, lng: 77.4892 }
      },
      {
        name: 'Villa Retreat Boutique Hotel',
        rating: 4.5,
        pricePerNight: 4200,
        facilities: ['Cozy Fireplace', 'Valley view dining', 'Free Breakfast', 'Free Wifi'],
        distance: 'Adjacent to Coakers Walk',
        image: 'https://images.unsplash.com/photo-1568495248636-6432b97bd949?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 10.2365, lng: 77.4912 }
      },
      {
        name: 'Kodai Youth Hostel',
        rating: 4.1,
        pricePerNight: 750,
        facilities: ['Shared dorms', 'Campfire area', 'Trekking guidance', 'Free Wifi'],
        distance: '1.2 km from Bryant Park',
        image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 10.2395, lng: 77.4850 }
      }
    ];
  } else if (destName.includes('goa')) {
    presetHotels = [
      {
        name: 'Taj Exotica Resort & Spa',
        rating: 4.9,
        pricePerNight: 16000,
        facilities: ['Private Beach', 'Golf Course', 'Infinity Pool', 'Premium Dining', 'Spa & Wellness'],
        distance: 'Benaulim Beach Front',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 15.2500, lng: 73.9100 }
      },
      {
        name: 'Calangute Beachside Retreat',
        rating: 4.4,
        pricePerNight: 3200,
        facilities: ['Outdoor Pool', 'Beach Access', 'Free Breakfast', 'Free WiFi', 'Bar'],
        distance: '0.3 km from Calangute Beach',
        image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 15.5400, lng: 73.7600 }
      },
      {
        name: 'Zostel Goa Hostel',
        rating: 4.5,
        pricePerNight: 850,
        facilities: ['Social Vibe', 'Common Area', 'Shared Dorms', 'Bicycle Rental', 'Free WiFi'],
        distance: 'Anjuna District',
        image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 15.5800, lng: 73.7400 }
      }
    ];
  } else if (destName.includes('jaipur')) {
    presetHotels = [
      {
        name: 'Rambagh Palace (Taj)',
        rating: 4.9,
        pricePerNight: 25000,
        facilities: ['Royal Heritage', 'Private Gardens', 'Grand Dining Hall', 'Luxury Spa', 'Vintage Car Tour'],
        distance: 'Heart of Jaipur',
        image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 26.8980, lng: 75.8080 }
      },
      {
        name: 'Umaid Bhawan Castle Hotel',
        rating: 4.5,
        pricePerNight: 4800,
        facilities: ['Heritage Styling', 'Swimming Pool', 'Rooftop Restaurant', 'Free WiFi'],
        distance: 'Bani Park area',
        image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 26.9290, lng: 75.7940 }
      },
      {
        name: 'Chalo Backpackers Jaipur',
        rating: 4.3,
        pricePerNight: 700,
        facilities: ['Dorm Beds', 'Social Terrace', 'Shared Kitchen', 'City Excursion maps', 'Free WiFi'],
        distance: '1.5 km from City Palace',
        image: 'https://images.unsplash.com/photo-1506059612708-99d6c258160e?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 26.9120, lng: 75.8150 }
      }
    ];
  } else if (destName.includes('bangalore') || destName.includes('bengaluru')) {
    presetHotels = [
      {
        name: 'The Leela Palace Bengaluru',
        rating: 4.9,
        pricePerNight: 15000,
        facilities: ['Palatial Architecture', 'Outdoor Pool', 'Award-winning Dining', 'Luxury Spa', 'Gym'],
        distance: '0.5 km from HAL Old Airport Road',
        image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 12.9606, lng: 77.6484 }
      },
      {
        name: 'Hotel TAP Gold Crest',
        rating: 4.2,
        pricePerNight: 2200,
        facilities: ['Free WiFi', 'Restaurant', 'Air Conditioning', 'Free Parking'],
        distance: 'Heart of Majestic',
        image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 12.9716, lng: 77.5943 }
      },
      {
        name: 'Zostel Bangalore',
        rating: 4.4,
        pricePerNight: 850,
        facilities: ['Social Terrace', 'Shared Dorms', 'Board Games', 'Free WiFi'],
        distance: 'Indiranagar Social Hub',
        image: 'https://images.unsplash.com/photo-1506059612708-99d6c258160e?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 12.9784, lng: 77.6408 }
      }
    ];
  } else if (destName.includes('mumbai') || destName.includes('bombay')) {
    presetHotels = [
      {
        name: 'The Taj Mahal Palace',
        rating: 5.0,
        pricePerNight: 24000,
        facilities: ['Heritage Luxury', 'Gateway of India View', '9 Signature Restaurants', 'Spa', 'Pool'],
        distance: '0.1 km from Gateway of India',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 18.9217, lng: 72.8333 }
      },
      {
        name: 'Fariyas Hotel Colaba',
        rating: 4.3,
        pricePerNight: 6500,
        facilities: ['Outdoor Pool', 'Free WiFi', 'Multi-cuisine Dining', 'Bar'],
        distance: '0.5 km from Colaba Causeway',
        image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 18.9180, lng: 72.8280 }
      },
      {
        name: 'Bombay Backpackers',
        rating: 4.2,
        pricePerNight: 900,
        facilities: ['Themed Dorms', 'Shared Lounge', 'Free Breakfast', 'Free WiFi'],
        distance: '1.2 km from Kurla Station',
        image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 19.0650, lng: 72.8790 }
      }
    ];
  } else if (destName.includes('delhi') || destName.includes('new delhi')) {
    presetHotels = [
      {
        name: 'The Taj Mahal Hotel New Delhi',
        rating: 4.9,
        pricePerNight: 18000,
        facilities: ['Lutyens Style', 'Outdoor Pool', 'Fine Dining', 'Premium Spa', 'Bar'],
        distance: '1.5 km from India Gate',
        image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 28.6050, lng: 77.2250 }
      },
      {
        name: 'Bloomrooms @ Janpath',
        rating: 4.4,
        pricePerNight: 4000,
        facilities: ['Signature Yellow Themes', 'Free WiFi', 'Cafe', 'Air Conditioning'],
        distance: '0.8 km from Connaught Place',
        image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 28.6250, lng: 77.2200 }
      },
      {
        name: 'Madpackers New Delhi',
        rating: 4.5,
        pricePerNight: 800,
        facilities: ['Rooftop Terrace', 'Shared Kitchen', 'Social Lounges', 'Free WiFi'],
        distance: '0.4 km from Hauz Khas Village',
        image: 'https://images.unsplash.com/photo-1506059612708-99d6c258160e?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 28.5450, lng: 77.2060 }
      }
    ];
  } else {
    presetHotels = [
      {
        name: 'Villa Shanti Heritage Hotel',
        rating: 4.8,
        pricePerNight: 4500,
        facilities: ['Free WiFi', 'Courtyard Cafe', 'Spa & Wellness', 'Air Conditioning', 'Bar'],
        distance: '0.2 km from Promenade Beach',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 11.9416, lng: 79.8083 }
      },
      {
        name: 'Promenade Luxury Resort',
        rating: 4.6,
        pricePerNight: 7500,
        facilities: ['Ocean View', 'Infinity Pool', 'Free Breakfast', 'Free WiFi', 'Bar'],
        distance: '0.1 km from Beach',
        image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 11.9431, lng: 79.8105 }
      },
      {
        name: 'Auroville Backpackers Hostel',
        rating: 4.3,
        pricePerNight: 800,
        facilities: ['Shared Kitchen', 'Laundromat', 'Common Room', 'Bicycle Rental', 'Free WiFi'],
        distance: '1.5 km from Matrimandir',
        image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500&auto=format&fit=crop&q=60',
        coordinates: { lat: 11.9416, lng: 79.8083 }
      }
    ];
  }

  // Dynamic generate to fill up
  const capitalizedDest = cityName.charAt(0).toUpperCase() + cityName.slice(1);
  const hotelAdjectives = ['Grand', 'Royal', 'Serene', 'Pine Wood', 'Valley View', 'Meadow', 'Mist View', 'Springs', 'Palace', 'Heritage', 'Hills', 'Residency', 'Boutique', 'Inn', 'Retreat', 'Suites', 'Classic', 'Imperial', 'Cliffs', 'Vista'];
  const hotelBrands = ['Hotel', 'Resort', 'Homestay', 'Villa', 'Manor', 'Lodge', 'Sanctuary', 'Cottages'];
  const hotelFacilities = [
    ['Free WiFi', 'Room Service', 'Air Conditioning', 'Ensuite Bath'],
    ['Free WiFi', 'Infinity Pool', 'Spa & Wellness', 'Bar', 'Gym'],
    ['Mountain Views', 'Fireplace Room', 'Private Gardens', 'High Tea'],
    ['Shared Kitchen', 'Common Social Room', 'Bicycle Rental', 'Free WiFi'],
    ['Lakeview Rooms', 'Private Balcony', 'Spas', 'Restaurant', 'Free Breakfast']
  ];
  const hotelImages = [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1506059612708-99d6c258160e?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1568495248636-6432b97bd949?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500&auto=format&fit=crop&q=60'
  ];

  let hotels = [...presetHotels];
  let i = 1;
  while (hotels.length < 10) {
    const adj = hotelAdjectives[(i * 7) % hotelAdjectives.length];
    const brand = hotelBrands[(i * 3) % hotelBrands.length];
    const name = `${capitalizedDest} ${adj} ${brand}`;

    if (!hotels.some(h => h.name.toLowerCase() === name.toLowerCase())) {
      const rating = parseFloat((4.0 + ((i * 13) % 10) / 10).toFixed(1));
      let pricePerNight = 1200 + ((i * 23) % 15) * 500;
      if (i % 5 === 0) pricePerNight += 4000;

      const facilities = hotelFacilities[i % hotelFacilities.length];
      const image = hotelImages[i % hotelImages.length];
      const distance = `${(0.2 + (i * 0.35)).toFixed(1)} km from ${capitalizedDest} city center`;

      hotels.push({
        name,
        rating,
        pricePerNight,
        facilities,
        distance,
        image,
        coordinates: { lat: 12.97 + (i * 0.005), lng: 77.59 + (i * 0.005) }
      });
    }
    i++;
  }

  if (budget) {
    const maxBudget = Number(budget);
    hotels = hotels.filter(h => h.pricePerNight <= maxBudget);
  }

  return hotels;
};

// Helper: Localized restaurants recommendation database for individual cities
const getRestaurantsForCity = (cityName) => {
  const destName = cityName.toLowerCase();
  let presetRestaurants = [];

  if (destName.includes('pondicherry')) {
    presetRestaurants = [
      { name: 'Villa Shanti Restaurant', cuisine: 'French-Indian Fusion', rating: 4.8, priceRange: '₹₹₹', distance: '0.2 km', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60' },
      { name: 'Surguru Veg Restaurant', cuisine: 'South Indian', rating: 4.6, priceRange: '₹', distance: '0.4 km', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60' },
      { name: 'Coromandel Cafe', cuisine: 'European & Seafood', rating: 4.7, priceRange: '₹₹₹₹', distance: '0.6 km', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500&auto=format&fit=crop&q=60' }
    ];
  } else if (destName.includes('ooty') || destName.includes('udhagamandalam')) {
    presetRestaurants = [
      { name: 'Nahar Sidewalk Cafe', cuisine: 'Italian Pizzas & Pastas', rating: 4.4, priceRange: '₹₹', distance: '0.2 km', image: 'https://images.unsplash.com/photo-1582450871972-ab5ca641643d?w=500&auto=format&fit=crop&q=60' },
      { name: 'Place to Bee Café', cuisine: 'Organic Slow Food', rating: 4.6, priceRange: '₹₹', distance: '0.5 km', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&auto=format&fit=crop&q=60' },
      { name: 'Savoy Dining Room', cuisine: 'Fine Dining Heritage', rating: 4.9, priceRange: '₹₹₹₹', distance: '1.2 km', image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=500&auto=format&fit=crop&q=60' }
    ];
  } else if (destName.includes('goa')) {
    presetRestaurants = [
      { name: 'Gunpowder Restaurant', cuisine: 'Coastal South Indian & Goan', rating: 4.7, priceRange: '₹₹₹', distance: '1.5 km', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60' },
      { name: 'Fisherman Cove', cuisine: 'Seafood & Goan Curry', rating: 4.5, priceRange: '₹₹', distance: '0.3 km', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60' },
      { name: 'Thalassa Beach Club', cuisine: 'Greek Gastronomy', rating: 4.8, priceRange: '₹₹₹₹', distance: '2.0 km', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500&auto=format&fit=crop&q=60' }
    ];
  } else if (destName.includes('bangalore') || destName.includes('bengaluru')) {
    presetRestaurants = [
      { name: 'Mavalli Tiffin Room (MTR)', cuisine: 'South Indian Heritage', rating: 4.8, priceRange: '₹', distance: '0.5 km', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60' },
      { name: 'Toit Beer Co.', cuisine: 'Brewpub & Pizzas', rating: 4.7, priceRange: '₹₹₹', distance: '1.2 km', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60' },
      { name: 'Koshy\'s Parade Cafe', cuisine: 'British Era Multi-cuisine', rating: 4.3, priceRange: '₹₹', distance: '0.8 km', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500&auto=format&fit=crop&q=60' }
    ];
  } else if (destName.includes('mumbai') || destName.includes('bombay')) {
    presetRestaurants = [
      { name: 'Leopold Cafe Colaba', cuisine: 'Legendary Irani & Indo-Chinese', rating: 4.4, priceRange: '₹₹', distance: '0.2 km', image: 'https://images.unsplash.com/photo-1582450871972-ab5ca641643d?w=500&auto=format&fit=crop&q=60' },
      { name: 'Britannia & Co. Restaurant', cuisine: 'Famous Parsi Berry Pulav', rating: 4.6, priceRange: '₹₹', distance: '1.1 km', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&auto=format&fit=crop&q=60' },
      { name: 'Trishna Seafood Restaurant', cuisine: 'Premium Butter Garlic Crab', rating: 4.8, priceRange: '₹₹₹₹', distance: '0.6 km', image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=500&auto=format&fit=crop&q=60' }
    ];
  } else if (destName.includes('delhi') || destName.includes('new delhi')) {
    presetRestaurants = [
      { name: 'Karim\'s Jama Masjid', cuisine: 'Classic Mughlai & Kebabs', rating: 4.7, priceRange: '₹₹', distance: '0.3 km', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60' },
      { name: 'Indian Accent', cuisine: 'Modernist Fine Dining Indian', rating: 4.9, priceRange: '₹₹₹₹', distance: '2.5 km', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500&auto=format&fit=crop&q=60' },
      { name: 'Saravana Bhavan Connaught Place', cuisine: 'Pure Veg South Indian', rating: 4.5, priceRange: '₹', distance: '0.2 km', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&auto=format&fit=crop&q=60' }
    ];
  } else {
    presetRestaurants = [
      { name: 'Villa Shanti Restaurant', cuisine: 'French-Indian Fusion', rating: 4.8, priceRange: '₹₹₹', distance: '0.2 km', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60' },
      { name: 'Surguru Veg Restaurant', cuisine: 'South Indian', rating: 4.6, priceRange: '₹', distance: '0.4 km', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60' },
      { name: 'Coromandel Cafe', cuisine: 'European & Seafood', rating: 4.7, priceRange: '₹₹₹₹', distance: '0.6 km', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500&auto=format&fit=crop&q=60' }
    ];
  }

  // Dynamic generate to fill up
  const capitalizedDest = cityName.charAt(0).toUpperCase() + cityName.slice(1);
  const restAdjectives = ['Spicy', 'Tandoori', 'Golden', 'Olive', 'Mountain', 'Lake View', 'Jasmine', 'The Bistro', 'Flavors of', 'Royal', 'Garden', 'Coastal', 'Highway', 'Woodland', 'Heritage', 'Green', 'Nirvana', 'Blue Lagoon', 'Highland', 'The Oven'];
  const restBrands = ['Kitchen', 'Dhaba', 'Cafe', 'Restaurant', 'Grill', 'Bistro', 'Treat', 'Platter', 'House', 'Palace'];
  const restCuisines = ['North Indian & Mughlai', 'South Indian Traditional', 'Chinese & Tibetan', 'Italian & Continental', 'Multi-cuisine', 'Fast Food & Snacks', 'Seafood Specialties', 'Cafe & Bakery'];
  const restImages = [
    'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1582450871972-ab5ca641643d?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=500&auto=format&fit=crop&q=60'
  ];

  let restaurants = [...presetRestaurants];
  let rIdx = 1;
  while (restaurants.length < 10) {
    const adj = restAdjectives[(rIdx * 7) % restAdjectives.length];
    const brand = restBrands[(rIdx * 3) % restBrands.length];
    const name = `${adj} ${brand} in ${capitalizedDest}`;

    if (!restaurants.some(r => r.name.toLowerCase() === name.toLowerCase())) {
      const cuisine = restCuisines[rIdx % restCuisines.length];
      const rating = parseFloat((4.0 + ((rIdx * 9) % 10) / 10).toFixed(1));
      const priceRange = '₹'.repeat((rIdx % 4) + 1);
      const distance = `${(0.1 + (rIdx * 0.25)).toFixed(1)} km from ${capitalizedDest} center`;
      const image = restImages[rIdx % restImages.length];

      restaurants.push({
        name,
        cuisine,
        rating,
        priceRange,
        distance,
        image
      });
    }
    rIdx++;
  }

  return restaurants;
};

// Helper: Localized activities database for individual cities
const getActivitiesForCity = (cityName, category) => {
  const destName = cityName.toLowerCase();
  let activities = [
    { name: `${cityName} Heritage Walking Loop`, category: 'Hidden Gems', price: 0, duration: '2 Hours', rating: 4.9, image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500&auto=format&fit=crop&q=60' },
    { name: `${cityName} City Center Food Feast`, category: 'Nightlife', price: 250, duration: '3 Hours', rating: 4.7, image: 'https://images.unsplash.com/photo-1519750157634-b6d493a0f77c?w=500&auto=format&fit=crop&q=60' },
    { name: `Top Sightseeing Tour of ${cityName}`, category: 'Must Visit', price: 600, duration: '5 Hours', rating: 4.6, image: 'https://images.unsplash.com/photo-1564399580075-5dfe19c205f3?w=500&auto=format&fit=crop&q=60' },
    { name: `Adventure & Trekking around ${cityName}`, category: 'Adventure', price: 1200, duration: '4 Hours', rating: 4.8, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=60' }
  ];

  if (destName.includes('pondicherry')) {
    activities = [
      { name: 'Auroville Matrimandir Entry Pass', category: 'Must Visit', price: 0, duration: '4 Hours', rating: 4.8, image: 'https://images.unsplash.com/photo-1564399580075-5dfe19c205f3?w=500&auto=format&fit=crop&q=60' },
      { name: 'Chunnambar Backwaters Boat Ride', category: 'Adventure', price: 350, duration: '2 Hours', rating: 4.5, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=60' },
      { name: 'French Quarter Walking Loop', category: 'Hidden Gems', price: 0, duration: '2 Hours', rating: 4.9, image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500&auto=format&fit=crop&q=60' },
      { name: 'Goubert Avenue Street Food Feast', category: 'Nightlife', price: 200, duration: '3 Hours', rating: 4.7, image: 'https://images.unsplash.com/photo-1519750157634-b6d493a0f77c?w=500&auto=format&fit=crop&q=60' }
    ];
  } else if (destName.includes('ooty') || destName.includes('udhagamandalam')) {
    activities = [
      { name: 'Nilgiri Toy Train Ride Ticket', category: 'Must Visit', price: 290, duration: '3 Hours', rating: 4.9, image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&auto=format&fit=crop&q=60' },
      { name: 'Doddabetta Peak Trekking Guide', category: 'Adventure', price: 500, duration: '4 Hours', rating: 4.6, image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=500&auto=format&fit=crop&q=60' },
      { name: 'Pykara Lake Speedboating', category: 'Adventure', price: 800, duration: '1 Hour', rating: 4.7, image: 'https://images.unsplash.com/photo-1534482421-64566f976cfa?w=500&auto=format&fit=crop&q=60' },
      { name: 'Toda Tribal Village Tour', category: 'Hidden Gems', price: 150, duration: '2 Hours', rating: 4.5, image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=500&auto=format&fit=crop&q=60' }
    ];
  } else if (destName.includes('goa')) {
    activities = [
      { name: 'Dudhsagar Waterfalls Jeep Safari', category: 'Adventure', price: 1200, duration: '6 Hours', rating: 4.8, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=60' },
      { name: 'Scuba Diving at Grande Island', category: 'Adventure', price: 2500, duration: '5 Hours', rating: 4.7, image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60' },
      { name: 'Fontainhas Latin Quarter Walk', category: 'Hidden Gems', price: 0, duration: '2 Hours', rating: 4.9, image: 'https://images.unsplash.com/photo-1564399580075-5dfe19c205f3?w=500&auto=format&fit=crop&q=60' },
      { name: 'Anjuna Flea Market Stroll', category: 'Must Visit', price: 0, duration: '3 Hours', rating: 4.4, image: 'https://images.unsplash.com/photo-1519750157634-b6d493a0f77c?w=500&auto=format&fit=crop&q=60' }
    ];
  } else if (destName.includes('bangalore') || destName.includes('bengaluru')) {
    activities = [
      { name: 'Bangalore Palace Guided Tour', category: 'Must Visit', price: 230, duration: '2.5 Hours', rating: 4.7, image: 'https://images.unsplash.com/photo-1564399580075-5dfe19c205f3?w=500&auto=format&fit=crop&q=60' },
      { name: 'Trek up Nandi Hills', category: 'Adventure', price: 400, duration: '5 Hours', rating: 4.6, image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=500&auto=format&fit=crop&q=60' },
      { name: 'Lalbagh Flower Show Stroll', category: 'Hidden Gems', price: 50, duration: '2 Hours', rating: 4.5, image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500&auto=format&fit=crop&q=60' },
      { name: 'Microbrewery Crawl Indiranagar', category: 'Nightlife', price: 1200, duration: '4 Hours', rating: 4.8, image: 'https://images.unsplash.com/photo-1519750157634-b6d493a0f77c?w=500&auto=format&fit=crop&q=60' }
    ];
  } else if (destName.includes('mumbai') || destName.includes('bombay')) {
    activities = [
      { name: 'Gateway of India Ferry Ride', category: 'Must Visit', price: 150, duration: '1 Hour', rating: 4.7, image: 'https://images.unsplash.com/photo-1564399580075-5dfe19c205f3?w=500&auto=format&fit=crop&q=60' },
      { name: 'Sanjay Gandhi National Park Cycling', category: 'Adventure', price: 200, duration: '3 Hours', rating: 4.5, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=60' },
      { name: 'Dharavi Slum Guided Walk (Empowerment Tour)', category: 'Hidden Gems', price: 600, duration: '2.5 Hours', rating: 4.9, image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500&auto=format&fit=crop&q=60' },
      { name: 'Marine Drive Late Night Chai & Walk', category: 'Nightlife', price: 50, duration: '2 Hours', rating: 4.8, image: 'https://images.unsplash.com/photo-1519750157634-b6d493a0f77c?w=500&auto=format&fit=crop&q=60' }
    ];
  } else if (destName.includes('delhi') || destName.includes('new delhi')) {
    activities = [
      { name: 'Red Fort & Qutub Minar Combo Tour', category: 'Must Visit', price: 100, duration: '4 Hours', rating: 4.8, image: 'https://images.unsplash.com/photo-1564399580075-5dfe19c205f3?w=500&auto=format&fit=crop&q=60' },
      { name: 'Old Delhi Street Food Walk (Chandni Chowk)', category: 'Hidden Gems', price: 500, duration: '3 Hours', rating: 4.9, image: 'https://images.unsplash.com/photo-1519750157634-b6d493a0f77c?w=500&auto=format&fit=crop&q=60' },
      { name: 'Kingdom of Dreams Cultural Show', category: 'Nightlife', price: 1500, duration: '4 Hours', rating: 4.5, image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500&auto=format&fit=crop&q=60' },
      { name: 'Rock Climbing at Lado Sarai', category: 'Adventure', price: 600, duration: '3 Hours', rating: 4.6, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=60' }
    ];
  }

  if (category) {
    activities = activities.filter(a => a.category.toLowerCase() === category.toLowerCase());
  }

  return activities;
};

// @desc    Get hotel recommendations
// @route   GET /api/hotels
// @access  Private
export const getHotels = async (req, res) => {
  const { destination, budget } = req.query;
  if (!destination) {
    return res.status(200).json({ success: true, hotels: getHotelsForCity('pondicherry', budget) });
  }

  const cities = destination.split(',').map(c => c.trim()).filter(Boolean);
  if (cities.length <= 1) {
    return res.status(200).json({ success: true, hotels: getHotelsForCity(cities[0] || 'pondicherry', budget) });
  }

  // Combine hotels from all cities in a balanced way
  let allHotels = [];
  const limitPerCity = Math.max(3, Math.floor(20 / cities.length));
  for (const city of cities) {
    const cityHotels = getHotelsForCity(city, budget).slice(0, limitPerCity);
    allHotels = allHotels.concat(cityHotels);
  }

  return res.status(200).json({ success: true, hotels: allHotels });
};

// @desc    Get attractions/activities suggestions
// @route   GET /api/activities
// @access  Private
export const getActivities = async (req, res) => {
  const { destination, category } = req.query;
  if (!destination) {
    return res.status(200).json({ success: true, activities: getActivitiesForCity('pondicherry', category) });
  }

  const cities = destination.split(',').map(c => c.trim()).filter(Boolean);
  if (cities.length <= 1) {
    return res.status(200).json({ success: true, activities: getActivitiesForCity(cities[0] || 'pondicherry', category) });
  }

  let allActivities = [];
  const limitPerCity = Math.max(3, Math.floor(20 / cities.length));
  for (const city of cities) {
    const cityActivities = getActivitiesForCity(city, category).slice(0, limitPerCity);
    allActivities = allActivities.concat(cityActivities);
  }

  return res.status(200).json({ success: true, activities: allActivities });
};

// @desc    Get restaurant recommendations
// @route   GET /api/restaurants
// @access  Private
export const getRestaurants = async (req, res) => {
  const { destination } = req.query;
  if (!destination) {
    return res.status(200).json({ success: true, restaurants: getRestaurantsForCity('pondicherry') });
  }

  const cities = destination.split(',').map(c => c.trim()).filter(Boolean);
  if (cities.length <= 1) {
    return res.status(200).json({ success: true, restaurants: getRestaurantsForCity(cities[0] || 'pondicherry') });
  }

  let allRestaurants = [];
  const limitPerCity = Math.max(3, Math.floor(20 / cities.length));
  for (const city of cities) {
    const cityRestaurants = getRestaurantsForCity(city).slice(0, limitPerCity);
    allRestaurants = allRestaurants.concat(cityRestaurants);
  }

  return res.status(200).json({ success: true, restaurants: allRestaurants });
};

// @desc    Get weather details
// @route   GET /api/weather
// @access  Private
export const getWeather = async (req, res) => {
  const { destination } = req.query;
  const destName = destination ? destination : 'Paris';
  
  const weatherApiKey = process.env.OPENWEATHER_API_KEY;
  
  if (weatherApiKey) {
    try {
      const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(destName)}&units=metric&appid=${weatherApiKey}`);
      const data = response.data;
      
      return res.status(200).json({
        success: true,
        source: 'OpenWeatherAPI',
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        rainProbability: data.rain ? 'High' : 'Low',
        uvIndex: 4, // Default representation
        packingSuggestions: 'Bring a light umbrella and comfortable shades!'
      });
    } catch (err) {
      console.warn('Weather API key expired or endpoint failed. Loading offline weather mock.');
    }
  }

  // Graceful Weather Simulator based on letter count (or simple hash) of destination
  const code = destName.charCodeAt(0) % 3;
  let responsePayload = {
    success: true,
    source: 'Weather Simulator',
    temperature: 24,
    description: 'Partly cloudy, mild breeze',
    rainProbability: '15%',
    uvIndex: 5,
    packingSuggestions: 'Light summer clothes, sunglasses, and sunblock recommended.'
  };

  if (code === 0) {
    responsePayload = {
      success: true,
      source: 'Weather Simulator',
      temperature: 14,
      description: 'Chilly, light drizzling showers',
      rainProbability: '75%',
      uvIndex: 2,
      packingSuggestions: 'Pack a waterproof trench coat, travel umbrella, and thick socks.'
    };
  } else if (code === 1) {
    responsePayload = {
      success: true,
      source: 'Weather Simulator',
      temperature: 31,
      description: 'Hot, dry sun',
      rainProbability: '5%',
      uvIndex: 9,
      packingSuggestions: 'High SPF sun protection, breathable linen layers, and water hats.'
    };
  }

  return res.status(200).json(responsePayload);
};

// @desc    Get currency conversion details
// @route   GET /api/currency
// @access  Private
export const getCurrencyExchange = async (req, res) => {
  const { from = 'USD', to = 'EUR', amount = 1 } = req.query;
  
  // Real or mock fallback exchange rates table
  const rates = {
    'USD_EUR': 0.92,
    'EUR_USD': 1.09,
    'USD_JPY': 158.50,
    'JPY_USD': 0.0063,
    'USD_INR': 83.50,
    'INR_USD': 0.012,
    'EUR_JPY': 172.30,
    'USD_GBP': 0.79,
    'GBP_USD': 1.27
  };

  const key = `${from.toUpperCase()}_${to.toUpperCase()}`;
  const inverseKey = `${to.toUpperCase()}_${from.toUpperCase()}`;
  
  let rate = rates[key];
  if (!rate) {
    if (rates[inverseKey]) {
      rate = 1 / rates[inverseKey];
    } else {
      rate = 1.0; // Default flat rate
    }
  }

  const convertedValue = Number(amount) * rate;
  
  return res.status(200).json({
    success: true,
    from: from.toUpperCase(),
    to: to.toUpperCase(),
    amount: Number(amount),
    rate: Math.round(rate * 10000) / 10000,
    convertedValue: Math.round(convertedValue * 100) / 100,
    suggestedCash: Math.round(convertedValue * 0.15) // suggested 15% in cash
  });
};

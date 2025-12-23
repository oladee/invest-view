import { Animal, AnimalType, HealthStatus, InfrastructureProject, WeightRecord, RanchOsNotification, Investor, Opportunity, InvestmentInterest, LiquidationRequest } from '../types';

const generateWeightHistory = (baseWeight: number, months: number): WeightRecord[] => {
  const history: WeightRecord[] = [];
  let currentWeight = baseWeight;
  const now = new Date();
  
  for (let i = months; i >= 0; i--) {
    const date = new Date(now);
    date.setMonth(now.getMonth() - i);
    // Add some random growth variance
    const growth = Math.random() * 5 + 1; // 1-6kg per month
    currentWeight += growth;
    history.push({
      date: date.toISOString().split('T')[0],
      weight: parseFloat(currentWeight.toFixed(1))
    });
  }
  return history;
};

export const MOCK_INVESTORS: Investor[] = [
  {
    id: 'investor-1',
    name: 'Investor One',
    email: 'investor.one@fudfarmer.com',
    plan: 'Premium',
    joinedDate: '2023-01-15'
  },
  {
    id: 'investor-2',
    name: 'Sarah Connor',
    email: 'sarah.c@skynet.net',
    plan: 'Standard',
    joinedDate: '2023-06-20'
  },
  {
    id: 'investor-3',
    name: 'Wayne Enterprises',
    email: 'b.wayne@wayne.com',
    plan: 'Premium',
    joinedDate: '2022-11-01'
  }
];

// VALUES SCALED FOR NAIRA (~1000x of original mock values for realism)
export const MOCK_ANIMALS: Animal[] = [
  {
    id: 'LV-2023-001',
    ownerId: 'investor-1',
    type: AnimalType.CATTLE,
    name: 'Bessie The Prize',
    breed: 'Angus',
    purchaseDate: '2023-08-15',
    purchasePrice: 1200000,
    currency: 'NGN',
    currentValue: 1650000,
    healthStatus: HealthStatus.EXCELLENT,
    weightHistory: generateWeightHistory(200, 10),
    ageMonths: 24,
    investmentDurationMonths: 10,
    location: 'RanchOs-TX-Block-A',
    notes: 'Showing exceptional muscle mass. Vaccination complete.',
    imageUrl: 'https://picsum.photos/400/300?random=1',
    isSold: false
  },
  {
    id: 'LV-2023-042',
    ownerId: 'investor-1',
    type: AnimalType.GOAT,
    name: 'Billy',
    breed: 'Boer',
    purchaseDate: '2024-01-10',
    purchasePrice: 150000,
    currency: 'NGN',
    currentValue: 190000,
    healthStatus: HealthStatus.GOOD,
    weightHistory: generateWeightHistory(20, 5),
    ageMonths: 12,
    investmentDurationMonths: 5,
    location: 'RanchOs-CA-Block-C',
    notes: 'Healthy appetite. Minor hoof trim required next month.',
    imageUrl: 'https://picsum.photos/400/300?random=2',
    isSold: false
  },
  {
    id: 'LV-2022-999',
    ownerId: 'investor-1',
    type: AnimalType.RAM,
    name: 'Thunder',
    breed: 'Dorper',
    purchaseDate: '2022-11-01',
    purchasePrice: 200000,
    currency: 'NGN',
    currentValue: 325000,
    healthStatus: HealthStatus.EXCELLENT,
    weightHistory: generateWeightHistory(40, 18),
    ageMonths: 30,
    investmentDurationMonths: 19,
    location: 'RanchOs-TX-Block-B',
    notes: 'Ready for market. Max weight reached.',
    imageUrl: 'https://picsum.photos/400/300?random=3',
    isSold: true,
    soldPrice: 360000,
    soldDate: '2024-05-01'
  },
  {
    id: 'LV-2024-101',
    ownerId: 'investor-1',
    type: AnimalType.CATTLE,
    name: 'Spot',
    breed: 'Holstein',
    purchaseDate: '2024-03-01',
    purchasePrice: 1100000,
    currency: 'NGN',
    currentValue: 1150000,
    healthStatus: HealthStatus.FAIR,
    weightHistory: generateWeightHistory(180, 3),
    ageMonths: 14,
    investmentDurationMonths: 3,
    location: 'RanchOs-NE-Block-D',
    notes: 'Monitoring recovery from mild respiratory infection.',
    imageUrl: 'https://picsum.photos/400/300?random=4',
    isSold: false
  },
  {
    id: 'LV-2024-00X',
    ownerId: 'investor-1',
    type: AnimalType.GOAT,
    name: 'Daisy',
    breed: 'Alpine',
    purchaseDate: '2024-02-15',
    purchasePrice: 125000,
    currency: 'NGN',
    currentValue: 0,
    healthStatus: HealthStatus.DECEASED,
    weightHistory: generateWeightHistory(30, 2),
    ageMonths: 16,
    investmentDurationMonths: 2,
    location: 'RanchOs-TX-Iso-1',
    notes: 'Cause of death: Sudden viral infection. Insurance claim pending.',
    imageUrl: 'https://picsum.photos/400/300?random=7',
    isSold: false
  },
  {
    id: 'LV-INV2-001',
    ownerId: 'investor-2',
    type: AnimalType.CATTLE,
    name: 'Terminator',
    breed: 'Brahman',
    purchaseDate: '2023-09-01',
    purchasePrice: 1400000,
    currency: 'NGN',
    currentValue: 1800000,
    healthStatus: HealthStatus.EXCELLENT,
    weightHistory: generateWeightHistory(250, 8),
    ageMonths: 20,
    investmentDurationMonths: 8,
    location: 'RanchOs-TX-Block-F',
    notes: 'Robust health.',
    imageUrl: 'https://picsum.photos/400/300?random=10',
    isSold: false
  },
  {
    id: 'LV-INV3-001',
    ownerId: 'investor-3',
    type: AnimalType.RAM,
    name: 'BatRam',
    breed: 'Merino',
    purchaseDate: '2024-01-01',
    purchasePrice: 300000,
    currency: 'NGN',
    currentValue: 340000,
    healthStatus: HealthStatus.GOOD,
    weightHistory: generateWeightHistory(50, 4),
    ageMonths: 12,
    investmentDurationMonths: 4,
    location: 'RanchOs-Cave-1',
    notes: 'Dark wool variant.',
    imageUrl: 'https://picsum.photos/400/300?random=11',
    isSold: false
  }
];

export const MOCK_INFRASTRUCTURE: InfrastructureProject[] = [
  {
    id: 'INF-2021-001',
    ownerId: 'investor-1',
    name: 'GreenValley Processing Plant',
    description: 'A state-of-the-art organic feed processing unit serving the Midwest region.',
    location: 'Omaha, Nebraska',
    investedAmount: 15000000,
    currency: 'NGN',
    startDate: '2021-06-01',
    currentYear: 3,
    status: 'Active',
    imageUrl: 'https://picsum.photos/600/400?random=5',
    salesPerformance: [
      { month: 'Jan', revenue: 45000000 },
      { month: 'Feb', revenue: 48000000 },
      { month: 'Mar', revenue: 52000000 },
      { month: 'Apr', revenue: 51000000 },
      { month: 'May', revenue: 56000000 },
      { month: 'Jun', revenue: 59000000 },
    ]
  },
  {
    id: 'INF-2023-005',
    ownerId: 'investor-1',
    name: 'Solar Irrigation Network',
    description: 'Automated solar-powered irrigation system for Block A and B ranches.',
    location: 'Austin, Texas',
    investedAmount: 5000000,
    currency: 'NGN',
    startDate: '2023-01-15',
    currentYear: 2,
    status: 'Active',
    imageUrl: 'https://picsum.photos/600/400?random=6',
    salesPerformance: [
      { month: 'Jan', revenue: 12000000 },
      { month: 'Feb', revenue: 11500000 },
      { month: 'Mar', revenue: 14000000 },
      { month: 'Apr', revenue: 16000000 },
      { month: 'May', revenue: 18000000 },
      { month: 'Jun', revenue: 19500000 },
    ]
  },
  {
    id: 'INF-2024-LOG',
    ownerId: 'investor-1',
    name: 'Urban Logistics Fleet',
    description: 'Procurement of 25 heavy-duty delivery motorcycles to support the logistics arm for last-mile deliveries in metropolitan areas.',
    location: 'Lagos Distribution Hub',
    investedAmount: 7500000,
    currency: 'NGN',
    startDate: '2024-03-01',
    currentYear: 1,
    status: 'Active',
    imageUrl: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=2070&auto=format&fit=crop',
    // No salesPerformance for this asset type
  },
  {
    id: 'INF-INV3-001',
    ownerId: 'investor-3',
    name: 'Gotham Storage Unit',
    description: 'Cold storage facility for meat preservation.',
    location: 'Gotham City',
    investedAmount: 50000000,
    currency: 'NGN',
    startDate: '2022-05-01',
    currentYear: 2,
    status: 'Active',
    imageUrl: 'https://picsum.photos/600/400?random=12',
    salesPerformance: []
  }
];

export const MOCK_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'opp-1',
    type: 'LIVESTOCK',
    title: 'Batch #45: Kalahari Red Goats',
    description: 'High-yield meat goat breed known for fast growth and adaptability to arid environments. This batch is sourced from premium breeders in the Northern Cape region and will be raised in our controlled RanchOs Block C facility.',
    roi: '25-30% Est.',
    duration: '12 Months',
    pricePerUnit: 85000,
    availableUnits: 150,
    totalUnits: 500,
    riskLevel: 'Low',
    imageUrl: 'https://images.unsplash.com/photo-1590234193836-7c9c0cb878f4?q=80&w=2070&auto=format&fit=crop',
    closingDate: '2024-06-30',
    tags: ['Meat Production', 'Fast Growth', 'Insured']
  },
  {
    id: 'opp-2',
    type: 'LIVESTOCK',
    title: 'Batch #46: Holstein Heifers',
    description: 'Dairy potential cattle investment. These heifers are selected for high milk production genetics. Investment covers purchase, feed, veterinary care, and insurance until the first lactation cycle or resale.',
    roi: '18-22% Est.',
    duration: '18 Months',
    pricePerUnit: 450000,
    availableUnits: 45,
    totalUnits: 100,
    riskLevel: 'Medium',
    imageUrl: 'https://images.unsplash.com/photo-1545468860-96db841f4b00?q=80&w=2070&auto=format&fit=crop',
    closingDate: '2024-07-15',
    tags: ['Dairy', 'Long Term', 'Stable']
  },
  {
    id: 'opp-3',
    type: 'INFRASTRUCTURE',
    title: 'Phase 2: Solar Grid Expansion',
    description: 'Expansion of the renewable energy grid powering RanchOs Blocks C through F. This infrastructure project reduces operational costs by 40% and provides a fixed return model for investors backed by energy savings.',
    roi: '5% Annually + Capital',
    duration: '5 Years',
    pricePerUnit: 1000000,
    availableUnits: 20,
    totalUnits: 50,
    riskLevel: 'Low',
    imageUrl: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=2073&auto=format&fit=crop',
    closingDate: '2024-08-01',
    tags: ['Green Energy', 'Fixed Income', 'Asset Backed']
  }
];

export const MOCK_INTERESTS: InvestmentInterest[] = [
    {
        id: 'int-1',
        investorId: 'investor-2',
        opportunityId: 'opp-1',
        timestamp: '2024-05-10T14:30:00Z',
        status: 'Pending'
    },
    {
        id: 'int-2',
        investorId: 'investor-3',
        opportunityId: 'opp-3',
        timestamp: '2024-05-12T09:15:00Z',
        status: 'Contacted'
    }
];

export const MOCK_LIQUIDATIONS: LiquidationRequest[] = [
  {
    id: 'liq-1',
    investorId: 'investor-2',
    assetId: 'LV-INV2-001',
    assetType: 'LIVESTOCK',
    requestDate: '2024-05-20',
    requestType: 'EARLY_RELEASE',
    amount: 1540000,
    status: 'PENDING'
  },
  {
    id: 'liq-2',
    investorId: 'investor-3',
    assetId: 'INF-INV3-001',
    assetType: 'INFRASTRUCTURE',
    requestDate: '2024-05-15',
    requestType: 'MATURITY',
    amount: 55000000,
    status: 'APPROVED'
  }
];

export const MOCK_NOTIFICATIONS: RanchOsNotification[] = [
  {
    id: 'notif-1',
    type: 'SUCCESS',
    message: 'Animal LV-2022-999 (Thunder) was sold for ₦360,000. Funds deposited.',
    timestamp: '2 hours ago',
    relatedAnimalId: 'LV-2022-999'
  },
  {
    id: 'notif-2',
    type: 'INFO',
    message: 'RanchOs Vet Visit: Vaccination round completed for Block A Cattle.',
    timestamp: '5 hours ago'
  },
  {
    id: 'notif-3',
    type: 'ALERT',
    message: 'Weight gain alert: Bessie The Prize is growing 15% faster than projected.',
    timestamp: '1 day ago',
    relatedAnimalId: 'LV-2023-001'
  },
  {
    id: 'notif-4',
    type: 'DEATH',
    message: 'Mortality Report: Daisy (LV-2024-00X) has passed away. Insurance workflow initiated.',
    timestamp: '2 days ago',
    relatedAnimalId: 'LV-2024-00X'
  }
];
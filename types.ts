export enum InvestmentType {
  LIVESTOCK = 'LIVESTOCK',
  INFRASTRUCTURE = 'INFRASTRUCTURE'
}

export enum AnimalType {
  GOAT = 'Goat',
  RAM = 'Ram',
  CATTLE = 'Cattle'
}

export enum HealthStatus {
  EXCELLENT = 'Excellent',
  GOOD = 'Good',
  FAIR = 'Fair',
  CRITICAL = 'Critical',
  DECEASED = 'Deceased'
}

export interface Investor {
  id: string;
  name: string;
  email: string;
  plan: 'Standard' | 'Premium';
  joinedDate: string;
}

export interface WeightRecord {
  date: string;
  weight: number; // in kg
}

export interface Animal {
  id: string;
  ownerId: string; // Link to investor
  type: AnimalType;
  name: string;
  breed: string;
  purchaseDate: string;
  purchasePrice: number;
  currency: string; // e.g., 'NGN', 'USD'
  currentValue: number;
  healthStatus: HealthStatus;
  weightHistory: WeightRecord[];
  ageMonths: number;
  investmentDurationMonths: number; // How long user has held it
  location: string; // RanchOs location ID
  notes: string;
  imageUrl: string;
  isSold: boolean;
  soldPrice?: number;
  soldDate?: string;
}

export interface SalesRecord {
  month: string;
  revenue: number;
}

export interface InfrastructureProject {
  id: string;
  ownerId: string; // Link to investor
  name: string;
  description: string;
  location: string;
  investedAmount: number;
  currency: string; // e.g., 'NGN', 'USD'
  startDate: string;
  currentYear: number; // 1 to 5
  salesPerformance?: SalesRecord[];
  status: 'Active' | 'Completed';
  imageUrl: string;
}

export interface Opportunity {
  id: string;
  type: 'LIVESTOCK' | 'INFRASTRUCTURE';
  title: string;
  description: string;
  roi: string;
  duration: string;
  pricePerUnit: number;
  availableUnits: number;
  totalUnits: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  imageUrl: string;
  closingDate: string;
  tags: string[];
}

export interface InvestmentInterest {
  id: string;
  investorId: string;
  opportunityId: string;
  timestamp: string;
  status: 'Pending' | 'Contacted' | 'Converted';
}

export interface LiquidationRequest {
  id: string;
  investorId: string;
  assetId: string; // Animal ID or Project ID
  assetType: 'LIVESTOCK' | 'INFRASTRUCTURE';
  requestDate: string;
  requestType: 'MATURITY' | 'EARLY_RELEASE';
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'COMPLETED' | 'REJECTED';
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  date: string;
  priority: 'Normal' | 'High' | 'Urgent';
}

export interface UpdateLog {
  id: string;
  type: 'REVENUE' | 'VALUATION' | 'ANNOUNCEMENT';
  title: string;
  details: string;
  timestamp: string;
  user: string;
}

export interface DashboardStats {
  totalInvested: number;
  totalCurrentValue: number;
  livestockValue: number;
  infrastructureValue: number;
  unrealizedGain: number;
  unrealizedGainPercent: number;
  activeAnimals: number;
  activeProjects: number;
}

export interface RanchOsNotification {
  id: string;
  type: 'ALERT' | 'INFO' | 'SUCCESS' | 'DEATH';
  message: string;
  timestamp: string;
  relatedAnimalId?: string;
}
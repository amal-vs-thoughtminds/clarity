export interface RoleRate {
  id: string;
  role_title: string;
  category: 'Architecture' | 'AI & Data' | 'Full-Stack' | 'Frontend & UX' | 'QA & Testing' | 'DevOps & Security' | 'Management';
  onsite_day_rate: number;
  offshore_day_rate: number;
  description: string;
}

export interface StaffingAllocation {
  role_id: string;
  onsite_count: number;
  offshore_count: number;
  allocation_pct: number; // 0 - 100
}

export interface RateCardConfig {
  currency: string;
  working_hours_per_day: number;
  roles: RoleRate[];
}

export interface ScenarioStaffingModel {
  scenario_name: string;
  estimated_weeks: number;
  working_days: number;
  allocations: StaffingAllocation[];
}

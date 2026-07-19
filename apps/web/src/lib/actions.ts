export interface ActionConfigField {
  key: string;
  label: string;
  type: 'text' | 'url' | 'number' | 'textarea' | 'tags' | 'select';
  placeholder?: string;
  required?: boolean;
  min?: number;
  max?: number;
  defaultValue?: string | number;
  options?: Array<{ label: string; value: string }>;
}

export interface ProofRequirement {
  type: 'screenshot' | 'url' | 'text' | 'video';
  label: string;
  required: boolean;
}

export interface PlatformAction {
  id: string;
  name: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  recommendedReward: number;
  configFields: ActionConfigField[];
  proofRequirements: ProofRequirement[];
}

export interface PlatformLibrary {
  id: string;
  name: string;
  icon: string;
  color: string;
  actions: PlatformAction[];
}

export type CameraPresetId =
  | 'overview'
  | 'host'
  | 'desk'
  | 'sofa'
  | 'chair'
  | 'top';

export type SeatMode = 'free' | 'sofa' | 'chair' | 'walk';

export type SeatTarget = 'sofa' | 'chair';

export type InteractiveTarget = SeatTarget | 'host' | 'monitor' | 'prop';

export type LightingMoodId = 'evening' | 'golden' | 'midnight';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  icon?: string;
}

export interface LightingMood {
  id: LightingMoodId;
  label: string;
  backgroundHex: string;
  isLightBackdrop: boolean;
}

export interface ModelStats {
  meshCount: number;
  materialCount: number;
  triangleCount: number;
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
}

export interface SelectedPartInfo {
  meshName: string;
  materialName: string;
  triangleCount: number;
}

export interface LoadProgressInfo {
  percent: number;
  loadedMB: number;
  totalMB: number;
  stage: string;
}

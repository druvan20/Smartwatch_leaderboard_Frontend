export interface Device {
  id: number;
  name: string;
  manufacturer: string;
  featureTags: string[];
  assignedUserIds?: number[];
}

export interface DeviceFormValue {
  name: string;
  manufacturer: string;
  featureTags: string[];
  assignedUserIds: number[];
}

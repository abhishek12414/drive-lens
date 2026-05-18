export enum AlertType {
  TRAFFIC = "traffic",
  ROAD_HAZARD = "road_hazard",
  POLICE = "police",
  ACCIDENT = "accident",
  GENERAL = "general",
}

export const ALERT_TYPE_CONFIG: Record<
  AlertType,
  { label: string; icon: string; color: string }
> = {
  [AlertType.TRAFFIC]: {
    label: "Traffic",
    icon: "car-clock",
    color: "#F59E0B",
  },
  [AlertType.ROAD_HAZARD]: {
    label: "Road Hazard",
    icon: "alert-octagon",
    color: "#EF4444",
  },
  [AlertType.POLICE]: {
    label: "Police",
    icon: "shield-alert",
    color: "#3B82F6",
  },
  [AlertType.ACCIDENT]: {
    label: "Accident",
    icon: "car-emergency",
    color: "#DC2626",
  },
  [AlertType.GENERAL]: {
    label: "General",
    icon: "information",
    color: "#6B7280",
  },
};
import { DISTRICTS, UPAZILAS } from "./geo-data";

export function getUpazilas(districtName: string): string[] {
  const district = DISTRICTS.find((item) => item.name === districtName);
  return district ? UPAZILAS[district.id] || [] : [];
}

export function getUpazilaOptions(districtName: string, currentValue?: string): string[] {
  const options = getUpazilas(districtName);
  if (currentValue && !options.includes(currentValue)) return [currentValue, ...options];
  return options;
}

export const UNKNOWN_COUNTRY = "ZZ";

type LocaleWithZones = Intl.Locale & {
  getTimeZones?: () => string[] | undefined;
  timeZones?: string[];
};

/** Browsers use old and new names (Asia/Calcutta, Asia/Kolkata) for a zone. */
function canonicalZone(zone: string): string | null {
  try {
    return new Intl.DateTimeFormat("en", {timeZone: zone}).resolvedOptions()
      .timeZone;
  } catch {
    return null;
  }
}

let countryByZone: Map<string, string> | null = null;

/** Built from the zone list inside Node, so there is no data file to update. */
function getCountryByZone(): Map<string, string> {
  if (countryByZone) return countryByZone;
  const map = new Map<string, string>();
  const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  for (const first of letters) {
    for (const second of letters) {
      const locale = new Intl.Locale(`und-${first}${second}`) as LocaleWithZones;
      const zones = locale.getTimeZones?.() ?? locale.timeZones ?? [];
      for (const zone of zones) {
        const name = canonicalZone(zone);
        // `region` turns retired codes into current ones (DD → DE).
        if (name && locale.region && !map.has(name)) {
          map.set(name, locale.region);
        }
      }
    }
  }
  countryByZone = map;
  return map;
}

/**
 * Country of the device's clock. No IP lookup, so nothing personal is needed;
 * someone travelling with an unchanged clock counts for the home country.
 */
export function countryFromTimeZone(zone: unknown): string {
  if (typeof zone !== "string" || zone.length > 64) return UNKNOWN_COUNTRY;
  const name = canonicalZone(zone);
  return (name && getCountryByZone().get(name)) || UNKNOWN_COUNTRY;
}

const names = new Intl.DisplayNames("en", {type: "region"});

export function countryName(code: string): string {
  return code === UNKNOWN_COUNTRY ? "Unknown" : (names.of(code) ?? code);
}

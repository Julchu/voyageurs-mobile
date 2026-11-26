// Shared web code types map features with mapbox-gl. Mobile has no mapbox-gl, and a plain GeoJSON feature has the same fields.
declare module "mapbox-gl" {
  export type TargetFeature = GeoJSON.Feature;
}

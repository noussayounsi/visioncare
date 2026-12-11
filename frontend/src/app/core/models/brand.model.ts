export interface Brand { id: number; name: string; country: string | null; description: string | null; }
/** Body of POST/PUT /api/brands. */
export type BrandRequest = Omit<Brand, 'id'>;

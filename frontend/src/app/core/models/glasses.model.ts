export type GlassesType = 'PRESCRIPTION' | 'SUNGLASSES';
export interface Glasses { id: number; brandId: number; brandName: string; name: string; reference: string | null; description: string | null; priceTnd: number; type: GlassesType; frameShape: string | null; material: string | null; color: string | null; style: string | null; imageUrl: string | null; available: boolean; }

-- Demonstration catalog for the university presentation.
-- Prices are stored in TND with three decimal places.

INSERT INTO brands (name, country, description) VALUES
('Lunetier Tunis', 'Tunisie', 'Collection contemporaine inspiree par le design tunisien.'),
('NOVA Vision', 'France', 'Montures sobres et faciles a porter au quotidien.'),
('Aurelia', 'Italie', 'Lignes elegantes et details dores.'),
('Atlas Optics', 'Tunisie', 'Montures legeres pour un usage actif et confortable.')
ON CONFLICT (name) DO NOTHING;

INSERT INTO glasses (brand_id, name, reference, description, price_tnd, type, frame_shape, material, color, style, image_url, available)
SELECT b.id, v.name, v.reference, v.description, v.price_tnd, v.type::glasses_type, v.frame_shape, v.material, v.color, v.style, v.image_url, TRUE
FROM brands b
JOIN (VALUES
    ('Lunetier Tunis', 'Sirocco Ronde', 'LT-001', 'Monture ronde douce et polyvalente.', 120.000, 'PRESCRIPTION', 'ronde', 'acetate', 'bleu nuit', 'classique', NULL),
    ('Lunetier Tunis', 'Carthage Ovale', 'LT-002', 'Une forme ovale legere pour un style discret.', 145.000, 'PRESCRIPTION', 'ovale', 'acetate', 'ivoire', 'minimal', NULL),
    ('Lunetier Tunis', 'Medina Carree', 'LT-003', 'Une silhouette carree structuree.', 175.000, 'PRESCRIPTION', 'carree', 'metal', 'dore', 'elegant', NULL),
    ('NOVA Vision', 'NOVA Ligne', 'NV-001', 'Une monture rectangulaire professionnelle.', 210.000, 'PRESCRIPTION', 'rectangulaire', 'titane', 'bleu nuit', 'professionnel', NULL),
    ('NOVA Vision', 'NOVA Air', 'NV-002', 'Monture fine et confortable pour tous les jours.', 195.000, 'PRESCRIPTION', 'ronde', 'titane', 'dore', 'minimal', NULL),
    ('NOVA Vision', 'NOVA Papillon', 'NV-003', 'Une forme papillon expressive.', 235.000, 'PRESCRIPTION', 'papillon', 'bio-acetate', 'ivoire', 'mode', NULL),
    ('Aurelia', 'Roma Ovale', 'AU-001', 'Une monture ovale aux details dores.', 260.000, 'PRESCRIPTION', 'ovale', 'metal', 'dore', 'elegant', NULL),
    ('Aurelia', 'Milano Carree', 'AU-002', 'Une forme carree chic et intemporelle.', 290.000, 'PRESCRIPTION', 'carree', 'acetate', 'brun', 'elegant', NULL),
    ('Aurelia', 'Venezia Fine', 'AU-003', 'Une ligne fine aux accents contemporains.', 320.000, 'PRESCRIPTION', 'rectangulaire', 'metal', 'bleu nuit', 'mode', NULL),
    ('Atlas Optics', 'Atlas Ronde', 'AT-001', 'Monture ronde legere pour un usage quotidien.', 130.000, 'PRESCRIPTION', 'ronde', 'bio-acetate', 'bleu nuit', 'actif', NULL),
    ('Atlas Optics', 'Atlas Carree', 'AT-002', 'Une forme carree robuste et confortable.', 155.000, 'PRESCRIPTION', 'carree', 'acetate', 'noir', 'actif', NULL),
    ('Atlas Optics', 'Atlas Soleil', 'AT-003', 'Lunettes de soleil protectrices au style sobre.', 180.000, 'SUNGLASSES', 'aviateur', 'metal', 'dore', 'classique', NULL),
    ('Lunetier Tunis', 'Djerba Soleil', 'LT-004', 'Une monture solaire chaleureuse.', 165.000, 'SUNGLASSES', 'papillon', 'acetate', 'brun', 'mode', NULL),
    ('NOVA Vision', 'NOVA Aviateur', 'NV-004', 'Une forme aviateur moderne pour les sorties.', 225.000, 'SUNGLASSES', 'aviateur', 'metal', 'bleu nuit', 'actif', NULL)
) AS v(brand_name, name, reference, description, price_tnd, type, frame_shape, material, color, style, image_url)
ON b.name = v.brand_name
WHERE NOT EXISTS (SELECT 1 FROM glasses g WHERE g.reference = v.reference);

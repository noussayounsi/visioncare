-- Catalogue enrichi inspire du modèle HTML fourni. Prix convertis et stockés en TND.
INSERT INTO brands(name,country,description) VALUES
 ('Atelier Nord','Tunisie','Collection contemporaine aux lignes épurées.'),
 ('Norvik','Suède','Montures minimalistes et fonctionnelles.'),
 ('Maré','Italie','Collection expressive aux silhouettes élégantes.'),
 ('Solène','France','Montures solaires et optiques intemporelles.')
ON CONFLICT(name) DO NOTHING;

INSERT INTO glasses(brand_id,name,reference,description,price_tnd,type,frame_shape,material,color,style,image_url,available)
SELECT b.id,v.name,v.reference,v.description,v.price_tnd,v.type::glasses_type,v.shape,v.material,v.color,v.style,NULL,TRUE
FROM (VALUES
 ('Atelier Nord','Lumen 01','AN-001','Monture ronde classique et minimaliste.',129.000,'PRESCRIPTION','ronde','acetate','noir','minimaliste'),
 ('Atelier Nord','Opale','AN-002','Monture ovale au style classique et moderne.',149.000,'PRESCRIPTION','ovale','acetate','ecaille','classique'),
 ('Norvik','Fjord','NO-001','Monture rectangulaire légère en métal.',99.000,'PRESCRIPTION','rectangulaire','metal','bleu','moderne'),
 ('Norvik','Cèdre','NO-002','Monture carrée en bio-acétate.',159.000,'PRESCRIPTION','carree','bio-acetate','vert','audacieux'),
 ('Maré','Sillage','MA-001','Monture papillon expressive.',179.000,'PRESCRIPTION','papillon','acetate','rose','audacieux'),
 ('Maré','Argent','MA-002','Monture ronde raffinée en titane.',249.000,'PRESCRIPTION','ronde','titane','argent','minimaliste'),
 ('Solène','Horizon','SO-001','Lunettes solaires aviateur.',139.000,'SUNGLASSES','aviateur','metal','or','classique'),
 ('Solène','Dune','SO-002','Lunettes solaires carrées écaille.',129.000,'SUNGLASSES','carree','acetate','ecaille','audacieux'),
 ('Norvik','Tempo','NO-003','Lunettes solaires rectangulaires.',119.000,'SUNGLASSES','rectangulaire','bio-acetate','noir','sportif'),
 ('Atelier Nord','Brume','AN-003','Lunettes solaires rondes et discrètes.',109.000,'SUNGLASSES','ronde','metal','bleu','minimaliste'),
 ('Maré','Corail','MA-003','Monture solaire papillon colorée.',159.000,'SUNGLASSES','papillon','acetate','rouge','audacieux'),
 ('Solène','Ardoise','SO-003','Monture ovale fine en titane.',279.000,'PRESCRIPTION','ovale','titane','gris','minimaliste'),
 ('Norvik','Mistral','NO-004','Monture aviateur en métal.',89.000,'PRESCRIPTION','aviateur','metal','argent','sportif'),
 ('Atelier Nord','Baie','AN-004','Lunettes solaires ovales en bio-acétate.',139.000,'SUNGLASSES','ovale','bio-acetate','vert','moderne')
) v(brand_name,name,reference,description,price_tnd,type,shape,material,color,style)
JOIN brands b ON b.name=v.brand_name
WHERE NOT EXISTS(SELECT 1 FROM glasses g WHERE g.reference=v.reference);

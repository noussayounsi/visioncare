CREATE TABLE eye_parts (
 id VARCHAR(40) PRIMARY KEY,
 name VARCHAR(100) NOT NULL,
 color VARCHAR(20) NOT NULL,
 role TEXT NOT NULL,
 fact TEXT NOT NULL,
 display_order INTEGER NOT NULL UNIQUE
);
INSERT INTO eye_parts(id,name,color,role,fact,display_order) VALUES
('cornea','Cornée','#BFE3F2','Fenêtre transparente à l’avant de l’œil. Elle assure environ les deux tiers du pouvoir de focalisation.','Elle ne contient aucun vaisseau sanguin.',1),
('iris','Iris','#3F7F7A','Disque coloré qui règle la quantité de lumière entrant dans l’œil.','Sa couleur dépend de la quantité de mélanine.',2),
('pupil','Pupille','#111111','Ouverture au centre de l’iris. Elle se contracte en pleine lumière et se dilate dans la pénombre.','Son diamètre varie aussi avec l’attention et l’émotion.',3),
('lens','Cristallin','#F2DC8A','Lentille souple derrière l’iris. Elle change de forme pour faire la mise au point.','Avec l’âge, il perd progressivement sa souplesse.',4),
('ciliary','Corps ciliaire','#B3382E','Anneau musculaire autour du cristallin. Il permet l’accommodation.','Il participe aussi à la production de l’humeur aqueuse.',5),
('vitreous','Humeur vitrée','#DDE4E8','Gel transparent qui remplit le centre de l’œil et laisse passer la lumière.','Il est composé d’environ 99 % d’eau.',6),
('retina','Rétine','#D96B5B','Tissu sensible à la lumière au fond de l’œil. Ses cellules transforment la lumière en signaux nerveux.','Elle contient des cônes et des bâtonnets.',7),
('choroid','Choroïde','#7A1F2D','Couche riche en vaisseaux sanguins entre la sclère et la rétine.','Elle apporte oxygène et nutriments à la rétine.',8),
('sclera','Sclère','#F4F1EA','Coque blanche et résistante qui protège l’œil et maintient sa forme.','C’est le blanc de l’œil.',9),
('optic_nerve','Nerf optique','#E8D9A8','Faisceau de fibres qui transmet les signaux de la rétine vers le cerveau.','Il contient plus d’un million de fibres.',10);

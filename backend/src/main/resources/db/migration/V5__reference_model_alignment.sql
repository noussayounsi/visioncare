-- Alignement sur le modèle HTML de référence : année de naissance du profil,
-- textes et quiz des structures de l'œil.
ALTER TABLE users ADD COLUMN birth_year SMALLINT CHECK (birth_year BETWEEN 1900 AND 2100);

ALTER TABLE eye_parts ADD COLUMN quiz TEXT;

UPDATE eye_parts SET role = v.role, fact = v.fact, quiz = v.quiz
FROM (VALUES
 ('cornea','Fenêtre transparente à l''avant de l''œil. Elle assure environ les deux tiers du pouvoir de focalisation.','Elle ne contient aucun vaisseau sanguin : elle se nourrit par les larmes et l''humeur aqueuse.','Quelle structure est la plus puissante pour focaliser la lumière ?'),
 ('iris','Disque coloré qui règle la quantité de lumière entrant dans l''œil.','Sa couleur dépend de la quantité de mélanine ; sa texture est propre à chaque personne.','Quel élément donne sa couleur à l''œil ?'),
 ('pupil','Ouverture au centre de l''iris. Elle se contracte en pleine lumière et se dilate dans la pénombre.','Son diamètre varie aussi avec l''attention et l''émotion.','Que fait la pupille quand la lumière augmente ?'),
 ('lens','Lentille souple derrière l''iris. Elle change de forme pour faire la mise au point sur des objets proches ou lointains.','Avec l''âge, il perd sa souplesse : c''est la presbytie, qui apparaît souvent vers 45 ans.','Quelle structure permet de passer de la vision de loin à la vision de près ?'),
 ('ciliary','Anneau musculaire autour du cristallin. Il déforme le cristallin pour la mise au point et produit l''humeur aqueuse.','Quand vous lisez de près, ses muscles se contractent : c''est une source de fatigue visuelle en fin de journée devant l''écran.','Quel élément modifie la forme du cristallin ?'),
 ('vitreous','Gel transparent qui remplit le centre de l''œil, maintient sa forme et laisse passer la lumière jusqu''à la rétine.','Il est composé d''environ 99 % d''eau.','Quel gel transparent remplit l''intérieur de l''œil ?'),
 ('retina','Tissu sensible à la lumière au fond de l''œil. Ses cellules (cônes et bâtonnets) transforment la lumière en signaux nerveux.','Elle contient environ 120 millions de bâtonnets (vision de nuit) et 6 millions de cônes (couleurs).','Où l''image est-elle convertie en signal nerveux ?'),
 ('choroid','Couche riche en vaisseaux sanguins entre la sclère et la rétine. Elle apporte l''oxygène et les nutriments à la rétine.','C''est l''un des tissus les mieux irrigués du corps.','Quelle couche nourrit la rétine en sang ?'),
 ('sclera','Coque blanche et résistante qui protège l''œil et maintient sa forme.','C''est le « blanc de l''œil » ; les muscles qui orientent le regard s''y attachent.','Comment appelle-t-on le blanc de l''œil ?'),
 ('optic_nerve','Câble de plus d''un million de fibres qui transmet les signaux de la rétine vers le cerveau.','Au point où il quitte l''œil, il n''y a pas de cellules sensibles : c''est la tache aveugle.','Quelle structure relie l''œil au cerveau ?')
) AS v(id, role, fact, quiz)
WHERE eye_parts.id = v.id;

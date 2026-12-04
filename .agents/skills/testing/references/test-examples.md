# Exemples de tests

## Spring — matrice d'accès
```java
@SpringBootTest @AutoConfigureMockMvc @Testcontainers
class AccessMatrixTest {
  @Container static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("pgvector/pgvector:pg16");
  @DynamicPropertySource static void db(DynamicPropertyRegistry r) { r.add("spring.datasource.url", pg::getJdbcUrl); r.add("spring.datasource.username", pg::getUsername); r.add("spring.datasource.password", pg::getPassword); }
  @Autowired MockMvc mvc;

  @Test void catalogueEstPublic() throws Exception { mvc.perform(get("/api/glasses")).andExpect(status().isOk()); }
  @Test void adminRefuseAnonyme() throws Exception { mvc.perform(post("/api/admin/glasses").contentType(JSON).content("{}")).andExpect(status().isUnauthorized()); }
  @Test @WithMockUser(roles = "USER") void adminRefuseUtilisateur() throws Exception { mvc.perform(post("/api/admin/glasses").contentType(JSON).content("{}")).andExpect(status().isForbidden()); }
}
```

## Spring — Specifications
```java
@Test void filtreEtEntreCategoriesOuDansUneCategorie() {
  var f = new GlassesFilter(null, List.of("ronde", "ovale"), List.of("noir"), null, null, null, null, null);
  assertThat(repo.findAll(GlassesSpecs.from(f))).allMatch(g -> List.of("ronde","ovale").contains(g.getShape()) && g.getColor().equals("noir"));
}
```

## Scoring (propriété de monotonie)
```java
@Test void budgetPlusGrandNeDiminuePasLeScore() {
  for (var g : seed) { int prev = -1; for (int b = 50; b <= 400; b += 10) { int s = scoring.budgetScore(g.priceCents(), b * 100); assertThat(s).isGreaterThanOrEqualTo(prev); prev = s; } }
}
```

## Playwright — mise au point de l'accueil
```ts
test('les lunettes déplacent la zone nette', async ({ page }) => {
  await page.goto('/');
  const sharp = page.locator('#sharp');
  const before = await sharp.evaluate(e => getComputedStyle(e).maskImage);
  const box = (await page.locator('#scene').boundingBox())!;
  await page.mouse.move(box.x + box.width * .55, box.y + box.height * .3);
  await expect.poll(() => sharp.evaluate(e => getComputedStyle(e).maskImage)).not.toBe(before);
});
```

## Playwright — pas de scroll horizontal
```ts
for (const w of [360, 768, 1280]) test(`pas de débordement à ${w}px`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: 800 });
  for (const r of ['/', '/catalogue', '/oeil-3d']) { await page.goto(r); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); }
});
```

## Angular — signal de filtres
```ts
it('met à jour les compteurs de facettes sans le filtre de la facette', () => {
  store.filters.update(f => ({ ...f, shapes: ['ronde'] }));
  expect(store.facetCount('shapes', 'ovale')).toBeGreaterThan(0);   // les autres formes restent sélectionnables
});
```

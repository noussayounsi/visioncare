package tn.visioncare.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.visioncare.backend.domain.Glasses;
import tn.visioncare.backend.web.glasses.GlassesResponse;
import tn.visioncare.backend.web.recommendation.RecommendationRequest;
import tn.visioncare.backend.web.recommendation.RecommendationResponse;
import tn.visioncare.backend.repository.GlassesRepository;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Explainable score, same formula as the HTML reference model (docs/reference/VisionCare-modele-HTML.html):
 * weights budget 30, shape 25, color 15, material 15, brand 10, style 5.
 * A criterion without preference counts 0.5; a frame more than 30 % above budget is excluded.
 */
@Service
@Transactional(readOnly=true)
public class RecommendationService {
 private static final double W_BUDGET=30,W_SHAPE=25,W_COLOR=15,W_MATERIAL=15,W_BRAND=10,W_STYLE=5;
 private static final double W_TOTAL=W_BUDGET+W_SHAPE+W_COLOR+W_MATERIAL+W_BRAND+W_STYLE;
 private final GlassesRepository repository;
 public RecommendationService(GlassesRepository repository){this.repository=repository;}

 public List<RecommendationResponse> recommend(RecommendationRequest r){
  BigDecimal budget=r.budgetTnd()==null?BigDecimal.ZERO:r.budgetTnd();
  Set<String> shapes=normalized(r.shapes()),colors=normalized(r.colors()),materials=normalized(r.materials()),brands=normalized(r.brands()),styles=normalized(r.styles());
  return repository.findAll().stream().filter(Glasses::isAvailable)
   .filter(g->r.type()==null||g.getType()==r.type())
   .map(g->score(g,budget.doubleValue(),shapes,colors,materials,brands,styles))
   .filter(Objects::nonNull)
   .sorted(Comparator.comparingInt(Scored::score).reversed()
     .thenComparingDouble(s->Math.abs(s.glass().getPriceTnd().doubleValue()-budget.doubleValue()))
     .thenComparing(s->s.glass().getName(),String.CASE_INSENSITIVE_ORDER))
   .limit(6).map(s->new RecommendationResponse(GlassesResponse.from(s.glass()),s.score(),s.reasons(),s.compromise())).toList();
 }

 private Scored score(Glasses g,double budget,Set<String> shapes,Set<String> colors,Set<String> materials,Set<String> brands,Set<String> styles){
  double price=g.getPriceTnd().doubleValue();
  double b;
  if(budget<=0) b=.5;
  else if(price<=budget) b=1;
  else if(price>1.3*budget) return null;
  else b=1-(price-budget)/(.3*budget);
  double shape=category(g.getFrameShape(),shapes),color=category(g.getColor(),colors),material=category(g.getMaterial(),materials),brand=category(g.getBrand().getName(),brands);
  Set<String> own=normalized(g.getStyle()==null?List.of():Arrays.asList(g.getStyle().split(",")));
  double style=styles.isEmpty()?.5:(double)styles.stream().filter(own::contains).count()/styles.size();
  int total=(int)Math.round(100*(W_BUDGET*b+W_SHAPE*shape+W_COLOR*color+W_MATERIAL*material+W_BRAND*brand+W_STYLE*style)/W_TOTAL);

  List<String> pos=new ArrayList<>();
  if(budget>0&&b==1) pos.add(Math.round(budget-price)+" TND sous votre budget");
  if(!shapes.isEmpty()&&shape==1) pos.add("Forme "+g.getFrameShape()+" comme demandé");
  if(!materials.isEmpty()&&material==1) pos.add("Matière "+g.getMaterial());
  if(!colors.isEmpty()&&color==1) pos.add("Couleur "+g.getColor());
  if(!brands.isEmpty()&&brand==1) pos.add("Marque "+g.getBrand().getName());
  if(!styles.isEmpty()&&style>0) pos.add("Style "+String.join(", ",styles.stream().filter(own::contains).sorted().toList()));
  String neg=null;
  if(budget>0&&b<1) neg=Math.round(price-budget)+" TND au-dessus de votre budget";
  else if(!colors.isEmpty()&&color==0) neg="Couleur différente de votre choix";
  else if(!shapes.isEmpty()&&shape==0) neg="Forme différente de votre choix";
  return new Scored(g,total,List.copyOf(pos.stream().limit(3).toList()),neg);
 }
 private double category(String value,Set<String> choices){return choices.isEmpty()?.5:(choices.contains(normalize(value))?1:0);}
 private Set<String> normalized(List<String> v){return v==null?Set.of():v.stream().map(this::normalize).filter(s->!s.isBlank()).collect(Collectors.toSet());}
 private String normalize(String s){return s==null?"":Normalizer.normalize(s.trim().toLowerCase(Locale.ROOT),Normalizer.Form.NFD).replaceAll("\\p{M}","");}
 private record Scored(Glasses glass,int score,List<String> reasons,String compromise){}
}

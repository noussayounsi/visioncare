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

@Service
@Transactional(readOnly=true)
public class RecommendationService {
 private final GlassesRepository repository;
 public RecommendationService(GlassesRepository repository){this.repository=repository;}
 public List<RecommendationResponse> recommend(RecommendationRequest r){
  BigDecimal budget=r.budgetTnd()==null?BigDecimal.ZERO:r.budgetTnd();
  Set<String> shapes=normalized(r.shapes()),colors=normalized(r.colors()),materials=normalized(r.materials()),brands=normalized(r.brands()),styles=normalized(r.styles());
  return repository.findAll().stream().filter(Glasses::isAvailable)
   .filter(g->r.type()==null||g.getType()==r.type())
   .filter(g->budget.signum()<=0||g.getPriceTnd().compareTo(budget)<=0)
   .map(g->score(g,budget,shapes,colors,materials,brands,styles))
   .sorted(Comparator.comparingInt(Scored::score).reversed().thenComparing(s->s.glass().getPriceTnd()).thenComparing(s->s.glass().getName(),String.CASE_INSENSITIVE_ORDER))
   .limit(6).map(s->new RecommendationResponse(GlassesResponse.from(s.glass()),s.score(),s.reasons(),s.compromise())).toList();
 }
 private Scored score(Glasses g,BigDecimal budget,Set<String> shapes,Set<String> colors,Set<String> materials,Set<String> brands,Set<String> styles){
  int totalWeight=0;double total=0;List<String> reasons=new ArrayList<>();String compromise=null;
  if(budget.signum()>0){totalWeight+=30;double s=Math.max(0,Math.min(1,1-g.getPriceTnd().divide(budget,6,java.math.RoundingMode.HALF_UP).doubleValue()*.35));total+=30*s;reasons.add("Prix dans votre budget");}
  double shape=category(g.getFrameShape(),shapes);if(!shapes.isEmpty()){totalWeight+=25;total+=25*shape;if(shape==1)reasons.add("Forme "+g.getFrameShape()+" souhaitée");else compromise="Forme différente de votre préférence";}
  double color=category(g.getColor(),colors);if(!colors.isEmpty()){totalWeight+=10;total+=10*color;if(color==1)reasons.add("Couleur "+g.getColor()+" souhaitée");}
  double material=category(g.getMaterial(),materials);if(!materials.isEmpty()){totalWeight+=15;total+=15*material;if(material==1)reasons.add("Matière "+g.getMaterial()+" souhaitée");else if(compromise==null)compromise="Matière différente de votre préférence";}
  double brand=category(g.getBrand().getName(),brands);if(!brands.isEmpty()){totalWeight+=10;total+=10*brand;if(brand==1)reasons.add("Marque "+g.getBrand().getName()+" souhaitée");}
  double style=category(g.getStyle(),styles);if(!styles.isEmpty()){totalWeight+=10;total+=10*style;if(style==1)reasons.add("Style "+g.getStyle()+" souhaité");}
  if(totalWeight==0){totalWeight=1;total=50;reasons.add("Sélection populaire du catalogue");}
  return new Scored(g,(int)Math.round(total/totalWeight*100),List.copyOf(reasons.stream().limit(3).toList()),compromise);
 }
 private double category(String value,Set<String> choices){return choices.isEmpty()?0:(choices.contains(normalize(value))?1:0);}
 private Set<String> normalized(List<String> v){return v==null?Set.of():v.stream().map(this::normalize).filter(s->!s.isBlank()).collect(Collectors.toSet());}
 private String normalize(String s){return s==null?"":Normalizer.normalize(s.trim().toLowerCase(Locale.ROOT),Normalizer.Form.NFD).replaceAll("\\p{M}","");}
 private record Scored(Glasses glass,int score,List<String> reasons,String compromise){}
}

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

// Complete mock data for ALL 12 fish — each with unique details
const MOCK_DETAILS = {
  m1: {
    _id:'m1', name:'Rohu', nameKannada:'ರೋಹು', nameHindi:'रोहू', scientificName:'Labeo rohita',
    category:'freshwater', price:180, quantity:50, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.5, sold:320,
    images:['https://images.pexels.com/photos/4553111/pexels-photo-4553111.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Rajan Kumar', catchLocation:'Udupi Ponds',
    description:'Rohu is one of the most popular freshwater fish in India, widely consumed across Karnataka. Sourced fresh daily from clean local ponds, it is rich in protein, omega-3 and essential minerals. Ideal for everyday fish curry and fry.',
    nutrition:{calories:97, protein:16, fat:2.7, omega3:1.2, vitamins:['B12','D','A'], minerals:['Iron','Calcium','Phosphorus']},
    healthBenefits:['Rich in protein for muscle growth','High omega-3 for heart health','Excellent source of Vitamin B12','Boosts immune system','Supports healthy brain development'],
    cookingMethods:['Curry','Fry','Steam','Grilled','Tandoor'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Morning (6–9 AM)', seasonAvailability:['Jan','Feb','Mar','Oct','Nov','Dec'],
    marketTrend:'stable', reviews:[]
  },
  m2: {
    _id:'m2', name:'Pomfret (Silver)', nameKannada:'ಬಂಗುಡೆ', nameHindi:'पापलेट', scientificName:'Pampus argenteus',
    category:'saltwater', price:450, quantity:20, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.8, sold:180,
    images:['https://images.pexels.com/photos/3296279/pexels-photo-3296279.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Mohammed Ali', catchLocation:'Arabian Sea, Udupi Coast',
    description:'Premium silver pomfret fresh from the Arabian Sea — known for its buttery, delicate flavour. A festive favourite along the Karnataka coast. Caught each morning and delivered directly to you.',
    nutrition:{calories:96, protein:18, fat:1.8, omega3:2.1, vitamins:['D','B12'], minerals:['Calcium','Iron','Zinc']},
    healthBenefits:['Excellent lean protein source','Rich in Vitamin D for bone health','Low calorie, high nutrition','Easy to digest','Supports cardiovascular health'],
    cookingMethods:['Fry','Grilled','Steam','Tandoor','Curry'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Dawn (5–7 AM)', seasonAvailability:['Nov','Dec','Jan','Feb'],
    marketTrend:'rising', reviews:[]
  },
  m3: {
    _id:'m3', name:'Tiger Prawns', nameKannada:'ಚಿಂಗುಡಿ', nameHindi:'झींगा', scientificName:'Penaeus monodon',
    category:'prawn', price:520, quantity:15, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.7, sold:240,
    images:['https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Suresh Naik', catchLocation:'Karwar, North Karnataka',
    description:'Jumbo tiger prawns harvested from the pristine waters of Karwar. Firm, sweet flesh ideal for butter garlic, prawn masala, biryani and coastal specialties. Fresh from the boat to your table.',
    nutrition:{calories:85, protein:20, fat:0.9, omega3:0.5, vitamins:['B12','E'], minerals:['Zinc','Selenium','Phosphorus']},
    healthBenefits:['Very high in protein, low in fat','Rich in zinc for immunity','Contains powerful antioxidants','Good for thyroid health','Excellent for weight management'],
    cookingMethods:['Butter Garlic','Curry','Biryani','Grilled','Fry'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Morning (6–10 AM)', seasonAvailability:['Oct','Nov','Dec','Jan','Feb','Mar'],
    marketTrend:'stable', reviews:[]
  },
  m4: {
    _id:'m4', name:'Catla', nameKannada:'ಕಟ್ಲಾ', nameHindi:'कतला', scientificName:'Catla catla',
    category:'freshwater', price:210, quantity:40, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.3, sold:290,
    images:['https://images.pexels.com/photos/2148217/pexels-photo-2148217.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Rajan Kumar', catchLocation:'Mangalore Freshwater Farms',
    description:'Catla is a large-headed freshwater fish popular in Karnataka and Bengal. Its firm, flaky white flesh is ideal for rich curries and bhuna preparations. Farmed in clean, aerated ponds.',
    nutrition:{calories:105, protein:17, fat:3.5, omega3:0.9, vitamins:['B12','D'], minerals:['Calcium','Iron','Magnesium']},
    healthBenefits:['Good source of lean protein','Contains essential fatty acids','Supports muscle repair','Rich in calcium for bones','Easy to cook, versatile'],
    cookingMethods:['Curry','Bhuna','Fry','Steamed','Mustard preparation'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Morning (7–10 AM)', seasonAvailability:['Jan','Feb','Mar','Sep','Oct','Nov','Dec'],
    marketTrend:'stable', reviews:[]
  },
  m5: {
    _id:'m5', name:'Kingfish (Surmai)', nameKannada:'ಇಸ್ವಾನ್', nameHindi:'सुरमई', scientificName:'Scomberomorus commerson',
    category:'saltwater', price:380, quantity:25, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.6, sold:150,
    images:['https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Mohammed Ali', catchLocation:'Arabian Sea',
    description:'Kingfish — the king of coastal Karnataka fish. Known for its distinctive firm flesh and bold flavour. Excellent for Mangalorean fish curry, tawa fry and Goan-style preparations. Caught fresh daily.',
    nutrition:{calories:115, protein:19, fat:4.2, omega3:1.8, vitamins:['B12','D','B6'], minerals:['Selenium','Phosphorus','Magnesium']},
    healthBenefits:['Excellent protein source','High omega-3 fatty acids','Supports heart health','Rich in selenium antioxidant','Good for skin and hair'],
    cookingMethods:['Tawa Fry','Curry','Grilled','Tandoor','Steam'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Early Morning (5–8 AM)', seasonAvailability:['Oct','Nov','Dec','Jan'],
    marketTrend:'stable', reviews:[]
  },
  m6: {
    _id:'m6', name:'Hilsa (Ilish)', nameKannada:'ಪಾಲ್ವೆ', nameHindi:'इलिश', scientificName:'Tenualosa ilisha',
    category:'saltwater', price:600, quantity:10, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.9, sold:90,
    images:['https://images.pexels.com/photos/3296280/pexels-photo-3296280.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Pradeep Rao', catchLocation:'Bay of Bengal',
    description:'Hilsa — the undisputed queen of fish — revered for its unmatched taste, aroma and texture. Highly seasonal and premium. The highest omega-3 content of any common fish. A true delicacy across South Asia.',
    nutrition:{calories:310, protein:21, fat:24, omega3:3.4, vitamins:['D','B12','E'], minerals:['Calcium','Phosphorus','Iron']},
    healthBenefits:['Highest omega-3 content','Powerful anti-inflammatory properties','Excellent for brain function','Promotes healthy glowing skin','Rich in Vitamin D'],
    cookingMethods:['Steamed in banana leaf','Mustard curry','Smoked','Grilled','Light fry'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Aug–Sep only (peak season)', seasonAvailability:['Jul','Aug','Sep'],
    marketTrend:'rising', reviews:[]
  },
  m7: {
    _id:'m7', name:'Squid', nameKannada:'ಕಪ್ಪೆ ಮೀನು', nameHindi:'स्क्विड', scientificName:'Loligo vulgaris',
    category:'squid', price:290, quantity:30, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.2, sold:120,
    images:['https://images.pexels.com/photos/566343/pexels-photo-566343.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Suresh Naik', catchLocation:'Karwar, Arabian Sea',
    description:'Fresh squid from the deep waters off Karwar, cleaned and ready to cook. Tender when cooked correctly — perfect for crispy fried squid, squid curry or stir-fry. Night catch arrives fresh by 5 AM.',
    nutrition:{calories:92, protein:15, fat:1.4, omega3:0.5, vitamins:['B12','B2'], minerals:['Copper','Selenium','Zinc']},
    healthBenefits:['Very low in fat','High quality protein','Rich in copper for energy metabolism','Contains taurine for heart health','Good natural source of iodine'],
    cookingMethods:['Crispy Fry','Curry','Stir Fry','Grilled','Soup'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Early Morning (5–7 AM)', seasonAvailability:['Oct','Nov','Dec','Jan','Feb'],
    marketTrend:'stable', reviews:[]
  },
  m8: {
    _id:'m8', name:'Red Snapper', nameKannada:'ಕೆಂಪು ಮೀನು', nameHindi:'लाल मछली', scientificName:'Lutjanus campechanus',
    category:'saltwater', price:340, quantity:18, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.5, sold:200,
    images:['https://images.pexels.com/photos/128756/pexels-photo-128756.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Pradeep Rao', catchLocation:'Arabian Sea',
    description:'Vibrant red snapper with delicate, mild white flesh — a favourite for fine dining and health-conscious buyers. Low calorie and high in protein. Versatile enough for Indian, Continental or Thai preparations.',
    nutrition:{calories:100, protein:20, fat:1.3, omega3:0.4, vitamins:['B12','D'], minerals:['Selenium','Phosphorus','Potassium']},
    healthBenefits:['Low calorie high protein fish','Rich in selenium antioxidant','Excellent for weight management','Good source of potassium','Supports healthy muscles'],
    cookingMethods:['Grilled','Baked','Curry','Pan Fry','Steam'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Morning (6–9 AM)', seasonAvailability:['Oct','Nov','Dec','Jan','Feb'],
    marketTrend:'stable', reviews:[]
  },
  m9: {
    _id:'m9', name:'Mud Crab', nameKannada:'ಏಡಿ', nameHindi:'केकड़ा', scientificName:'Scylla serrata',
    category:'crab', price:680, quantity:8, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.8, sold:60,
    images:['https://images.pexels.com/photos/699987/pexels-photo-699987.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Mohammed Ali', catchLocation:'Udupi Backwaters',
    description:'Live mud crabs from the mangrove backwaters of Udupi — sweet, succulent meat with rich flavour. A true coastal Karnataka delicacy. Supplied live for maximum freshness. Great for butter garlic crab and masala crab.',
    nutrition:{calories:87, protein:18, fat:0.9, omega3:0.4, vitamins:['B12','C'], minerals:['Zinc','Copper','Selenium']},
    healthBenefits:['Very high in protein','Rich in zinc for immunity','Contains powerful antioxidants','Low in saturated fat','Good for bone health'],
    cookingMethods:['Butter Garlic','Masala Curry','Steamed','Pepper Crab','Soup'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Weekday early mornings', seasonAvailability:['Aug','Sep','Oct','Nov'],
    marketTrend:'rising', reviews:[]
  },
  m10: {
    _id:'m10', name:'Mackerel (Bangda)', nameKannada:'ಬಾಂಗ್ಡಾ', nameHindi:'बांगड़ा', scientificName:'Rastrelliger kanagurta',
    category:'saltwater', price:160, quantity:60, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.4, sold:380,
    images:['https://images.pexels.com/photos/3296278/pexels-photo-3296278.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Rajan Kumar', catchLocation:'Mangalore, Arabian Sea',
    description:'Mackerel (Bangda) is the most popular and affordable fish in coastal Karnataka. The highest omega-3 of all common fish. Perfect for everyday fish curry, masala fry or Mangalorean-style preparations.',
    nutrition:{calories:205, protein:19, fat:14, omega3:2.6, vitamins:['D','B12','B3'], minerals:['Selenium','Phosphorus','Iron']},
    healthBenefits:['Highest omega-3 of common fish','Anti-inflammatory properties','Excellent for brain and heart health','Rich in Vitamin D','Affordable superfood'],
    cookingMethods:['Curry','Masala Fry','Grilled','Tawa Fry','Tandoor'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Anytime — most stable price', seasonAvailability:['Jul','Aug','Sep','Oct','Nov','Dec'],
    marketTrend:'falling', reviews:[]
  },
  m11: {
    _id:'m11', name:'Oysters', nameKannada:'ಚಿಪ್ಪಿ', nameHindi:'सीप', scientificName:'Crassostrea gigas',
    category:'shellfish', price:240, quantity:35, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.1, sold:75,
    images:['https://images.pexels.com/photos/3763847/pexels-photo-3763847.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Suresh Naik', catchLocation:'Udupi Coast',
    description:'Fresh oysters from the clean coastal waters of Karnataka. Plump, briny and full of flavour. Known as nature\'s multivitamin — packed with zinc, iron and rare minerals. Best eaten steamed or with garlic butter.',
    nutrition:{calories:68, protein:7, fat:2.5, omega3:0.6, vitamins:['B12','C','D'], minerals:['Zinc','Iron','Copper','Manganese']},
    healthBenefits:['Extremely rich in zinc','Nature\'s multivitamin','Excellent for immune health','Good for skin and collagen','Low calorie superfood'],
    cookingMethods:['Steamed','Garlic Butter','Grilled','Chilli','Curry'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Winter mornings (Oct–Feb)', seasonAvailability:['Oct','Nov','Dec','Jan','Feb'],
    marketTrend:'stable', reviews:[]
  },
  m12: {
    _id:'m12', name:'Barramundi (Bhetki)', nameKannada:'ಭೆಟ್ಕಿ', nameHindi:'भेटकी', scientificName:'Lates calcarifer',
    category:'exotic', price:480, quantity:12, unit:'kg', isFresh:true, isAvailable:true,
    rating:4.7, sold:110,
    images:['https://images.pexels.com/photos/3296281/pexels-photo-3296281.jpeg?auto=compress&cs=tinysrgb&w=600'],
    fishermanName:'Pradeep Rao', catchLocation:'Goa Border Waters',
    description:"Barramundi — the chef's choice for fine dining. Buttery, mild, moist white flesh that works beautifully with any spice profile. Farm-raised in premium conditions. A premium fish for special occasions.",
    nutrition:{calories:97, protein:20, fat:1.7, omega3:0.5, vitamins:['D','B12'], minerals:['Phosphorus','Potassium','Magnesium']},
    healthBenefits:['High protein, very low fat','Good source of Vitamin D','Supports lean muscle','Easy to digest','Heart healthy omega-3'],
    cookingMethods:['Grilled','Pan Fry','Baked','Thai Style','Steam'],
    youtubeRecipeUrl:'https://youtube.com/watch?v=dQw4w9WgXcQ',
    bestBuyTime:'Year round — farm raised', seasonAvailability:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    marketTrend:'stable', reviews:[]
  },
};

const FishDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [fish, setFish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('info');
  const [review, setReview] = useState({ comment:'', rating:5 });
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => {
    const fetchFish = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(`/api/fish/${id}`);
        if (data.success) { setFish(data.fish); return; }
      } catch { /* fall through to mock */ }
      // Look up by exact ID — each fish has its own unique data
      // For newer IDs not in MOCK_DETAILS, build from marketplace data
      if (MOCK_DETAILS[id]) {
        setFish(MOCK_DETAILS[id]);
      } else {
        // Build detail from the marketplace list
        const ALL_MOCK = [
          { _id:'m13', name:'Lobster', nameKannada:'ಲಾಬ್ಸ್ಟರ್', scientificName:'Homarus gammarus', category:'prawn', price:1200, quantity:5, unit:'kg', isFresh:true, isAvailable:true, rating:4.9, sold:45, images:['https://images.pexels.com/photos/2534986/pexels-photo-2534986.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Pradeep Rao', catchLocation:'Deep Arabian Sea', description:'Fresh whole lobster from the deep waters off the Karnataka coast. Sweet, rich, tender meat. The ultimate seafood experience for special occasions.', nutrition:{calories:89,protein:19,fat:0.9,omega3:0.3,vitamins:['B12','E'],minerals:['Zinc','Selenium','Copper']}, healthBenefits:['Very high in protein','Extremely low in fat','Rich in selenium antioxidant','Good for thyroid health','Contains rare minerals'], cookingMethods:['Thermidor','Grilled','Butter Poached','Bisque','Steamed'], youtubeRecipeUrl:'https://youtube.com/results?search_query=lobster+recipe', bestBuyTime:'Early morning', seasonAvailability:['Oct','Nov','Dec','Jan','Feb'], marketTrend:'rising', reviews:[] },
          { _id:'m14', name:'Baby Shrimp', nameKannada:'ಸಣ್ಣ ಚಿಂಗುಡಿ', scientificName:'Penaeus indicus', category:'prawn', price:280, quantity:40, unit:'kg', isFresh:true, isAvailable:true, rating:4.3, sold:170, images:['https://images.pexels.com/photos/3762411/pexels-photo-3762411.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Suresh Naik', catchLocation:'Karwar Bay', description:'Small sweet shrimp perfect for prawn fry, prawn pickle and traditional coastal Karnataka snacks. Caught fresh from Karwar bay every morning.', nutrition:{calories:71,protein:14,fat:1.0,omega3:0.3,vitamins:['B12'],minerals:['Iodine','Selenium']}, healthBenefits:['High protein, low calorie','Rich in iodine','Good for metabolism','Contains antioxidants','Easy to digest'], cookingMethods:['Fry','Pickle','Curry','Masala','Dried'], youtubeRecipeUrl:'https://youtube.com/results?search_query=small+prawn+recipe+Karnataka', bestBuyTime:'Morning', seasonAvailability:['Sep','Oct','Nov','Dec','Jan','Feb','Mar'], marketTrend:'stable', reviews:[] },
          { _id:'m15', name:'Oysters', nameKannada:'ಚಿಪ್ಪಿ', scientificName:'Crassostrea gigas', category:'shellfish', price:240, quantity:35, unit:'kg', isFresh:true, isAvailable:true, rating:4.1, sold:75, images:['https://images.pexels.com/photos/3763847/pexels-photo-3763847.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Suresh Naik', catchLocation:'Udupi Coast', description:"Fresh oysters from clean Karnataka coastal waters. Nature's multivitamin packed with zinc and rare minerals.", nutrition:{calories:68,protein:7,fat:2.5,omega3:0.6,vitamins:['B12','C','D'],minerals:['Zinc','Iron','Copper']}, healthBenefits:['Richest zinc source','Boosts immunity','Low calorie superfood','Good for skin','Anti-inflammatory'], cookingMethods:['Steamed','Garlic Butter','Grilled','Chilli','Curry'], youtubeRecipeUrl:'https://youtube.com/results?search_query=oyster+recipe+Indian', bestBuyTime:'Winter mornings', seasonAvailability:['Oct','Nov','Dec','Jan','Feb'], marketTrend:'stable', reviews:[] },
          { _id:'m16', name:'Clams (Tisreo)', nameKannada:'ತಿಸ್ರ್ಯೋ', scientificName:'Paphia malabarica', category:'shellfish', price:180, quantity:30, unit:'kg', isFresh:true, isAvailable:true, rating:4.4, sold:120, images:['https://images.pexels.com/photos/3296293/pexels-photo-3296293.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Mohammed Ali', catchLocation:'Goa Border Coast', description:'Small sweet clams — a Goan-Karnataka coastal staple. Best in garlic or toddy-vinegar masala. Deeply flavourful broth.', nutrition:{calories:74,protein:12,fat:1.0,omega3:0.3,vitamins:['B12'],minerals:['Iron','Zinc','Selenium']}, healthBenefits:['Excellent iron source','High in B12','Supports blood health','Good for energy','Low fat'], cookingMethods:['Masala','Garlic Steam','Curry','Xacuti','Soup'], youtubeRecipeUrl:'https://youtube.com/results?search_query=clam+tisreo+recipe+Goa', bestBuyTime:'Early morning', seasonAvailability:['Oct','Nov','Dec','Jan','Feb','Mar'], marketTrend:'stable', reviews:[] },
          { _id:'m17', name:'Mussels (Kalve)', nameKannada:'ಕಾಲ್ವೆ', scientificName:'Perna viridis', category:'shellfish', price:160, quantity:45, unit:'kg', isFresh:true, isAvailable:true, rating:4.3, sold:90, images:['https://images.pexels.com/photos/3296292/pexels-photo-3296292.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Mohammed Ali', catchLocation:'Malpe Harbour', description:'Fresh green mussels from Malpe harbour rocks. Steamed with coconut masala or in spicy curry. Highly nutritious and affordable.', nutrition:{calories:86,protein:12,fat:2.2,omega3:0.5,vitamins:['B12','C'],minerals:['Iron','Manganese','Selenium']}, healthBenefits:['High omega-3','Rich in B12','Good for heart','Anti-inflammatory','Affordable nutrition'], cookingMethods:['Coconut Masala','Steam','Curry','Stir Fry','Baked'], youtubeRecipeUrl:'https://youtube.com/results?search_query=mussel+kalve+Karnataka+recipe', bestBuyTime:'Morning at harbour', seasonAvailability:['Sep','Oct','Nov','Dec','Jan','Feb'], marketTrend:'stable', reviews:[] },
          { _id:'m18', name:'Scallops', nameKannada:'ಸ್ಕ್ಯಾಲಪ್', scientificName:'Pecten maximus', category:'shellfish', price:420, quantity:10, unit:'kg', isFresh:true, isAvailable:true, rating:4.6, sold:50, images:['https://images.pexels.com/photos/3296295/pexels-photo-3296295.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Pradeep Rao', catchLocation:'Arabian Sea', description:'Premium scallops with sweet, tender, melt-in-mouth texture. Seared with butter or in pasta. A premium dining experience.', nutrition:{calories:88,protein:16,fat:0.8,omega3:0.3,vitamins:['B12','B5'],minerals:['Zinc','Magnesium','Potassium']}, healthBenefits:['Very high protein','Low fat and calories','Rich in B12','Good for muscles','Supports heart'], cookingMethods:['Pan Seared','Pasta','Grilled','Butter Garlic','Ceviche'], youtubeRecipeUrl:'https://youtube.com/results?search_query=scallop+recipe', bestBuyTime:'Morning', seasonAvailability:['Nov','Dec','Jan','Feb'], marketTrend:'rising', reviews:[] },
          { _id:'m19', name:'Mud Crab', nameKannada:'ಏಡಿ', scientificName:'Scylla serrata', category:'crab', price:680, quantity:8, unit:'kg', isFresh:true, isAvailable:true, rating:4.8, sold:60, images:['https://images.pexels.com/photos/699987/pexels-photo-699987.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Mohammed Ali', catchLocation:'Udupi Backwaters', description:'Live mud crabs from Udupi mangrove backwaters. Sweet, succulent meat. Karnataka coastal delicacy at its finest.', nutrition:{calories:87,protein:18,fat:0.9,omega3:0.4,vitamins:['B12','C'],minerals:['Zinc','Copper','Selenium']}, healthBenefits:['Very high protein','Rich in zinc','Contains antioxidants','Low saturated fat','Supports immunity'], cookingMethods:['Butter Garlic','Masala Curry','Steamed','Pepper Crab','Soup'], youtubeRecipeUrl:'https://youtube.com/results?search_query=mud+crab+recipe+Karnataka', bestBuyTime:'Weekday mornings', seasonAvailability:['Aug','Sep','Oct','Nov'], marketTrend:'rising', reviews:[] },
          { _id:'m20', name:'Blue Swimming Crab', nameKannada:'ನೀಲಿ ಏಡಿ', scientificName:'Portunus pelagicus', category:'crab', price:450, quantity:12, unit:'kg', isFresh:true, isAvailable:true, rating:4.5, sold:80, images:['https://images.pexels.com/photos/3296299/pexels-photo-3296299.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Suresh Naik', catchLocation:'Karwar Coast', description:'Blue swimming crab with delicate sweet flesh. Excellent in crab soup, masala or steamed whole with spices.', nutrition:{calories:82,protein:16,fat:1.2,omega3:0.3,vitamins:['B12'],minerals:['Zinc','Copper','Phosphorus']}, healthBenefits:['Good protein source','Low calorie','Rich in copper','Supports energy metabolism','Good for bones'], cookingMethods:['Masala','Steam','Soup','Curry','Stir Fry'], youtubeRecipeUrl:'https://youtube.com/results?search_query=blue+crab+recipe', bestBuyTime:'Early morning', seasonAvailability:['Jul','Aug','Sep','Oct','Nov'], marketTrend:'stable', reviews:[] },
          { _id:'m21', name:'Rock Crab', nameKannada:'ಬಂಡೆ ಏಡಿ', scientificName:'Cancer irroratus', category:'crab', price:390, quantity:15, unit:'kg', isFresh:true, isAvailable:true, rating:4.2, sold:65, images:['https://images.pexels.com/photos/3296300/pexels-photo-3296300.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Pradeep Rao', catchLocation:'Malpe Rocks', description:'Small but intensely flavourful rock crab caught from coastal rocks. Rich broth. Excellent in soup and traditional preparations.', nutrition:{calories:79,protein:15,fat:1.0,omega3:0.2,vitamins:['B12'],minerals:['Zinc','Calcium']}, healthBenefits:['High protein','Rich flavour broth','Good for bones','Low fat','Natural minerals'], cookingMethods:['Soup','Curry','Masala','Steam','Broth'], youtubeRecipeUrl:'https://youtube.com/results?search_query=rock+crab+recipe', bestBuyTime:'Morning at rocks', seasonAvailability:['Oct','Nov','Dec','Jan'], marketTrend:'stable', reviews:[] },
          { _id:'m22', name:'Squid (Calamari)', nameKannada:'ಕಪ್ಪೆ ಮೀನು', scientificName:'Loligo vulgaris', category:'squid', price:290, quantity:30, unit:'kg', isFresh:true, isAvailable:true, rating:4.2, sold:120, images:['https://images.pexels.com/photos/566343/pexels-photo-566343.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Suresh Naik', catchLocation:'Karwar', description:'Fresh squid from Karwar deep sea. Tender when cooked correctly. Perfect for crispy calamari, coastal fry or rich squid curry.', nutrition:{calories:92,protein:15,fat:1.4,omega3:0.5,vitamins:['B12','B2'],minerals:['Copper','Selenium','Zinc']}, healthBenefits:['Low fat','High protein','Rich in copper','Contains taurine','Good iodine source'], cookingMethods:['Crispy Fry','Curry','Stir Fry','Grilled','Stuffed'], youtubeRecipeUrl:'https://youtube.com/results?search_query=squid+calamari+recipe+Indian', bestBuyTime:'5–7 AM (night catch)', seasonAvailability:['Oct','Nov','Dec','Jan','Feb'], marketTrend:'stable', reviews:[] },
          { _id:'m23', name:'Cuttlefish (Mandeli)', nameKannada:'ಕಟ್ಲ್ ಫಿಶ್', scientificName:'Sepia officinalis', category:'squid', price:260, quantity:20, unit:'kg', isFresh:true, isAvailable:true, rating:4.0, sold:85, images:['https://images.pexels.com/photos/3296285/pexels-photo-3296285.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Suresh Naik', catchLocation:'Arabian Sea', description:'Meaty cuttlefish with ink sac intact. Rich, bold flavour. Best in dry masala or stir fry. Traditional coastal Karnataka preparation.', nutrition:{calories:79,protein:16,fat:0.7,omega3:0.3,vitamins:['B12','B2'],minerals:['Copper','Selenium']}, healthBenefits:['Very lean protein','Rich in B12','Low calorie','Good for brain health','Contains rare minerals'], cookingMethods:['Dry Masala','Stir Fry','Ink Pasta','Curry','Grilled'], youtubeRecipeUrl:'https://youtube.com/results?search_query=cuttlefish+recipe', bestBuyTime:'Morning', seasonAvailability:['Sep','Oct','Nov','Dec','Jan','Feb'], marketTrend:'stable', reviews:[] },
          { _id:'m24', name:'Octopus', nameKannada:'ಆಕ್ಟೋಪಸ್', scientificName:'Octopus vulgaris', category:'squid', price:350, quantity:10, unit:'kg', isFresh:true, isAvailable:true, rating:4.3, sold:60, images:['https://images.pexels.com/photos/3296282/pexels-photo-3296282.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Pradeep Rao', catchLocation:'Deep Arabian Sea', description:'Tender octopus from deep waters. Slow-cooked or grilled. High protein, unique flavour. Mediterranean or Kerala-style preparations.', nutrition:{calories:82,protein:14,fat:1.0,omega3:0.3,vitamins:['B12','B3'],minerals:['Copper','Selenium','Iron']}, healthBenefits:['High protein','Rich in copper','Low in fat','Good for anaemia','Contains taurine'], cookingMethods:['Grilled','Slow Cooked','Pulpo Gallego','Curry','Pickled'], youtubeRecipeUrl:'https://youtube.com/results?search_query=octopus+recipe', bestBuyTime:'Morning', seasonAvailability:['Nov','Dec','Jan','Feb'], marketTrend:'stable', reviews:[] },
          { _id:'m25', name:'Barramundi (Bhetki)', nameKannada:'ಭೆಟ್ಕಿ', scientificName:'Lates calcarifer', category:'exotic', price:480, quantity:12, unit:'kg', isFresh:true, isAvailable:true, rating:4.7, sold:110, images:['https://images.pexels.com/photos/3296281/pexels-photo-3296281.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Pradeep Rao', catchLocation:'Goa Border', description:"Chef's choice for fine dining. Buttery, mild, moist white flesh. Farm raised in premium conditions. Perfect for special occasions.", nutrition:{calories:97,protein:20,fat:1.7,omega3:0.5,vitamins:['D','B12'],minerals:['Phosphorus','Potassium','Magnesium']}, healthBenefits:['High protein, very low fat','Good Vitamin D source','Supports lean muscle','Easy to digest','Heart healthy'], cookingMethods:['Grilled','Pan Fry','Baked','Thai Style','Steam'], youtubeRecipeUrl:'https://youtube.com/results?search_query=barramundi+bhetki+recipe', bestBuyTime:'Year round', seasonAvailability:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], marketTrend:'stable', reviews:[] },
          { _id:'m26', name:'Sole Fish (Manthal)', nameKannada:'ಮಂಥಲ', scientificName:'Solea solea', category:'exotic', price:420, quantity:8, unit:'kg', isFresh:true, isAvailable:true, rating:4.6, sold:70, images:['https://images.pexels.com/photos/3296283/pexels-photo-3296283.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Mohammed Ali', catchLocation:'Arabian Sea Floor', description:'Flat sole fish from sea bed. Extremely tender, mild, white flesh. A rare coastal Karnataka delicacy. Meunière style is divine.', nutrition:{calories:91,protein:17,fat:1.2,omega3:0.3,vitamins:['D','B12'],minerals:['Selenium','Phosphorus']}, healthBenefits:['Very low fat','High quality protein','Easy to digest','Good for elderly','Mild and versatile'], cookingMethods:['Meunière','Grilled','Steam','Pan Fry','Lemon Butter'], youtubeRecipeUrl:'https://youtube.com/results?search_query=sole+fish+recipe', bestBuyTime:'Early morning', seasonAvailability:['Oct','Nov','Dec','Jan','Feb'], marketTrend:'stable', reviews:[] },
          { _id:'m27', name:'Seer Fish (Visonu)', nameKannada:'ವಿಸ್ಸೊನು', scientificName:'Scomberomorus guttatus', category:'exotic', price:560, quantity:6, unit:'kg', isFresh:true, isAvailable:true, rating:4.8, sold:95, images:['https://images.pexels.com/photos/3296284/pexels-photo-3296284.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Pradeep Rao', catchLocation:'Arabian Sea', description:'Premium spotted seer fish. Rich, firm, white flesh with distinct flavour. Excellent for Goan caldine or tawa fry with masala.', nutrition:{calories:110,protein:20,fat:3.5,omega3:1.5,vitamins:['D','B12','B6'],minerals:['Selenium','Phosphorus']}, healthBenefits:['Premium omega-3','Excellent protein','Supports heart health','Rich in Vitamin D','Flavourful and nutritious'], cookingMethods:['Tawa Fry','Caldine Curry','Grilled','Tandoor','Masala'], youtubeRecipeUrl:'https://youtube.com/results?search_query=seer+fish+recipe+Goa', bestBuyTime:'Early morning', seasonAvailability:['Oct','Nov','Dec','Jan','Feb'], marketTrend:'rising', reviews:[] },
          { _id:'m28', name:'Shark (Baby)', nameKannada:'ಶಾರ್ಕ್', scientificName:'Scoliodon laticaudus', category:'exotic', price:320, quantity:14, unit:'kg', isFresh:true, isAvailable:true, rating:4.1, sold:55, images:['https://images.pexels.com/photos/3296286/pexels-photo-3296286.jpeg?auto=compress&cs=tinysrgb&w=800'], fishermanName:'Mohammed Ali', catchLocation:'Deep Sea', description:'Small baby shark with dense meaty flesh. Traditional coastal Karnataka dried shark curry (sukka) is a legendary dish. Unique flavour.', nutrition:{calories:130,protein:21,fat:4.0,omega3:0.9,vitamins:['B12'],minerals:['Phosphorus','Selenium']}, healthBenefits:['Very high protein','Dense muscle building food','Rich in B12','Good for energy','Traditional superfood'], cookingMethods:['Sukka (Dry Curry)','Dried & Pickled','Curry','Grilled','Fry'], youtubeRecipeUrl:'https://youtube.com/results?search_query=shark+sukka+recipe+Karnataka', bestBuyTime:'Morning at harbour', seasonAvailability:['Oct','Nov','Dec','Jan'], marketTrend:'stable', reviews:[] },
        ];
        const found = ALL_MOCK.find(f => f._id === id);
        setFish(found || null);
      }
      setLoading(false);
    };
    fetchFish();
    setLoading(false);
  }, [id]);

  const handleAddToCart = () => {
    if (!user) { toast('Login to add to cart', { icon:'🔒' }); navigate('/login'); return; }
    if (user.role !== 'buyer') { toast.error('Only buyers can purchase'); return; }
    addToCart(fish, quantity);
    toast.success(`${fish.name} added to cart!`);
  };

  const handleBuyNow = () => { handleAddToCart(); navigate('/cart'); };

  const handleReview = async () => {
    if (!user) { toast.error('Login to review'); return; }
    try {
      await axios.post(`/api/fish/${id}/review`, review);
      toast.success('Review submitted!');
    } catch { toast.error('Failed to submit review'); }
  };

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'var(--dark-depth)', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <Navbar /><div className="wave-loader" />
    </div>
  );

  if (!fish) return (
    <div style={{ minHeight:'100vh', background:'var(--dark-depth)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16 }}>
      <Navbar />
      <div style={{ fontSize:'4rem' }}>🐟</div>
      <h2>Fish not found</h2>
      <button className="btn-primary" onClick={() => navigate('/marketplace')}>← Back to Marketplace</button>
    </div>
  );

  const tabs = [
    { id:'info', label:'📋 Details' },
    { id:'nutrition', label:'🥗 Nutrition' },
    { id:'benefits', label:'💪 Benefits' },
    { id:'recipe', label:'🍳 Recipes' },
    { id:'reviews', label:`⭐ Reviews (${fish.reviews?.length || 0})` },
  ];

  const trendColor = fish.marketTrend === 'rising' ? '#00e5a0' : fish.marketTrend === 'falling' ? '#ff5757' : 'var(--sand-gold)';
  const trendIcon = fish.marketTrend === 'rising' ? '📈' : fish.marketTrend === 'falling' ? '📉' : '📊';

  return (
    <div style={{ background:'var(--dark-depth)', minHeight:'100vh' }}>
      <Navbar />
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'86px 24px 60px' }}>

        {/* Breadcrumb */}
        <div style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.4)', marginBottom:24, display:'flex', gap:8, alignItems:'center' }}>
          <span onClick={() => navigate('/')} style={{ cursor:'pointer', color:'var(--wave-cyan)' }}>Home</span>
          <span>/</span>
          <span onClick={() => navigate('/marketplace')} style={{ cursor:'pointer', color:'var(--wave-cyan)' }}>Marketplace</span>
          <span>/</span>
          <span>{fish.name}</span>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:32, alignItems:'start' }}>

          {/* Left — image + tabs */}
          <div>
            {/* Image */}
            <div style={{ borderRadius:20, overflow:'hidden', marginBottom:24, position:'relative', background:'rgba(255,255,255,0.03)', border:'1px solid var(--glass-border)' }}>
              <img
                src={fish.images?.[imgIdx] || fish.images?.[0] || 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg?auto=compress&cs=tinysrgb&w=800'}
                alt={fish.name}
                style={{ width:'100%', height:380, objectFit:'cover', display:'block' }}
                onError={e => { e.target.src = 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg?auto=compress&cs=tinysrgb&w=800'; }}
              />
              {/* Badges */}
              <div style={{ position:'absolute', top:16, left:16, display:'flex', gap:8 }}>
                {fish.isFresh && <span style={{ background:'rgba(0,229,160,0.9)', color:'#000', padding:'4px 12px', borderRadius:50, fontSize:'0.75rem', fontWeight:700 }}>✓ Fresh Today</span>}
                <span style={{ background:'rgba(0,0,0,0.6)', color:'#fff', padding:'4px 12px', borderRadius:50, fontSize:'0.75rem', fontWeight:600, textTransform:'capitalize' }}>{fish.category}</span>
              </div>
              <div style={{ position:'absolute', top:16, right:16, background:'rgba(0,0,0,0.6)', color:'var(--sand-gold)', padding:'4px 12px', borderRadius:50, fontSize:'0.82rem', fontWeight:700 }}>
                {trendIcon} {fish.marketTrend}
              </div>
            </div>

            {/* Tabs */}
            <div style={{ display:'flex', gap:6, marginBottom:20, overflowX:'auto', paddingBottom:4 }}>
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                  padding:'9px 18px', borderRadius:50, border:'none', whiteSpace:'nowrap',
                  background: activeTab === tab.id ? 'linear-gradient(135deg,var(--wave-cyan),var(--ocean-blue))' : 'rgba(255,255,255,0.06)',
                  color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,0.55)',
                  fontFamily:'Plus Jakarta Sans,sans-serif', fontWeight:600, fontSize:'0.84rem', cursor:'pointer', transition:'all 0.25s'
                }}>{tab.label}</button>
              ))}
            </div>

            {/* Tab content */}
            <div className="glass-card" style={{ padding:28 }}>
              {activeTab === 'info' && (
                <div>
                  <h2 style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'1.8rem', marginBottom:6 }}>{fish.name}</h2>
                  {fish.nameKannada && <div style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.9rem', marginBottom:4 }}>{fish.nameKannada} · {fish.nameHindi}</div>}
                  {fish.scientificName && <div style={{ fontStyle:'italic', color:'rgba(255,255,255,0.35)', fontSize:'0.85rem', marginBottom:16 }}>{fish.scientificName}</div>}
                  <p style={{ color:'rgba(255,255,255,0.75)', lineHeight:1.85, marginBottom:24 }}>{fish.description}</p>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                    {[
                      { label:'Caught At', value:fish.catchLocation || 'Karnataka Coast', icon:'📍' },
                      { label:'Fisherman', value:fish.fishermanName || 'Local Fisherman', icon:'🎣' },
                      { label:'Best Buy Time', value:fish.bestBuyTime || 'Morning', icon:'⏰' },
                      { label:'Market Trend', value:fish.marketTrend, icon:trendIcon, color:trendColor },
                    ].map((item, i) => (
                      <div key={i} style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:14, padding:'14px 16px' }}>
                        <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:5 }}>{item.icon} {item.label}</div>
                        <div style={{ fontWeight:600, color:item.color || '#fff', textTransform:'capitalize' }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                  {fish.cookingMethods?.length > 0 && (
                    <div style={{ marginTop:20 }}>
                      <div style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.45)', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.05em' }}>🍳 Cooking Methods</div>
                      <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                        {fish.cookingMethods.map((m, i) => (
                          <span key={i} style={{ background:'rgba(0,200,232,0.1)', border:'1px solid rgba(0,200,232,0.25)', borderRadius:50, padding:'4px 14px', fontSize:'0.82rem', color:'var(--wave-cyan)' }}>{m}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {fish.seasonAvailability?.length > 0 && (
                    <div style={{ marginTop:20 }}>
                      <div style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.45)', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.05em' }}>📅 Season Availability</div>
                      <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                        {fish.seasonAvailability.map((s, i) => (
                          <span key={i} style={{ background:'rgba(255,200,107,0.1)', border:'1px solid rgba(255,200,107,0.25)', borderRadius:50, padding:'4px 12px', fontSize:'0.78rem', color:'var(--sand-gold)' }}>{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'nutrition' && (
                <div>
                  <h3 style={{ color:'var(--wave-cyan)', marginBottom:20 }}>Nutritional Information <span style={{ color:'rgba(255,255,255,0.4)', fontSize:'0.82rem', fontFamily:'Plus Jakarta Sans,sans-serif' }}>per 100g</span></h3>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(130px,1fr))', gap:14, marginBottom:24 }}>
                    {[
                      { label:'Calories', value:fish.nutrition?.calories, unit:'kcal', color:'#ff5757' },
                      { label:'Protein', value:fish.nutrition?.protein, unit:'g', color:'#00e5a0' },
                      { label:'Fat', value:fish.nutrition?.fat, unit:'g', color:'var(--sand-gold)' },
                      { label:'Omega-3', value:fish.nutrition?.omega3, unit:'g', color:'var(--wave-cyan)' },
                    ].map((n, i) => (
                      <div key={i} style={{ background:`${n.color}12`, border:`1px solid ${n.color}30`, borderRadius:16, padding:'16px 14px', textAlign:'center' }}>
                        <div style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'2rem', fontWeight:700, color:n.color }}>{n.value || '–'}</div>
                        <div style={{ fontSize:'0.72rem', color:n.color, opacity:0.8 }}>{n.unit}</div>
                        <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.5)', marginTop:4 }}>{n.label}</div>
                      </div>
                    ))}
                  </div>
                  {fish.nutrition?.vitamins?.length > 0 && (
                    <div style={{ marginBottom:16 }}>
                      <div style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.45)', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.05em' }}>Vitamins</div>
                      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                        {fish.nutrition.vitamins.map((v,i) => <span key={i} className="badge badge-info">Vitamin {v}</span>)}
                      </div>
                    </div>
                  )}
                  {fish.nutrition?.minerals?.length > 0 && (
                    <div>
                      <div style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.45)', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.05em' }}>Minerals</div>
                      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                        {fish.nutrition.minerals.map((m,i) => <span key={i} className="badge badge-warning">{m}</span>)}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'benefits' && (
                <div>
                  <h3 style={{ color:'var(--wave-cyan)', marginBottom:20 }}>Health Benefits of {fish.name}</h3>
                  {fish.healthBenefits?.length > 0 ? fish.healthBenefits.map((b, i) => (
                    <div key={i} style={{ display:'flex', gap:12, alignItems:'flex-start', padding:'13px 0', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ width:28, height:28, borderRadius:'50%', background:'rgba(0,229,160,0.15)', border:'1px solid rgba(0,229,160,0.3)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.85rem', flexShrink:0, color:'#00e5a0' }}>✓</div>
                      <p style={{ color:'rgba(255,255,255,0.8)', lineHeight:1.7, fontSize:'0.95rem' }}>{b}</p>
                    </div>
                  )) : <p style={{ color:'rgba(255,255,255,0.4)' }}>No benefit info available.</p>}
                </div>
              )}

              {activeTab === 'recipe' && (
                <div>
                  <h3 style={{ color:'var(--wave-cyan)', marginBottom:20 }}>Recipe Videos — {fish.name}</h3>
                  {/* Always show a working search link even if youtubeRecipeUrl is placeholder */}
                  {(() => {
                    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(fish.name + ' recipe Karnataka Indian cooking')}`;
                    const videoUrl = fish.youtubeRecipeUrl && !fish.youtubeRecipeUrl.includes('dQw4w9WgXcQ')
                      ? fish.youtubeRecipeUrl : searchUrl;
                    return (
                      <a href={videoUrl} target="_blank" rel="noopener noreferrer"
                        style={{ display:'flex', alignItems:'center', gap:16, background:'rgba(255,0,0,0.1)', border:'1px solid rgba(255,0,0,0.25)', borderRadius:16, padding:'20px', textDecoration:'none', marginBottom:14, transition:'all 0.3s' }}
                        onMouseEnter={e => e.currentTarget.style.background='rgba(255,0,0,0.18)'}
                        onMouseLeave={e => e.currentTarget.style.background='rgba(255,0,0,0.1)'}>
                        <div style={{ width:52, height:52, background:'#ff0000', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem', flexShrink:0 }}>▶</div>
                        <div>
                          <div style={{ fontWeight:700, color:'#fff', marginBottom:4 }}>How to Cook {fish.name}</div>
                          <div style={{ color:'rgba(255,255,255,0.5)', fontSize:'0.85rem' }}>Watch recipe videos on YouTube →</div>
                        </div>
                      </a>
                    );
                  })()}
                  <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(fish.name + ' fish curry recipe')}`} target="_blank" rel="noopener noreferrer"
                    style={{ display:'flex', alignItems:'center', gap:16, background:'rgba(255,0,0,0.06)', border:'1px solid rgba(255,0,0,0.15)', borderRadius:16, padding:'16px 20px', textDecoration:'none', transition:'all 0.3s' }}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(255,0,0,0.14)'}
                    onMouseLeave={e => e.currentTarget.style.background='rgba(255,0,0,0.06)'}>
                    <div style={{ width:44, height:44, background:'rgba(255,0,0,0.8)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.2rem', flexShrink:0 }}>🍛</div>
                    <div>
                      <div style={{ fontWeight:600, color:'#fff', marginBottom:3 }}>{fish.name} Curry Recipe</div>
                      <div style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.82rem' }}>Search curry variations on YouTube →</div>
                    </div>
                  </a>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div>
                  <h3 style={{ color:'var(--wave-cyan)', marginBottom:20 }}>Customer Reviews</h3>
                  {fish.reviews?.length === 0 && <p style={{ color:'rgba(255,255,255,0.4)', marginBottom:24 }}>No reviews yet. Be the first!</p>}
                  {user?.role === 'buyer' && (
                    <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:16, padding:20, marginTop:16 }}>
                      <div style={{ marginBottom:12 }}>
                        <label style={{ fontSize:'0.85rem', color:'rgba(255,255,255,0.6)', display:'block', marginBottom:8 }}>Your Rating</label>
                        <div style={{ display:'flex', gap:6 }}>
                          {[1,2,3,4,5].map(s => (
                            <button key={s} onClick={() => setReview({...review, rating:s})}
                              style={{ background:'none', border:'none', fontSize:'1.5rem', cursor:'pointer', opacity:s <= review.rating ? 1 : 0.3 }}>⭐</button>
                          ))}
                        </div>
                      </div>
                      <textarea value={review.comment} onChange={e => setReview({...review, comment:e.target.value})} placeholder="Write your review..." className="form-input" rows={3} style={{ resize:'vertical', marginBottom:12 }} />
                      <button onClick={handleReview} className="btn-primary">Submit Review</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right — purchase panel */}
          <div style={{ position:'sticky', top:90 }}>
            <div className="glass-card" style={{ padding:28, marginBottom:16 }}>
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
                <div style={{ fontSize:'3.5rem' }}>
                  {fish.category === 'prawn' ? '🦐' : fish.category === 'crab' ? '🦀' : fish.category === 'squid' ? '🦑' : fish.category === 'shellfish' ? '🦪' : '🐟'}
                </div>
                <div>
                  <h2 style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'1.6rem', lineHeight:1.1, marginBottom:4 }}>{fish.name}</h2>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <span style={{ color:'var(--sand-gold)', fontSize:'0.9rem' }}>{'⭐'.repeat(Math.floor(fish.rating || 4))}</span>
                    <span style={{ color:'rgba(255,255,255,0.4)', fontSize:'0.8rem' }}>({fish.sold || 0} sold)</span>
                  </div>
                </div>
              </div>

              <div style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'3rem', fontWeight:700, color:'var(--sand-gold)', marginBottom:4 }}>
                ₹{fish.price}
                <span style={{ fontSize:'1rem', color:'rgba(255,255,255,0.4)', fontFamily:'Plus Jakarta Sans,sans-serif' }}>/{fish.unit}</span>
              </div>
              <div style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.85rem', marginBottom:24 }}>
                {fish.quantity > 0 ? `✓ ${fish.quantity} ${fish.unit} available` : '✗ Out of stock'}
              </div>

              {/* Quantity */}
              <div style={{ marginBottom:20 }}>
                <label style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.5)', display:'block', marginBottom:10, textTransform:'uppercase', letterSpacing:'0.05em' }}>Quantity ({fish.unit})</label>
                <div style={{ display:'flex', alignItems:'center', gap:0, background:'rgba(255,255,255,0.06)', borderRadius:12, border:'1px solid rgba(0,200,232,0.2)', overflow:'hidden' }}>
                  <button onClick={() => setQuantity(q => Math.max(0.5, q - 0.5))} style={{ width:44, height:44, background:'none', border:'none', color:'var(--wave-cyan)', fontSize:'1.2rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans,sans-serif' }}>−</button>
                  <div style={{ flex:1, textAlign:'center', fontWeight:700, fontSize:'1.1rem' }}>{quantity}</div>
                  <button onClick={() => setQuantity(q => Math.min(fish.quantity, q + 0.5))} style={{ width:44, height:44, background:'none', border:'none', color:'var(--wave-cyan)', fontSize:'1.2rem', cursor:'pointer', fontFamily:'Plus Jakarta Sans,sans-serif' }}>+</button>
                </div>
              </div>

              <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:12, padding:'14px 16px', marginBottom:20, display:'flex', justifyContent:'space-between' }}>
                <span style={{ color:'rgba(255,255,255,0.55)' }}>Total</span>
                <span style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'1.4rem', fontWeight:700, color:'var(--sand-gold)' }}>₹{Math.round(fish.price * quantity)}</span>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                <button onClick={handleBuyNow} className="btn-primary" style={{ width:'100%', justifyContent:'center', padding:'14px', fontSize:'1rem' }} disabled={!fish.isAvailable}>
                  🛒 Buy Now
                </button>
                <button onClick={handleAddToCart} className="btn-secondary" style={{ width:'100%', justifyContent:'center', padding:'13px', fontSize:'1rem' }} disabled={!fish.isAvailable}>
                  + Add to Cart
                </button>
              </div>

              <div style={{ marginTop:18, display:'flex', justifyContent:'center', gap:20, fontSize:'0.78rem', color:'rgba(255,255,255,0.35)' }}>
                <span>🚚 1–2 day delivery</span>
                <span>💳 Secure payment</span>
              </div>
            </div>

            {/* Quick info */}
            <div className="glass-card" style={{ padding:20 }}>
              <h4 style={{ color:'var(--wave-cyan)', marginBottom:14, fontSize:'0.9rem' }}>Quick Info</h4>
              {[
                { icon:'📍', label:'Caught at', value:fish.catchLocation || 'Karnataka' },
                { icon:'🎣', label:'By', value:fish.fishermanName || 'Local Fisherman' },
                { icon:'⏰', label:'Best buy', value:fish.bestBuyTime || 'Morning' },
                { icon:'📅', label:'Season', value:fish.seasonAvailability?.slice(0,3).join(', ') || 'Year round' },
              ].map((item, i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'9px 0', borderBottom:'1px solid rgba(255,255,255,0.05)', fontSize:'0.85rem' }}>
                  <span style={{ color:'rgba(255,255,255,0.45)' }}>{item.icon} {item.label}</span>
                  <span style={{ color:'rgba(255,255,255,0.8)', fontWeight:500 }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FishDetailPage;

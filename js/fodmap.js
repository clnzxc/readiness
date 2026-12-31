/* ---------- how much of each FODMAP is in the food you log ----------
   Each meal is broken into ingredients with grams for one serve, then each FODMAP is added up across them.
   Order of the six numbers: fructans, GOS, lactose, excess fructose, sorbitol, mannitol, in grams per 100 g as eaten.
   This table is our own, put together from published papers and public food composition data. It holds no data from the Monash app.
   q: m = measured figure in a published source, e = estimate from similar foods and published lists.
   A private food file you load yourself can replace these values on your device. */
const FG=['Fructans','GOS','Lactose','Excess fructose','Sorbitol','Mannitol'],FO=['Alcohol','Caffeine','Fatty or fried food','Spicy food'];
/* published low-FODMAP limits per sitting, grams (Varney 2017). 0.3 for oligosaccharides is the grain, nut and pulse figure */
const FLIM=[.3,.3,1,.15,.2,.2];
/* Varney 2017 sets two limits for fructans and GOS: 0.3 g in grains, pulses, nuts and seeds, 0.2 g in everything else */
const G3=new Set(['rice','rice cakes','gluten free bread','corn flakes','bread','wholemeal bread','rye bread','sourdough','spelt bread','wrap','pasta','couscous','barley','flour','oats','weetbix','muesli','crackers','biscuit','croissant','firm tofu','silken tofu','soy milk','oat milk','muesli bar','chickpeas','kidney beans','baked beans','butter beans','split peas','lentils','canned lentils','soybeans','soy mince','hummus','falafel','cashew','pistachio','almonds','hazelnut','peanut','walnut','beer']);
const limOf=(o,i)=>i<2?o.lim||(G3.has(o.n)?.3:.2):FLIM[i];
/* name|other names ; grams when eaten alone ; grams when it's part of a dish ; six values ; flags ; quality */
const FI=`
garlic|garlic powder|garlic clove|garlic cloves|aioli;4;4;17.4,0,0,0,0,0;;m
onion|onions|red onion|brown onion|white onion|fried onion|pickled onion;36;40;1.8,.2,0,0,0,0;;m
shallot|shallots|eschalot;20;15;6,0,0,0,0,0;;e
leek|leeks;40;40;1,0,0,0,0,0;;e
spring onion|spring onions|scallion|scallions|green onion;15;10;1.2,0,0,0,0,0;;e
artichoke|artichokes;50;50;4,0,0,0,0,0;;e
mushroom|mushrooms|button mushroom|portobello|shiitake|swiss brown mushroom;74;70;0,0,0,0,.1,2.6;;m
cauliflower|cauliflower rice;75;75;.1,0,0,0,0,2.6;;m
celery;40;25;0,0,0,0,0,1.5;;m
sweet potato|kumara;100;100;0,0,0,0,0,.3;;m
snow peas|snow pea;40;30;.4,0,0,0,0,.4;;e
peas|green peas|frozen peas;60;30;.33,.35,0,0,0,0;;m
sugar snap peas;60;40;.1,0,0,.6,0,0;;e
asparagus;60;50;.4,0,0,.35,0,0;;e
beetroot;60;40;.4,.1,0,0,0,0;;e
brussels sprouts|brussel sprouts;75;60;.3,.2,0,0,0,0;;e
cabbage|coleslaw|slaw|wombok|napa cabbage;75;60;.03,0,0,0,.1,0;;e
broccoli|broccolini;75;75;.02,0,0,.19,0,0;;m
pumpkin|butternut|butternut pumpkin;75;75;.2,.2,0,0,0,.1;;e
corn|sweetcorn|sweet corn|corn on the cob;75;40;0,0,0,0,.3,0;;e
fennel;50;40;.3,0,0,0,0,.3;;e
eggplant;75;75;0,0,0,0,.1,0;;e
green beans|green bean;75;50;.03,0,0,.05,.1,0;;e
tomato|tomatoes|cherry tomatoes|canned tomatoes|passata|tomato puree;75;80;.01,0,0,.12,0,0;;m
red capsicum;75;50;.02,0,0,.32,0,0;;m
cucumber;75;50;0,0,0,.11,0,0;;m
avocado|avo;60;50;0,0,0,0,.4,0;;e
kimchi;50;65;.6,0,0,.1,0,.3;s;e
sauerkraut;40;30;0,0,0,0,0,.7;;e
carrot|carrots;75;40;.02,0,0,0,0,0;;e
potato|potatoes|mashed potato|mash|roast potato|baked potato;150;120;0,0,0,0,0,0;;m
zucchini;75;75;.01,0,0,0,0,0;;m
lettuce|salad|garden salad|green salad|spinach|baby spinach|rocket|kale|bok choy|pak choy|silverbeet|bean sprouts|radish|bamboo shoots|capsicum|green capsicum|olives|pickles|gherkin|vegetables|veggies|veg|seaweed|nori|parsnip;75;50;.01,0,0,0,0,0;;e
ginger|herbs|basil|parsley|coriander|mint|lemongrass|chives|garlic oil|garlic infused oil|cumin|turmeric|paprika|cinnamon|salt|pepper;3;3;0,0,0,0,0,0;;e
chilli|chili|chilli flakes|gochugaru|hot sauce|sriracha|tabasco|jalapeno|jalapenos|cayenne;5;5;0,0,0,0,0,0;s;e
egg|eggs|scrambled eggs|boiled egg|poached egg|fried egg|omelette|omelet;110;55;0,0,0,0,0,0;;m
chicken|chicken breast|chicken thigh|roast chicken|turkey|duck;120;100;0,0,0,0,0,0;;m
beef|steak|mince|beef mince|lamb|pork|kangaroo|ham|meat|roast beef|roast lamb|jerky|veal;120;100;0,0,0,0,0,0;;m
fish|salmon|tuna|barramundi|cod|sardines|prawn|prawns|shrimp|squid|calamari|mussels|oyster|oysters|crab|seafood|sashimi;120;100;0,0,0,0,0,0;;m
bacon|pork belly|chicken wings|ribs;60;50;0,0,0,0,0,0;f;m
sausage|sausages|snag|snags|chorizo|salami|meatball|meatballs|rissole|rissoles;90;50;.35,0,0,0,0,0;f;e
firm tofu|tofu|tempeh;120;50;0,.14,0,0,0,0;;m
silken tofu|soft tofu;120;100;.2,.4,0,0,0,0;;e
rice|white rice|brown rice|basmati|jasmine rice|rice noodles|rice noodle|vermicelli|rice paper|quinoa|polenta|soba|congee|gluten free pasta|gf pasta|tapioca;180;180;0,0,0,0,0,0;;m
rice cakes|rice cake|rice cracker|rice crackers|corn chips|tortilla chips|popcorn|rice bubbles|corn tortilla|corn tortillas|taco shell;30;30;0,0,0,0,0,0;;e
gluten free bread|gf bread|gluten free toast|gf toast;60;60;.06,.03,0,.25,0,0;;m
corn flakes|cornflakes;40;40;.2,0,0,0,0,0;;e
bread|toast|white bread|bread roll|bun|baguette|turkish bread|focaccia|ciabatta|pita|naan|roti|flatbread|english muffin|crumpet|crumpets|breadcrumbs;50;60;.67,.2,0,.16,0,0;w;m
wholemeal bread|brown bread|multigrain bread|grain bread|fruit toast|raisin toast;50;60;.75,.25,0,.16,0,0;w;e
rye bread|rye|pumpernickel;50;50;1.1,.2,0,.1,0,0;w;e
sourdough|sourdough bread|sourdough toast;60;60;.3,.1,0,0,0,0;w;e
spelt bread|spelt sourdough;50;50;.14,.05,0,0,0,0;w;e
wrap|tortilla|flour tortilla|bagel;60;60;.7,.2,0,0,0,0;w;e
pasta|spaghetti|penne|fettuccine|linguine|macaroni|ravioli|tortellini|gnocchi|noodles|egg noodles|udon|hokkien noodles|ramen noodles|instant noodles;180;180;.4,.1,0,0,0,0;w;m
couscous;160;120;.7,.1,0,0,0,0;w;m
barley|bulgur|burghul|freekeh|semolina|wheat;120;60;.5,.15,0,0,0,0;w;e
flour|wheat flour|pastry|filo|puff pastry|batter;40;30;.9,.2,0,0,0,0;w;m
oats|oatmeal|porridge|rolled oats|overnight oats;50;50;.32,.25,0,0,0,0;;m
weetbix|weet-bix|weet bix|bran|all bran|wheat cereal;35;35;1.6,.4,0,0,0,0;w;e
muesli|granola|cereal|breakfast cereal|special k|nutrigrain|nutri grain|just right|sultana bran;50;50;1.2,.4,0,.3,0,0;w;e
crackers|cracker|vita weat|jatz|pretzel|pretzels|crispbread|rye crispbread;30;30;1,.2,0,0,0,0;w;e
biscuit|biscuits|cookie|cookies|tim tam|tim tams|cake|cupcake|muffin|scone|scones|banana bread|brownie|lamington|doughnut|donut|waffle|waffles|danish;60;60;.6,.1,.4,0,0,0;w;e
croissant|croissants;65;65;.6,.1,.5,0,0,0;wf;e
milk|full cream milk|skim milk|lite milk|cows milk|buttermilk;250;100;0,0,4.7,0,0,0;;m
evaporated milk|condensed milk;40;40;0,0,10,0,0,0;;m
yoghurt|yogurt|frozen yoghurt|froyo|natural yoghurt|kefir;170;60;0,0,4.5,0,0,0;;m
greek yoghurt|greek yogurt|yopro|high protein yoghurt|chobani;170;60;0,0,3,0,0,0;;e
custard|rice pudding;130;60;0,0,4.8,0,0,0;;m
ice cream|icecream|gelato|magnum;90;60;0,0,4.5,0,0,0;f;m
cream|thickened cream|sour cream;30;40;0,0,2.9,0,0,0;f;m
cream cheese|philadelphia;30;30;0,0,2.6,0,0,0;f;m
ricotta|cottage cheese;60;60;0,0,2,0,0,0;;m
cheese|cheddar|parmesan|tasty cheese|mozzarella|brie|camembert|feta|fetta|haloumi|halloumi|swiss cheese|goat cheese;40;40;0,0,.1,0,0,0;;m
butter|ghee;10;10;0,0,.5,0,0,0;f;m
lactose free milk|almond milk|rice milk|macadamia milk|lactose free yoghurt|lactose free yogurt|coconut yoghurt;250;100;0,0,0,0,0,0;;m
soy milk|soymilk;250;100;0,.27,0,0,0,0;;m
oat milk;250;100;.1,.05,0,0,0,0;;e
coconut milk|coconut cream;80;80;0,0,0,0,.15,0;f;e
chocolate|milk chocolate|white chocolate|cadbury|dairy milk|kitkat|snickers|twix|mars bar;30;30;0,0,7,0,0,0;;e
dark chocolate|cacao|cocoa|cocoa powder|milo;25;10;.3,0,.5,0,0,0;;e
protein powder|protein shake|whey|whey protein|wpc|casein;30;30;0,0,5,0,0,0;;e
wpi|whey isolate|protein water;30;30;0,0,.7,0,0,0;;e
protein bar|quest bar|keto bar|carb killa;60;60;3,0,1.5,0,2,0;;e
muesli bar|nut bar;35;35;1,.4,.5,.5,0,0;;e
sugar free gum|chewing gum|gum;3;3;0,0,0,0,40,5;;e
sugar free lollies|sugar free mints|sugar free chocolate;15;15;0,0,0,0,30,10;;e
chickpeas|chickpea|canned chickpeas;80;60;.15,.19,0,0,0,0;;m
kidney beans|red kidney beans|beans|bean|black beans|pinto beans|cannellini beans|navy beans|borlotti beans|mixed beans|four bean mix|adzuki beans;80;60;.3,1.4,0,0,0,0;;m
baked beans;140;100;.4,.7,0,0,0,0;;e
butter beans;80;60;.2,.42,0,0,0,0;;m
split peas;100;80;.2,1.88,0,0,0,0;;m
lentils|lentil|red lentils|dal lentils;100;80;.2,.46,0,0,0,0;;m
canned lentils;80;60;.1,.22,0,0,0,0;;m
soybeans|edamame;80;50;.1,.79,0,0,0,0;;m
soy mince|tvp|vegetarian mince;75;75;.5,1.3,0,0,0,0;;e
hummus|houmous|hommus;40;30;.9,.4,0,0,0,0;;e
falafel|falafels;100;80;1,1,0,0,0,0;;e
cashew|cashews;30;20;1.1,1.2,0,0,0,0;;e
pistachio|pistachios;30;20;1.6,.8,0,0,0,0;;e
almonds|almond|almond butter;25;15;.6,.3,0,0,0,0;;m
hazelnut|hazelnuts|nutella|mixed nuts|nuts|trail mix;30;20;.73,.3,0,0,0,0;;m
peanut|peanuts|peanut butter|macadamia|macadamias|pecan|pecans|brazil nuts|chia|chia seeds|pumpkin seeds|pepitas|sunflower seeds|sesame|sesame seeds|tahini|pine nuts|flaxseed|linseed;30;15;.1,.1,0,0,0,0;;e
walnut|walnuts;30;15;.37,.13,0,0,0,0;;m
apple|apples|granny smith|pink lady;165;80;.09,0,0,6.4,.83,0;;m
apple juice|pear juice;200;100;0,0,0,5,.6,0;;e
pear|pears|nashi|nashi pear;165;80;.13,0,0,4,2,0;;e
mango|mangoes|mangos;140;80;0,0,0,2.7,0,0;;e
watermelon;150;100;.3,0,0,1.8,0,.3;;e
honey;20;10;0,0,0,5.1,0,0;;m
golden syrup|treacle|molasses;20;15;.3,0,0,1.5,0,0;;e
agave;15;10;0,0,0,43,0,0;;m
cherries|cherry;75;50;0,0,0,.8,1.5,0;;e
grapes|grape;75;75;.06,0,0,.9,0,0;;m
fig|figs;60;50;.1,0,0,1.5,0,0;;e
plum|plums;66;66;.2,0,0,0,2.4,0;;m
apricot|apricots;70;70;.1,0,0,0,1.2,0;;m
peach|peaches;145;80;.3,0,0,0,.9,.2;;e
nectarine|nectarines;145;80;.3,0,0,0,.7,0;;e
blackberries|blackberry;75;40;0,0,0,0,4,0;;e
lychee|lychees;60;60;0,0,0,0,.5,0;;e
prunes|prune|prune juice;40;30;1,0,0,0,9,0;;e
dried apricot|dried apricots;30;20;1,0,0,0,5,0;;e
raisins|sultanas|dried fruit|dried cranberries|craisins;30;20;2,.05,0,1,0,0;;e
dates|date|medjool dates;30;20;2.5,0,0,1,0,0;;e
banana|bananas|ripe banana;100;80;.5,0,0,0,0,0;;e
orange|oranges|green banana|unripe banana|mandarin|mandarins|lemon|lime|pineapple|kiwi|kiwifruit|kiwi fruit|rockmelon|cantaloupe|honeydew|papaya|pawpaw|passionfruit|dragonfruit|dragon fruit|rhubarb;120;80;.1,0,0,0,0,0;;e
grapefruit|pomegranate|persimmon|custard apple;100;60;.4,0,0,0,0,0;;e
strawberries|strawberry;75;60;0,0,0,.45,0,0;;m
blueberries|blueberry|raspberries|raspberry|berries|mixed berries;60;50;.15,0,0,.1,0,0;;e
orange juice|fruit juice|juice;200;100;.1,0,0,.4,0,0;;e
coffee|black coffee|espresso|long black|americano|instant coffee|cold brew|coke|cola|coke zero|pepsi|pepsi max|energy drink|red bull|monster|pre workout|preworkout|green tea|matcha;250;60;0,0,0,0,0,0;c;e
tea|black tea|earl grey|english breakfast tea|chai;250;250;.05,0,0,0,0,0;c;e
chamomile|chamomile tea|fennel tea|oolong;250;250;.15,0,0,0,0,0;;e
wine|red wine|white wine|champagne|prosecco|vodka|gin|whisky|whiskey|tequila|sake|soju|spritz|margarita|cocktail|cocktails|seltzer|bourbon;150;50;0,0,0,0,0,0;a;e
beer|beers|lager|pale ale|ipa|stout|guinness;375;100;.04,0,0,0,0,0;a;e
rum|cider|dessert wine|port;150;30;0,0,0,1,0,0;a;e
stock|broth|gravy|stock cube;250;200;.08,0,0,0,0,0;;e
tomato sauce|ketchup|bbq sauce|relish|chutney|sweet chilli sauce|teriyaki sauce|hoisin;25;25;.6,0,0,.6,0,0;;e
pesto|tzatziki|salsa|satay sauce;30;30;1,0,.3,0,0,0;;e
curry paste|peri peri|harissa|gochujang|laksa paste;20;25;2.5,.1,0,0,0,0;s;e
soy sauce|tamari|fish sauce|oyster sauce|miso|mustard|mayo|mayonnaise|vinegar|vegemite|olive oil|oil|sesame oil|sugar|maple syrup|jam|stevia|water|sparkling water|soda water|ice|electrolytes|hydralyte|creatine|gatorade|powerade|lemonade|soft drink|sprite|fanta|cordial|kombucha|peppermint tea|rooibos|lollies|jelly;15;15;0,0,0,0,0,0;;e
hot chips|chips|potato chips|fries|french fries|crisps|wedges|hash brown|hash browns;150;120;0,0,0,0,0,0;f;m`;
/* typical home recipes for one serve, in grams. You can change any of them in the app */
const FD=`
kimchi stew|kimchi jjigae|kimchi jigae|kimchi soup=kimchi 90,pork belly 55,onion 30,garlic 2,firm tofu 40,spring onion 8,gochujang 6,chilli 3,stock 120
soondubu|sundubu|soft tofu stew=silken tofu 150,onion 30,garlic 4,zucchini 30,kimchi 40,spring onion 8,chilli 5,egg 50
kimchi fried rice=rice 200,kimchi 80,onion 20,spring onion 8,egg 55,gochujang 8
kimchi pancake=kimchi 80,flour 50,spring onion 10
bibimbap=rice 200,beef 70,spinach 40,carrot 30,bean sprouts 40,mushroom 30,egg 55,gochujang 20,garlic 3
bulgogi|korean bbq|korean beef=beef 130,onion 30,garlic 6,pear 15,soy sauce 15
japchae=rice noodles 120,beef 50,onion 30,mushroom 30,carrot 30,garlic 3
tteokbokki=rice 200,gochujang 25,spring onion 10,garlic 3,fish 40
korean fried chicken=chicken 180,flour 20,gochujang 20,garlic 6,oil 15
spaghetti bolognese|spag bol|bolognese=pasta 200,beef mince 100,tomato 120,onion 40,garlic 4,carrot 20,celery 15
mushroom pasta=pasta 200,mushroom 90,cream 40,parmesan 15,garlic 3
carbonara=pasta 200,bacon 50,egg 55,parmesan 25
alfredo=pasta 200,cream 70,parmesan 25,garlic 3
lasagne|lasagna=pasta 120,beef mince 90,tomato 100,onion 35,garlic 4,milk 90,flour 8,mozzarella 40
mac and cheese|macaroni cheese|mac n cheese=pasta 200,milk 110,flour 8,cheddar 50
pasta sauce|napoletana|marinara|red sauce=tomato 120,onion 25,garlic 4
risotto=rice 200,onion 30,garlic 3,stock 200,parmesan 20
pizza=bread 160,tomato 50,mozzarella 60,onion 10,garlic 2
burger|hamburger|cheeseburger|big mac|whopper=bun 80,beef 110,onion 15,lettuce 15,tomato 25,cheese 20,tomato sauce 12
chicken burger|zinger=bun 80,fried chicken 120,lettuce 20,mayo 15
hot dog=bun 60,sausage 80,onion 15,tomato sauce 15
kebab|doner kebab|gozleme=wrap 110,lamb 130,onion 25,lettuce 30,tomato 30,tzatziki 30
hsp|halal snack pack=hot chips 250,lamb 150,garlic 6,cheese 40
fried chicken|kfc|nuggets|chicken nuggets|popcorn chicken=chicken 130,flour 20,garlic 1,oil 15
schnitzel|chicken schnitzel|schnitty=chicken 150,breadcrumbs 35,egg 15,oil 15
parmi|parma|chicken parma|chicken parmi=chicken 150,breadcrumbs 35,pasta sauce 60,cheese 40,oil 15
fish and chips=fish 150,batter 35,hot chips 200
curry|chicken curry|beef curry|vindaloo|jalfrezi|rogan josh=chicken 120,onion 70,garlic 6,tomato 60,ginger 4,chilli 4,rice 180
butter chicken|tikka masala|korma=chicken 130,onion 50,garlic 6,tomato 70,cream 45,yoghurt 30,chilli 2,rice 180
green curry|red curry|thai curry|massaman|panang=chicken 120,curry paste 25,coconut milk 120,eggplant 40,rice 180
katsu curry|japanese curry|katsu=chicken schnitzel 150,onion 60,carrot 40,potato 50,flour 12,garlic 2,rice 200
laksa=rice noodles 180,laksa paste 40,coconut milk 120,prawns 60,tofu 40,bean sprouts 40
dal|dahl|daal=lentils 180,onion 45,garlic 5,tomato 40,rice 180
chana masala=chickpeas 150,onion 60,garlic 6,tomato 70,chilli 3
chilli con carne|chili con carne=beef mince 100,kidney beans 80,onion 50,garlic 5,tomato 100,chilli 4
burrito|burrito bowl=rice 120,beef 100,black beans 60,onion 25,garlic 3,tomato 40,cheese 25,corn 25,wrap 70
taco|tacos|fajitas=corn tortilla 60,beef 90,onion 25,garlic 2,tomato 40,cheese 20,avocado 25
nachos=corn chips 80,kidney beans 60,cheese 40,tomato 50,onion 20,avocado 40,sour cream 25
guacamole=avocado 80,onion 10,garlic 1,tomato 15
quesadilla|enchilada|enchiladas=wrap 80,chicken 80,cheese 50,onion 25,tomato 40
stir fry|stirfry=chicken 110,broccoli 60,carrot 30,onion 35,garlic 4,soy sauce 15
fried rice|nasi goreng=rice 220,egg 55,peas 20,onion 25,garlic 3,spring onion 8,soy sauce 12
pad thai=rice noodles 200,prawns 60,egg 50,tofu 30,shallot 10,garlic 3,peanuts 12
pad see ew|chow mein|mi goreng|indomie|two minute noodles|yakisoba=noodles 200,chicken 70,bok choy 50,garlic 3,onion 10,soy sauce 15
ramen|tonkotsu=ramen noodles 180,pork 60,egg 50,garlic 3,spring onion 12,stock 300,miso 10
udon soup=udon 220,spring onion 8,stock 300
pho=rice noodles 200,beef 80,onion 25,spring onion 10,stock 400
sushi|sushi roll|poke bowl|poke=rice 200,salmon 60,avocado 30,cucumber 30,seaweed 3
dumplings|dumpling|gyoza|wonton|wontons|dim sim|dim sims|yum cha|mandu|bao=flour 50,pork 70,cabbage 40,garlic 3,spring onion 8
spring roll|spring rolls|samosa|samosas=pastry 45,cabbage 30,carrot 15,onion 12,garlic 1,oil 8
banh mi=baguette 100,pork 80,carrot 25,cucumber 20,pate 10,mayo 10
pate=meat 25,onion 4,garlic 1
sandwich|toastie|ham and cheese toastie|cheese toastie|sub|subway=bread 80,ham 40,cheese 25,lettuce 15,tomato 20
avo toast|avocado toast|smashed avo=sourdough 90,avocado 70,feta 15
meat pie|pie|party pie|pastie=pastry 80,beef 90,onion 25,garlic 1,gravy 40
sausage roll|sausage rolls=pastry 60,sausage 80,onion 10
quiche=pastry 50,egg 70,milk 40,cream 25,cheese 20,onion 12
stew|casserole|beef stew=beef 120,onion 50,garlic 3,carrot 50,potato 80,celery 20,stock 150
soup|minestrone|vegetable soup=onion 35,garlic 3,carrot 40,celery 25,potato 40,stock 250
pumpkin soup=pumpkin 220,onion 35,garlic 3,stock 150,cream 20
teriyaki chicken|teriyaki=chicken 130,teriyaki sauce 35,garlic 2,rice 180
satay|chicken satay=chicken 130,peanut butter 25,coconut milk 40,onion 10,garlic 3
paella=rice 180,prawns 60,chicken 50,onion 35,garlic 4,tomato 40,peas 20
shakshuka=egg 110,tomato 180,onion 40,garlic 4,red capsicum 50
tabouli|tabbouleh=bulgur 40,tomato 60,spring onion 15
pancake|pancakes|crepe|crepes=flour 55,milk 80,egg 35
latte|flat white|cappuccino|cap|chai latte|matcha latte=milk 200,coffee 40
mocha|iced latte|iced coffee=milk 220,coffee 40,cocoa 5
piccolo|macchiato=milk 60,coffee 30
soy latte|soy flat white|soy cappuccino|soy mocha=soy milk 200,coffee 40
oat latte|oat flat white|oat cappuccino|oat mocha=oat milk 200,coffee 40
almond latte|almond flat white|almond cappuccino|almond mocha=almond milk 200,coffee 40
hot chocolate|milkshake|thickshake|up and go=milk 280,cocoa 12
smoothie=banana 100,milk 200,berries 50,honey 8
acai bowl|acai=berries 120,banana 80,granola 35,honey 8
fruit salad=apple 40,grapes 40,orange 50,watermelon 50,strawberries 30
bean salad=mixed beans 100,onion 15,celery 15
caesar salad=lettuce 90,bacon 25,parmesan 15,bread 20,egg 25,garlic 1
greek salad=cucumber 60,tomato 70,feta 35,onion 15,olives 20
potato salad=potato 160,mayo 25,spring onion 10
garlic bread=bread 60,garlic 4,butter 12
cheesecake=cream cheese 80,biscuits 25,cream 20`;
const FMAP=new Map,FREC=new Map,FNAME=[];
FI.trim().split('\n').forEach(l=>{const[a,s,c,v,g,q]=l.split(';'),n=a.split('|'),o={n:n[0],s:+s,c:+c,v:v.split(',').map(Number),g,q};FNAME.push(n[0]);n.forEach(x=>FMAP.set(x,o))});
FD.trim().split('\n').forEach(l=>{const[a,b]=l.split('='),n=a.split('|'),r=b.split(',').map(x=>{const m=x.match(/^(.+) (\d+)$/);return[m[1],+m[2]]});n.forEach(x=>FREC.set(x,{n:n[0],r}))});
const FAL=[...new Set([...FMAP.keys(),...FREC.keys()])].sort((a,b)=>b.length-a.length).map(n=>[n,new RegExp('(?<= )'+n.replace(/-/g,'\\-')+'(?:e?s)?(?= )')]);
/* values from a private food file, if one is loaded on this device */
let FP=null;const setFP=j=>{FP=j&&Array.isArray(j.foods)?{at:j.made||'',n:j.foods.length,by:new Map(j.foods.filter(f=>f.ingredient).map(f=>[f.ingredient,f])),all:j.foods}:null;fClear()};
const fNorm=s=>s.toLowerCase().replace(/[’']/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 -]/g,' ').replace(/\s+/g,' ').trim();
const ingOf=n=>{const o=FMAP.get(n);if(o){const p=FP?.by.get(o.n);return p?{...o,v:p.g100,lim:p.lim,q:p.confidence==='confirmed'?'c':'v',src:p}:o}const p=FP?.all.find(f=>f.name.toLowerCase()===n);return p?{n,lim:p.lim,s:p.serve_g||50,c:p.serve_g||50,v:p.g100,g:'',q:'v',src:p}:null};
/* dishes can hold other dishes, for example parma holds pasta sauce */
function flat(r,k=1,d=0){const out=[];r.forEach(([n,g])=>{const o=FMAP.get(n)||!FREC.has(n);if(o||d>2)return out.push([n,g*k]);const R=FREC.get(n).r,t=R.reduce((a,x)=>a+x[1],0);out.push(...flat(R,k*g/t,d+1))});return out}
let FC=new Map;const fClear=()=>{FC=new Map};
/* "large mushroom pasta with garlic, no onion" to a list of ingredients and grams */
function fodParse(s){const k=fNorm(s);let r=' '+k+' ';const no=[];const own=P.rec?.[k];if(own)return{k,r:own.map(x=>[...x]),own:true,hit:true,miss:[]};
 const gf=/ (gluten free|gf) /.test(r),lf=/ (lactose free|dairy free|lf|vegan) /.test(r),big=/ (large|big|double|huge|extra|2x|x2) /.test(r),half=/ (small|little|half|mini|bit of) /.test(r);
 r=r.replace(/ (?:no|without|minus) ([a-z]+)(?: (?:and|or) (?:no )?([a-z]+))?(?= )/g,(_,a,b)=>{no.push(a);if(b)no.push(b);return''});
 const H=[];let base=false;for(const[n,x]of FAL){const m=r.search(x);if(m<0)continue;r=r.replace(x,'~');H.push([m,n])}
 const out=[],dish=H.filter(h=>FREC.has(h[1])),put=(n,g)=>{const c=FMAP.get(n)?.n||n,e=out.find(z=>(FMAP.get(z[0])?.n||z[0])===c);if(e)e[1]=Math.max(e[1],g);else out.push([n,g])};
 dish.forEach(h=>flat(FREC.get(h[1]).r).forEach(([n,g])=>put(n,g)));
 const ing=H.filter(h=>!FREC.has(h[1])),big1=ing.map(h=>FMAP.get(h[1])).sort((a,b)=>b.s-a.s)[0];
 ing.forEach(h=>{const o=FMAP.get(h[1]);put(h[1],!dish.length&&(ing.length===1||o===big1)?o.s:o.c)});
 let R=out.filter(([n])=>!no.some(x=>{const o=FMAP.get(n)?.n||n;return n.includes(x)||o.includes(x)||x.includes(o)}));
 if(gf)R=R.map(([n,g])=>FMAP.get(n)?.g.includes('w')?[g>=100?'gluten free pasta':'gluten free bread',g]:[n,g]);if(lf)R=R.map(([n,g])=>FMAP.get(n)?.v[2]>1?['lactose free milk',g]:[n,g]);
 const z=big?1.5:half?.6:1;R=R.map(([n,g])=>[n,Math.max(1,Math.round(g*z))]);
 const left=r.replace(/~/g,' ').split(' ').filter(w=>w.length>2&&!/^(with|and|the|some|of|on|in|large|big|small|little|half|fresh|raw|cooked|grilled|fried|baked|steamed|roast|roasted|homemade|leftover|free|gluten|dairy|lactose|vegan|bowl|plate|cup|piece|slice|slices|serve|double|extra|mini|for|hot|cold|iced|plain|organic|bit)$/.test(w));
 return{k,r:R,own:false,hit:H.length>0,miss:left}}
/* the totals for one logged food: grams of each FODMAP, share of the limit, and where it came from */
function fodRead(s){const k=fNorm(s);if(FC.has(k))return FC.get(k);const p=fodParse(s),v=[0,0,0,0,0,0],load=[0,0,0,0,0,0],est=[0,0,0,0,0,0],by=[];let g='';p.r.forEach(([n,w])=>{const o=ingOf(n);if(!o)return;const a=o.v.map(x=>x*w/100);a.forEach((x,i)=>{v[i]+=x;load[i]+=x/limOf(o,i);if(o.q==='e')est[i]+=x});g+=o.g;by.push({n,w,a,q:o.q,o})});
 const o={...p,v,est,by,g:[...new Set(g)].join(''),load};if(FC.size>600)FC.clear();FC.set(k,o);return o}
const lvl=x=>x<.15?0:x<=1?1:x<3?2:3,LVN=['None','Low','Moderate','High'];
const doseOf=s=>{const r=fodRead(s);return[...r.load,...['a','c','f','s'].map(c=>r.g.includes(c)?1:0)]};
/* rough fat, grams per 100 g as eaten, for foods with a meaningful amount. From public food composition tables */
const FAT={avocado:15,egg:10,chicken:7,beef:13,fish:7,bacon:30,sausage:23,'firm tofu':8,'silken tofu':4,bread:3,'wholemeal bread':3,wrap:7,flour:6,oats:7,muesli:12,crackers:12,biscuit:20,croissant:22,milk:3.5,'evaporated milk':8,yoghurt:3.5,'greek yoghurt':5,custard:4,'ice cream':11,cream:35,'cream cheese':30,ricotta:10,cheese:32,butter:80,'soy milk':3,'coconut milk':18,chocolate:30,'dark chocolate':32,'protein bar':12,'muesli bar':15,hummus:18,falafel:14,cashew:48,pistachio:46,almonds:50,hazelnut:52,peanut:50,walnut:62,pesto:40,'hot chips':14,'corn chips':25,edamame:5,soybeans:5,'soy mince':3,'curry paste':12};
const OILY=/\b(oil|olive oil|sesame oil|mayo|mayonnaise|aioli)\b/;
const fatOf=s=>fodRead(s).by.reduce((a,b)=>a+(OILY.test(b.n)?90:FAT[b.o.n]||0)*b.w/100,0);

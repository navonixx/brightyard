import type { AssetId } from "@/data/site/assets";

export type CourseId = "starters" | "fire" | "burgers" | "sides" | "desserts" | "drinks";
export type Diet = "v" | "gf";

export type Course = { id: CourseId; label: string; note: string };

export type MenuItem = {
  name: string;
  course: CourseId;
  price: number;
  description: string;
  diets: Diet[];
};

export const COURSES: Course[] = [
  { id: "starters", label: "Starters", note: "Small plates while the grill settles." },
  { id: "fire", label: "From the fire", note: "Cooked over white oak and applewood, rested, salted at the pass." },
  { id: "burgers", label: "Burgers", note: "Chuck and brisket, ground each morning. Served with fries." },
  { id: "sides", label: "Sides", note: "For the middle of the table." },
  { id: "desserts", label: "Desserts", note: "The embers do the last of the work." },
  { id: "drinks", label: "Drinks", note: "Poured to stand up to smoke." },
];

export const DIETS: { id: Diet; label: string; short: string }[] = [
  { id: "v", label: "Vegetarian", short: "V" },
  { id: "gf", label: "Gluten-free", short: "GF" },
];

export const MENU: MenuItem[] = [
  // Starters
  { name: "Ember-roasted beets", course: "starters", price: 13, description: "Whipped goat's cheese, burnt honey, toasted walnuts.", diets: ["v", "gf"] },
  { name: "Charred corn ribs", course: "starters", price: 11, description: "Lime butter, smoked chilli salt, cotija.", diets: ["v", "gf"] },
  { name: "Smoked chicken wings", course: "starters", price: 14, description: "Oak-smoked, then grilled. Bourbon glaze, pickled celery.", diets: ["gf"] },
  { name: "Grill-blistered shishitos", course: "starters", price: 10, description: "Sea salt, lemon, sesame.", diets: ["v", "gf"] },
  { name: "Skillet cornbread", course: "starters", price: 9, description: "Baked in cast iron, hot honey butter.", diets: ["v"] },
  { name: "Brisket burnt ends", course: "starters", price: 15, description: "Twelve-hour brisket, house barbecue sauce, bread-and-butter pickles.", diets: ["gf"] },

  // From the fire
  { name: "Oak-grilled ribeye", course: "fire", price: 46, description: "14 oz, bone marrow butter, grilled lemon.", diets: ["gf"] },
  { name: "Half chicken under a brick", course: "fire", price: 28, description: "Charred lemon, garlic jus, flat-leaf parsley.", diets: ["gf"] },
  { name: "Cedar-plank salmon", course: "fire", price: 31, description: "Maple and mustard glaze, fennel slaw.", diets: ["gf"] },
  { name: "Pork chop, apple & sage", course: "fire", price: 32, description: "Thick-cut, brined overnight, applewood finish.", diets: ["gf"] },
  { name: "Coal-roasted cauliflower", course: "fire", price: 22, description: "Whole head, romesco, smoked almonds, herbs.", diets: ["v", "gf"] },
  { name: "Grilled portobello steak", course: "fire", price: 21, description: "Chimichurri, crisp shallots, garlic toast.", diets: ["v"] },

  // Burgers
  { name: "The Ember", course: "burgers", price: 19, description: "Double patty, aged cheddar, charred onions, house sauce, seeded brioche.", diets: [] },
  { name: "Oak & Smoke", course: "burgers", price: 21, description: "Smoked bacon, gouda, barbecue onions, pickles.", diets: [] },
  { name: "The Classic", course: "burgers", price: 16, description: "Single patty, American cheese, lettuce, tomato, mustard.", diets: [] },
  { name: "Hot Honey Chicken", course: "burgers", price: 18, description: "Grilled thigh, hot honey, slaw, dill pickles.", diets: [] },
  { name: "Garden Fire", course: "burgers", price: 17, description: "Grilled black bean and beet patty, avocado, chipotle mayo.", diets: ["v"] },
  { name: "The Naked Ember", course: "burgers", price: 19, description: "Our double patty in a charred lettuce wrap, cheddar, house sauce.", diets: ["gf"] },

  // Sides
  { name: "Beef-fat fries", course: "sides", price: 7, description: "Hand-cut, rosemary salt.", diets: ["gf"] },
  { name: "Skin-on fries", course: "sides", price: 6, description: "Cooked in sunflower oil, sea salt.", diets: ["v", "gf"] },
  { name: "Grilled broccolini", course: "sides", price: 8, description: "Chilli, garlic, lemon.", diets: ["v", "gf"] },
  { name: "Three-cheese mac", course: "sides", price: 9, description: "Cheddar, gruyère, parmesan crumb.", diets: ["v"] },
  { name: "Charred little gem", course: "sides", price: 8, description: "Buttermilk dressing, chives, breadcrumbs.", diets: ["v"] },
  { name: "Ember-baked potato", course: "sides", price: 7, description: "Cultured butter, chives, flaky salt.", diets: ["v", "gf"] },

  // Desserts
  { name: "Campfire s'mores pot", course: "desserts", price: 10, description: "Dark chocolate, torched marshmallow, graham crumb.", diets: ["v"] },
  { name: "Grilled peach & cream", course: "desserts", price: 9, description: "Brown sugar, vanilla mascarpone, pecans.", diets: ["v", "gf"] },
  { name: "Burnt Basque cheesecake", course: "desserts", price: 10, description: "Baked dark in the wood oven. Cherry compote.", diets: ["v", "gf"] },
  { name: "Bourbon pecan pie", course: "desserts", price: 9, description: "Served warm, whipped cream.", diets: ["v"] },
  { name: "Smoked vanilla ice cream", course: "desserts", price: 7, description: "Two scoops, salted caramel.", diets: ["v", "gf"] },

  // Drinks
  { name: "Smoked old fashioned", course: "drinks", price: 14, description: "Bourbon, demerara, bitters, oak smoke.", diets: ["v", "gf"] },
  { name: "Charred lemon margarita", course: "drinks", price: 13, description: "Tequila, grilled lemon, agave, smoked salt.", diets: ["v", "gf"] },
  { name: "Ember negroni", course: "drinks", price: 13, description: "Gin, vermouth, bitter orange, burnt peel.", diets: ["v", "gf"] },
  { name: "House amber ale", course: "drinks", price: 8, description: "Pint. Brewed for the grill.", diets: ["v"] },
  { name: "Red, by the glass", course: "drinks", price: 12, description: "Ask what is open tonight.", diets: ["v", "gf"] },
  { name: "Oak-smoked lemonade", course: "drinks", price: 6, description: "No alcohol. Smoked honey, mint.", diets: ["v", "gf"] },
];

export type Photo = { id: AssetId; title: string; caption: string };

export const PHOTOS: Photo[] = [
  { id: "ember-oak-03", title: "The room", caption: "Rust velvet, brass pendants and the grill in view from every table." },
  { id: "ember-oak-01", title: "The Ember", caption: "Double patty, aged cheddar and charred onions, shot by candlelight." },
  { id: "ember-oak-02", title: "The pass", caption: "Every burger is salted by hand, beside the fire, just before it leaves." },
  { id: "ember-oak-04", title: "The table", caption: "Built for long tables and second rounds." },
  { id: "ember-oak-05", title: "To go", caption: "The takeaway kit: bag, burger box, fries and house sauce." },
];

export const HOURS: { days: string; hours: string }[] = [
  { days: "Monday", hours: "Closed" },
  { days: "Tuesday – Thursday", hours: "5 pm – 10 pm" },
  { days: "Friday – Saturday", hours: "5 pm – 11 pm" },
  { days: "Sunday", hours: "4 pm – 9 pm" },
];

export const TIME_SLOTS = ["5:00 pm", "5:30 pm", "6:00 pm", "6:30 pm", "7:00 pm", "7:30 pm", "8:00 pm", "8:30 pm", "9:00 pm"];

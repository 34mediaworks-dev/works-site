import img from "./images.json";
export const SITE = { name: ".WORKS", person: "Yogeshwar R", handle: "@Framestalks.works", email: "Yogeshwarramesh34@gmail.com", phone: "+91 9686780337", tagline: "I create visual stories that connect people, places, culture and ideas.", instagram: "https://www.instagram.com/framestalks.works", bookingUrl: "https://calendly.com/works34" };
export type ImgKey = keyof typeof img;
export const image = (k: ImgKey) => ({ src: `/images/${k}.webp`, width: img[k][0], height: img[k][1] });

export const projects = [
  { slug: "akshayakalpa-vision", title: "The Akshayakalpa Vision", client: "Akshayakalpa Organic", cover: "project-akshayakalpa" as ImgKey, alt: "Title card for The Akshayakalpa Vision showing a cow and calf in a green field",
    tags: ["Documentary storytelling", "Organic agriculture", "Sustainable dairy"], role: "Cinematography, filming, editing & documentary production",
    summary: "A documentary look at the farmer-centred approach behind Akshayakalpa Organic's milk and dairy products.",
    body: ["Akshayakalpa Organic is an Indian organic food and dairy enterprise focused on producing organic milk and dairy products through a farmer-centred approach to agriculture. It works with farmers to promote organic farming practices and build more sustainable farming systems.", "The project focuses on the people, practices and processes that contribute to the organisation's vision, offering an inside look at the relationship between farming, food and sustainability."] },
  { slug: "power-of-biogas", title: "The Power of Biogas — Episode 3", client: "Documentary series", cover: "project-biogas" as ImgKey, alt: "Title card for The Power of Biogas, Episode 3, with a cow's face against a cloudy sky",
    tags: ["Documentary storytelling", "Sustainability"], role: "Filmmaking",
    summary: "Episode 3 of a documentary series on biogas.",
    body: ["Episode 3 of The Power of Biogas, a documentary series. (Add the full project description in the admin or in src/content/site.ts.)"] },
  { slug: "wooden-legacy-of-kumta", title: "The Wooden Legacy of Kumta", client: "Independent project", cover: "project-kumta" as ImgKey, alt: "Title card for The Wooden Legacy of Kumta showing a craftsman seated in his workshop",
    tags: ["Documentary", "Craft", "Culture"], role: "Filmmaking",
    summary: "A film about a craftsman and the wooden heritage of Kumta.",
    body: ["(Add the full project description in src/content/site.ts.)"] },
  { slug: "decathlon-jayanagar", title: "Decathlon Jayanagar", client: "Decathlon Jayanagar", cover: "decathlon-trek" as ImgKey, alt: "Still from a Decathlon Jayanagar monsoon trek reel showing a hiker with a rucksack",
    tags: ["Brand content", "Sports", "Community"], role: "Filming, cinematography, editing & content production",
    summary: "Short-form content capturing sport, outdoor experiences and community engagement.",
    body: ["Visual content connected to sport, outdoor experiences and community engagement. Through visual storytelling, the aim is to capture the energy of real experiences and present them in a way that connects with audiences while reflecting the spirit of the activities being documented."] },
];
export const services = [
  { slug: "documentary-filmmaking", title: "Documentary filmmaking", text: "Story-led films about people, practices and places — from organic farming to traditional craft." },
  { slug: "commercial-brand-content", title: "Commercial & brand content", text: "Short-form and campaign content for brands and communities, built around real experiences." },
  { slug: "photography", title: "Photography", text: "Original photography with a documentary eye for place, culture and character." },
  { slug: "editing-post-production", title: "Video editing & post-production", text: "Editing, colour and finishing that keeps the story clear and the craft strong." },
  { slug: "digital-creative", title: "Digital creative services", text: "Websites and digital content that give a business a cohesive, recognisable presence." },
];
export const numbers = [["08+", "Clients"], ["60+", "Projects"], ["10+", "Films & videos"], ["06", "Years of creative experience"]];

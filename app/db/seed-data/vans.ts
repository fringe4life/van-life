import { parsePhotoKeyOrThrow } from "~/dal/guards/photo-key";
import { parseVanIdOrThrow } from "~/dal/guards/van-id";
import type { VanInsert } from "~/db/client.server";
import { VanType } from "~/db/enums";
import { getSlug } from "~/utils/get-slug";
import { getRecentDate } from "../seed-fns";

/** Length must stay > MAX_ACTIVE_SEED_RENTS in seed-fns.ts or seed rent assignment can hang. */
const catalog = [
  {
    createdAt: getRecentDate(2),
    description:
      "The Modest Explorer is a van designed to get you out of the house and into nature. This beauty is equipped with solar panels, a composting toilet, a water tank and kitchenette. The idea is that you can pack up your home and escape for a weekend or even longer!",
    id: parseVanIdOrThrow("01a29b28-5846-7674-9a44-fb46fca4bb52"),
    name: "Modest Explorer",
    price: 60,
    type: VanType.SIMPLE,
  },
  {
    createdAt: getRecentDate(2),
    description:
      "Beach Bum is a van inspired by surfers and travelers. It was created to be a portable home away from home, but with some cool features in it you won't find in an ordinary camper.",
    id: parseVanIdOrThrow("01a29b28-5846-7675-8133-82afde00f1c6"),
    name: "Beach Bum",
    price: 80,
    type: VanType.RUGGED,
  },
  {
    createdAt: getRecentDate(2),
    description:
      "Reliable Red is a van that was made for travelling. The inside is comfortable and cozy, with plenty of space to stretch out in. There's a small kitchen, so you can cook if you need to. You'll feel like home as soon as you step out of it.",
    id: parseVanIdOrThrow("01a29b28-5846-7676-8348-f08070cb6359"),
    name: "Reliable Red",
    price: 100,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2017, 4, 4),
    description:
      "Dreamfinder is the perfect van to travel in and experience. With a ceiling height of 2.1m, you can stand up in this van and there is great head room. The floor is a beautiful glass-reinforced plastic (GRP) which is easy to clean and very hard wearing. A large rear window and large side windows make it really light inside and keep it well ventilated.",
    id: parseVanIdOrThrow("01a29b28-5846-7677-9e1a-d7c77c05047a"),
    name: "Dreamfinder",
    price: 65,
    type: VanType.SIMPLE,
  },
  {
    createdAt: new Date(2016, 10, 12),
    description:
      "The Cruiser is a van for those who love to travel in comfort and LUXURY. With its many windows, spacious interior and ample storage space, the Cruiser offers a beautiful view wherever you go.",
    id: parseVanIdOrThrow("01a29b28-5846-7678-aefd-7eb6e7508a8f"),
    name: "The Cruiser",
    price: 120,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2017, 11, 29),
    description:
      "With this van, you can take your travel life to the Mountain wonder is perfect for longer trips with its size and clean modern exterior. Rent it today and enjoy the outdoors.",
    id: parseVanIdOrThrow("01a29b28-5846-7679-a8dd-0d217acf684e"),
    name: "Mountain Wonder",
    price: 75,
    type: VanType.SIMPLE,
  },
  {
    createdAt: new Date(2019, 2, 2),
    description:
      "A silver van gleams with a shiny, pale grey sheen, reflecting light with a metallic luster. Its surface resembles polished silver, exuding a sleek and modern appearance. The color evokes a sense of elegance and sophistication, often associated with professionalism and reliability. The van's design is both functional and aesthetically pleasing, making it a common choice for businesses and individuals alike.",
    id: parseVanIdOrThrow("01a29b28-5846-767a-82ed-314dbfce2ab1"),
    name: "Silver Wonder",
    price: 100,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2019, 5, 26),
    description:
      "This is the van for you if you want a nostalgic trip down memory lane or are looking for a really cheap van.",
    id: parseVanIdOrThrow("01a29b28-5846-767b-815f-c69c77d42eba"),
    name: "Yellow Beginner",
    price: 30,
    type: VanType.RUGGED,
  },
  {
    createdAt: new Date(2019, 3, 20),
    description:
      "With this van, you can take your travel life to the next level. The Grey Wonder is a sustainable vehicle that's perfect for people who are looking for a stylish, eco-friendly mode of transport that can go anywhere.",
    id: parseVanIdOrThrow("01a29b28-5846-767c-b0c2-d2d300c09e8f"),
    name: "Grey Wonder",
    price: 70,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2018, 1, 16),
    description:
      "With this van, you can travel with a smaller footprint and simply expand it at your destination for a larger experience. This helps to save money on gas while enabling you to enjoy your vacation. Book today! ",
    id: parseVanIdOrThrow("01a29b28-5846-767d-90e3-6be5b4d24925"),
    name: "Shapeshifter Explorer",
    price: 60,
    type: VanType.SIMPLE,
  },
  {
    createdAt: new Date(2017, 11, 12),
    description:
      "With this van, you can take your travel life to a new level. The Shapeshifter lite is a smaller vehicle that's perfect for people who are looking for a cheaper gas bill and a sense of adventure.",
    id: parseVanIdOrThrow("01a29b28-5846-767e-b060-cad8a12a699a"),
    name: "Shapeshifter lite",
    price: 50,
    type: VanType.SIMPLE,
  },
  {
    createdAt: new Date(2015, 1, 12),
    description:
      "The Red Wonder is for travellers from simpler times or people looking for a trip down memory lane who also want a cost effective, stylish van to explore the great outdoors with.",
    id: parseVanIdOrThrow("01a29b28-5846-767f-87c0-076c69cfee95"),
    name: "Red Wonder",
    price: 30,
    type: VanType.RUGGED,
  },
  {
    createdAt: new Date(2016, 11, 23),
    description:
      "This is an exotic looking van for someone who has been on the road with ordinary vans and wants to try something new or simply is a bit eccentric. Explore the outdoors today with the Tank Van.",
    id: parseVanIdOrThrow("01a29b28-5846-7680-b4dc-773884b18207"),
    name: "Tank Van",
    price: 70,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2019, 9, 2),
    description:
      "With this van, there is a built in bed for those looking for a more luxurious Van and yet still want an adventure. With a olive green exterior and a nice natural interior it looks good inside and out!",
    id: parseVanIdOrThrow("01a29b28-5846-7681-96c8-1ed9ef7956e3"),
    name: "Luxury Van",
    price: 100,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2015, 3, 16),
    description:
      "With this van, you can take your travel life to the next level. The Peach Wonder is a sustainable vehicle that's perfect for people who are looking for a stylish, eco-friendly mode of transport that can go anywhere.",
    id: parseVanIdOrThrow("01a29b28-5846-7682-a5d8-62acb9ee572b"),
    name: "Peach Wonder",
    price: 70,
    type: VanType.RUGGED,
  },
  {
    createdAt: new Date(2016, 8, 29),
    description:
      "With this van, you can be sure that the adventure will be center stage as this van has all the modcons to enable you to enjoy the sights and sounds and focus on what matters while on your trip.",
    id: parseVanIdOrThrow("01a29b28-5846-7683-bd40-2a6bde49088e"),
    name: "Modern Wonder",
    price: 70,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2019, 9, 12),
    description:
      "This may be one of the most luxurious vans on offer today. It is polished and modern and provides an amazing experience for adventurers who want to do it in a Van that offers modern conveniences on the go.",
    id: parseVanIdOrThrow("01a29b28-5846-7684-b193-f1278d6fa133"),
    name: "Maui Wonder",
    price: 100,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2020, 3, 15),
    description:
      "Perfect for digital nomads and remote workers, the Nomad's Haven features a built-in workspace with ergonomic seating, reliable WiFi, and plenty of power outlets. The interior is designed for productivity while maintaining the freedom of the open road.",
    id: parseVanIdOrThrow("01a29b28-5846-7685-8d6a-040c949ef779"),
    name: "Nomad's Haven",
    price: 85,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2019, 7, 8),
    description:
      "Built for nature enthusiasts, the Forest Guardian comes equipped with all-terrain capabilities, a rooftop tent, and specialized storage for camping gear. Its earthy green exterior blends seamlessly with natural surroundings.",
    id: parseVanIdOrThrow("01a29b28-5846-7686-b197-374ccd026a6b"),
    name: "Forest Guardian",
    price: 55,
    type: VanType.RUGGED,
  },
  {
    createdAt: new Date(2020, 1, 22),
    description:
      "The Urban Escape is designed for city dwellers who want to break free on weekends. Compact yet comfortable, it features smart storage solutions and a pop-top roof for extra headroom when parked.",
    id: parseVanIdOrThrow("01a29b28-5846-7687-b642-8393747ca60a"),
    name: "Urban Escape",
    price: 45,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2018, 6, 10),
    description:
      "Inspired by beach culture, the Coastal Cruiser features a bright blue exterior, surfboard storage, and an outdoor shower. The interior is designed to handle sandy feet and salty air with easy-clean surfaces.",
    id: parseVanIdOrThrow("01a29b28-5846-7688-898c-b1d0a5084e43"),
    name: "Coastal Cruiser",
    price: 90,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2019, 11, 3),
    description:
      "Built for extreme conditions, the Desert Wanderer features enhanced cooling systems, solar panels, and extra water storage. Its tan exterior reflects heat while the interior stays cool and comfortable.",
    id: parseVanIdOrThrow("01a29b28-5846-7689-9dda-afd885fdbff8"),
    name: "Desert Wanderer",
    price: 75,
    type: VanType.RUGGED,
  },
  {
    createdAt: new Date(2020, 8, 14),
    description:
      "Designed for mountain enthusiasts, the Alpine Adventure features four-wheel drive, heated floors, and specialized storage for ski and snowboard equipment. The interior is insulated for cold weather camping.",
    id: parseVanIdOrThrow("01a29b28-5846-768a-82ff-55ad2ff047ac"),
    name: "Alpine Adventure",
    price: 110,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2017, 9, 18),
    description:
      "A lovingly restored classic van with modern amenities hidden behind its vintage exterior. Features include a retro-inspired interior with contemporary comforts, perfect for those who appreciate both style and functionality.",
    id: parseVanIdOrThrow("01a29b28-5846-768b-813a-980834c236d0"),
    name: "Retro Rambler",
    price: 40,
    type: VanType.SIMPLE,
  },
  {
    createdAt: new Date(2021, 2, 28),
    description:
      "Built for the modern digital lifestyle, the Tech Nomad features integrated smart home technology, voice-controlled lighting, and a built-in projector for movie nights under the stars. Perfect for tech-savvy travelers.",
    id: parseVanIdOrThrow("01a29b28-5846-768c-bf13-a7e3b633c274"),
    name: "Tech Nomad",
    price: 95,
    type: VanType.LUXURY,
  },
  {
    createdAt: new Date(2020, 5, 12),
    description:
      "Spacious and family-friendly, the Family Explorer features bunk beds, a full kitchen, and plenty of storage for everyone's gear. The interior is designed with safety and comfort in mind for family adventures.",
    id: parseVanIdOrThrow("01a29b28-5846-768d-975c-80b84580fb24"),
    name: "Family Explorer",
    price: 80,
    type: VanType.SIMPLE,
  },
];

const listings = catalog.map((listing) => {
  const slug = getSlug(listing.name.replaceAll("'", ""));
  const shots =
    slug === "modest-explorer" || slug === "luxury-van"
      ? ["cover", "rear", "interior"]
      : ["cover"];
  const photos = shots.map((shot) => ({
    filename: `${slug}-${shot}.avif`,
    key: parsePhotoKeyOrThrow(`vans/${listing.id}/${shot}.avif`),
  }));
  return { ...listing, photos, slug };
});

export const seedPhotos = listings.flatMap(({ photos }) => photos);

export const vans = listings.map(({ photos, ...listing }) => ({
  ...listing,
  photoKeys: photos.map(({ key }) => key),
})) satisfies Omit<VanInsert, "hostId" | "isRented">[];

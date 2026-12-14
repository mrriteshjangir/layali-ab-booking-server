import "dotenv/config";
import "reflect-metadata";
import { db } from "@src/v1/config/db";
import { Amenity } from "@src/v1/entities/Amenity";

/**
 * Seeds the database with a predefined set of amenities.
 * Utilizes TypeORM repositories for database interactions.
 */
const amenitiesData = [
	{ name: "WiFi", category: "Essentials", icon: "wifi" },
	{ name: "Kitchen", category: "Essentials", icon: "kitchen" },
	{ name: "Washer", category: "Essentials", icon: "washer" },
	{ name: "Dryer", category: "Essentials", icon: "dryer" },
	{ name: "Air conditioning", category: "Heating and cooling", icon: "ac" },
	{ name: "Heating", category: "Heating and cooling", icon: "heating" },
	{ name: "Pool", category: "Outdoor", icon: "pool" },
	{ name: "Hot tub", category: "Outdoor", icon: "hot_tub" },
	{ name: "Patio or balcony", category: "Outdoor", icon: "patio" },
	{ name: "BBQ grill", category: "Outdoor", icon: "bbq" },
	{ name: "Breakfast", category: "Services", icon: "breakfast" },
	{ name: "Cleaning available during stay", category: "Services", icon: "cleaning" },
	{ name: "Free parking on premises", category: "Parking and facilities", icon: "parking" },
	{ name: "Gym", category: "Parking and facilities", icon: "gym" },
];

/**
 * Seeds the database with a predefined set of amenities.
 * Utilizes TypeORM repositories for database interactions.
 */
const seed = async () => {
	try {
		console.log("Initializing database connection...");
		await db.initialize();
		console.log("Database connected.");

		const amenityRepo = db.getRepository(Amenity);

		console.log("Seeding amenities...");
		for (const data of amenitiesData) {
			let amenity = await amenityRepo.findOne({ where: { name: data.name } });
			if (!amenity) {
				amenity = new Amenity();
				amenity.name = data.name;
				amenity.category = data.category;
				amenity.icon = data.icon;
				await amenityRepo.save(amenity);
				console.log(`Created amenity: ${data.name}`);
			} else {
				console.log(`Amenity already exists: ${data.name}`);
			}
		}

		console.log("Seeding complete.");
		process.exit(0);
	} catch (error) {
		console.error("Error seeding amenities:", error);
		process.exit(1);
	}
};

seed();

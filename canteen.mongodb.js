/*
 * MT2 Lab Examination Set B - Part B: MongoDB queries.
 * Run with: mongosh "mongodb://127.0.0.1:27017" canteen.mongodb.js
 * Run the setup insertMany() block only once on a fresh canteenDB.
 * Then Q5 through Q9 execute in the question paper's required order.
 */

db = db.getSiblingDB("canteenDB");

// Initial setup supplied in the question paper (run once).
db.dishes.insertMany([
  { id: 1, name: "Veg Burger", cuisine: "Western", category: "Snacks", price: 90, quantityAvailable: 20 },
  { id: 2, name: "Paneer Wrap", cuisine: "Indian", category: "Snacks", price: 120, quantityAvailable: 0 },
  { id: 3, name: "Masala Dosa", cuisine: "South Indian", category: "Breakfast", price: 80, quantityAvailable: 15 },
  { id: 4, name: "Idli Sambar", cuisine: "South Indian", category: "Breakfast", price: 60, quantityAvailable: 10 },
  { id: 5, name: "Cold Coffee", cuisine: "Cafe", category: "Beverages", price: 70, quantityAvailable: 25 },
  { id: 6, name: "Chole Bhature", cuisine: "Indian", category: "Main Course", price: 110, quantityAvailable: 0 }
]);

// Q5: Insert Veg Sandwich, then display every Snacks dish.
print("\nQ5 - Insert new Snacks dish and display Snacks:");
db.dishes.insertOne({
  id: 7, name: "Veg Sandwich", cuisine: "Western", category: "Snacks", price: 65, quantityAvailable: 30
});
printjson(db.dishes.find({ category: "Snacks" }).toArray());

// Q6: Display only name and price for dishes priced from 70 to 110 inclusive.
print("\nQ6 - Dishes priced between 70 and 110:");
printjson(db.dishes.find(
  { price: { $gte: 70, $lte: 110 } },
  { _id: 0, name: 1, price: 1 }
).toArray());

// Q7: Available Breakfast and Beverages, sorted from low to high price.
print("\nQ7 - Available Breakfast and Beverages sorted by price:");
printjson(db.dishes.find({
  category: { $in: ["Breakfast", "Beverages"] },
  quantityAvailable: { $gt: 0 }
}).sort({ price: 1 }).toArray());

// Q8: Increase all Snacks prices by 10; add chef-special to dish 3 without duplicates.
print("\nQ8 - Increase Snacks prices:");
printjson(db.dishes.updateMany({ category: "Snacks" }, { $inc: { price: 10 } }));
print("Q8 - Add chef-special tag to dish id 3:");
printjson(db.dishes.updateOne({ id: 3 }, { $addToSet: { tags: "chef-special" } }));

// Q9: All four end-of-day operations in ONE ordered bulkWrite() call.
print("\nQ9 - Run end-of-day bulkWrite:");
const bulkResult = db.dishes.bulkWrite([
  {
    insertOne: {
      document: {
        id: 8, name: "Lemonade", cuisine: "Beverages", category: "Beverages",
        price: 45, quantityAvailable: 12
      }
    }
  },
  { updateOne: { filter: { id: 5 }, update: { $inc: { quantityAvailable: -5 } } } },
  { updateOne: { filter: { id: 15 }, update: { $set: { price: 99 } }, upsert: true } },
  { deleteMany: { filter: { quantityAvailable: 0 } } }
], { ordered: true });
printjson(bulkResult);

print("\nFinal dish collection after Q9:");
printjson(db.dishes.find().sort({ id: 1 }).toArray());

import express from "express";

const app = express();
const PORT = 5000;
const CANTEEN_NAME = "Campus Canteen";
const SERVING_HOURS = "8:00 AM – 8:00 PM";

// Q4: Log every incoming request.
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});
app.use(express.json({ limit: "1mb" }));

// Part A stores records in an in-memory array (no database).
let dishes = [
  { id: 1, name: "Veg Burger", cuisine: "Western", category: "Snacks", price: 90, quantityAvailable: 20 },
  { id: 2, name: "Paneer Wrap", cuisine: "Indian", category: "Snacks", price: 120, quantityAvailable: 0 },
  { id: 3, name: "Masala Dosa", cuisine: "South Indian", category: "Breakfast", price: 80, quantityAvailable: 15 }
];

const REQUIRED_FIELDS = ["id", "name", "cuisine", "category", "price", "quantityAvailable"];
const TEXT_FIELDS = ["name", "cuisine", "category"];
const NUMERIC_FIELDS = ["price", "quantityAvailable"];

function validateDish(data, partial = false) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Request body must be a JSON object.";
  }
  if (!partial) {
    for (const field of REQUIRED_FIELDS) {
      if (data[field] === undefined || data[field] === null || data[field] === "") {
        return `Field '${field}' is required.`;
      }
    }
    if (!Number.isFinite(Number(data.id)) || Number(data.id) <= 0) {
      return "Dish id must be a positive number.";
    }
  } else if (![...TEXT_FIELDS, ...NUMERIC_FIELDS].some(field => data[field] !== undefined)) {
    return "Provide at least one field to update.";
  }
  for (const field of TEXT_FIELDS) {
    if (data[field] !== undefined && (typeof data[field] !== "string" || !data[field].trim())) {
      return `${field} must be a non-empty string.`;
    }
  }
  if (data.price !== undefined && (!Number.isFinite(Number(data.price)) || Number(data.price) <= 0)) {
    return "Price must be a positive number.";
  }
  if (data.quantityAvailable !== undefined &&
      (!Number.isInteger(Number(data.quantityAvailable)) || Number(data.quantityAvailable) < 0)) {
    return "quantityAvailable must be a non-negative whole number.";
  }
  return null;
}

function normalizeDish(data) {
  return {
    id: Number(data.id),
    name: data.name.trim(),
    cuisine: data.cuisine.trim(),
    category: data.category.trim(),
    price: Number(data.price),
    quantityAvailable: Number(data.quantityAvailable)
  };
}

// Q1: HTML welcome page.
app.get("/", (req, res) => {
  res.status(200).type("html").send(`<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${CANTEEN_NAME}</title><style>body{font-family:Arial,sans-serif;margin:0;padding:40px 18px;background:#f3f6fb;color:#202938}main{max-width:760px;margin:30px auto;padding:30px;background:white;border-radius:12px}h1{color:#175b45}a{color:#1769aa;margin-right:16px}</style></head>
<body><main><h1>Welcome to ${CANTEEN_NAME}!</h1><p>Fresh food, simple ordering and a menu for everyone.</p>
<p><a href="/timings">View serving hours</a><a href="/dishes">View dishes (JSON)</a></p></main></body></html>`);
});

// Q1: Timings page with the canteen name and serving hours.
app.get("/timings", (req, res) => {
  res.status(200).type("html").send(`<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Canteen Timings</title><style>body{font-family:Arial,sans-serif;margin:0;padding:40px 18px;background:#f3f6fb;color:#202938}main{max-width:600px;margin:30px auto;padding:30px;background:white;border-radius:12px}h1{color:#175b45}</style></head>
<body><main><h1>${CANTEEN_NAME}</h1><h2>Serving Hours</h2><p>${SERVING_HOURS}</p><a href="/">Back to home</a></main></body></html>`);
});

// Q2: Get all dishes, optionally filtered by category.
app.get("/dishes", (req, res) => {
  if (req.query.category === undefined) return res.status(200).json(dishes);
  const result = dishes.filter(dish =>
    dish.category.toLowerCase() === String(req.query.category).trim().toLowerCase()
  );
  return res.status(200).json(result);
});

// Q2: Get a dish using the route parameter.
app.get("/dishes/:id", (req, res) => {
  const dish = dishes.find(item => String(item.id) === req.params.id);
  if (!dish) return res.status(404).json({ message: "Dish not found." });
  return res.status(200).json(dish);
});

// Q3: Add a dish.
app.post("/dishes", (req, res) => {
  const error = validateDish(req.body);
  if (error) return res.status(400).json({ message: error });
  const newDish = normalizeDish(req.body);
  if (dishes.some(dish => dish.id === newDish.id)) {
    return res.status(409).json({ message: "A dish with this id already exists." });
  }
  dishes.push(newDish);
  return res.status(201).json({ message: "Dish added successfully", dish: newDish });
});

// Q3: Update dish fields without changing its ID.
app.put("/dishes/:id", (req, res) => {
  const index = dishes.findIndex(item => String(item.id) === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Dish not found." });
  const error = validateDish(req.body, true);
  if (error) return res.status(400).json({ message: error });

  const updated = { ...dishes[index] };
  for (const field of [...TEXT_FIELDS, ...NUMERIC_FIELDS]) {
    if (req.body[field] !== undefined) {
      updated[field] = TEXT_FIELDS.includes(field) ? req.body[field].trim() : Number(req.body[field]);
    }
  }
  // The ID is always retained from the existing record.
  dishes[index] = updated;
  return res.status(200).json({ message: "Dish updated successfully", dish: updated });
});

// Q3: Delete a dish.
app.delete("/dishes/:id", (req, res) => {
  const index = dishes.findIndex(item => String(item.id) === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Dish not found." });
  const [deleted] = dishes.splice(index, 1);
  return res.status(200).json({ message: "Dish deleted successfully", dish: deleted });
});

// Q4: Unknown URLs return JSON 404.
app.use((req, res) => res.status(404).json({ message: "Route not found." }));

// Q4: Invalid JSON returns 400; all other errors return 500.
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ message: "Invalid JSON in request body." });
  }
  console.error("Server error:", error);
  return res.status(500).json({ message: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});

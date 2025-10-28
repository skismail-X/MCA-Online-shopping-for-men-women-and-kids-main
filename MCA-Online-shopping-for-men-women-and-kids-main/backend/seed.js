import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import userModel from "./models/userModel.js";
import productModel from "./models/productModel.js";
import orderModel from "./models/orderModel.js";
import connectDB from "./config/mongodb.js";

dotenv.config();

const NUM_RECORDS = 30;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomString(length) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let str = "";
  for (let i = 0; i < length; i++) {
    str += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return str;
}

async function seedUsers() {
  const users = [];
  for (let i = 0; i < NUM_RECORDS; i++) {
    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash("password" + i, salt);
    users.push({
      name: `User${i}`,
      email: `user${i}@example.com`,
      password,
      cartData: {},
    });
  }
  await userModel.deleteMany({});
  await userModel.insertMany(users);
  console.log("Seeded users");
}

async function seedProducts() {
  const categories = ["Men", "Women", "Kids"];
  const types = ["Topwear", "Bottomwear", "Winterwear"];
  const subCategories = types; // For filter support, use type as subCategory
  const products = [];
  let count = 0;
  // Ensure at least 10 products for each filter combination
  for (let cat of categories) {
    for (let type of types) {
      for (let i = 0; i < 10; i++) {
        products.push({
          name: `${cat} ${type} Product${i}`,
          description: `Description for ${cat} ${type} product ${i}`,
          price: randomInt(100, 999),
          image: [
            `https://picsum.photos/seed/${cat}${type}${i}/200/300`,
            `https://picsum.photos/seed/${cat}${type}${i+100}/200/300`
          ],
          category: cat,
          subCategory: type,
          sizes: ["S", "M", "L", "XL"].slice(0, randomInt(1, 4)),
          bestseller: Math.random() > 0.5,
          date: Date.now() - randomInt(0, 1000000000),
        });
        count++;
      }
    }
  }
  await productModel.deleteMany({});
  await productModel.insertMany(products);
  console.log(`Seeded ${count} products`);
}

async function seedOrders() {
  const users = await userModel.find({});
  const products = await productModel.find({});
  const orders = [];
  for (let i = 0; i < NUM_RECORDS; i++) {
    const user = users[randomInt(0, users.length - 1)];
    const numItems = randomInt(1, 5);
    const items = [];
    for (let j = 0; j < numItems; j++) {
      const product = products[randomInt(0, products.length - 1)];
      items.push({
        productId: product._id,
        quantity: randomInt(1, 3),
      });
    }
    orders.push({
      userId: user._id,
      items,
      address: {
        street: randomString(10),
        city: randomString(6),
        zip: randomInt(10000, 99999),
      },
      amount: randomInt(20, 1000),
      status: "Order Placed",
      paymentMethod: ["COD", "Card", "UPI"][randomInt(0,2)],
      payment: Math.random() > 0.5,
      date: Date.now() - randomInt(0, 1000000000),
    });
  }
  await orderModel.deleteMany({});
  await orderModel.insertMany(orders);
  console.log("Seeded orders");
}

async function main() {
  await connectDB();
  await seedUsers();
  await seedProducts();
  await seedOrders();
  mongoose.connection.close();
  console.log("Seeding complete");
}

main().catch(err => {
  console.error(err);
  mongoose.connection.close();
});

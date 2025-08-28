import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleMongoHealth } from './routes/mongo-health';
import { createOrder, getOrdersAll, getOrdersMine, updateOrderStatus, deleteOrder } from './routes/orders';
import { createProduct as createProductRoute, getAllProducts as getAllProductsRoute, getProductById as getProductByIdRoute, updateProduct as updateProductRoute, deleteProduct as deleteProductRoute } from './routes/products';
import {
  sendOrderConfirmation,
  sendOrderStatusUpdate,
  sendWelcomeEmail,
  sendSignInNotification,
  sendOrderCancellation,
  sendPasswordReset,
  testEmail
} from "./routes/email";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  app.get('/api/db/health', handleMongoHealth);

  // Orders API (Mongo-backed)
  app.post('/api/orders', createOrder);
  app.get('/api/orders', getOrdersAll);
  app.get('/api/orders/mine', getOrdersMine);
  app.patch('/api/orders/:id/status', updateOrderStatus);
  app.delete('/api/orders/:id', deleteOrder);

  // Products API (Mongo-backed)
  app.post('/api/products', createProductRoute);
  app.get('/api/products', getAllProductsRoute);
  app.get('/api/products/:id', getProductByIdRoute);
  app.patch('/api/products/:id', updateProductRoute);
  app.delete('/api/products/:id', deleteProductRoute);

  // Email API routes
  app.post("/api/email/order-confirmation", sendOrderConfirmation);
  app.post("/api/email/order-status-update", sendOrderStatusUpdate);
  app.post("/api/email/welcome", sendWelcomeEmail);
  app.post("/api/email/signin-notification", sendSignInNotification);
  app.post("/api/email/order-cancellation", sendOrderCancellation);
  app.post("/api/email/password-reset", sendPasswordReset);
  app.post("/api/email/test", testEmail);

  return app;
}

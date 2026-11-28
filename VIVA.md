# Viva Preparation: Kartly E-Commerce Platform

## 30-second project explanation
"My project is a full-stack e-commerce platform called Kartly. Customers can browse, search, filter and sort products, add them to a cart, check out with Cash on Delivery or a simulated online payment, and track their orders. Administrators get a protected dashboard to manage products, categories, customers and orders and to view sales charts. The frontend is React with Bootstrap, the backend is a Node.js and Express REST API, and data is stored in MongoDB. Authentication uses JWT with bcrypt-hashed passwords and role-based access. I also added an optional MySQL module that mirrors orders into relational tables for SQL analytics."

## Technologies and their purpose
| Technology | Purpose |
|---|---|
| HTML5 / CSS3 / JavaScript | Structure, styling and logic of the web app |
| Bootstrap 5 | Responsive grid, forms, tables, utilities (with a custom design system on top) |
| React 18 + Vite | Component-based UI, fast dev server and production build |
| React Router | Client-side routing and protected routes |
| Context API | Global state: auth, cart, wishlist, theme, toasts |
| Axios | HTTP calls to the API, adds the JWT automatically |
| Recharts | Admin dashboard charts |
| Node.js + Express | REST API server |
| express-validator | Server-side input validation |
| Mongoose + MongoDB | Schemas and primary database |
| MySQL (mysql2) | Optional relational reporting and analytics |
| JWT (jsonwebtoken) | Stateless authentication |
| bcryptjs | Password hashing |
| Multer | Product image uploads |
| Helmet, CORS | Security headers and cross-origin control |
| dotenv | Environment-based configuration |

## 10 viva questions and answers
1. **Why MongoDB as the primary database?** Products have flexible attributes (specifications differ per product) and orders embed their line items as one document, which fits a document model and keeps reads fast. Mongoose adds schemas and validation on top.
2. **Why also MySQL?** Reporting questions such as revenue per month or top products are naturally relational (JOIN, GROUP BY, SUM). The optional module copies orders into `orders` and `order_items` tables so SQL can answer them. If MySQL is off, the app still works on MongoDB alone.
3. **How does JWT authentication work here?** On login the server verifies the password and signs a token containing the user id. The frontend stores it and Axios sends it as `Authorization: Bearer <token>`. The `protect` middleware verifies the signature and expiry and loads the user. No session is stored on the server.
4. **How are passwords protected?** They are hashed with bcrypt (salted, 10 rounds) in a Mongoose pre-save hook. Plain passwords are never stored, and the password field is excluded from queries by default.
5. **How do you stop normal users from using admin features?** Two layers: on the backend, `protect` then `admin` middleware return 403 unless `role === 'admin'`; on the frontend, `ProtectedRoute adminOnly` redirects non-admins. The backend check is the real security, the frontend check is for user experience.
6. **How do you prevent price tampering at checkout?** The client sends only product ids and quantities. The server loads current prices from the database and computes subtotal, shipping and total itself.
7. **How is stock kept correct?** When an order is placed, stock is reduced with an atomic `updateOne` that only succeeds if enough stock remains; if any line fails the earlier ones are rolled back. Cancelling an order restores the stock.
8. **How does the cart persist after refresh?** The cart lives in React Context and is saved to `localStorage`. It is rebuilt from there on load. Checkout requires login.
9. **How is the payment handled?** It is a simulation: Cash on Delivery stays "Pending" until delivery, and the Demo Online option is marked "Paid" after a short fake delay. No card data is collected and no real payment gateway is used. A real gateway such as Razorpay or Stripe would replace this step.
10. **How would you deploy it?** Build the React app (`npm run build`), host the Express API on Render or Railway with a MongoDB Atlas URI and a strong `JWT_SECRET` in environment variables, and either serve `frontend/dist` from Express or host it on Vercel/Netlify with `VITE_API_URL` pointing to the API.

## Likely follow-ups
* *REST vs GraphQL?* REST: simple resource endpoints, fits this app. 
* *What is middleware?* A function that runs between request and response (auth, validation, error handling).
* *What is CORS?* Browser rule restricting cross-origin requests; the API allows only the configured `CLIENT_URL`. In development the Vite proxy avoids it.
* *Limitations and future work:* real payment gateway, email notifications, refresh tokens, rate limiting, automated tests, search with MongoDB text indexes or Elasticsearch.

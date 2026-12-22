# E-commerce backend (MVC: models, controllers, routes; the React app is the view)

## Run locally
    cp .env.example .env     # set MONGO_URI and JWT_SECRET
    npm install
    npm start                # http://localhost:5000, adds 8 sample products on first run

## Deploy to Render
New web service from this repo. Build command: `npm install`. Start command: `npm start`.
Environment variables: `MONGO_URI` (MongoDB Atlas connection string) and `JWT_SECRET` (long random text).

## REST API
    POST  /api/auth/register  {name,email,password}
    POST  /api/auth/login     {email,password}
    GET   /api/products?q=
    GET   /api/cart                      (token)
    POST  /api/cart {productId,qty}      (token; qty -1 removes one)
    POST  /api/orders                    (token; turns the cart into an order)
    GET   /api/orders                    (token)
    PATCH /api/orders/:id/cancel         (token; restores stock)

Send the token as `Authorization: Bearer <token>`.

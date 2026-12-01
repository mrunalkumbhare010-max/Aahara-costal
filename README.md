# Ahara Coastal — working MVP

A mobile-friendly grocery storefront with a Node.js API, searchable product catalogue, category filters, cart quantities, ₹299 free-delivery threshold, demo checkout, and persisted orders.

## Run it
1. Install Node.js 18 or newer.
2. Unzip this folder.
3. In this folder run: `npm start`
4. Open `http://localhost:3000` on your computer or phone on the same Wi-Fi using your computer's local IP and port 3000.

No third-party packages are required. The first run creates `data.json` with sample products and an empty order list.

## Admin order list
Open `http://localhost:3000/api/admin/orders` to view received demo orders as JSON. This endpoint is intentionally a development-only convenience and is NOT secured.

## Before real public launch
This is an MVP, not yet a production commerce system. Add authenticated customer/admin accounts, secure admin APIs, payment gateway (e.g. Razorpay), inventory and stock control, delivery partner assignment and tracking, OTP verification, notifications, tax/invoice rules, privacy/terms, backups, HTTPS, hosting, monitoring, and security review. Replace sample product listings and confirm supplier/organic certifications. Never accept real payments or customer personal data on this demo deployment.


## Four launch zones
Checkout accepts only Whitefield, Sarjapur Road, Marathahalli, and HSR Layout.

## Prototype portals
- `/admin.html` — order list and status updates.
- `/delivery.html` — active order list and delivery status updates.
Both portals are development demos only. They have no authentication or role-based access and must not be exposed publicly as-is.

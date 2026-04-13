# 🚀 Deploy Cine Vibe on Railway (Free)

Total time: ~30 minutes

---

## Before You Start

1. Create a free account at https://railway.app (sign up with GitHub)
2. Push this project to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   # Create a new repo on github.com, then:
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

---

## Step 1 — Create a New Railway Project

1. Go to https://railway.app/dashboard
2. Click **New Project**
3. Choose **Empty Project**
4. Name it `cine-vibe`

---

## Step 2 — Add the 3 Infrastructure Plugins

Inside your Railway project, click **+ New** three times:

### MongoDB
- Click **+ New → Database → MongoDB**
- Wait for it to provision (30 seconds)
- Click on it → go to **Variables** tab → copy the value of `MONGO_URL`

### Redis
- Click **+ New → Database → Redis**
- Click on it → **Variables** → copy `REDIS_URL`

### RabbitMQ
- Click **+ New → Database → RabbitMQ**
- Click on it → **Variables** → copy `AMQP_URL`

---

## Step 3 — Deploy All 8 Services

For each service below, do this:
1. Click **+ New → GitHub Repo**
2. Select your repo
3. Set the **Root Directory** to the path shown
4. Paste the environment variables shown
5. Click **Deploy**

---

### Service 1: Auth Service
**Root Directory:** `services/auth-service`

**Variables:**
```
PORT=4001
MONGO_URI=<paste your MONGO_URL here>/ticket_auth
JWT_SECRET=cineVibe2026_jwtS3cr3t_xK9mPqR7
ADMIN_REGISTRATION_KEY=adminCineVibe_9x2024!
```

After deploying → copy the public URL Railway gives you (e.g. `https://auth-service-xxxx.railway.app`)

---

### Service 2: Movie Service
**Root Directory:** `services/movie-service`

**Variables:**
```
PORT=4002
MONGO_URI=<paste your MONGO_URL here>/ticket_movie
JWT_SECRET=cineVibe2026_jwtS3cr3t_xK9mPqR7
```

Copy its public URL.

---

### Service 3: Event Service
**Root Directory:** `services/event-service`

**Variables:**
```
PORT=4006
MONGO_URI=<paste your MONGO_URL here>/ticket_event
JWT_SECRET=cineVibe2026_jwtS3cr3t_xK9mPqR7
```

Copy its public URL.

---

### Service 4: Booking Service
**Root Directory:** `services/booking-service`

**Variables:**
```
PORT=4003
MONGO_URI=<paste your MONGO_URL here>/ticket_booking
JWT_SECRET=cineVibe2026_jwtS3cr3t_xK9mPqR7
RABBITMQ_URL=<paste your AMQP_URL here>
REDIS_URL=<paste your REDIS_URL here>
SEAT_LOCK_TTL_SECONDS=300
PAYMENT_MAX_RETRIES=3
```

Copy its public URL.

---

### Service 5: Payment Service
**Root Directory:** `services/payment-service`

**Variables:**
```
PORT=4004
RABBITMQ_URL=<paste your AMQP_URL here>
PAYMENT_MAX_RETRIES=3
PAYMENT_RETRY_DELAY_MS=5000
```

Copy its public URL.

---

### Service 6: Notification Service
**Root Directory:** `services/notification-service`

**Variables:**
```
PORT=4005
RABBITMQ_URL=<paste your AMQP_URL here>
```

Copy its public URL.

---

### Service 7: Gateway
**Root Directory:** `gateway`

**Variables** (replace each URL with the actual Railway URL from the services above):
```
PORT=4000
JWT_SECRET=cineVibe2026_jwtS3cr3t_xK9mPqR7
AUTH_SERVICE_URL=https://YOUR_AUTH_SERVICE_URL.railway.app
MOVIE_SERVICE_URL=https://YOUR_MOVIE_SERVICE_URL.railway.app
BOOKING_SERVICE_URL=https://YOUR_BOOKING_SERVICE_URL.railway.app
PAYMENT_SERVICE_URL=https://YOUR_PAYMENT_SERVICE_URL.railway.app
NOTIFICATION_SERVICE_URL=https://YOUR_NOTIFICATION_SERVICE_URL.railway.app
EVENT_SERVICE_URL=https://YOUR_EVENT_SERVICE_URL.railway.app
```

Copy its public URL — this is your API URL.

---

### Service 8: Client (Frontend)
**Root Directory:** `client`

**Variables** (replace with your actual gateway URL):
```
VITE_API_BASE_URL=https://YOUR_GATEWAY_URL.railway.app
```

Copy its public URL — **this is the URL you open in your browser.**

---

## Step 4 — Seed the Data

Once all services are running, go to your Railway dashboard:

1. Click on **movie-service**
2. Click the **Shell** tab (or use Railway CLI)
3. Run: `node seed.js`

4. Click on **event-service**
5. Run: `node seed.js`

**Using Railway CLI (easier):**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Seed movies
railway run --service movie-service node seed.js

# Seed events
railway run --service event-service node seed.js
```

---

## Step 5 — Open the App

Open the **client** service public URL in your browser.

- Register as a user to browse and book
- To register as admin, use the Admin Registration Key: `adminCineVibe_9x2024!`

---

## Troubleshooting

**Services won't start:**
- Check the **Logs** tab on Railway for each service
- Make sure all environment variables are set correctly

**Frontend shows blank page:**
- Check that `VITE_API_BASE_URL` in the client service points to your gateway URL
- Make sure the gateway is running

**Bookings don't work:**
- Check that `RABBITMQ_URL` and `REDIS_URL` are set correctly in the booking service
- Check the booking service logs

**"upstream service unavailable" errors:**
- One of the backend services is down — check its logs on Railway

---

## Local Development (unchanged)

```bash
docker compose up --build
docker exec -it movie-service node seed.js
docker exec -it event-service node seed.js
```

Open http://localhost:5173

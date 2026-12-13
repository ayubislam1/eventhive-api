# EventHive API

Backend for an event and ticket booking platform. Organizers can create events, and users can book tickets for those events and cancel them later.

Live link: https://eventhive-api-omega-taupe.vercel.app

Interview video: https://drive.google.com/your-video-link

## Features

- Signup and login with JWT
- Two roles: attendee and organizer
- Organizers can create, update and delete their own events
- Anyone can see all events and search by title or description
- Book tickets for an event, available seats update automatically
- See my bookings and cancel a booking

## Technologies

- Node.js
- TypeScript
- Express 5
- PostgreSQL (pg)
- bcrypt
- jsonwebtoken
- Zod

## How to run locally

1. Clone the repo

```
git clone https://github.com/yourusername/eventhive-api.git
cd eventhive-api
```

2. Install packages

```
npm install
```

3. Create a `.env` file in the root folder

```
PORT=4000
DATABASE_URL=your_postgres_url
JWT_SECRET=your_secret
JWT_EXPIRES_IN=7d
```

4. Start the server

```
npm run dev
```

Tables are created automatically when the server starts.

For production use `npm run build` and then `npm start`.

## API Endpoints

Base URL: `/api/v1`

For protected routes send the token in the header: `Authorization: Bearer <token>`. Sending only the token without `Bearer` also works.

### Auth

- `POST /auth/signup` - Public
- `POST /auth/login` - Public

Signup body (`role` is optional, default is `attendee`):

```json
{
  "name": "Ayub Islam",
  "email": "ayub123@gmail.com",
  "password": "123456",
  "role": "organizer"
}
```

Login body:

```json
{
  "email": "ayub123@gmail.com",
  "password": "123456"
}
```

Login returns a token and the user info.

### Events

- `POST /events` - Organizer only
- `GET /events` - Public
- `GET /events?search=javascript` - Public
- `GET /events/:id` - Public
- `PATCH /events/:id` - Only the organizer who created the event
- `DELETE /events/:id` - Only the organizer who created the event

Create event body:

```json
{
  "title": "Event",
  "description": "management",
  "category": "mehedi night",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 150,
  "price": 500
}
```

Update event: send only the fields you want to change.

```json
{
  "title": "JavaScript Bootcamp",
  "total_seats": 60
}
```

- If `total_seats` is changed, available seats are calculated again from the sold tickets. It can't be less than the tickets already sold.
- An event that has confirmed bookings can't be deleted.

### Bookings

- `POST /bookings` - Logged in user
- `GET /bookings` - Logged in user
- `PATCH /bookings/:id/cancel` - Only the user who made the booking

Book tickets body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

- Organizer can't book tickets for their own event
- Can't book or cancel if the event date has already passed
- `total_price` = `tickets_booked` x event price

## Response format

Success:

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

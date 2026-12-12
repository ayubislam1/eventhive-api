import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import { withTransaction } from "../../utils/transaction";
import { CreateBookingPayload } from "./booking.interface";

const hasStarted = (date: Date) => new Date(date).getTime() <= Date.now();

const createBookingIntoDB = async (
  payload: CreateBookingPayload,
  userId: number,
) => {
  return withTransaction(async (client) => {
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [payload.event_id],
    );
    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.organizer_id === userId) {
      throw new AppError(
        403,
        "Organizers cannot book tickets for their own events",
      );
    }
    if (hasStarted(event.date)) {
      throw new AppError(
        400,
        "Cannot book tickets for an event that has already passed",
      );
    }
    if (event.available_seats < payload.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    await client.query(
      `UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2`,
      [payload.tickets_booked, payload.event_id],
    );
    const result = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price) VALUES ($1, $2, $3, $4::numeric * $3::int) RETURNING *`,
      [payload.event_id, userId, payload.tickets_booked, event.price],
    );
    return result.rows[0];
  });
};

const getMyBookingsFromDB = async (userId: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at, e.id AS event_id, e.title AS event_title, e.date AS event_date, e.location AS event_location FROM bookings b JOIN events e ON e.id = b.event_id WHERE b.attendee_id = $1 ORDER BY b.created_at DESC, b.id DESC`,
    [userId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBookingInDB = async (id: string, userId: number) => {
  return withTransaction(async (client) => {
    const bookingResult = await client.query(
      `SELECT b.*, e.date AS event_date FROM bookings b JOIN events e ON e.id = b.event_id WHERE b.id = $1 FOR UPDATE OF b`,
      [id],
    );
    const booking = bookingResult.rows[0];
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }
    if (booking.attendee_id !== userId) {
      throw new AppError(403, "You can only cancel your own bookings");
    }
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }
    if (hasStarted(booking.event_date)) {
      throw new AppError(
        400,
        "Cannot cancel a booking after the event has started",
      );
    }

    const result = await client.query(
      `UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id],
    );
    await client.query(
      `UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );
    return result.rows[0];
  });
};

export const bookingService = {
  createBookingIntoDB,
  getMyBookingsFromDB,
  cancelBookingInDB,
};

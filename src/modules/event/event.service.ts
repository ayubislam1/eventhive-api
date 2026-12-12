import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import { withTransaction } from "../../utils/transaction";
import { CreateEventPayload, UpdateEventPayload } from "./event.interface";

const updatableFields = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

const createEventIntoDB = async (
  payload: CreateEventPayload,
  organizerId: number,
) => {
  const result = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8) RETURNING *`,
    [
      payload.title,
      payload.description,
      payload.category,
      payload.date,
      payload.location,
      payload.total_seats,
      payload.price,
      organizerId,
    ],
  );
  return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
  if (search) {
    const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
    const result = await pool.query(
      `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC, id DESC`,
      [pattern],
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events ORDER BY created_at DESC, id DESC`,
  );
  return result.rows;
};

const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(
    `SELECT e.*, u.name AS organizer_name, u.email AS organizer_email FROM events e JOIN users u ON u.id = e.organizer_id WHERE e.id = $1`,
    [id],
  );
  if (result.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const { organizer_name, organizer_email, created_at, updated_at, ...event } =
    result.rows[0];
  return {
    ...event,
    organizer: {
      id: event.organizer_id,
      name: organizer_name,
      email: organizer_email,
    },
    created_at,
    updated_at,
  };
};

const updateEventInDB = async (
  id: string,
  payload: UpdateEventPayload,
  userId: number,
) => {
  return withTransaction(async (client) => {
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );
    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.organizer_id !== userId) {
      throw new AppError(403, "You can only update your own events");
    }

    const setClauses: string[] = [];
    const values: unknown[] = [];
    for (const field of updatableFields) {
      if (payload[field] !== undefined) {
        values.push(payload[field]);
        setClauses.push(`${field} = $${values.length}`);
      }
    }

    if (payload.total_seats !== undefined) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
        [id],
      );
      const availableSeats = payload.total_seats - soldResult.rows[0].sold;
      if (availableSeats < 0) {
        throw new AppError(
          400,
          "Total seats cannot be less than the tickets already sold",
        );
      }
      values.push(availableSeats);
      setClauses.push(`available_seats = $${values.length}`);
    }

    values.push(id);
    const result = await client.query(
      `UPDATE events SET ${setClauses.join(", ")}, updated_at = NOW() WHERE id = $${values.length} RETURNING *`,
      values,
    );
    return result.rows[0];
  });
};

const deleteEventFromDB = async (id: string, userId: number) => {
  await withTransaction(async (client) => {
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );
    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.organizer_id !== userId) {
      throw new AppError(403, "You can only delete your own events");
    }

    const bookingResult = await client.query(
      `SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
      [id],
    );
    if (bookingResult.rows.length > 0) {
      throw new AppError(
        400,
        "Cannot delete an event that has confirmed bookings",
      );
    }

    await client.query(`DELETE FROM events WHERE id = $1`, [id]);
  });
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventInDB,
  deleteEventFromDB,
};

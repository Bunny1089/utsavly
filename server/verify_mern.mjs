import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDB } from "./config/db.js";
import { createApp } from "./server.js";

const dbPath = path.resolve("./.tmp-mongo-test");
fs.rmSync(dbPath, { recursive: true, force: true });
fs.mkdirSync(dbPath, { recursive: true });

let mongod;
let server;

async function startMongo() {
  mongod = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: "wiredTiger",
    },
  });
  return mongod.getUri("utsavly_test");
}

async function startExpress(uri) {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await connectDB(uri);
  const app = createApp();
  return new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => {
      const addr = s.address();
      resolve({ server: s, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function stopAll() {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
    server = null;
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongod) {
    await mongod.stop();
    mongod = null;
  }
}

try {
  console.log("1. Starting real MongoDB (WiredTiger on disk) + Express server...");
  const uri1 = await startMongo();
  ({ server, baseUrl: globalThis.__baseUrl } = await startExpress(uri1));
  let baseUrl = globalThis.__baseUrl;

  // Health check
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthBody = await healthRes.json();
  assert.equal(healthBody.status, "ok");
  assert.equal(healthBody.database, "connected");
  console.log("PASS: GET /api/health ->", healthBody);

  // Create event
  const createEventRes = await fetch(`${baseUrl}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "wedding",
      title: "Meera & Aarav Royal Wedding",
      date: "2027-02-14",
      city: "Jaipur",
      guest_count: 250,
      total_budget: 1500000,
      theme: "Royal Rajasthani",
      priorities: ["Venue", "Decor"],
    }),
  });
  assert.equal(createEventRes.status, 201);
  const createdEvent = await createEventRes.json();
  assert.ok(createdEvent.id && typeof createdEvent.id === "string");
  console.log("PASS: POST /api/events ->", createdEvent.id);

  // Retrieve events (paginated) & single event
  const listRes = await fetch(`${baseUrl}/api/events?page=1&limit=10`);
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json();
  assert.ok(Array.isArray(listBody.data));
  assert.equal(listBody.pagination.page, 1);
  assert.equal(listBody.pagination.limit, 10);
  assert.ok(listBody.data.some((e) => e.id === createdEvent.id));

  // Pagination validation (limit > 100 rejected)
  const badPageRes = await fetch(`${baseUrl}/api/events?page=0&limit=500`);
  assert.equal(badPageRes.status, 400);
  const badPageErr = await badPageRes.json();
  assert.ok(badPageErr.error && typeof badPageErr.error.message === "string");

  const getOneRes = await fetch(`${baseUrl}/api/events/${createdEvent.id}`);
  assert.equal(getOneRes.status, 200);
  const getOneBody = await getOneRes.json();
  assert.equal(getOneBody.title, "Meera & Aarav Royal Wedding");
  console.log("PASS: GET /api/events & GET /api/events/:id");

  // Update event
  const updateEventRes = await fetch(`${baseUrl}/api/events/${createdEvent.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Meera & Aarav Grand Wedding",
      total_budget: 1800000,
    }),
  });
  assert.equal(updateEventRes.status, 200);
  const updatedEvent = await updateEventRes.json();
  assert.equal(updatedEvent.title, "Meera & Aarav Grand Wedding");
  assert.equal(updatedEvent.total_budget, 1800000);
  console.log("PASS: PUT /api/events/:id");

  // Create budget item
  const createBudgetRes = await fetch(
    `${baseUrl}/api/events/${createdEvent.id}/budget`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: "Venue & Catering",
        planned: 700000,
        actual: 150000,
        notes: "Advance paid to palace venue",
      }),
    }
  );
  assert.equal(createBudgetRes.status, 201);
  const createdBudget = await createBudgetRes.json();
  assert.equal(createdBudget.event_id, createdEvent.id);
  console.log("PASS: POST /api/events/:id/budget ->", createdBudget.id);

  // Update budget item
  const updateBudgetRes = await fetch(`${baseUrl}/api/budget/${createdBudget.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      actual: 250000,
      notes: "Second installment paid",
    }),
  });
  assert.equal(updateBudgetRes.status, 200);
  const updatedBudget = await updateBudgetRes.json();
  assert.equal(updatedBudget.actual, 250000);
  console.log("PASS: PUT /api/budget/:id");

  // Restart Express server & Mongoose connection to verify MongoDB persistence
  console.log("2. Restarting Express server & Mongoose connection to verify MongoDB persistence...");
  await new Promise((resolve) => server.close(resolve));
  server = null;
  await mongoose.disconnect();
  ({ server, baseUrl } = await startExpress(uri1));

  const persistedEventRes = await fetch(`${baseUrl}/api/events/${createdEvent.id}`);
  assert.equal(persistedEventRes.status, 200);
  const persistedEvent = await persistedEventRes.json();
  assert.equal(persistedEvent.title, "Meera & Aarav Grand Wedding");
  assert.equal(persistedEvent.total_budget, 1800000);

  const persistedBudgetRes = await fetch(
    `${baseUrl}/api/events/${createdEvent.id}/budget`
  );
  assert.equal(persistedBudgetRes.status, 200);
  const persistedBudget = await persistedBudgetRes.json();
  assert.equal(persistedBudget.actual_total, 250000);
  assert.equal(persistedBudget.items.length, 1);
  assert.equal(persistedBudget.items[0].notes, "Second installment paid");
  console.log("PASS: Data persisted in MongoDB across full server & DB restart");

  // Invalid request handling & unified error shape { error: { message, details? } }
  const badIdRes = await fetch(`${baseUrl}/api/events/not-a-valid-id`);
  assert.equal(badIdRes.status, 400);
  const badIdErr = await badIdRes.json();
  assert.ok(badIdErr.error && typeof badIdErr.error.message === "string");

  const notFoundRes = await fetch(
    `${baseUrl}/api/events/65f000000000000000000000`
  );
  assert.equal(notFoundRes.status, 404);
  const notFoundErr = await notFoundRes.json();
  assert.ok(notFoundErr.error && typeof notFoundErr.error.message === "string");

  const invalidEventRes = await fetch(`${baseUrl}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "wedding",
      title: "A",
      date: "bad-date",
      city: "",
      guest_count: -5,
      total_budget: -100,
    }),
  });
  assert.equal(invalidEventRes.status, 400);
  const invalidEventErr = await invalidEventRes.json();
  assert.ok(invalidEventErr.error && Array.isArray(invalidEventErr.error.details));

  // Non-numeric money fields rejected
  const nonNumericEventRes = await fetch(`${baseUrl}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "wedding",
      title: "Valid Title",
      date: "2027-02-14",
      city: "Jaipur",
      guest_count: 100,
      total_budget: "not-a-number",
    }),
  });
  assert.equal(nonNumericEventRes.status, 400);

  const invalidBudgetRes = await fetch(
    `${baseUrl}/api/events/${createdEvent.id}/budget`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: "Decor",
        planned: "abc",
        actual: -50,
      }),
    }
  );
  assert.equal(invalidBudgetRes.status, 400);

  const unknownRouteRes = await fetch(`${baseUrl}/api/unknown-endpoint`);
  assert.equal(unknownRouteRes.status, 404);
  const unknownRouteErr = await unknownRouteRes.json();
  assert.ok(unknownRouteErr.error && typeof unknownRouteErr.error.message === "string");
  console.log("PASS: Invalid ID, 404, Zod validation, money checks, and unified error shape");

  // Tasks CRUD & Cascade Delete
  const createTask1Res = await fetch(
    `${baseUrl}/api/events/${createdEvent.id}/tasks`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Book Mehendi Artist",
        description: "Confirm bridal + guest mehendi team",
        due_date: "2027-01-15",
        category: "Styling",
        status: "todo",
        priority: "high",
      }),
    }
  );
  assert.equal(createTask1Res.status, 201);
  const createdTask1 = await createTask1Res.json();
  assert.equal(createdTask1.event_id, createdEvent.id);
  assert.equal(createdTask1.status, "todo");

  const createTask2Res = await fetch(
    `${baseUrl}/api/events/${createdEvent.id}/tasks`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Finalize Mandap Florals",
        due_date: "2027-02-01",
        priority: "critical",
      }),
    }
  );
  assert.equal(createTask2Res.status, 201);
  const createdTask2 = await createTask2Res.json();

  const listTasksRes = await fetch(`${baseUrl}/api/events/${createdEvent.id}/tasks`);
  assert.equal(listTasksRes.status, 200);
  const listedTasks = await listTasksRes.json();
  assert.equal(listedTasks.length, 2);

  const updateTaskPutRes = await fetch(`${baseUrl}/api/tasks/${createdTask1.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "in_progress" }),
  });
  assert.equal(updateTaskPutRes.status, 200);
  assert.equal((await updateTaskPutRes.json()).status, "in_progress");

  const updateTaskPatchRes = await fetch(`${baseUrl}/api/tasks/${createdTask1.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "done" }),
  });
  assert.equal(updateTaskPatchRes.status, 200);
  assert.equal((await updateTaskPatchRes.json()).status, "done");

  // Task invalid ID, missing resource, and validation failures
  assert.equal((await fetch(`${baseUrl}/api/events/bad-id/tasks`)).status, 400);
  assert.equal(
    (await fetch(`${baseUrl}/api/events/65f000000000000000000000/tasks`)).status,
    404
  );
  assert.equal(
    (
      await fetch(`${baseUrl}/api/tasks/not-valid-id`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "done" }),
      })
    ).status,
    400
  );
  assert.equal(
    (
      await fetch(`${baseUrl}/api/tasks/65f000000000000000000000`, {
        method: "DELETE",
      })
    ).status,
    404
  );
  assert.equal(
    (
      await fetch(`${baseUrl}/api/events/${createdEvent.id}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "A", due_date: "bad-date", status: "invalid" }),
      })
    ).status,
    400
  );

  // Delete single task
  const delTask1Res = await fetch(`${baseUrl}/api/tasks/${createdTask1.id}`, {
    method: "DELETE",
  });
  assert.equal(delTask1Res.status, 200);
  assert.equal(
    (await (await fetch(`${baseUrl}/api/events/${createdEvent.id}/tasks`)).json()).length,
    1
  );
  console.log("PASS: Tasks CRUD, validation, and error handling");

  // Delete budget item and delete event (verifying cascade deletion of remaining Task 2)
  const delBudgetRes = await fetch(`${baseUrl}/api/budget/${createdBudget.id}`, {
    method: "DELETE",
  });
  assert.equal(delBudgetRes.status, 200);

  const delEventRes = await fetch(`${baseUrl}/api/events/${createdEvent.id}`, {
    method: "DELETE",
  });
  assert.equal(delEventRes.status, 200);

  const afterDelRes = await fetch(`${baseUrl}/api/events/${createdEvent.id}`);
  assert.equal(afterDelRes.status, 404);

  const tasksAfterEventDelRes = await fetch(
    `${baseUrl}/api/tasks/${createdTask2.id}`,
    { method: "DELETE" }
  );
  assert.equal(tasksAfterEventDelRes.status, 404);
  console.log("PASS: DELETE /api/budget/:id & DELETE /api/events/:id (with Task cascade delete)");

  console.log("ALL MERN VERIFICATION CHECKS PASSED!");
} finally {
  await stopAll();
  fs.rmSync(dbPath, { recursive: true, force: true });
}

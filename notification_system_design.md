# Stage 1

## What the system needs to do

The notification system basically needs to let students see their notifications, mark them as read, and also get new ones in real time without refreshing the page.

Core actions I identified:
1. Get all notifications for a student
2. Mark one notification as read
3. Mark all as read
4. Subscribe for live/real-time notifications

## API Design

### Get Notifications
- `GET /api/v1/notifications`
- needs auth token in header
- optional query params: `status` (read/unread/all), `page`, `limit`

Response would look like:
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "type": "Placement",
        "message": "some message",
        "isRead": false,
        "createdAt": "2026-04-22T17:51:30Z"
      }
    ],
    "pagination": { "page": 1, "total": 50 }
  }
}
```

### Mark as Read
- `PATCH /api/v1/notifications/{id}/read`
- returns success true

### Mark All Read
- `PATCH /api/v1/notifications/read-all`

## Real-time

For live notifications I would use SSE (Server-Sent Events) since notifications only go from server to client. No need for full WebSocket unless we want two-way communication later. Endpoint would be something like `GET /api/v1/notifications/stream`.

---

# Stage 2

## Which Database

I would go with PostgreSQL because:
- the data has a fixed structure (type, message, student id, read status) so relational makes sense
- ACID properties are important when updating read status - we dont want inconsistency
- also supports JSONB if we need to store extra data later

## Schema

```sql
CREATE TYPE notification_type AS ENUM ('Event', 'Result', 'Placement');

CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id INT REFERENCES students(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_student_read_created ON notifications(student_id, is_read, created_at DESC);
```

## What happens when data grows to millions of rows

The table will get very big and queries will become slow. Some things I thought of:

1. **Table Partitioning** - partition by month using `created_at`. Old data stays in old partitions and queries for recent notifications wont touch them
2. **Archiving** - automatically delete or archive notifications older than 6 months since nobody looks at those
3. **Redis Cache** - cache the unread count and recent notifications so we dont hit the DB on every page load

Query for unread notifications:
```sql
SELECT id, type, message, created_at 
FROM notifications 
WHERE student_id = 123 AND is_read = false 
ORDER BY created_at DESC 
LIMIT 20;
```

---

# Stage 3

## Analyzing the Query

Given query:
`SELECT * FROM notifications WHERE studentID = 1042 AND isRead = false ORDER BY createdAt ASC;`

**Is it correct?** Kind of. It gets all unread notifications for a student. But `ORDER BY createdAt ASC` shows oldest first which is a bit weird for a notification inbox. Usually you want newest first so `DESC` would be better.

**Why is it slow with 5 million rows?** If there are no indexes, postgres has to scan the whole table every time to find rows for `studentID = 1042`. And then sorting 5 million rows without an index is also expensive.

## Should we add indexes on every column?

No that's not a good idea. Every index you add slows down writes (INSERT/UPDATE/DELETE) because postgres has to update each index. Also takes up disk space. Better to only index columns you actually use in WHERE or ORDER BY.

For this query the right index would be something like:
`(studentID, isRead, createdAt)` - this covers the filter and the sort in one go.

## Placement notifications in last 7 days

```sql
SELECT * 
FROM notifications 
WHERE type = 'Placement' 
  AND created_at >= NOW() - INTERVAL '7 days';
```

Would also add an index on `(type, created_at)` to make this faster.

---

# Stage 4

## The problem

If 50,000 students all load the page and each one hits the DB for their notifications, the database gets killed.

## Ways to fix this

### Option 1 - Redis Cache
Store recent notifications in Redis per user. When a notification is created, push it to that user's Redis list. On page load, read from Redis instead of DB.
- Fast reads
- But Redis uses RAM and cache invalidation can be tricky

### Option 2 - SSE or WebSocket push
Instead of students polling the server, the server pushes notifications to them when something new happens.
- No repeated API calls
- But managing 50k+ persistent connections needs careful planning

### Option 3 - localStorage on client
Save fetched notifications in browser storage. Only re-fetch if a lightweight ping says there's something new.
- Zero server load for repeat visits
- But data can go stale

**What I would do**: Use Redis to cache notifications for fast reads, and combine it with SSE so new notifications get pushed instantly without waiting for a page refresh.

---

# Stage 5

## Problems with the original pseudocode

```python
function notify_all(student_ids: array, message: string):
    for student_id in student_ids:
        send_email(student_id, message)
        save_to_db(student_id, message)
        push_to_app(student_id, message)
```

Issues I can see:
1. It's completely synchronous. `send_email` is a network call and can be slow. Doing this for 50,000 students one by one would take hours and block everything.
2. No error handling. If it crashes at student 20,000, the rest get nothing and we dont know who got notified and who didnt.
3. Email and DB are tightly coupled. If email fails, the DB save also doesnt happen for that student.

## Should DB write and email happen at the same time?

No they should be separate. The DB write is fast and needs to happen reliably. Email is slower and can fail and retry. Mixing them creates problems.

## Better approach - Message Queue

1. Save all notifications to DB first in one bulk insert
2. For each student push a job to a message queue (like RabbitMQ or SQS)
3. Worker processes pick up jobs and send emails/push notifications independently

```python
function notify_all(student_ids: array, message: string):
    bulk_save_to_db(student_ids, message)
    
    for student_id in student_ids:
        queue.push('email_queue', { student_id, message })
        queue.push('push_queue', { student_id, message })

function email_worker(job):
    try:
        send_email(job.student_id, job.message)
    except:
        job.retry()

function push_worker(job):
    try:
        push_to_app(job.student_id, job.message)
    except:
        job.retry()
```

This way if email fails it just retries, DB is always consistent, and the whole thing runs in parallel.

---

# Stage 6

## Priority Inbox Logic

I assigned weights to each notification type:
- Placement = 3
- Result = 2
- Event = 1

Then sorted by weight first (highest first), and if two notifications have the same weight, sorted by timestamp (newest first).

To get top 10 I just sort the array and take the first 10 elements. For a small dataset this works fine.

If the system had millions of notifications streaming in real time, a better approach would be a Min-Heap of size 10. For each new notification you compare with the minimum in the heap and replace if its more important. That way you dont sort the whole list every time, just do O(log 10) operations which is constant basically.

For the UI I used React with MUI. The frontend shows the priority inbox with color coding by type. Read/unread state is saved in localStorage so it persists between page refreshes.

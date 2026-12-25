# Umoja Community — Core Data Layer Design

## User stories
1. As a visitor, I can view and search communities so I can discover groups.
2. As a user, I can create an account profile so the platform can identify me.
3. As a user, I can view my profile by its ID.
4. As a user, I can create a community for people with shared interests.
5. As a community creator, I automatically become that community's admin.
6. As a user, I can join an existing community as a member.
7. As the platform, I prevent the same user from joining the same community twice.

## Roles
- **Admin:** the user who creates a community receives an `admin` membership.
- **Member:** a user who joins a community receives a `member` membership.
- Authentication is intentionally not implemented this week. The acting user's MongoDB ObjectId is temporarily supplied as `userId` in the request body.

## Data entities
- **User:** `_id`, `name`, unique `email`, embedded `profile` (`bio`, `location`, `avatar`), `skills[]`, timestamps. No password fields this week.
- **Community:** `_id`, `name`, `description`, `type`, unique `slug`, `createdBy`, timestamps. Text index on `name`, `description`, and `type`.
- **Membership:** `_id`, `communityId`, `userId`, `role` (`admin` or `member`), timestamps. Unique compound index on `{ communityId, userId }`.
- **Post:** planned entity with author, community, content and timestamps; not implemented in this assignment.
- **Comment:** planned entity with post, author, content and timestamps; not implemented in this assignment.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/users` | Create a user (no password) |
| GET | `/api/users/:id` | Fetch a user by ObjectId |
| GET | `/api/communities` | List communities; optional `?search=term` |
| GET | `/api/communities/:id` | Fetch a community by ObjectId |
| POST | `/api/communities` | Create community; body includes `userId`, creator becomes admin |
| POST | `/api/communities/:id/members` | Join community; body is `{ "userId": "..." }` |

## Validation and errors
- Every request body uses a DTO and the global `ValidationPipe` rejects unknown fields.
- Invalid ObjectIds in route parameters or `userId` body fields return HTTP 400.
- MongoDB duplicate-key errors (`11000`) return HTTP 409 Conflict.
- Missing users or communities return HTTP 404.

## Persistence
MongoDB connection is configured through `MONGODB_URI`. The local default database is `umoja-community`. The MongoDB unique indexes enforce email, slug and membership uniqueness.

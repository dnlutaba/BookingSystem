# Mountain Lodge API Documentation

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

To get a token, use the login endpoint.

## Endpoints

### Authentication

#### Login
- **POST** `/api/users/login`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "your-password"
  }
  ```
- **Response:**
  ```json
  {
    "token": "jwt-token",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe"
    }
  }
  ```

### Users

#### Register User
- **POST** `/api/users`
- **Body:**
  ```json
  {
    "first_name": "John",
    "last_name": "Doe",
    "email": "user@example.com",
    "password": "password123",
    "phone": "1234567890"
  }
  ```

#### Get User Profile
- **GET** `/api/users/{id}`
- **Auth:** Required
- **Note:** Users can only view their own profile unless they're admin

#### Update User
- **PUT** `/api/users/{id}`
- **Auth:** Required
- **Body:** Same as register, all fields optional
- **Note:** Users can only update their own profile unless they're admin

### Rooms

#### List Rooms
- **GET** `/api/rooms`
- **Query Parameters:**
  - `type`: Filter by room type
  - `capacity`: Filter by minimum capacity
  - `min_price`: Filter by minimum price
  - `max_price`: Filter by maximum price
  - `sort`: Sort field and direction (e.g., 'base_price ASC')

#### Get Room Details
- **GET** `/api/rooms/{id}`

#### Create Room
- **POST** `/api/rooms`
- **Auth:** Admin required
- **Body:**
  ```json
  {
    "room_type": "suite",
    "room_name": "Presidential Suite",
    "description": "Luxurious suite with mountain view",
    "base_price": 15000.00,
    "capacity": 4,
    "size_sqm": 120,
    "image_url": "path/to/image.jpg",
    "amenities": ["King Size Bed", "Jacuzzi", "Mini Bar"],
    "seasonal_prices": [
      {
        "name": "Peak Season",
        "start_date": "2024-12-15",
        "end_date": "2025-01-15",
        "multiplier": 1.5
      }
    ]
  }
  ```

### Bookings

#### List Bookings
- **GET** `/api/bookings`
- **Auth:** Required
- **Query Parameters:**
  - `status`: Filter by booking status
  - `start_date`: Filter by check-in date
  - `end_date`: Filter by check-out date
  - `user_id`: Filter by user (admin only)

#### Create Booking
- **POST** `/api/bookings`
- **Auth:** Required
- **Body:**
  ```json
  {
    "room_id": 1,
    "check_in_date": "2025-01-15",
    "check_out_date": "2025-01-20",
    "num_guests": 2,
    "special_requests": "Late check-in"
  }
  ```

#### Update Booking
- **PUT** `/api/bookings/{id}`
- **Auth:** Required
- **Body:** Same as create, all fields optional

#### Cancel Booking
- **DELETE** `/api/bookings/{id}`
- **Auth:** Required

### Contact Messages

#### Submit Contact Message
- **POST** `/api/contact`
- **Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "subject": "Inquiry",
    "message": "Message content"
  }
  ```

#### List Messages (Admin)
- **GET** `/api/contact`
- **Auth:** Admin required
- **Query Parameters:**
  - `status`: Filter by message status
  - `search`: Search in name, email, subject, message
  - `start_date`: Filter by date
  - `end_date`: Filter by date

## Error Responses

All error responses follow this format:
```json
{
  "status": "error",
  "message": "Error description"
}
```

Common HTTP status codes:
- 200: Success
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Server Error

import { users } from "../data/usersData.js";

// Shows the received value in an error message, so the client sees what it sent
const describeValue = (value) =>
  value === undefined ? "nothing" : JSON.stringify(value);

// Returns a valid positive integer id, or null when the param is not one
const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// Returns { field, message } for the first problem found, or null when valid
const validateUserBody = ({ name, age, city }) => {
  if (typeof name !== "string" || !name.trim()) {
    return {
      field: "name",
      message: `Field "name" must be a non-empty string, received ${describeValue(name)}`,
    };
  }

  if (typeof city !== "string" || !city.trim()) {
    return {
      field: "city",
      message: `Field "city" must be a non-empty string, received ${describeValue(city)}`,
    };
  }

  if (!Number.isInteger(age) || age < 0 || age > 130) {
    return {
      field: "age",
      message: `Field "age" must be an integer between 0 and 130, received ${describeValue(age)}`,
    };
  }

  return null;
};

// Answers 400 or 415 when express.json() did not parse a body, and reports it
const isJsonBodyMissing = (req, res) => {
  if (req.body !== undefined) {
    return false;
  }

  // req.is() returns null on a body-less request, so read the raw header
  const contentType = req.headers["content-type"] ?? "";

  // Right header, but nothing was sent
  if (contentType.includes("application/json")) {
    res.status(400).json({
      message: "Request body is required",
    });

    return true;
  }

  res.status(415).json({
    message: 'Content-Type must be "application/json"',
  });

  return true;
};

// Answers 400 when the id in the path is unusable, and reports it
const isIdInvalid = (id, req, res) => {
  if (id !== null) {
    return false;
  }

  res.status(400).json({
    field: "id",
    message: `Invalid id ${describeValue(req.params.id)}: expected a positive integer`,
  });

  return true;
};

// Returns all users, optionally filtered by one or more cities
// Accepts ?city=Paris, ?city=Paris&city=Caen and ?city=Paris,Caen
export const getAllUsers = (req, res) => {
  // Reads the "city" value from the query string
  const { city } = req.query;

  // No filter: return the whole collection
  if (!city) {
    return res.status(200).json(users);
  }

  // One city gives a string, several give an array: normalize to an array
  const rawCities = Array.isArray(city) ? city : [city];

  // Splits "Paris,Caen", trims spaces, lowercases, drops empty values
  const wantedCities = rawCities
    .flatMap((value) => value.split(","))
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  // Keeps only the users whose city is in the wanted list
  const filteredUsers = users.filter((user) =>
    wantedCities.includes(user.city.toLowerCase()),
  );

  res.status(200).json(filteredUsers);
};

// Returns a single user by id
export const getUserById = (req, res) => {
  const id = parseId(req.params.id);

  // An unusable id is a client mistake (400), not a missing resource (404)
  if (isIdInvalid(id, req, res)) {
    return;
  }

  const user = users.find((user) => user.id === id);

  if (!user) {
    return res.status(404).json({
      message: `No user found with id ${id}`,
    });
  }

  res.status(200).json(user);
};

// Creates a new user from the JSON body
export const createUser = (req, res) => {
  if (isJsonBodyMissing(req, res)) {
    return;
  }

  const { name, age, city } = req.body;

  const validationError = validateUserBody({ name, age, city });

  if (validationError) {
    return res.status(400).json(validationError);
  }

  // The id is generated here, like a database would
  const nextId =
    users.length > 0 ? Math.max(...users.map((user) => user.id)) + 1 : 1;

  // Stored trimmed, so no trailing space breaks a later comparison
  const newUser = {
    id: nextId,
    name: name.trim(),
    age,
    city: city.trim(),
  };

  // push mutates the array, it never reassigns the imported binding
  users.push(newUser);

  res.status(201).json(newUser);
};

// Replaces a user: PUT expects the three fields, not a partial payload
export const updateUser = (req, res) => {
  const id = parseId(req.params.id);

  if (isIdInvalid(id, req, res)) {
    return;
  }

  if (isJsonBodyMissing(req, res)) {
    return;
  }

  // Cheap check first: no need to search the array for an invalid body
  const { name, age, city } = req.body;

  const validationError = validateUserBody({ name, age, city });

  if (validationError) {
    return res.status(400).json(validationError);
  }

  const index = users.findIndex((user) => user.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: `No user found with id ${id}`,
    });
  }

  // The id comes from the URL and never changes: it identifies the resource
  const updatedUser = {
    id,
    name: name.trim(),
    age,
    city: city.trim(),
  };

  // Replacing one slot mutates the array, it never reassigns the binding
  users[index] = updatedUser;

  res.status(200).json(updatedUser);
};

// Deletes a user by id
export const deleteUser = (req, res) => {
  const id = parseId(req.params.id);

  if (isIdInvalid(id, req, res)) {
    return;
  }

  // findIndex returns the position in the array, or -1 when there is no match
  const index = users.findIndex((user) => user.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: `No user found with id ${id}`,
    });
  }

  // splice removes in place and returns an array of the removed items
  const [deletedUser] = users.splice(index, 1);

  res.status(200).json(deletedUser);
};

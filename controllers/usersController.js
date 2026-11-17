import { users } from "../data/usersData.js";

const describeValue = (value) =>
  value === undefined ? "nothing" : JSON.stringify(value);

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

const isJsonBodyMissing = (req, res) => {
  if (req.body !== undefined) {
    return false;
  }

  // req.is() returns null on a body-less request, so read the raw header
  const contentType = req.headers["content-type"] ?? "";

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

const isIdInvalid = (id, req, res) => {
  if (id !== null) {
    return false;
  }

  // Unusable id: client mistake (400), not a missing resource (404)
  res.status(400).json({
    field: "id",
    message: `Invalid id ${describeValue(req.params.id)}: expected a positive integer`,
  });

  return true;
};

// Accepts ?city=Paris, ?city=Paris&city=Caen and ?city=Paris,Caen
export const getAllUsers = (req, res) => {
  const { city } = req.query;

  if (!city) {
    return res.status(200).json(users);
  }

  // One city gives a string, several give an array
  const rawCities = Array.isArray(city) ? city : [city];

  const wantedCities = rawCities
    .flatMap((value) => value.split(","))
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  const filteredUsers = users.filter((user) =>
    wantedCities.includes(user.city.toLowerCase()),
  );

  // No match is a valid answer: 200 with an empty array, not 404
  res.status(200).json(filteredUsers);
};

export const getUserById = (req, res) => {
  const id = parseId(req.params.id);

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

export const createUser = (req, res) => {
  if (isJsonBodyMissing(req, res)) {
    return;
  }

  const { name, age, city } = req.body;

  const validationError = validateUserBody({ name, age, city });

  if (validationError) {
    return res.status(400).json(validationError);
  }

  // length + 1 would reuse an id after a delete
  const nextId =
    users.length > 0 ? Math.max(...users.map((user) => user.id)) + 1 : 1;

  const newUser = {
    id: nextId,
    name: name.trim(),
    age,
    city: city.trim(),
  };

  // Mutate: an imported binding cannot be reassigned
  users.push(newUser);

  res.status(201).json(newUser);
};

// PUT replaces the resource: a partial body is rejected, not merged
export const updateUser = (req, res) => {
  const id = parseId(req.params.id);

  if (isIdInvalid(id, req, res)) {
    return;
  }

  if (isJsonBodyMissing(req, res)) {
    return;
  }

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

  // The id comes from the URL: a body id is ignored
  const updatedUser = {
    id,
    name: name.trim(),
    age,
    city: city.trim(),
  };

  users[index] = updatedUser;

  res.status(200).json(updatedUser);
};

export const deleteUser = (req, res) => {
  const id = parseId(req.params.id);

  if (isIdInvalid(id, req, res)) {
    return;
  }

  const index = users.findIndex((user) => user.id === id);

  // findIndex sentinel is -1, so !index would skip the first element
  if (index === -1) {
    return res.status(404).json({
      message: `No user found with id ${id}`,
    });
  }

  const [deletedUser] = users.splice(index, 1);

  res.status(200).json(deletedUser);
};

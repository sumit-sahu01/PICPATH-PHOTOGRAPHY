for (const [name, pwd] of [
  ["picpath", process.env.APP_PASSWORD],
  ["picpath_test", process.env.TEST_PASSWORD],
]) {
  db.getSiblingDB(name).createUser({
    user: name,
    pwd,
    roles: [{ role: "readWrite", db: name }],
  });
}

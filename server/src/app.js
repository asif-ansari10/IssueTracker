const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const issueRoutes = require('./routes/issues');
const userRoutes = require('./routes/users');

const app = express();

app.use(cors());
app.use(express.json());
app.use("/activity", require("./routes/activity"));
app.use("/api/activity", require("./routes/activity"));
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/users', userRoutes);

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Server Error' });
});

module.exports = app;

require('express-async-errors');
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser')
const connectDB = require('./config/db');
const config = require('./config');
const swaggerUi = require('swagger-ui-express');

const authRoutes = require('./routes/auth.routes');
const swaggerSpec = require('./config/swagger');


const app = express();

connectDB();

app.use(cors({ origin: config.clientURL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));
app.use(bodyParser.json());
app.use(cookieParser());

app.use(morgan(config.nodeEnv === 'production' ? 'tiny' : 'dev'));

app.use('/auth', authRoutes);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (req, res) => res.json({ message: 'Universal Auth Running' }));

app.use(require('./middleware/error.middleware'));


module.exports = app;
